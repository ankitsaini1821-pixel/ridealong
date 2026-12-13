// Public page for a RideAlong live-location link: live.html#<token>. No login needed.
import {init,viewLiveShare} from './backend.js';
const box=document.getElementById('live');
const token=location.hash.slice(1).trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ago=t=>{const m=Math.round((Date.now()-Date.parse(t))/60000);return m<1?'just now':m<60?m+' min ago':Math.round(m/60)+' h ago'};
const time=t=>new Date(t).toLocaleString('en-IN',{weekday:'short',hour:'2-digit',minute:'2-digit',hour12:true});
async function load(){
 if(!/^[0-9a-f]{32}$/.test(token)){box.innerHTML='<p class="lv-muted">This live-location link is not valid.</p>';return}
 let v;try{v=await viewLiveShare(token)}catch(e){box.innerHTML=`<p class="lv-muted">Could not load: ${esc(e.message)}</p>`;return}
 if(!v){box.innerHTML='<p class="lv-muted">This live-location link was not found.</p>';return}
 const last=v.points[v.points.length-1];
 const d=0.01,map=last?`https://www.openstreetmap.org/export/embed.html?bbox=${last.lng-d},${last.lat-d},${last.lng+d},${last.lat+d}&layer=mapnik&marker=${last.lat},${last.lng}`:'';
 box.innerHTML=`<div class="lv-brand"><span class="lv-mark">R</span>RideAlong · Live</div>
 ${v.sos?`<div class="lv-sos">🆘 ${esc(v.sharer)} pressed SOS. Call them now. If you cannot reach them, call <a href="tel:112">112</a>.</div>`:''}
 <div class="lv-card"><span>${v.active?'<span class="lv-pill"><span class="lv-dot"></span>Live</span>':'<span class="lv-pill off">Sharing ended</span>'}</span>
  <h1>${esc(v.sharer)} · ${esc(v.from)} → ${esc(v.to)}</h1>
  <p class="lv-muted">Departure ${esc(time(v.departure))} · Trip ${esc(String(v.status).replace('_',' '))}</p>
  <p>Driver: <b>${esc(v.driver)}</b>${v.driver_verified?' ✅ verified':''}${v.car?` · ${esc(v.car)}${v.car_color?' ('+esc(v.car_color)+')':''}`:''}</p></div>
 ${last?`<iframe class="lv-map" title="Map" src="${map}" loading="lazy"></iframe>
 <p class="lv-muted">Last update ${ago(last.at)}${last.acc?` · accurate to ~${Math.round(last.acc)} m`:''} · ${v.points.length} points</p>
 <div class="lv-row"><a class="lv-btn" href="https://www.google.com/maps?q=${last.lat},${last.lng}" target="_blank" rel="noopener">Open in Google Maps</a>${v.sos?'<a class="lv-btn red" href="tel:112">Call 112</a>':''}</div>`
 :'<div class="lv-card"><p class="lv-muted">Waiting for the first location from their phone…</p></div>'}
 <p class="lv-muted" style="font-size:.8rem">This page refreshes every 15 seconds. Location keeps updating from their phone, even when the RideAlong app is in the background, until they stop sharing.</p>`;
}
await init().catch(()=>{});load();setInterval(load,15000);window.addEventListener('hashchange',()=>location.reload());
