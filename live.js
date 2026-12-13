// Public page for a RideAlong live-location link: live.html#<token>. No login needed.
import {init,viewLiveShare} from './backend.js';
import {createLiveMap} from './live-map.js';
let mapApi=null;
const box=document.getElementById('live');
const token=location.hash.slice(1).trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ago=t=>{const m=Math.round((Date.now()-Date.parse(t))/60000);return m<1?'just now':m<60?m+' min ago':Math.round(m/60)+' h ago'};
const time=t=>new Date(t).toLocaleString('en-IN',{weekday:'short',hour:'2-digit',minute:'2-digit',hour12:true});
async function load(){
 if(!/^[0-9a-f]{32}$/.test(token)){box.innerHTML='<p class="lv-muted">This live-location link is not valid.</p>';return}
 let v;try{v=await viewLiveShare(token)}catch(e){box.innerHTML=`<p class="lv-muted">Could not load: ${esc(e.message)}</p>`;return}
 if(!v){box.innerHTML='<p class="lv-muted">This live-location link was not found.</p>';return}
 const pts=v.points;
 if(!box.querySelector('#lv-map')){
  box.innerHTML=`<div class="lv-brand"><span class="lv-mark">R</span>RideAlong · Live</div><div id="lv-sos"></div>
  <div class="lv-card" id="lv-info"></div><div id="lv-map" class="lv-map"></div><div id="lv-meta"></div>
  <p class="lv-muted" style="font-size:.8rem">Updates every 10 seconds. Location keeps coming from their phone, even when the RideAlong app is in the background, until they stop sharing.</p>`;
 }
 document.getElementById('lv-sos').innerHTML=v.sos?`<div class="lv-sos">🆘 ${esc(v.sharer)} pressed SOS. Call them now. If you cannot reach them, call <a href="tel:112">112</a>.</div>`:'';
 document.getElementById('lv-info').innerHTML=`<span>${v.active?'<span class="lv-pill"><span class="lv-dot"></span>Live</span>':'<span class="lv-pill off">Sharing ended</span>'}</span>
  <h1>${esc(v.sharer)} · ${esc(v.from)} → ${esc(v.to)}</h1>
  <p class="lv-muted">Departure ${esc(time(v.departure))} · Trip ${esc(String(v.status).replace('_',' '))}</p>
  <p>Driver: <b>${esc(v.driver)}</b>${v.driver_verified?' ✅ verified':''}${v.car?` · ${esc(v.car)}${v.car_color?' ('+esc(v.car_color)+')':''}`:''}</p>`;
 const mapEl=document.getElementById('lv-map'),meta=document.getElementById('lv-meta');
 if(!pts.length){mapEl.innerHTML='<div class="lv-card"><p class="lv-muted">Waiting for the first location from their phone…</p></div>';meta.innerHTML='';return}
 if(!mapApi)mapApi=createLiveMap(mapEl,{selfLabel:v.sharer});
 const info=mapApi.update(pts),last=pts[pts.length-1];
 meta.innerHTML=`<p class="lv-muted">Last update ${ago(last.at)}${last.acc?` · ±${Math.round(last.acc)} m`:''}${info?.kmh!=null?` · ${info.kmh} km/h`:''}</p>
 <div class="lv-row"><a class="lv-btn" href="https://www.google.com/maps/dir/?api=1&destination=${last.lat},${last.lng}" target="_blank" rel="noopener">🧭 Navigate to them</a>${v.sos?'<a class="lv-btn red" href="tel:112">Call 112</a>':''}</div>`;
}
await init().catch(()=>{});load();setInterval(load,10000);window.addEventListener('hashchange',()=>location.reload());
