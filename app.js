import {signInView, accountView} from './account-view.js';
import {requestTerms,confirmListedBooking,acceptPriceOffer,declinePriceOffer} from './booking.js';
import {cityPoint,cityKey,distanceKm,closestCity,CITY_NAMES} from './nearby.js';
import * as places from './places.js';
import {REPEAT_OPTIONS,repeatDates} from './commute.js';
import {addAlert,removeAlert,matchingAlerts} from './alerts.js';
import {share,copyText,appUrl,rideShareText,tripShareText,inviteText,referralCode} from './share.js';
import {getLang,setLang,translate,t as tt,SPEECH} from './i18n.js';
import {canJoin,planSeats,womenFriendly,ladiesOnlyNow} from './seating.js';
import * as backend from './backend.js';
import {SAFETY,safetyApplies,openCheck,nextCheckAt,addCheck,respondCheck,triggerSos,tick as safetyTick} from './safety.js';
import {walletBalance,availableBalance,cashbackPaise,approveReceipt,chooseDiscount,debitDiscount,refundDiscount} from './wallet.js';
import {verificationStatus,saveReview,namesMatch} from './identity.js';
import {authConfigured,socialSignIn,sendPhoneOtp,confirmPhoneOtp,signOutUser,emailLoginAvailable,sendEmailCode,confirmEmailCode} from './auth.js';
import {farePolicy,validateFare} from './pricing.js';
import {localDate,formatTime,trackingAllowed,locationVisible,pickupDue,answerPickup,transition,searchRides,confirmBooking,TERMINAL} from './model.js';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+Number(n).toLocaleString('en-IN');
const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);const day=localDate(tomorrow);
const depart=(date,time)=>new Date(`${date}T${time}:00`).getTime();
const uid=()=>crypto.randomUUID();
function verifiedBadge(profile){return verificationStatus(profile)==='verified'?`<span class="verified-badge">${icon('shield')} Verified driver${profile.sample?' · Sample':''}</span>`:'<span class="not-verified">Not verified</span>'}
const storageKey='project-saath-v1';
const seeds=[
{id:'sample-1',onboard:{women:1,men:0},from:'Delhi',to:'Jaipur',pickup:'Dhaula Kuan Metro, Gate 2',drop:'Sindhi Camp Metro',date:day,time:'08:00',duration:270,price:450,seats:3,driver:'Arjun Mehta',initials:'AM',rating:'4.9',count:42,car:'Maruti Baleno',color:'White',ac:true,notes:'One small bag per person. Please arrive 10 minutes early.',sample:true},
{id:'sample-2',from:'Delhi',to:'Jaipur',pickup:'IFFCO Chowk, Gurugram',drop:'Narayan Singh Circle',date:day,time:'09:30',duration:255,price:420,seats:2,driver:'Priya Sharma',ladiesOnly:true,initials:'PS',rating:'4.8',count:28,car:'Hyundai i20',color:'Silver',ac:true,notes:'Music at a comfortable volume. A short tea break along the way.',sample:true},
{id:'sample-3',onboard:{women:0,men:2},from:'Delhi',to:'Jaipur',pickup:'Kashmere Gate Metro',drop:'Jaipur Railway Station',date:day,time:'12:00',duration:300,price:390,seats:1,driver:'Rohit Verma',initials:'RV',rating:'4.7',count:16,car:'Tata Tiago',color:'Blue',ac:false,notes:'Travelling light. No smoking in the car, please.',sample:true},
{id:'sample-4',from:'Mumbai',to:'Pune',pickup:'Dadar East',drop:'Wakad, Pune',date:day,time:'10:00',duration:180,price:350,seats:3,driver:'Neha Desai',ladiesOnly:true,initials:'ND',rating:'4.9',count:32,car:'Honda City',color:'Grey',ac:true,notes:'One backpack per passenger.',sample:true},
{id:'sample-5',onboard:{women:2,men:0},from:'Bengaluru',to:'Mysuru',pickup:'Mysore Road Metro',drop:'Mysuru Bus Stand',date:day,time:'07:30',duration:165,price:320,seats:2,driver:'Kiran Rao',initials:'KR',rating:'4.8',count:21,car:'Maruti Swift',color:'White',ac:true,notes:'A relaxed morning ride.',sample:true},
{id:'sample-6',from:'Jaipur',to:'Delhi',pickup:'Sindhi Camp Metro',drop:'Dhaula Kuan Metro',date:day,time:'15:00',duration:270,price:440,seats:2,driver:'Aman Singh',initials:'AS',rating:'4.8',count:19,car:'Hyundai Venue',color:'Black',ac:true,notes:'Please be on time.',sample:true}
,
{id:'sample-7',from:'Gurugram',to:'Chandigarh',pickup:'IFFCO Chowk Metro, Gate 1',drop:'Sector 43 Bus Stand',date:day,time:'08:30',duration:300,price:500,seats:3,driver:'Simran Gill',ladiesOnly:true,initials:'SG',rating:'4.9',count:31,car:'Honda Amaze',color:'White',ac:true,notes:'Please arrive at the metro gate 10 minutes before departure.',sample:true,pickupPoint:{lat:28.4721,lng:77.0723}},
{id:'sample-8',onboard:{women:2,men:1},from:'Delhi',to:'Chandigarh',pickup:'Dhaula Kuan Metro, Gate 2',drop:'Sector 17 Bus Stand',date:day,time:'09:00',duration:300,price:520,seats:2,driver:'Vikram Sethi',initials:'VS',rating:'4.8',count:25,car:'Maruti Ciaz',color:'Grey',ac:true,notes:'Tea stop on the way. One small bag per person.',sample:true,pickupPoint:{lat:28.5921,lng:77.1618}},
{id:'sample-9',from:'Noida',to:'Chandigarh',pickup:'Sector 62 Metro',drop:'Sector 43 Bus Stand',date:day,time:'10:00',duration:330,price:550,seats:3,driver:'Deepak Jain',initials:'DJ',rating:'4.7',count:14,car:'Hyundai Verna',color:'White',ac:true,notes:'No smoking.',sample:true,pickupPoint:{lat:28.6265,lng:77.3751}},
{id:'sample-10',from:'Delhi',to:'Agra',pickup:'Sarai Kale Khan ISBT',drop:'Agra Cantt Station',date:day,time:'06:30',duration:210,price:350,seats:3,driver:'Rahul Yadav',initials:'RY',rating:'4.8',count:37,car:'Maruti Dzire',color:'White',ac:true,notes:'Via Yamuna Expressway. Early start to beat the heat.',sample:true},
{id:'sample-11',from:'Delhi',to:'Dehradun',pickup:'Akshardham Metro',drop:'ISBT Dehradun',date:day,time:'07:00',duration:300,price:480,seats:2,driver:'Ananya Bisht',initials:'AB',rating:'4.9',count:22,car:'Hyundai Creta',color:'Red',ac:true,notes:'Breakfast stop at Cheetal Grand. Ladies only.',sample:true,ladiesOnly:true},
{id:'sample-12',onboard:{women:1,men:0},from:'Bengaluru',to:'Chennai',pickup:'Silk Board Junction',drop:'Koyambedu',date:day,time:'06:00',duration:330,price:580,seats:3,driver:'Suresh Iyer',initials:'SI',rating:'4.8',count:45,car:'Toyota Innova',color:'Silver',ac:true,notes:'Spacious car, room for one suitcase each.',sample:true},
{id:'sample-13',from:'Hyderabad',to:'Vijayawada',pickup:'LB Nagar Metro',drop:'Benz Circle',date:day,time:'08:00',duration:300,price:450,seats:2,driver:'Kavya Reddy',initials:'KR',rating:'4.7',count:18,car:'Kia Sonet',color:'Blue',ac:true,notes:'Music on request.',sample:true},
{id:'sample-14',onboard:{women:0,men:1},from:'Ahmedabad',to:'Vadodara',pickup:'Iskcon Cross Road',drop:'Vadodara Central Bus Stand',date:day,time:'09:00',duration:120,price:220,seats:3,driver:'Hardik Patel',initials:'HP',rating:'4.9',count:52,car:'Maruti Ertiga',color:'Grey',ac:true,notes:'Daily office commute. Expressway route.',sample:true},
{id:'sample-15',from:'Indore',to:'Bhopal',pickup:'Vijay Nagar Square',drop:'Habibganj Station',date:day,time:'17:30',duration:210,price:300,seats:2,driver:'Pooja Joshi',initials:'PJ',rating:'4.8',count:11,car:'Tata Nexon EV',color:'Teal',ac:true,notes:'Electric car, quiet ride. Ladies only.',sample:true,ladiesOnly:true},
{id:'sample-16',onboard:{women:1,men:1},from:'Mumbai',to:'Pune',pickup:'Andheri East Metro',drop:'Hinjewadi Phase 1',date:day,time:'18:30',duration:200,price:320,seats:2,driver:'Aditya Kulkarni',initials:'AK',rating:'4.7',count:29,car:'Hyundai Aura',color:'White',ac:true,notes:'Evening ride after office.',sample:true}
].map((r,i)=>({...r,bookingMode:i%3===0?'instant':'approval',verification:{licence:i%2===0?'approved':'pending',aadhaar:i%2===0?'approved':'missing'},departure:depart(r.date,r.time)})).flatMap(r=>{const d2=new Date(tomorrow);d2.setDate(d2.getDate()+1);const date=localDate(d2);return [r,{...r,id:r.id+'-d2',date,departure:depart(date,r.time),seats:Math.max(1,r.seats-(r.id.length%2))}]});
let demoVerification={licence:'missing',aadhaar:'missing'},signedInUser=null;let memberProfile={name:'Demo Driver',car:'Maruti Baleno',capacity:4,ac:true};
let saved;try{saved=JSON.parse(localStorage.getItem(storageKey)||'null')}catch{}
let rides=[...seeds],trips=[],ledger=[],receipts=[],alerts=[];let requestedDiscount=0;
if(saved&&Array.isArray(saved.rides)&&Array.isArray(saved.trips)){
 const oldSamples=saved.rides.filter(r=>r.sample&&r.date>=localDate()&&Number.isFinite(r.departure)).map(r=>{const seed=seeds.find(x=>x.id===r.id);return {...r,bookingMode:seed?.bookingMode||r.bookingMode,verification:seed?.verification||r.verification,pickupPoint:seed?.pickupPoint||r.pickupPoint,ladiesOnly:seed?seed.ladiesOnly===true:r.ladiesOnly===true,onboard:seed?.onboard||r.onboard}});
 const custom=saved.rides.filter(r=>!r.sample&&typeof r.id==='string'&&Number.isFinite(r.departure)&&Number.isFinite(r.seats));
 rides=[...oldSamples,...seeds.filter(r=>!oldSamples.some(x=>x.id===r.id)),...custom];
 if(saved.profile&&typeof saved.profile.name==='string'&&typeof saved.profile.car==='string'&&Number.isInteger(saved.profile.capacity)&&saved.profile.capacity>=1&&saved.profile.capacity<=6)memberProfile={...saved.profile,gender:['female','male','other'].includes(saved.profile.gender)?saved.profile.gender:null};ledger=Array.isArray(saved.ledger)?saved.ledger.filter(e=>Number.isSafeInteger(e.amountPaise)):[];receipts=Array.isArray(saved.receipts)?saved.receipts:[];alerts=Array.isArray(saved.alerts)?saved.alerts.filter(a=>a&&typeof a.from==='string'&&typeof a.to==='string'):[];trips=saved.trips.filter(t=>typeof t.id==='string'&&Number.isFinite(t.departure)&&typeof t.status==='string');
}
let query={from:'Delhi',to:'Jaipur',date:day,seats:1,filter:'all',sort:'earliest',nearby:true},view='find',tab='requests',current=null,role='passenger',clock='actual',prompted=new Set();
const REMOTE=backend.remoteEnabled();
const appViews=new Set(['support','chats','find','results','trips','publish','wallet','account']);
let searchCache=[],myRemoteRides=[],popularCache=[];
let authReady=!REMOTE, authMessage='', removeRealtimeListener=null, refreshSequence=0;
const signedOut=()=>REMOTE&&!signedInUser;
function persist(){if(REMOTE)return;try{localStorage.setItem(storageKey,JSON.stringify({rides,trips,ledger,receipts,alerts,profile:memberProfile}))}catch{toast('Storage unavailable. Changes will last for this session only.')}}
let toastTimer;function toast(msg){$('#toast').textContent=tt(msg);$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3800)}
function icon(name){const paths={pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',speaker:'<path d="M11 4 6 8H3v8h3l5 4Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/>',car:'<path d="m5 8 2-4h10l2 4 2 3v7H3v-7Z"/><path d="M3 10h18M7 14h1m8 0h1M6 18v3m12-3v3"/>',chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',people:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m2-17a3 3 0 0 1 0 6m2 11v-4a5 5 0 0 0-3-4"/>',check:'<path d="m5 12 4 4L19 6"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',women:'<circle cx="12" cy="8" r="5"/><path d="M12 13v8m-3-3h6"/>',leaf:'<path d="M11 20A7 7 0 0 1 4 13C4 7 9 4 20 4c0 11-3 16-9 16Z"/><path d="M4 20c4-6 8-9 12-11"/>'};return `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.pin}</svg>`}
function art(tracking=false,visible=false){return `<svg viewBox="0 0 550 290" role="img" aria-label="${tracking?'Illustrated preview route, not a real map':'Illustration of a shared journey'}"><defs><pattern id="blocks${tracking?'t':''}" width="62" height="62" patternUnits="userSpaceOnUse"><rect x="5" y="5" width="45" height="43" rx="8" fill="#dae5d9"/></pattern></defs><rect width="550" height="290" fill="url(#blocks${tracking?'t':''})" opacity=".55"/><path d="M-20 210 570 70M100-20l80 340M375-20l85 340" fill="none" stroke="#fff" stroke-width="23"/><path d="M-20 210 570 70" fill="none" stroke="#d0ddce" stroke-width="1.5"/><path d="M115 216C188 196 168 138 257 143S348 179 419 81" fill="none" stroke="#bed6bd" stroke-width="16" stroke-linecap="round"/><path d="M115 216C188 196 168 138 257 143S348 179 419 81" fill="none" stroke="#29896a" stroke-width="4" stroke-dasharray="7 7"/><circle cx="115" cy="216" r="12" fill="#fff" stroke="#116b55" stroke-width="5"/><circle cx="419" cy="81" r="11" fill="#116b55" stroke="white" stroke-width="5"/><g transform="translate(${tracking&&visible?'265 143':'285 146'}) rotate(-8)"><ellipse cy="19" rx="45" ry="11" fill="#16362e" opacity=".12"/><rect x="-35" y="-18" width="70" height="36" rx="12" fill="#116b55"/><rect x="-11" y="-14" width="28" height="28" rx="6" fill="#d2e9dd"/><path d="M-4-14v28" stroke="#116b55" stroke-width="4"/><rect x="-30" y="-14" width="12" height="28" rx="4" fill="#16503f"/><path d="M29-10v6m0 8v6" stroke="#e5f7c8" stroke-width="3"/></g>${!tracking?'<g transform="translate(38 35)"><rect width="168" height="61" rx="13" fill="white"/><circle cx="29" cy="30" r="17" fill="#edf2df"/><path d="m21 30 5 5 10-11" fill="none" stroke="#116b55" stroke-width="2"/><text x="55" y="27" font-family="sans-serif" font-size="12" fill="#16362e" font-weight="700">Your seat. Your people.</text><text x="55" y="44" font-family="sans-serif" font-size="10" fill="#65766f">A little company goes a long way.</text></g><g transform="translate(345 204)"><rect width="160" height="48" rx="12" fill="#16362e"/><text x="18" y="29" font-family="sans-serif" font-size="12" fill="#ddf29b">Same route. Shared costs.</text></g>':'<text x="20" y="270" fill="#65766f" font-family="sans-serif" font-size="11">SIMULATED ROUTE · NOT GPS DATA</text>'}</svg>`}
function navigate(next){
 if(signedOut())return;
 view=next;
 current=null;
 clock='actual';
 role='passenger';
 history.pushState(null,'','#'+next);
 render();
 if(next==='chats')void refreshRemote().then(refreshChatSummary);
 window.scrollTo({top:0,behavior:'instant'});
}

function render(){
 const gated=signedOut();
 document.body.dataset.auth=gated?(authReady?'signed-out':'loading'):'signed-in';
 if(gated){
  $('#app').innerHTML=signInView({loading:!authReady,message:authMessage,icon,esc});
  translate($('#app'));
  return;
 }
 document.querySelectorAll('[data-view]').forEach(button=>{
  const active=button.dataset.view===view||(view==='results'&&button.dataset.view==='find')||(view==='chat'&&button.dataset.view==='chats');
  button.classList.toggle('active',active);
  if(button.closest('nav')){
   if(active)button.setAttribute('aria-current','page');
   else button.removeAttribute('aria-current');
  }
 });
 $('#trip-count').textContent=trips.length?`(${trips.length})`:'';
 const templates={results:resultsView,wallet:walletView,publish:publishView,trips:tripsView,detail:tripView,chats:chatsView,chat:chatThreadView,support:supportView,ticket:ticketView,
  account:()=>accountView({user:signedInUser,profile:memberProfile,remote:REMOTE,icon,esc})};
 $('#app').innerHTML=(templates[view]||findView)();
 if(view==='publish')setupPublishSteps();
 translate(document.body);
 requestAnimationFrame(checkPrompt);
}
const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
function routeJourney(r){return `<div class="journey"><time>${esc(formatTime(r.departure))}</time><span class="stop-dot"></span><div class="place">${esc(r.from)}<small>${esc(r.pickup)}</small></div><span class="stop-line"></span><div class="duration">${Math.floor(r.duration/60)}h ${r.duration%60?`${r.duration%60}m`:''} · estimated</div><time class="arrival">${esc(formatTime(r.departure+r.duration*60000))}</time><span class="stop-dot end"></span><div class="place end-place">${esc(r.to)}<small>${esc(r.drop)}</small></div></div>`}
function findView(){
 const today=localDate();
 return `<div class="shell home-shell">
  <section class="home-intro" aria-labelledby="find-title">
   <div>
    <span class="greet">${(()=>{const h=new Date().getHours();return h<5?"🌙 Late night ride?":h<12?"☀️ Good morning":h<17?"🌤️ Good afternoon":h<21?"🌇 Good evening":"🌙 Good night"})()}</span>
    <h1 id="find-title">Where are you going?</h1>
    <p>Find a seat with someone heading your way.</p>
   </div>
   <button class="listen-button home-listen" type="button" data-action="listen">${icon('speaker')} <span>Listen</span></button>
  </section>
  <form id="search-form" class="home-search-card" aria-labelledby="find-title">
   <div class="home-route">
    <div class="route-inputs">
     <label class="home-search-field" for="from">
      <span class="route-field-icon" aria-hidden="true">${icon('pin')}</span>
      <span><span class="home-field-label">From</span>
       <input id="from" name="from" data-place="from" value="${esc(query.fromLabel||query.from)}" data-city="${esc(query.from)}" data-lat="${query.originPoint?.lat??''}" data-lng="${query.originPoint?.lng??''}" placeholder="Pickup: area, landmark or city" required maxlength="70" autocomplete="off" enterkeyhint="next">
      </span>
     </label>
     <label class="home-search-field" for="to">
      <span class="route-field-icon destination-icon" aria-hidden="true">${icon('pin')}</span>
      <span><span class="home-field-label">To</span>
       <input id="to" name="to" data-place="to" value="${esc(query.toLabel||query.to)}" data-city="${esc(query.to)}" placeholder="Where to? area or city" required maxlength="70" autocomplete="off" enterkeyhint="next">
      </span>
     </label>
    </div>
    <button class="home-swap" type="button" data-action="swap" aria-label="Swap departure and destination">
     <span aria-hidden="true">⇅</span>
    </button>
   </div>
   <datalist id="cities">${CITY_NAMES.map(city=>`<option value="${city}"></option>`).join('')}</datalist>
   <button type="button" class="location-button home-locate" data-action="location">${icon('pin')} Use current location</button>

   <div class="home-search-meta">
    <label class="home-search-field" for="date">${icon('clock')}
     <span><span class="home-field-label">Travel date</span><input id="date" name="date" type="date" min="${today}" value="${esc(query.date)}" required></span>
    </label>
    <label class="home-search-field" for="seats">${icon('people')}
     <span><span class="home-field-label">Passengers</span><select id="seats" name="seats">
      ${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${n===Number(query.seats)?'selected':''}>${n} ${n===1?'person':'people'}</option>`).join('')}
     </select></span>
    </label>
   </div>
   <div class="home-search-options">
    <div class="home-date-presets" aria-label="Quick travel dates">
     <button type="button" class="chip" data-date="today" aria-pressed="${query.date===today}">Today</button>
     <button type="button" class="chip" data-date="tomorrow" aria-pressed="${query.date===day}">Tomorrow</button>
    </div>
    <label class="nearby-switch" for="nearby-toggle">
     <input id="nearby-toggle" name="nearby" type="checkbox" ${query.nearby?'checked':''} aria-describedby="nearby-help">
     <span>Nearby pickups <small>Within 40 km</small></span>
    </label>
    <span class="sr-only" id="nearby-help">Pickup distances are approximate straight-line distances.</span>
   </div>
   <p id="search-error" class="form-error home-search-error" role="alert"></p>
   <button class="button home-search-submit" type="submit">${icon('car')} <span>Find a ride</span></button>
  </form>
  <section class="home-section home-routes" id="home-routes" aria-labelledby="home-routes-title">${homeRouteCards()}</section>
  ${installPrompt&&!installDismissed?`<section class="install-card home-install">
   <div><h3>Install RideAlong</h3><p>Open RideAlong from your home screen.</p></div>
   <div class="actions"><button class="button small" data-action="install-app">Install app</button><button class="button small light" data-action="dismiss-install">Not now</button></div>
  </section>`:''}
 </div>`;
}

function popularRoutes(){
 if(REMOTE)return popularCache;
 const routes=new Map();
 for(const ride of rides){
  if(ride.departure<=Date.now()||ride.seats<1)continue;
  const key=cityKey(ride.from)+'|'+cityKey(ride.to);
  const route=routes.get(key)||{from:ride.from,to:ride.to,count:0,min:Infinity};
  route.count++;
  route.min=Math.min(route.min,ride.price);
  routes.set(key,route);
 }
 return [...routes.values()].sort((a,b)=>b.count-a.count).slice(0,6);
}

function homeRouteCards(){
 const popular=popularRoutes();
 const fallback=[['Delhi','Jaipur'],['Mumbai','Pune'],['Gurugram','Chandigarh'],['Bengaluru','Chennai']];
 const routes=popular.length?popular:fallback.map(([from,to])=>({from,to}));
 return `<h2 id="home-routes-title">${popular.length?'Popular routes':'Try a route'}</h2>
  <div class="route-grid">${routes.slice(0,4).map(route=>`<button class="route-tile" type="button" data-route="${esc(route.from)}|${esc(route.to)}">
   <strong>${esc(route.from)} <span class="route-connector">to</span> ${esc(route.to)}</strong>
   <span>${route.count?`${route.count} upcoming ${route.count===1?'ride':'rides'} · from ${money(route.min)}`:'Search this route'}</span>
  </button>`).join('')}</div>`;
}

function inviteCode(){return memberProfile.referralCode||referralCode(memberProfile.name+'|'+(signedInUser?.uid||'local'))}
let installPrompt=null,installDismissed=false,searchPending=false;
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 installPrompt=event;
 if(view==='find'&&!signedOut()){
  const form=$('#search-form');
  if(form)query=readSearchForm(form);
  render();
 }
});

function readSearchForm(form){
 const fields=new FormData(form);
 const from=String(fields.get('from')||'').trim();
 return {...query,from,to:String(fields.get('to')||'').trim(),date:String(fields.get('date')||day),
  seats:Number(fields.get('seats'))||1,nearby:fields.has('nearby'),
  originPoint:cityKey(from)===cityKey(query.from)?query.originPoint:null,...placeFields(form)};
}
function placeFields(form){
 const f=form.elements.from,t=form.elements.to,out={};
 if(f){out.fromLabel=f.value.trim();if(f.dataset.city)out.from=f.dataset.city;const la=parseFloat(f.dataset.lat),ln=parseFloat(f.dataset.lng);if(isFinite(la)&&isFinite(ln)){out.originPoint={lat:la,lng:ln};out.nearby=true}}
 if(t){out.toLabel=t.value.trim();if(t.dataset.city)out.to=t.dataset.city}
 return out;
}

function updateDateSelection(){
 const date=$('#date')?.value;
 document.querySelectorAll('[data-date]').forEach(button=>{
  const shortcut=button.dataset.date==='today'?localDate():day;
  button.setAttribute('aria-pressed',String(date===shortcut));
 });
}

async function remoteSearch(){
 const owner=backend.userId();
 if(!owner)return false;
 try{
  const results=await backend.searchRides(query);
  if(backend.userId()!==owner)return false;
  searchCache=results;
  mergeRemoteRides();
  return true;
 }catch(err){
  if(backend.userId()===owner)toast(err.message);
  return false;
 }
}

async function showResults(){
 if(signedOut()||searchPending)return;
 const form=$('#search-form');
 const button=form?.querySelector('button[type="submit"]');
 if(REMOTE){
  searchPending=true;
  if(button){
   button.disabled=true;
   button.querySelector('span').textContent=tt('Finding rides…');
  }
  let found;
  try{found=await remoteSearch()}
  finally{
   searchPending=false;
   if(button){
    button.disabled=false;
    button.querySelector('span').textContent=tt('Find a ride');
   }
  }
  if(signedOut()||view!=='find')return;
  if(!found){
   const error=$('#search-error');
   if(error)error.textContent=tt('Could not load rides. Try again.');
   return;
  }
 }
 navigate('results');
}

function resultsView(){
 const found=searchRides(rides,query);
 const sortOptions=[['earliest','Earliest departure'],['price','Lowest price']];
 const filters=[['all','All rides'],['instant','Instant booking'],['women','Women-friendly'],['ac','AC comfort'],['two','2+ seats available']];
 const meta=`${esc(query.from)} to ${esc(query.to)} · ${dateLabel(query.date)} · ${query.seats} ${query.seats===1?'person':'people'}`;
 return `<div class="shell results-shell">
  <div class="page-head results-heading">
   <div><h1>Rides to ${esc(query.to)}</h1><p>${meta}</p>${query.nearby?'<span class="results-radius">Includes pickups within 40 km</span>':''}</div>
   <button class="button light small" data-view="find">${icon('pin')} Edit search</button>
  </div>
  <section class="results-list" aria-label="Available rides">
   ${!REMOTE?`<div class="promo-strip"><div><strong>10% cashback, up to ₹20</strong><span>Demo offer · first 10 completed rides</span></div><button class="subtle-link" data-view="wallet">See offer</button></div>`:''}
   <div class="section-head">
    <h2>${found.length} ${found.length===1?'ride':'rides'}</h2>
    <label><span class="sr-only">Sort rides</span><select class="sort" id="sort">
     ${sortOptions.map(([id,label])=>`<option value="${id}" ${query.sort===id?'selected':''}>${label}</option>`).join('')}
    </select></label>
   </div>
   <div class="filters" aria-label="Ride filters">${filters.map(([id,label])=>`<button type="button" class="chip ${query.filter===id?'selected':''}" aria-pressed="${query.filter===id}" data-filter="${id}">${label}</button>`).join('')}</div>
   ${found.length?found.map(rideCard).join(''):`<div class="empty">
    <div class="feature-icon results-empty-icon" aria-hidden="true">${icon('car')}</div>
    <h3>${query.filter==='all'?'No rides for this search':'No rides match these filters'}</h3>
    <p>${query.filter==='all'?'Try a different travel date or turn on nearby pickups.':'Clear the filter to see all available rides.'}</p>
    <div class="results-empty-actions">
     ${query.filter==='all'?'<button class="button" data-view="find">Edit search</button>':'<button class="button" data-filter="all">Show all rides</button>'}
     <button class="button light" data-action="alert-route">${icon('bell')} Get ride alerts</button>
    </div>
   </div>`}
   ${found.length?`<div class="alert-strip results-alert">${icon('bell')}<span>Want more rides on this route?</span><button class="subtle-link" data-action="alert-route">Get ride alerts</button></div>`:''}
   ${!REMOTE?'<p class="demo-notice">The preview shows sample rides and saves bookings on this device only.</p>':''}
  </section>
 </div>`;
}
function onboardFor(r){const base={women:r.onboard?.women||0,men:r.onboard?.men||0};if(r.remote)return base;trips.filter(t=>t.rideId===r.id&&['confirmed','in_progress'].includes(t.status)).forEach(t=>{if(t.gender==='female')base.women+=t.seats;else base.men+=t.seats});return base}
function capacityOf(r){return r.capacity||r.seats+(r.onboard?.women||0)+(r.onboard?.men||0)}
function onboardLabel(o){const parts=[];if(o.women)parts.push(o.women+' '+(o.women===1?'woman':'women'));if(o.men)parts.push(o.men+' '+(o.men===1?'man':'men'));return parts.length?parts.join(' · ')+' on board':'No passengers yet'}
function seatMap(r,me){const o=onboardFor(r),cap=capacityOf(r);const people=[{gender:'female',seats:o.women},{gender:'male',seats:o.men}];let plan=me?planSeats(cap,[...people,me]):null;const withMe=!!(plan&&plan.ok);if(!withMe)plan=planSeats(cap,people);if(!plan.ok)plan={front:[],back:[]};const mine=me&&me.gender==='female'?'female':'male';const backSeats=Math.max(0,cap-1);const youBackIdx=withMe&&me.seat==='back'?plan.back.lastIndexOf(mine):-1;const seat=(g,you)=>`<span class="seat ${g||'free'} ${you?'you':''}">${g==='female'?'♀':g==='male'?'♂':''}${you?'<small>You</small>':''}</span>`;const back=Array.from({length:backSeats},(_,i)=>seat(plan.back[i],i===youBackIdx)).join('');return `<div class="seat-map" aria-label="Seat plan"><div class="seat-front-label">▲ ${tt('Front')}</div><div class="seat-row">${seat(plan.front[0],withMe&&me.seat==='front')}<span class="seat driver" title="${tt('Driver sits on the right (India)')}">🚗<small>Driver</small></span></div><div class="seat-row back">${back}</div><div class="seat-legend"><span><i class="dot female"></i>Woman</span><span><i class="dot male"></i>Man</span><span><i class="dot free"></i>Free</span></div></div>`}
function seatPanel(r){const g=memberProfile.gender;const o=onboardFor(r);const join=g?canJoin(capacityOf(r),o,{gender:g,seats:Number(query.seats)}):null;const ladiesBlock=ladiesOnlyNow(r,capacityOf(r),o)&&g&&g!=='female';return `<div class="seat-panel ${womenFriendly(r,o)?'pink-box':''}"><div class="flex-between"><strong>${icon('women')} Seats & safety</strong><span class="tiny">${esc(onboardLabel(o))}</span></div>${seatMap(r,join?.ok&&!ladiesBlock?{gender:g,seats:Number(query.seats),seat:join.seat}:null)}${!g?`<p>Choose your gender to see your seat. It is used only for women-safety seating.</p><div class="segmented"><button data-set-gender="female" data-ride-ref="${esc(r.id)}">I am a woman</button><button data-set-gender="male" data-ride-ref="${esc(r.id)}">I am a man</button></div>`:ladiesBlock?'<p class="form-error">This ride is for women passengers only.</p>':join.ok?`<p class="seat-note">${join.seat==='front'?'You will sit in the front seat.':join.seat==='back'?'You will sit in the back seat.':'Seat as agreed with the driver.'}</p>`:`<p class="form-error">${esc(join.reason)}</p>`}<p class="tiny">Women safety: 1 woman sits in front · 2+ women sit in the back · only 1 man may join a ride with women, and never in the back with them.</p></div>`}
function bookingBlocked(r){const g=memberProfile.gender;if(!g)return 'Please choose your gender first. It is used only for women-safety seating.';if(ladiesOnlyNow(r,capacityOf(r),onboardFor(r))&&g!=='female')return 'This ride is for women passengers only.';const j=canJoin(capacityOf(r),onboardFor(r),{gender:g,seats:Number(query.seats)});return j.ok?null:j.reason}
function bookable(r){return r.sample||(r.remote&&!r.mine)}
const DEPARTED_WINDOW=10*60000;
function departedMinutes(r){const m=(Date.now()-r.departure)/60000;return m>=0?Math.floor(m):null}
function departedPill(r){const m=departedMinutes(r);if(m===null)return '';return `<span class="pill departed">${m*60000<=DEPARTED_WINDOW?tt('Departed')+' · '+(m<1?tt('just now'):m+' '+tt('min ago')):tt('Departed')}</span>`}
function rideCard(r){const origin=query.originPoint||cityPoint(query.from),pickup=r.pickupPoint||cityPoint(r.from);const km=origin&&pickup?distanceKm(origin,pickup):null;const ob=onboardFor(r),pink=womenFriendly(r,ob);return `<article class="ride-card ${pink?'women':''}" tabindex="0" role="button" aria-label="View ${esc(r.driver)}'s ride from ${esc(r.from)} to ${esc(r.to)}" data-ride="${esc(r.id)}"><div class="ride-top">${departedPill(r)}<span class="pill">${icon('car')} ${r.bookingMode==='instant'?'Instant booking':'Driver approval'}</span>${ladiesOnlyNow(r,capacityOf(r),ob)?`<span class="pill pink strong">${icon('women')} Ladies only</span>`:pink?`<span class="pill pink">💗 Women-friendly</span>`:''}<span class="sample-note">${r.sample?'Sample ride':r.remote?(r.mine?'Your ride':''):'Your local listing'}</span><button class="icon-button" data-share-ride="${esc(r.id)}" aria-label="Share ride" title="Share ride">${icon('share')}</button></div>${query.nearby&&km!==null?`<div class="nearby-distance">${icon('pin')} ${r.pickupPoint?'Pickup':'Pickup area'} approx. ${km.toFixed(1)} km away · ${r.pickupPoint?'straight line':'city estimate'}</div>`:''}<div class="ride-route">${routeJourney(r)}<div><div class="price">${money(r.price)}<small>per person</small></div>${farePolicy(r.from,r.to)?`<div class="bus-compare">Sample bus ${money(farePolicy(r.from,r.to).base)}</div>`:''}<div class="seats">${r.seats} ${r.seats===1?'seat':'seats'} available</div>${ob.women||ob.men?`<div class="onboard ${pink?'pink-text':''}">${esc(onboardLabel(ob))}</div>`:''}</div></div><div class="ride-bottom"><div class="avatar">${esc(r.initials)}</div><div><div class="driver-name">${esc(r.driver)}</div>${verifiedBadge({...r.verification,sample:true})}<div class="driver-info">${r.sample?`<span class="rating">★ ${esc(r.rating)}</span> · ${r.count} sample trips`:r.remote?(r.rating?`<span class="rating">★ ${esc(r.rating)}</span> · ${r.count} ${r.count===1?'review':'reviews'}`:'New on RideAlong'):'Local preview profile'}</div></div><div class="car-info">${esc(r.car)}<span class="amenities">${r.ac?'AC · ':''}No smoking</span></div><span class="view-label">See ride details</span></div></article>`}
let publishStep=0;
function setupPublishSteps(){
 const form=$('#publish-form');if(!form)return;publishStep=0;
 const fields=[...form.querySelectorAll('.field')];const note=form.querySelector('.publish-note');const error=form.querySelector('#publish-error');const submit=form.querySelector('[type="submit"]');
 const groups=[['from','to','date','time','repeat'],['car','ac','seats','price','bookingMode','ladiesOnly','pickup','drop','notes']];
 const titles=['Where and when?','Car, seats and price'];
 form.replaceChildren();
 const progress=document.createElement('div');progress.className='publish-progress';progress.innerHTML='<span id="publish-step-label">Step 1 of 2</span><div class="progress-track"><div id="publish-step-bar"></div></div>';form.append(progress);
 groups.forEach((names,i)=>{const section=document.createElement('section');section.dataset.publishStep=i;section.hidden=i!==0;const title=document.createElement('h2');title.className='wizard-title';title.textContent=titles[i];section.append(title);const grid=document.createElement('div');grid.className='form-grid';fields.filter(label=>names.includes(label.querySelector('input,select,textarea').name)).forEach(label=>grid.append(label));section.append(grid);if(i===1){const pricePanel=document.createElement('div');pricePanel.id='price-panel';pricePanel.className='price-panel';pricePanel.innerHTML='<h3>Keep the ride budget-friendly</h3><p id="bus-reference"></p><label class="field"><span>Adjust the price per person</span><input type="range" id="price-adjust" min="-100" max="180" step="10" value="0"></label><div class="price-presets"><button type="button" class="chip" data-adjust="-100">₹100 less</button><button type="button" class="chip" data-adjust="0">Same as bus</button><button type="button" class="chip" data-adjust="150">₹150 more</button><button type="button" class="chip" data-adjust="180">₹180 more</button></div><p id="fare-total" class="fare-total" aria-live="polite"></p><p class="tiny">Sample reference only. Actual bus fares are not connected.</p>';section.insertBefore(pricePanel,grid);if(note)section.append(note);}form.append(section)});
 form.append(error);const controls=document.createElement('div');controls.className='wizard-actions';controls.innerHTML='<button type="button" class="button light" data-action="publish-back" hidden>Back</button><button type="button" class="button" data-action="publish-next">Next</button>';submit.classList.remove('wide');submit.hidden=true;controls.append(submit);form.append(controls);form.elements.price.readOnly=true;updatePricePanel();
}
function updatePricePanel(){
 const form=$('#publish-form');if(!form)return;const policy=farePolicy(form.elements.from.value,form.elements.to.value);const output=$('#bus-reference');const slider=$('#price-adjust');
 if(!policy){output.textContent='Choose a supported route to see the sample bus fare.';form.elements.price.value='';$('#fare-total').textContent='Reference needed';slider.disabled=true;return}
 slider.disabled=false;const adjustment=Number(slider.value);const price=Math.max(policy.min,Math.min(policy.max,policy.base+adjustment));form.elements.price.value=price;form.elements.price.min=policy.min;form.elements.price.max=policy.max;
 output.textContent='Sample bus fare: '+money(policy.base)+' per person. Allowed price: '+money(policy.min)+'–'+money(policy.max)+'.';$('#fare-total').textContent='Your seat price: '+money(price)+' / person';
 document.querySelectorAll('[data-adjust]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.adjust)===adjustment));
}
function publishMove(delta){
 const form=$('#publish-form');if(!form)return;
 const section=form.querySelector('[data-publish-step="'+publishStep+'"]');
 if(delta>0){for(const field of section.querySelectorAll('input,select,textarea')){if(!field.reportValidity())return}if(publishStep===0&&form.elements.from.value.trim().toLowerCase()===form.elements.to.value.trim().toLowerCase()){$('#publish-error').textContent='Choose two different cities.';return}if(publishStep===0&&depart(form.elements.date.value,form.elements.time.value)<=Date.now()){$('#publish-error').textContent='Choose a future departure time.';return}}
 $('#publish-error').textContent='';publishStep=Math.max(0,Math.min(1,publishStep+delta));
 form.querySelectorAll('[data-publish-step]').forEach((el,i)=>el.hidden=i!==publishStep);$('#publish-step-label').textContent='Step '+(publishStep+1)+' of 2';$('#publish-step-bar').style.width=((publishStep+1)/2*100)+'%';form.querySelector('[data-action="publish-back"]').hidden=publishStep===0;form.querySelector('[data-action="publish-next"]').hidden=publishStep===1;form.querySelector('[type="submit"]').hidden=publishStep!==1;
 if(publishStep===1)updatePricePanel();const heading=form.querySelector('[data-publish-step="'+publishStep+'"] h2');heading.tabIndex=-1;heading.focus();form.scrollIntoView({block:'start',behavior:'smooth'});
}
function publishView(){
 const car=memberProfile.car;
 const carName=esc(car||'');
 return `<div class="shell">
  <div class="page-head">
   <button class="listen-button page-listen" data-action="listen">${icon('speaker')} Listen</button>
   <h1>Offer a ride</h1>
   <p>Add your route and the seats you want to offer.</p>
  </div>
  <div class="publish-grid"><section>
   <form id="publish-form" class="form-card">
    <div class="form-grid">
     <label class="field"><span>From</span><input name="from" data-place="pfrom" value="${esc(query.from)}" data-city="${esc(query.from)}" placeholder="Starting point: area or city" required maxlength="70"></label>
     <label class="field"><span>To</span><input name="to" data-place="to" value="${esc(query.to)}" data-city="${esc(query.to)}" placeholder="Destination: area or city" required maxlength="70"></label>
     <label class="field"><span>Date</span><input name="date" type="date" min="${localDate()}" value="${day}" required></label>
     <label class="field"><span>Departure time</span><input name="time" type="time" value="09:00" required></label>
     <label class="field full"><span>Repeat this ride</span><select name="repeat">${REPEAT_OPTIONS.map(([value,label])=>`<option value="${value}">${label}</option>`).join('')}</select></label>
     <label class="field full"><span>Car model</span><input name="car" value="${carName}" placeholder="e.g. Maruti Swift" required maxlength="60"></label>
     <label class="field"><span>How many seats are free?</span><select name="seats" required>
      <option value="" selected disabled>Choose seats</option>
      ${[1,2,3,4,5,6].map(n=>`<option value="${n}">${n}</option>`).join('')}
     </select></label>
     <label class="field"><span>Air conditioning</span><select name="ac">
      <option value="yes" ${memberProfile.ac?'selected':''}>Available</option>
      <option value="no" ${memberProfile.ac?'':'selected'}>Not available</option>
     </select></label>
     <label class="field"><span>Your price per person (₹)</span><input name="price" type="number" min="1" max="10000" step="1" required></label>
     <label class="field full"><span>How should bookings work?</span><select name="bookingMode"><option value="instant">Instant booking</option><option value="approval">I approve each booking</option></select></label>
     <label class="field full"><span>Who can book?</span><select name="ladiesOnly"><option value="no">Everyone</option><option value="yes" ${memberProfile.gender==='female'?'':'disabled'}>Women passengers only</option></select></label>
     <label class="field full"><span>Pickup point (optional)</span><input name="pickup" data-place="pickup" placeholder="Exact pickup: metro gate, landmark…" maxlength="120"></label>
     <label class="field full"><span>Drop-off point (optional)</span><input name="drop" data-place="drop" placeholder="Drop point: area or landmark" maxlength="120"></label>
     <label class="field full"><span>Notes (optional)</span><textarea name="notes" rows="2" placeholder="Luggage, stops or anything useful" maxlength="500"></textarea></label>
    </div>
    <p class="publish-note tiny muted">${REMOTE?'We’ll remember your car details for your next ride.':'This creates a local preview listing.'}</p>
    <div id="publish-error" role="alert" class="form-error"></div>
    <button type="submit" class="button wide">Publish ride</button>
   </form>
  </section><aside>
   <div class="side-card">
    <h3>Set a clear pickup point</h3>
    <p>A landmark, metro gate or meeting point helps passengers find you on time.</p>
   </div>
  </aside></div>
 </div>`;
}

function statusLabel(t){if(t.status==='pending'&&t.negotiation?.state==='pending')return 'Price offer awaiting driver';return {pending:'Awaiting driver',confirmed:'Booking confirmed',in_progress:'On the way',completed:'Trip completed',cancelled:'Cancelled',declined:'Not accepted'}[t.status]||t.status}
function tripsView(){const list=tab==='offered'?rides.filter(r=>REMOTE?r.mine:!r.sample):trips;return `<div class="shell"><div class="page-head"><button class="listen-button page-listen" data-action="listen">${icon('speaker')} Listen</button><div class="eyebrow">${icon('people')} All your plans, in one place</div><h1>Your journeys, together.</h1><p>Keep track of requests, accepted rides and the trips you offer.</p></div>${impactPanel()}<div class="tabs"><button class="tab ${tab==='requests'?'selected':''}" data-tab="requests">My requests (${trips.length})</button><button class="tab ${tab==='offered'?'selected':''}" data-tab="offered">Rides I offer (${rides.filter(r=>REMOTE?r.mine:!r.sample).length})</button></div><div style="max-width:850px">${list.length?list.map(t=>tab==='offered'?rideCard(t):`<article class="trip-card"><div class="flex-between"><span class="pill ${t.status==='pending'?'orange':TERMINAL.has(t.status)?'neutral':''}">${esc(statusLabel(t))}</span>${t.remote?(t.myRole==='driver'?'<span class="sample-note">'+tt('You drive')+'</span>':''):'<span class="sample-note">Local preview</span>'}</div><h3 class="trip-title">${esc(t.from)} <span class="muted">to</span> ${esc(t.to)}</h3><div class="trip-meta"><span>${dateLabel(t.date)} · ${formatTime(t.departure)}</span><span>${esc(t.myRole==='driver'?'Passenger: '+t.passengerName:t.driver)}</span><span>${t.seats} ${t.seats===1?'seat':'seats'} · ${money(t.price*t.seats)}</span></div><div class="actions"><button class="button small" data-trip="${esc(t.id)}">${t.status==='pending'?'View request':'View trip'}</button></div></article>`).join(''):`<div class="empty"><div class="feature-icon" style="margin:0 auto 20px">${icon('car')}</div><h3>${tab==='offered'?'Your first shared journey starts here.':'No plans yet. Plenty of possibilities.'}</h3><p>${tab==='offered'?'Offer an empty seat on a journey you are already making.':'Find a ride and send your first seat request.'}</p><button class="button" data-view="${tab==='offered'?'publish':'find'}">${tab==='offered'?'Offer a ride':'Find a ride'}</button></div>`}<div class="demo-notice">Saved on this browser/device only. This preview does not connect real passengers or drivers.</div></div></div>`}
function tripKm(t){const a=cityPoint(t.from),b=cityPoint(t.to);return a&&b?Math.round(distanceKm(a,b)*1.25):Math.round((t.duration||240)*0.9)}
function impactPanel(){const done=trips.filter(t=>t.status==='completed');const km=done.reduce((n,t)=>n+tripKm(t)*t.seats,0);const co2=Math.round(km*0.12);const saved=Math.max(0,Math.round(done.reduce((n,t)=>n+tripKm(t)*14*t.seats-(t.price*t.seats-(t.discountPaise||0)/100),0)));return `<section class="impact-panel" aria-label="Your impact so far"><h2>${icon('leaf')} Your impact so far</h2><div class="impact-grid"><div><strong>${done.length}</strong><span>Trips completed</span></div><div><strong>${km.toLocaleString('en-IN')}</strong><span>Km shared</span></div><div><strong>${co2.toLocaleString('en-IN')}</strong><span>kg CO₂ saved</span></div><div><strong>${money(saved)}</strong><span>Saved vs solo cab</span></div></div><p class="tiny muted">Estimates: road distance ≈ 1.25 × straight line, ₹14/km solo cab, 0.12 kg CO₂/km per shared seat.</p></section>`}
function nowFor(t){return clock==='before'?t.departure-45*60000:clock==='window'?t.departure-20*60000:clock==='pickup'?t.departure:Date.now()}
function tripView(){const t=trips.find(x=>x.id===current);if(!t){view='trips';return tripsView()}if(t.remote){role=t.myRole;clock='actual'}const now=nowFor(t),allowed=trackingAllowed(t,now),visible=locationVisible(t,now),terminal=TERMINAL.has(t.status),conflict=t.driverPickup===false||t.passengerPickup===false;return `<div class="shell"><div class="page-head"><button class="subtle-link" data-view="trips">Back to my trips</button><button class="listen-button page-listen" data-action="listen">${icon('speaker')} Listen</button><h1>${esc(t.from)} to ${esc(t.to)}</h1><p>${dateLabel(t.date)} · ${formatTime(t.departure)} · ${t.seats} ${t.seats===1?'passenger':'passengers'}</p></div><div class="trip-layout"><section><div class="form-card"><div class="flex-between"><span class="pill ${t.status==='pending'?'orange':terminal?'neutral':''}">${statusLabel(t)}</span>${t.remote?`<span class="pill neutral">${role==='driver'?tt('You are driving'):tt('You are a passenger')}</span>`:`<span class="sample-note">${role==='driver'?'Driver':'Passenger'} preview</span>`}</div><div class="detail-driver" ${t.remote?`data-trust="${esc(t.myRole==='driver'?t.passengerId:t.driverId)}" role="button" tabindex="0"`:''}><div class="avatar">${esc(t.myRole==='driver'&&t.remote?initialsOf(t.passengerName):t.initials)}</div><div><strong>${esc(t.myRole==='driver'&&t.remote?t.passengerName:t.driver)}</strong>${verifiedBadge({...t.verification,sample:true})}<p class="tiny muted">${esc(t.car)}${t.remote?'':' · Preview profile'}</p></div></div>${routeJourney(t)}${t.seatPosition&&t.seatPosition!=='any'&&!terminal?`<div class="status-box ${t.gender==='female'?'pink-box':''}"><strong>Your seat: ${t.seatPosition==='front'?'Front, next to the driver':'Back row'}</strong>Assigned by RideAlong women-safety seating rules.</div>`:''}${t.remote&&t.status!=='pending'&&!terminal?liveDriverPanel(t):`${t.status==='pending'?`<div class="status-box warning"><strong>${t.negotiation?.state==='pending'?'Your price offer is waiting.':'Your seat request is waiting.'}</strong>The driver must accept before tracking becomes available. Use the Driver preview below to try the acceptance flow.</div>`:terminal?`<div class="status-box"><strong>${statusLabel(t)}</strong>Location sharing is off. No GPS data was collected in this preview.</div>`:`<div class="status-box"><strong>${visible?'Simulated location is being shared.':allowed?'Location sharing is available.':'Location sharing opens at '+formatTime(t.departure-30*60000)+'.'}</strong>${visible?'Only this device is displaying a sample route.':allowed?'The driver must choose to share their location.':'Confirmed passengers can see the driver only within the 30-minute window and after driver consent.'}</div>`}<div class="tracking-map ${visible?'':'locked'}"><span class="map-label">${visible?'Preview location · simulated':'Your pickup plan'}</span>${art(true,visible)}<div class="map-bottom"><span>${visible?'Sample driver position':'No location is visible'}</span><span class="pill neutral">Not real GPS</span></div></div>`}${t.negotiation?negotiationSummary(t):''}<div class="actions">${t.status==='completed'?`<button class="button" data-action="review">${t.reviews?.[role]?'Edit your review':'Leave a review'}</button>`:''}${role==='driver'&&t.status==='pending'?t.negotiation?.state==='pending'?`<button class="button" data-action="accept-offer">Accept ${money(t.negotiation.proposedPrice)} offer & confirm</button><button class="button light" data-action="decline-offer">Decline price offer</button><button class="button danger" data-action="decline-trip">Decline entire booking</button>`:`<button class="button" data-action="accept-trip">Accept request</button><button class="button light" data-action="decline-trip">Decline booking</button>`:''}${role==='driver'&&allowed&&!t.remote?`<button class="button ${t.sharing?'light':''}" data-action="toggle-sharing">${t.sharing?'Stop sharing':'Start preview sharing'}</button>`:''}${pickupDue(t,role,now)?'<button class="button" data-action="pickup">Confirm pickup</button>':''}${role==='driver'&&t.status==='in_progress'?'<button class="button" data-action="complete-trip">Complete trip</button>':''}${['pending','confirmed'].includes(t.status)?'<button class="button danger" data-action="cancel-trip">Cancel trip</button>':''}</div>${conflict?'<div class="status-box warning"><strong>Pickup needs attention.</strong>One person reported that pickup did not happen. The trip has not been marked as started. Open Help & Support if you need our team.</div>':''}</div><div class="preview-controls"><strong class="tiny">Try both sides of the journey</strong><p>These controls simulate separate users and time on this device. They will not be part of the public app.</p><div class="segmented">${['passenger','driver'].map(v=>`<button data-role="${v}" class="${role===v?'selected':''}">${v==='driver'?'Driver view':'Passenger view'}</button>`).join('')}</div><label class="field"><span>Preview clock</span><select id="preview-clock">${[['actual','Actual time'],['before','45 min before departure'],['window','20 min before departure'],['pickup','Scheduled pickup time']].map(([v,l])=>`<option value="${v}" ${clock===v?'selected':''}>${l}</option>`).join('')}</select></label></div></section><aside>${t.remote?contactCard(t):''}${role==='passenger'?safetyCard(t,now):''}${['confirmed','in_progress'].includes(t.status)||t.status==='pending'?`<div class="side-card share-card"><div class="feature-icon">${icon('share')}</div><h3>Share trip with family</h3><p>Send driver, car and route details on WhatsApp.</p><button class="button wide" data-action="share-trip">${icon('share')} Share trip with family</button></div>`:''}<div class="side-card"><h3>Pickup confirmation</h3><p>Both people confirm separately. A ride starts only when both say yes.</p>${['driver','passenger'].map(v=>`<div class="check-row"><span>${v==='driver'?'Driver':'Passenger'}</span><span class="pill ${t[v+'Pickup']===false?'orange':t[v+'Pickup']==null?'neutral':''}">${t[v+'Pickup']==null?'Not answered':t[v+'Pickup']?'Picked up':'Not picked up'}</span></div>`).join('')}</div>${t.status==='completed'?reviewsPanel(t):''}<div class="side-card"><h3>Your seat request</h3><div class="check-row"><span>${t.status==='pending'?'Listed fare':'Driver’s agreed fare'}</span><strong>${money(t.price*t.seats)}</strong></div><div class="check-row"><span>App-funded discount</span><strong>−${money((t.discountPaise||0)/100)}</strong></div><div class="check-row"><span>Passenger total</span><strong>${money(t.price*t.seats-(t.discountPaise||0)/100)}</strong></div><div class="check-row"><span>Platform fee</span><strong>₹0</strong></div><p>No payment is collected here. This is a product preview.</p></div><div class="side-card"><div class="feature-icon">${icon('shield')}</div><h3>Share for the journey.</h3><p>Sharing requires a confirmed booking and driver consent. It stops when cancelled or completed, with a 12-hour safety cutoff.</p></div></aside></div></div>`}
function safetyCard(t,now){if(t.gender!=='female'||TERMINAL.has(t.status))return '';const on=safetyApplies(t,now),open=openCheck(t),inc=t.safety?.incident&&!t.safety.incident.resolvedAt;return `<div class="side-card safety-card ${inc?'alarm':''}"><div class="flex-between"><h3>🛡️ Women Safety Shield</h3><span class="pill ${on?'pink':'neutral'}">${on?'ON':'Starts at departure'}</span></div>${inc?`<div class="status-box warning"><strong>RideAlong support has been alerted.</strong>Our team will call you. Call 112 if you are in danger.</div>`:open?`<div class="status-box pink-box"><strong>${open.kind==='deviation'?'Your car has left the usual route.':'Safety check: are you safe?'}</strong>Reply before ${formatTime(open.respondBy)} or support will call you.</div><div class="actions"><button class="button" data-action="safe-yes">Yes, I'm safe</button><button class="button danger" data-action="safe-no">No, I need help</button></div>`:`<p>${on?`Next "Are you safe?" check at ${formatTime(nextCheckAt(t))}. You'll also be alerted if the car leaves the route.`:`Every ${SAFETY.checkinMinutes} minutes we'll ask if you're safe, and alert you if the car leaves the route.`}</p>`}<button class="button sos-button wide" data-action="sos">SOS · Emergency help</button>${'Notification' in window&&Notification.permission==='default'?'<button class="subtle-link" data-action="enable-alerts">Turn on safety alerts</button>':''}<div class="preview-controls"><strong class="tiny">Preview controls</strong><div class="actions"><button class="button small light" data-action="sim-check">Simulate check-in</button><button class="button small light" data-action="sim-deviation">Simulate route change</button><button class="button small light" data-action="sim-noreply">Simulate no reply</button></div></div></div>`}
function safetyModal(t){const c=openCheck(t);if(!c)return;openModal(`<div class="safety-modal"><div class="modal-icon">🛡️</div><span class="pill pink">${c.kind==='deviation'?'Route alert':'Safety check'}</span><h2 id="modal-title">${c.kind==='deviation'?'Your car has left the usual route. Are you safe?':'Are you safe?'}</h2><p>${esc(t.from)} → ${esc(t.to)} · ${esc(t.driver)} · ${esc(t.car)}${c.detail?' · '+esc(c.detail):''}</p><button class="button wide big-safe" data-action="safe-yes">Yes, I'm safe</button><button class="button danger wide big-help" data-action="safe-no">No, I need help</button><p class="tiny">No reply by ${formatTime(c.respondBy)} → RideAlong support will call you.</p></div>`);notifyUser(c.kind==='deviation'?'Route alert: are you safe?':'RideAlong safety check: are you safe?')}
let sosTimer=null;
function sosModal(t,reason,link){clearInterval(sosTimer);let left=SAFETY.sosCountdownSeconds;const tel=n=>'tel:'+n.replace(/[^\d+]/g,'');openModal(`<div class="sos-modal"><div class="sos-ring">SOS</div><h2 id="modal-title">${reason==='no_response'?'We could not reach you.':'Help is on the way.'}</h2><p>RideAlong support has your trip, driver and last location, and will call you now.</p><div class="sos-countdown" id="sos-countdown">Calling ${SAFETY.emergencyNumber} in <strong>${left}</strong>…</div><button class="button light wide" data-action="sos-cancel">Cancel auto-call</button><a class="button danger wide sos-call" href="${tel(SAFETY.emergencyNumber)}">📞 Call ${SAFETY.emergencyNumber} now</a>${SAFETY.supportNumber?`<a class="button wide" href="${tel(SAFETY.supportNumber)}">📞 Call RideAlong support</a>`:''}${sosContactButtons(t,link)}<p class="tiny">${tt('Your phone dialer opens for')} ${SAFETY.emergencyNumber}. ${tt('RideAlong support has been alerted.')}</p></div>`);sosTimer=setInterval(()=>{left--;const el=$('#sos-countdown');if(!el){clearInterval(sosTimer);return}if(left<=0){clearInterval(sosTimer);el.innerHTML='Opening dialer…';location.href=tel(SAFETY.emergencyNumber);return}el.innerHTML=`Calling ${SAFETY.emergencyNumber} in <strong>${left}</strong>…`},1000)}
function notifyUser(title){try{if('Notification' in window&&Notification.permission==='granted'&&document.visibilityState!=='visible')new Notification(title,{body:'Tap to open RideAlong.',icon:'icon-192.png',tag:'saath-safety',requireInteraction:true})}catch{}if(navigator.vibrate)navigator.vibrate([300,150,300])}
function saveTrip(next){trips=trips.map(x=>x.id===next.id?next:x);persist()}
function safetyScheduler(){let changed=false;for(const t of trips){if(t.remote)continue;const {trip:next,event}=safetyTick(t,Date.now());if(!event)continue;saveTrip(next);changed=true;if(event==='check'){notifyUser('RideAlong safety check: are you safe?');if(current===next.id&&!$('#modal').open)safetyModal(next)}else if(event==='escalated'){notifyUser('RideAlong support is calling you');if(current===next.id)sosModal(next,'no_response')}}if(changed&&view==='detail'&&!$('#modal').open)render()}
function openModal(html){$('#modal-content').innerHTML=html;translate($('#modal-content'));if(!$('#modal').open)$('#modal').showModal()}
function closeModal(){$('#modal').close()}
let lastFocus;$('#modal').addEventListener('close',()=>{lastFocus?.focus?.()});
function details(id){requestedDiscount=0;const r=rides.find(x=>x.id===id);if(!r)return;lastFocus=document.activeElement;openModal(`<span class="pill">${r.sample?'Fictional sample ride':r.remote?'Live ride':'Local preview listing'}</span><h2 id="modal-title">A seat on your next journey.</h2><p>${dateLabel(r.date)} · ${esc(r.car)}</p>${routeJourney(r)}<div class="detail-driver" ${r.remote?`data-trust="${esc(r.driverId)}" role="button" tabindex="0"`:''}><div class="avatar">${esc(r.initials)}</div><div><strong>${esc(r.driver)}</strong>${verifiedBadge({...r.verification,sample:true})}<p>${r.sample?'Sample profile · ratings are fictional':r.remote?(r.rating?'★ '+r.rating+' rating':'New driver'):'Local profile · not verified'}</p></div></div><div class="detail-facts"><span class="pill neutral">${r.ac?'AC available':'Non-AC'}</span><span class="pill neutral">No smoking</span><span class="pill neutral">${r.seats} seats left</span><span class="pill">${r.bookingMode==='instant'?'Instant booking':'Driver approval'}</span>${r.ladiesOnly?`<span class="pill pink">${icon('women')} Ladies only</span>`:''}</div><p>${esc(r.notes||'Please agree on pickup details before the journey.')}</p>${bookable(r)?seatPanel(r):''}<button class="button ghost small" data-share-ride="${esc(r.id)}">${icon('share')} Share ride</button>${r.sample?'<p class="tiny">No actual driver will receive this request.</p>':r.remote?'':'<p class="tiny">This listing is visible only on this device.</p>'}${r.sample?discountChoices(r):''}${departedMinutes(r)!==null?`<div class="status-box warning"><strong>${tt('This ride has departed.')}</strong>${tt('Booking is closed. If you booked it and are running late, call the driver from My trips.')}</div>`:''}<div class="price-row"><div class="price" id="booking-total">${money(r.price*Number(query.seats))}<small>${query.seats} ${Number(query.seats)===1?'person':'people'} · no platform fee</small></div><button class="button" data-request="${esc(r.id)}" ${!bookable(r)||r.seats<Number(query.seats)||r.departure<=Date.now()||bookingBlocked(r)?'disabled':''}>${r.bookingMode==='instant'?'Book at listed price':'Request '+(Number(query.seats)===1?'a seat':'seats')}</button></div>${bookable(r)?negotiationControls(r):'<p class="tiny">You cannot request a seat on your own ride.</p>'}`)}
function negotiationControls(r){const floor=farePolicy(r.from,r.to)?.min??1;if(r.price<=floor)return '<p class="tiny">This ride is already at the minimum route price.</p>';return `<details class="negotiation-panel"><summary>Ask for a lower price</summary><p>A price offer always goes to the driver, including instant-booking rides.</p><label class="field"><span>Your offer per person (₹)</span><input id="offer-price" type="number" min="${floor}" max="${r.price-1}" step="1" value="${Math.max(floor,r.price-20)}"></label><label class="checkbox"><input id="fallback-consent" type="checkbox"><span>If the driver declines this price, I agree to ${money(r.price)} per person${r.bookingMode==='instant'?' and automatic booking at that price':' and a normal booking request at that price'}. Any selected wallet discount applies separately.</span></label><button class="button light wide" data-negotiate="${r.id}">Send price offer</button><p class="tiny">Fallback is subject to seats still being available. No payment is collected in this preview.</p></details>`}
function negotiationSummary(t){const n=t.negotiation;return `<div class="negotiation-summary"><strong>${n.state==='pending'?'Price offer awaiting driver':n.state==='accepted'?'Your lower price was accepted':'Lower price declined'}</strong><p>Listed: ${money(n.listedPrice)} / person · Offered: ${money(n.proposedPrice)} / person</p>${n.state==='pending'?`<p>If accepted, your total is ${money(n.proposedPrice*t.seats-(t.discountPaise||0)/100)}. At the listed price, your total is ${money(n.listedPrice*t.seats-(t.discountPaise||0)/100)}. These totals include your selected credits.</p>`:''}<p>${n.state==='accepted'?'Booking confirmed at the accepted lower price.':n.state==='pending'?'If declined: '+(t.bookingMode==='instant'?'automatic booking at the original price':'normal driver-approval request at the original price')+'. You agreed to this before sending.':t.bookingMode==='instant'?'Booked at the original price under the agreed fallback.':'Original-price request still needs driver approval.'}</p></div>`}
function mergeRemoteRides(){const me=backend.userId();searchCache=searchCache.map(r=>({...r,mine:!!me&&r.driverId===me}));rides=[...myRemoteRides,...searchCache.filter(x=>!myRemoteRides.some(m=>m.id===x.id))]}
function needSignIn(){
 if(!signedOut())return false;
 accountModal();
 return true;
}

function authError(message){
 authMessage=message;
 const output=$('#modal').open && $('#modal-content #auth-error') || $('#signin-error');
 if(output)output.textContent=tt(message);
 else toast(message);
}

function applyRemoteUser(user){
 const previous=signedInUser?.uid??null;
 const currentId=user?.id??null;
 const changed=previous!==currentId;
 const readyBefore=authReady;
 authReady=true;
 if(changed)authMessage='';
 if(changed){
  ++refreshSequence;
  removeRealtimeListener?.();
  removeRealtimeListener=null;
  trips=[];
  alerts=[];
  myRemoteRides=[];
  prompted.clear();
  closeModal();
 }
 if(!user){
  signedInUser=null;
  if(changed){
   memberProfile={name:'RideAlong member',car:'',capacity:4,ac:true,gender:null};
   searchCache=[];
   popularCache=[];
   query={...query,originPoint:null};
   current=null;
   view='find';
   history.replaceState(null,'',location.pathname+location.search);
   mergeRemoteRides();
   window.scrollTo(0,0);
  }
  if(changed||!readyBefore)render();
  return;
 }

 const name=user.user_metadata?.full_name||user.user_metadata?.name||'RideAlong member';
 signedInUser={uid:user.id,name:changed?name:memberProfile.name||name,email:user.email||null,
  provider:user.app_metadata?.provider||null};
 if(changed||!readyBefore){
  memberProfile={name,car:'',capacity:4,ac:true,gender:null,phone:user.phone||null};
  render();
  removeRealtimeListener=backend.subscribe(onRemoteEvent);
  void refreshRemote();
  void loadRemoteSettings(currentId);
  void openRideLink();
 }
}

async function loadRemoteSettings(owner){
 try{
  const [popular,config]=await Promise.all([backend.popularRoutes(),backend.safetyConfig()]);
  if(backend.userId()!==owner)return;
  popularCache=popular;
  if(config){
   SAFETY.emergencyNumber=config.emergency_number||SAFETY.emergencyNumber;
   SAFETY.supportNumber=config.support_number||null;
   SAFETY.checkinMinutes=config.checkin_minutes;
   SAFETY.responseMinutes=config.response_minutes;
  }
  const routeSection=$('#home-routes');
  if(view==='find'&&routeSection){
   routeSection.innerHTML=homeRouteCards();
   translate(routeSection);
  }
 }catch{/* Login and booking can still work without these extras. */}
}

async function onRemoteEvent(kind,row){
 if(kind==='message'||kind==='message_seen'){
  if($('#chat')&&$('#chat').dataset.booking===row.booking_id)await loadChat();
  void refreshChatSummary();
  return;
 }
 if(kind==='notification'&&row.kind==='message'&&$('#chat')?.dataset.booking===row.booking_id)return;
 if(kind==='notification'&&row.kind==='call'){void incomingCall(row.booking_id);return}
 if(kind==='notification'&&String(row.kind).startsWith('support')){toast(row.title);if(view==='ticket'){void backend.myTickets().then(x=>{supportCache=x;render()})}else if($('#ticket-list')){$('#ticket-list').dataset.loaded='';void loadTickets()}return}
 if(kind==='notification'){
  toast(row.title);
  notifyUser(row.title);
 }
 await refreshRemote();
 if(kind==='safety'){
  const trip=trips.find(item=>item.id===row.booking_id);
  if(trip){
   current=trip.id;
   view='detail';
   render();
   safetyModal(trip);
  }
 }
}

async function refreshRemote(){
 const owner=backend.userId();
 if(!REMOTE||!owner)return;
 const sequence=++refreshSequence;
 const results=await Promise.allSettled([backend.myProfile(),backend.myTrips(),backend.myRides(),backend.myAlerts()]);
 if(owner!==backend.userId()||sequence!==refreshSequence)return;
 const [profile,bookings,offered,routeAlerts]=results;
 if(profile.status==='fulfilled'&&profile.value){
  if(!profile.value.phone)setTimeout(requirePhone,300);
  memberProfile={...memberProfile,...profile.value};
  signedInUser={...signedInUser,name:memberProfile.name};
 }
 if(bookings.status==='fulfilled')trips=bookings.value;
 if(offered.status==='fulfilled')myRemoteRides=offered.value;
 if(routeAlerts.status==='fulfilled')alerts=routeAlerts.value;
 mergeRemoteRides();
 // Leave an in-progress search or publish form in place while background data loads.
 if(['account','trips','detail'].includes(view))render();
 else $('#trip-count').textContent=trips.length?`(${trips.length})`:'';
 const failed=results.find(result=>result.status==='rejected');
 if(failed)toast(failed.reason.message);
}
async function remoteDo(work,ok){try{const out=await work();if(ok)toast(ok);await refreshRemote();return out}catch(e){toast(e.message);return null}}
async function remoteRequest(r,offerPrice,fallbackConsent){if(needSignIn())return;const blocked=bookingBlocked(r);if(blocked){toast(blocked);return}const b=await remoteDo(()=>backend.requestBooking(r.id,Number(query.seats),offerPrice,fallbackConsent));if(!b)return;await remoteSearch();closeModal();current=b.id;view='detail';render();window.scrollTo(0,0);toast(b.status==='confirmed'?'Booking confirmed! Your seat is reserved.':offerPrice?'Price offer sent to the driver.':'Request sent. The driver will respond soon.')}
function requestSeat(id,offerPrice=null,fallbackConsent=false){if(REMOTE&&!memberProfile.phone){requirePhone();return}if(REMOTE){const r=rides.find(x=>x.id===id);if(r)remoteRequest(r,offerPrice,fallbackConsent);return}const r=rides.find(x=>x.id===id);if(!r||!bookable(r)||r.seats<Number(query.seats)||r.departure<=Date.now()){toast('This ride is no longer available.');return}{const blocked=bookingBlocked(r);if(blocked){toast(blocked);return}}const mySeat=canJoin(capacityOf(r),onboardFor(r),{gender:memberProfile.gender,seats:Number(query.seats)}).seat;if(trips.some(t=>t.rideId===id&&!['cancelled','declined'].includes(t.status))){toast('You already have an active request for this ride.');return}try{chooseDiscount(requestedDiscount,availableBalance(ledger,trips),r.price*Number(query.seats)*100)}catch(e){toast(e.message);return}let terms;try{terms=requestTerms(r,Number(query.seats),{offerPrice,fallbackConsent})}catch(err){toast(err.message);return}let t={...r,discountPaise:requestedDiscount,id:uid(),rideId:r.id,gender:memberProfile.gender,seatPosition:mySeat,seats:Number(query.seats),...terms,sharing:false,driverPickup:null,passengerPickup:null,createdAt:Date.now()};if(t.bookingMode==='instant'&&!t.negotiation){try{const index=rides.findIndex(x=>x.id===r.id);const result=confirmListedBooking(t,rides[index]);const nextLedger=debitDiscount(ledger,result.trip);rides[index]=result.ride;ledger=nextLedger;t=result.trip}catch(err){toast(err.message);return}}trips.unshift(t);persist();closeModal();current=t.id;view='detail';role='passenger';clock='actual';render();window.scrollTo(0,0);toast(t.status==='confirmed'?'Instant preview booking confirmed.':t.negotiation?'Price offer sent to Driver preview.':'Preview request saved. Try accepting it in Driver view.');}
function applyTrip(next){trips=trips.map(t=>t.id===next.id?next:t);persist();render()}
function tripAction(action){const t=trips.find(x=>x.id===current);if(!t)return;if(t.remote){const map={'accept-trip':['accept','Booking accepted.'],'accept-offer':['accept_offer','Offer accepted.'],'decline-offer':['decline_offer','Price offer declined.'],'decline-trip':['decline','Booking declined.']};if(map[action]){remoteDo(()=>backend.respondBooking(t.id,map[action][0]),map[action][1]);return}if(action==='complete-trip'){remoteDo(()=>backend.completeBooking(t.id),'Trip completed.');return}if(action==='toggle-sharing'){remoteDo(()=>backend.setSharing(t.rideId,!t.sharing),t.sharing?'Sharing stopped.':'Live location sharing started.');return}}try{if(['accept-trip','accept-offer','decline-offer','decline-trip','complete-trip'].includes(action)&&role!=='driver')throw new Error('Use Driver view for this action.');if(['accept-trip','accept-offer','decline-offer'].includes(action)){const i=rides.findIndex(r=>r.id===t.rideId);if(i<0)throw new Error('Ride no longer available.');const result=action==='accept-offer'?acceptPriceOffer(t,rides[i]):action==='decline-offer'?declinePriceOffer(t,rides[i]):confirmListedBooking(t,rides[i]);ledger=result.trip.status==='confirmed'?debitDiscount(ledger,result.trip):ledger;rides[i]=result.ride;applyTrip(result.trip);toast(result.trip.status==='confirmed'?'Preview booking confirmed at '+money(result.trip.price)+' per person.':'Price offer declined. Original-price booking still needs driver approval.');}else if(action==='toggle-sharing'){if(role!=='driver'||!trackingAllowed(t,nowFor(t)))throw new Error('Sharing is outside the allowed window.');if(t.sharing){applyTrip({...t,sharing:false});toast('Preview sharing stopped.')}else openModal('<div class="modal-icon">'+icon('pin')+'</div><h2 id="modal-title">Share for this journey?</h2><p>This preview will display a simulated driver position. It does not access your GPS or share data with another device.</p><p>In the live app, location permission and a confirmed passenger will be required. Sharing ends when the trip is completed or cancelled.</p><button class="button wide" data-action="consent-sharing">Start preview sharing</button>');}else if(action==='cancel-trip'){openModal('<h2 id="modal-title">Cancel this preview trip?</h2><p>Your seat will be released if the request was accepted. Location sharing will stop.</p><div class="actions"><button class="button danger" data-action="confirm-cancel">Cancel trip</button><button class="button light" data-action="close">Keep trip</button></div>')}else {const move=action==='decline-trip'?'decline':'complete';applyTrip(transition(t,move));toast(move==='decline'?'Request declined.':'Journey completed. Sharing is off.')}}catch(e){toast(e.message)}}
function pickupModal(){const t=trips.find(x=>x.id===current);if(!t||!pickupDue(t,role,nowFor(t)))return;prompted.add(`${t.id}|${role}`);openModal(`<div class="modal-icon">${icon('car')}</div><span class="pill">${role==='driver'?'Driver confirmation':'Passenger confirmation'}</span><h2 id="modal-title">${role==='driver'?'Have you picked up your passenger?':'Has your driver picked you up?'}</h2><p>${role==='driver'?'Confirm whether your passenger is in the car.':'Confirm whether your driver has picked you up.'} The other person answers separately.</p><div class="actions"><button class="button" data-pickup="yes">Yes, picked up</button><button class="button light" data-pickup="no">Not picked up</button></div><p class="tiny">Local preview only. No message is sent.</p>`)}
function reviewsPanel(t){return `<div class="side-card"><h3>Trip reviews</h3>${['passenger','driver'].map(author=>{const review=t.reviews?.[author];return `<div class="review-entry"><strong>${author==='passenger'?'Passenger → driver':'Driver → passenger'}</strong>${review?`<div class="review-stars" aria-label="${review.rating} out of 5">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</div><p>${esc(review.comment||'No written comment.')}</p>${review.edited?'<span class="tiny muted">Edited</span>':''}`:'<p>No review yet.</p>'}</div>`}).join('')}<p class="tiny">You can edit only the review you wrote in the selected preview role.</p></div>`}
function reviewModal(){const t=trips.find(x=>x.id===current);if(!t||t.status!=='completed')return;prompted.add(`${t.id}|review|${role}`);const review=t.reviews?.[role];openModal(`<div class="modal-icon">☆</div><span class="pill">${role==='driver'?'Review your passenger':'Review your driver'}</span><h2 id="modal-title">${review?'Edit your review':'How was your ride?'}</h2><p>Your feedback helps people choose a ride.</p><form id="review-form"><fieldset class="star-picker"><legend>Choose a rating</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="rating" value="${n}" required ${review?.rating===n?'checked':''}><span>${n} ★</span></label>`).join('')}</fieldset><label class="field"><span>Your comment (optional)</span><textarea name="comment" maxlength="500" rows="3" placeholder="What went well? What could be better?">${esc(review?.comment||'')}</textarea></label><p id="review-error" role="alert"></p><button class="button wide" type="submit">Save review</button></form><p class="tiny">Local preview feedback. You can edit your own review later.</p>`)}
function checkPrompt(){if(view!=='detail'||$('#modal').open)return;const t=trips.find(x=>x.id===current);if(t&&t.status==='completed'&&!t.reviews?.[role]&&!prompted.has(`${t.id}|review|${role}`)){reviewModal();return}if(t&&pickupDue(t,role,nowFor(t))&&!prompted.has(`${t.id}|${role}`))pickupModal()}
function discountChoices(ride){const available=availableBalance(ledger,trips),fare=ride.price*Number(query.seats)*100;const opts=[0,...new Set([Math.min(1000,available,fare-100),Math.min(2000,available,fare-100)].filter(v=>v>0))];return `<div class="wallet-use"><strong>Use your demo credits</strong><p>${money(available/100)} available · maximum ₹20 per ride. The driver keeps the agreed fare.</p><div class="price-presets">${opts.map(v=>`<button class="chip ${v===0?'selected':''}" data-discount="${v}" data-booking-ride="${esc(ride.id)}">${v?'Use '+money(v/100):'No discount'}</button>`).join('')}</div></div>`}
function completedTrips(){return trips.filter(t=>t.status==='completed').sort((a,b)=>(a.completedAt||a.createdAt)-(b.completedAt||b.createdAt))}
function walletView(){const balance=walletBalance(ledger),completed=completedTrips(),remaining=Math.max(0,10-completed.length);return `<div class="shell"><div class="page-head"><div class="eyebrow">${icon('people')} A little help for your next ride</div><h1>Your rewards wallet.</h1><p>Demo credits for future ride discounts. These cannot be withdrawn.</p></div><div class="wallet-layout"><section><div class="wallet-balance"><span>Demo credit balance</span><strong>${money(balance/100)}</strong><p>${money(availableBalance(ledger,trips)/100)} available · ${remaining} promotional rides remaining</p></div><div class="side-card" style="margin-top:20px"><h2>10% cashback, up to ₹20</h2><p>For your first 10 completed rides in our app. Submit one eligible Uber, Ola or Rapido receipt for the ride you took to reach your pickup point.</p><div class="offer-rules"><span>1 receipt per completed ride</span><span>Up to ₹20 earned per receipt</span><span>Up to ₹20 used on the next ride</span><span>Credit only after approval</span></div><button class="button wide" data-action="receipt" ${completed.slice(0,10).some(t=>!receipts.some(r=>r.bookingId===t.id&&r.status!=='rejected'))?'':'disabled'}>Submit a pickup-travel receipt</button>${completed.length?'':'<p>Complete a preview trip to try the receipt flow.</p>'}<p>Example: an eligible ₹100 ride receipt earns ₹10; ₹300 earns the maximum ₹20.</p><p class="tiny">Not affiliated with Uber, Ola or Rapido. The promotion, providers and amounts are configurable examples. No real money or documents are sent in this preview.</p></div><div class="side-card"><h3>Receipt requests</h3>${receipts.length?receipts.map(r=>`<div class="receipt-row"><div><strong>${esc(r.provider)} · ${money(r.paidPaise/100)}</strong><p>${esc(r.status==='approved'?'Approved · demo credit added':r.status==='rejected'?'Rejected · no credit':'Pending review')}</p></div><span class="pill ${r.status==='pending'?'orange':'neutral'}">${r.status==='approved'?'+'+money(cashbackPaise(r.paidPaise)/100):esc(r.status)}</span>${r.status==='pending'?`<div class="preview-controls full"><strong class="tiny">Review simulation only</strong><p>Only an authorised server reviewer can approve real receipts. These controls create fictional demo credit.</p><div class="actions"><button class="button small" data-approve-receipt="${r.id}">Simulate approval</button><button class="button small light" data-reject-receipt="${r.id}">Simulate rejection</button></div></div>`:''}</div>`).join(''):'<p>No receipt requests yet.</p>'}</div><div class="side-card"><h3>Wallet activity</h3>${ledger.length?ledger.slice().reverse().map(e=>`<div class="check-row"><span>${e.type==='reward'?'Approved receipt reward':e.type==='discount'?'Ride discount':'Cancelled ride refund'}</span><strong>${e.amountPaise>=0?'+':'−'}${money(Math.abs(e.amountPaise)/100)}</strong></div>`).join(''):'<p>Rewards and discounts will appear here.</p>'}</div></section><aside><div class="side-card"><h3>Clear offer. Clear limits.</h3><p>The 10% headline always includes the ₹20 cap. Only the first 10 completed app rides qualify. Cancelled rides do not count.</p><p>One approved receipt per eligible ride. Duplicate receipts earn nothing. Credits are reserved when requested and restored if an accepted ride is cancelled.</p></div><div class="demo-notice">This is a simulated wallet, not a bank account or payment service. A funded backend, real receipt verification and final offer terms are required before launch.</div></aside></div></div>`}
function receiptModal(){const completed=completedTrips().slice(0,10).filter(t=>!receipts.some(r=>r.bookingId===t.id&&r.status!=='rejected'));if(!completed.length){toast('No eligible completed ride is available.');return}openModal(`<h2 id="modal-title">10% cashback, up to ₹20</h2><p>Upload a fictional receipt for this preview. Never upload a real receipt containing private details here.</p><form id="receipt-form"><div class="form-grid"><label class="field full"><span>Your completed app ride</span><select name="bookingId">${completed.map(t=>`<option value="${t.id}">${esc(t.from)} to ${esc(t.to)} · ${dateLabel(t.date)}</option>`).join('')}</select></label><label class="field"><span>Receipt from</span><select name="provider"><option>Uber</option><option>Ola</option><option>Rapido</option></select></label><label class="field"><span>Amount paid (₹)</span><input name="paid" type="number" min="1" max="10000" step=".01" required></label><label class="field full"><span>External ride / receipt number</span><input name="reference" maxlength="80" required placeholder="Use a fictional reference"></label><label class="field full"><span>Receipt image or PDF (optional in demo)</span><input name="receipt" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label></div><p class="tiny">Files stay in memory and are not uploaded or saved. Only a fingerprint is kept locally for duplicate detection. Real approval must verify the provider, ride, amount, date and pickup eligibility.</p><label class="checkbox"><input type="checkbox" required><span>I am using fictional preview data. I understand the offer is 10% up to ₹20, one approved receipt per ride, for the first 10 completed rides.</span></label><p id="receipt-error" class="form-error" role="alert"></p><button class="button wide" type="submit">Submit for demo review</button></form>`)}
async function submitReceipt(form){try{const f=new FormData(form),bookingId=f.get('bookingId'),t=trips.find(t=>t.id===bookingId);const eligible=completedTrips().slice(0,10);const completedRideNumber=eligible.findIndex(t=>t.id===bookingId)+1;if(!t||t.status!=='completed'||!completedRideNumber)throw new Error('This ride is not eligible.');if(receipts.some(r=>r.bookingId===bookingId&&r.status!=='rejected'))throw new Error('This ride already has a receipt request.');const provider=f.get('provider'),reference=String(f.get('reference')).trim();if(!reference)throw new Error('Enter a fictional receipt number.');const paidPaise=Math.round(Number(f.get('paid'))*100);if(!Number.isSafeInteger(paidPaise)||paidPaise<100||paidPaise>1000000)throw new Error('Enter a valid paid amount.');const receiptKey=provider.toLowerCase()+'|'+reference.toLowerCase().replace(/\s/g,'');const file=f.get('receipt');let fingerprint;if(file&&file.size){if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))throw new Error('Choose a JPG, PNG, WebP or PDF under 5 MB.');const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());fingerprint=[...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('')}else fingerprint='demo|'+receiptKey;if(receipts.some(r=>(r.receiptKey===receiptKey||r.fingerprint===fingerprint)&&r.status!=='rejected'))throw new Error('This receipt has already been submitted.');receipts.unshift({id:uid(),provider,receiptKey,bookingId,paidPaise,fingerprint,status:'pending',bookingCompleted:true,completedRideNumber,createdAt:Date.now()});persist();closeModal();navigate('wallet');toast('Receipt saved for simulated review. No credit added yet.')}catch(err){$('#receipt-error').textContent=err.message}}
function reviewReceipt(id,approve){const r=receipts.find(r=>r.id===id);if(!r||r.status!=='pending')return;try{if(approve){const eligible=completedTrips().slice(0,10);const index=eligible.findIndex(t=>t.id===r.bookingId);ledger=approveReceipt(ledger,{...r,bookingCompleted:index>=0,completedRideNumber:index+1});r.status='approved'}else r.status='rejected';persist();render();toast(approve?'Demo credit added once.':'Receipt rejected. No credit added.')}catch(err){toast(err.message)}}
function openLocationDisclosure(){
 if(searchPending)return;
 openModal(`<div class="modal-icon">${icon('pin')}</div>
  <h2 id="modal-title">Use your current location?</h2>
  <p>RideAlong uses your approximate location to suggest a pickup city and find nearby rides. You can also enter your city manually.</p>
  <p>We use coordinates for this search and do not save them in RideAlong.</p>
  <button class="button wide" data-action="allow-location">Use location for this search</button>
  <button class="button light wide" data-action="close">Enter city myself</button>`);
}

async function useCurrentLocation(){
 closeModal();
 toast('Finding your nearby city…');
 const owner=backend.userId();
 try{
  let position;
  if(window.Capacitor?.isNativePlatform?.()){
   const native=await import('./native-location.js');
   position=await native.currentPosition();
  }else{
   if(!navigator.geolocation)throw new Error('Location is unavailable. Please enter your city.');
   position=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:false,timeout:15000,maximumAge:60000}));
  }
  const form=$('#search-form');
  if(!form||view!=='find'||backend.userId()!==owner)return;
  const point={lat:position.coords.latitude,lng:position.coords.longitude};
  const near=closestCity(point);
  if(!near)throw new Error('We could not match a nearby city. Please enter it yourself.');
  const city=near.city[0].toUpperCase()+near.city.slice(1);
  query={...readSearchForm(form),from:city,originPoint:point,nearby:true};
  form.elements.from.value=city;
  form.elements.nearby.checked=true;
  toast('Pickup city set from your location.');
 }catch(err){
  if(view==='find'&&backend.userId()===owner){
   toast(err.code===1?'Location permission was denied. You can enter your city instead.':err.message||'Unable to get location. Please enter your city.');
  }
 }
}

function requirePhone(){
 if(!REMOTE||memberProfile.phone||signedOut()||$('#modal').open)return;
 profileModal();
 const f=$('#profile-form');
 if(f)f.insertAdjacentHTML('afterbegin',`<div class="status-box warning"><strong>${tt('Add your mobile number to continue')}</strong>${tt('Drivers and passengers need it to reach each other on the day of the ride.')}${memberProfile.gender==='female'?' 🔒 '+tt('Your number is never shown to anyone. Calls with you always happen privately inside the app.'):''}</div>`);
}
function profileModal(){
 const user=signedInUser;
 const gender={female:'Woman',male:'Man',other:'Other'}[memberProfile.gender];
 openModal(`<h2 id="modal-title">Personal details</h2>
  <form id="profile-form">
   <div class="form-grid">
    <label class="field full"><span>Your name</span><input name="name" autocomplete="name" value="${esc(memberProfile.name)}" maxlength="60" required></label>
    ${user?.email?`<div class="personal-contact full"><span>Email</span><strong data-no-tr>${esc(user.email)}</strong></div>`:''}
    <label class="field full"><span>Mobile number${REMOTE?' *':''}</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="98765 43210" value="${esc((memberProfile.phone||'').replace(/^\+91/,''))}" maxlength="16" ${REMOTE?'required':''}></label>
    ${REMOTE&&gender?`<div class="personal-contact full"><span>Gender</span><strong>${gender}</strong></div>`:
     `<label class="field full"><span>Gender (optional)</span><select name="gender">
       <option value="">Choose later</option>
       ${[['female','Woman'],['male','Man'],['other','Other']].map(([value,label])=>`<option value="${value}" ${memberProfile.gender===value?'selected':''}>${label}</option>`).join('')}
      </select></label>`}
   </div>
   <p class="tiny">Your number is shared only with the driver or passenger of a confirmed booking, so you can call each other.</p>
   <p class="tiny">Gender is used for seating rules. You can provide it when you book.</p>
   <p id="profile-error" class="form-error" role="alert"></p>
   <button class="button wide" type="submit">Save changes</button>
  </form>`);
}

async function savePersonalDetails(form){
 const fields=new FormData(form);
 const name=String(fields.get('name')||'').trim();
 const gender=fields.get('gender');
 const error=$('#profile-error');
 if(!name){
  error.textContent=tt('Enter your name.');
  return;
 }
 const patch={name};
 const rawPhone=String(fields.get('phone')||'').replace(/[\s-]/g,'');
 if(rawPhone||REMOTE){
  const phone=/^[6-9]\d{9}$/.test(rawPhone)?'+91'+rawPhone:rawPhone;
  if(!/^\+[1-9]\d{9,14}$/.test(phone)){error.textContent=tt('Enter a valid 10-digit mobile number.');return}
  patch.phone=phone;
 }
 if(['female','male','other'].includes(gender))patch.gender=gender;
 const submit=form.querySelector('[type="submit"]');
 submit.disabled=true;
 try{
  const owner=backend.userId();
  if(REMOTE)await backend.saveProfile(patch);
  if(REMOTE&&owner!==backend.userId())return;
  memberProfile={...memberProfile,...patch};
  if(signedInUser)signedInUser={...signedInUser,name};
  if(!REMOTE)persist();
  closeModal();
  render();
  toast('Profile saved.');
 }catch(err){
  error.textContent=tt(err.message);
 }finally{
  submit.disabled=false;
 }
}
function alertsPanel(){return `<div class="alerts-panel"><h3>${icon('bell')} Your ride alerts</h3>${alerts.length?alerts.map(a=>`<div class="check-row"><span>${esc(a.from)} → ${esc(a.to)}${a.date?' · '+dateLabel(a.date):''}</span><button class="subtle-link" data-remove-alert="${esc(a.id)}">Remove</button></div>`).join(''):'<p class="tiny">No alerts yet. Search a route and tap "Get ride alerts".</p>'}</div>`}
function accountModal(){
 if(signedOut()){
  closeModal();
  render();
  $('#signin-title')?.scrollIntoView({block:'center'});
 }else{
  closeModal();
  navigate('account');
 }
}

function languageModal(){
 openModal(`<h2 id="modal-title">Language</h2>
  <div class="lang-row"><div class="segmented" data-no-tr>
   <button data-lang="en" aria-pressed="${getLang()==='en'}">English</button>
   <button data-lang="hi" aria-pressed="${getLang()==='hi'}">हिंदी</button>
  </div></div>`);
}

async function signOut(){
 try{
  await signOutUser();
  if(REMOTE)applyRemoteUser(null);
  else{
   signedInUser=null;
   render();
  }
  toast('Signed out.');
 }catch(err){
  toast(err.message);
 }
}
async function runSocial(provider){
 const button=$(`[data-action="auth-${provider}"]`);
 if(button?.disabled)return;
 if(button)button.disabled=true;
 try{
  const user=await socialSignIn(provider);
  if(!REMOTE&&user)afterSignIn(user);
 }catch(err){
  authError(err.message);
 }finally{
  if(button)button.disabled=false;
 }
}
let emailForCode='';
let emailResendAt=0;
const EMAIL_RESEND_DELAY=60_000;
function emailModal(){
 openModal(`<div class="modal-icon" aria-hidden="true">✉</div>
  <h2 id="modal-title">Sign in with email</h2>
  <p>We'll email you a 6-digit sign-in code.</p>
  <form id="email-address-form">
   <label class="field"><span>Email address</span><input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" placeholder="you@example.com" maxlength="120" value="${esc(emailForCode)}" required></label>
   <p id="auth-error" class="form-error" role="alert"></p>
   <button class="button wide" type="submit">Send code</button>
  </form>`);
 $('#email-address-form input').focus();
}
function emailCodeModal(){
 openModal(`<div class="modal-icon" aria-hidden="true">✉</div>
  <h2 id="modal-title">Enter your code</h2>
  <p class="email-code-address">${tt('We sent a code to')} <strong>${esc(emailForCode)}</strong></p>
  <form id="email-code-form">
   <label class="field"><span>6-digit code</span><input class="email-code-input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" aria-describedby="email-code-help" required></label>
   <p id="auth-error" class="form-error" role="alert"></p>
   <button class="button wide" type="submit">Verify &amp; sign in</button>
   <p id="email-code-help" class="tiny">Check your spam folder if the code hasn't arrived.</p>
   <div class="email-code-actions">
    <button class="subtle-link" type="button" data-action="email-resend">Resend code</button>
    <button class="subtle-link" type="button" data-action="auth-email">Change email</button>
   </div>
  </form>`);
 const resend=$('[data-action="email-resend"]');
 const delay=emailResendAt-Date.now();
 if(delay>0){
  resend.disabled=true;
  resend.textContent=tt('Resend in 1 minute');
  setTimeout(()=>{
   resend.disabled=false;
   resend.textContent=tt('Resend code');
  },delay);
 }
 $('#email-code-form input').focus();
}
async function emailSend(form){
 const resending=form.id==='email-code-form';
 const submit=form.querySelector('[type="submit"]');
 const button=resending?form.querySelector('[data-action="email-resend"]'):submit;
 if(button.disabled||submit.disabled)return;
 const email=resending?emailForCode:new FormData(form).get('email').trim().toLowerCase();
 if(!resending&&email===emailForCode&&emailResendAt>Date.now()){
  emailCodeModal();
  return;
 }
 const error=form.querySelector('#auth-error');
 error.textContent='';
 button.disabled=true;
 submit.disabled=true;
 button.textContent=tt('Sending…');
 try{
  const sentTo=await sendEmailCode(email);
  if(!form.isConnected||!$('#modal').open)return;
  emailForCode=sentTo;
  emailResendAt=Date.now()+EMAIL_RESEND_DELAY;
  emailCodeModal();
 }catch(err){
  error.textContent=err.code==='email_address_not_authorized'||/email address not authori[sz]ed/i.test(err.message)
   ?tt('Email sign-in is unavailable for this address. Try Google sign-in.')
   :/rate|security purposes|seconds/i.test(err.message)?tt('Please wait a minute before requesting another code.'):err.message;
 }finally{
  button.disabled=false;
  submit.disabled=false;
  button.textContent=tt(resending?'Resend code':'Send code');
 }
}
async function emailVerify(form){
 const button=form.querySelector('[type="submit"]');
 if(button.disabled)return;
 const error=form.querySelector('#auth-error');
 error.textContent='';
 button.disabled=true;
 button.textContent=tt('Verifying…');
 try{
  const user=await confirmEmailCode(emailForCode,new FormData(form).get('code'));
  emailResendAt=0;
  afterSignIn(user);
 }catch(err){
  error.textContent=/expired|invalid/i.test(err.message)?tt('That code is wrong or expired. Check the code or request a new one.'):err.message;
 }finally{
  button.disabled=false;
  button.textContent=tt('Verify & sign in');
 }
}
function afterSignIn(user){
 if(REMOTE){
  closeModal();
  applyRemoteUser(backend.currentUser());
 }else{
  signedInUser=user;
  accountModal();
 }
 toast('Signed in.');
}
function phoneModal(){openModal(`<div class="modal-icon">☎</div><h2 id="modal-title">Sign in with your mobile</h2><p>We will send a code to confirm your number.</p><label class="field"><span>Mobile number with country code</span><input id="auth-phone" type="tel" autocomplete="tel" placeholder="+91 98765 43210" maxlength="17" ${authConfigured()?'':'disabled'}></label><div id="recaptcha-container"></div><p class="tiny">When connected, your number is sent to Google Firebase for authentication and abuse prevention. SMS charges may apply.</p>${authConfigured()?'':'<p class="auth-setup-note">OTP is not connected in this preview. Do not enter a real number.</p>'}<p id="auth-error" class="form-error" role="alert"></p><button class="button wide" data-action="phone-otp" ${authConfigured()?'':'disabled'}>Send code</button>`)}
async function phoneOtp(){try{await sendPhoneOtp($('#auth-phone').value.replace(/\s/g,''));openModal('<h2 id="modal-title">Enter your code</h2><p>Check the SMS sent to your number.</p><form id="otp-form"><label class="field"><span>6-digit code</span><input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label><p id="auth-error" class="form-error" role="alert"></p><button class="button wide" type="submit">Verify number</button></form>')}catch(err){$('#auth-error').textContent=err.message}}
function verificationModal(){
 if(REMOTE){void remoteVerificationModal();return;}
 const status=verificationStatus(demoVerification);openModal(`<div class="modal-icon">${icon('shield')}</div><h2 id="modal-title">Driver verification</h2><p>You can publish a ride without the badge. To show Verified driver, both checks must be approved.</p><div class="verification-row"><div>${icon('car')}<strong>Driving licence</strong></div><span class="pill ${demoVerification.licence==='approved'?'':'neutral'}">${demoVerification.licence==='approved'?'Approved · Demo':'Not verified'}</span></div><div class="verification-row"><div>${icon('shield')}<strong>Aadhaar</strong></div><span class="pill ${demoVerification.aadhaar==='approved'?'':'neutral'}">${demoVerification.aadhaar==='approved'?'Approved · Demo':'Not verified'}</span></div><div class="status-box"><strong>${status==='verified'?'Verified badge preview':'Your account is not verified'}</strong>${status==='verified'?'Both sample checks are approved. New local listings will show a clearly labelled demo badge.':'Signing in does not verify your documents.'}</div><p>No documents are collected here. Real verification and secure review are not connected.</p><div class="preview-controls"><strong class="tiny">Preview controls only</strong><p>Try the badge states using fictional checks. This is not identity verification.</p><div class="actions"><button class="button small" data-action="demo-verified">Try approved checks</button><button class="button small light" data-action="demo-unverified">Try unverified</button></div></div>`)}
function handleAction(action){const t=trips.find(x=>x.id===current);switch(action){case'publish-next':publishMove(1);break;case'publish-back':publishMove(-1);break;case'listen':{if(!('speechSynthesis' in window)){toast('Spoken help is not supported on this device.');break}const entry=SPEECH[view==='results'?'find':view]||SPEECH.trips;const text=entry[getLang()];speechSynthesis.cancel();const speech=new SpeechSynthesisUtterance(text);speech.lang=getLang()==='hi'?'hi-IN':'en-IN';speech.rate=.85;speech.onerror=()=>toast('Spoken help is unavailable. Please use the on-screen instructions.');speechSynthesis.speak(speech);break}case'close':closeModal();break;case'safe-yes':case'safe-no':if(t&&t.remote){const c=openCheck(t);closeModal();if(!c)break;const safe=action==='safe-yes';remoteDo(()=>backend.respondSafetyCheck(c.id,safe),safe?'Thanks. We will check again soon.':null).then(()=>{if(!safe){const nt=trips.find(x=>x.id===t.id)||t;sosModal(nt,'passenger_unsafe')}});break}if(t){const c=openCheck(t);if(!c){closeModal();break}const next=respondCheck(t,c.id,action==='safe-yes');saveTrip(next);if(action==='safe-yes'){closeModal();render();toast('Thanks. We will check again in '+SAFETY.checkinMinutes+' minutes.')}else{render();sosModal(next,'passenger_unsafe')}}break;case'sos':if(t&&t.remote){sosModal(t,'sos');remoteDo(()=>backend.triggerSos(t.id));break}if(t){const next=triggerSos(t);saveTrip(next);render();sosModal(next,'sos')}break;case'sos-cancel':clearInterval(sosTimer);{const el=$('#sos-countdown');if(el)el.textContent='Auto-call cancelled. Support has still been alerted.'}break;case'enable-alerts':Notification.requestPermission().then(()=>render());break;case'sim-check':case'sim-deviation':if(t){const next=addCheck(t,action==='sim-deviation'?'deviation':'periodic',Date.now(),action==='sim-deviation'?'14.2 km off route (simulated)':'');if(next===t){toast('Reply to the open safety check first.');break}saveTrip(next);render();safetyModal(next)}break;case'sim-noreply':if(t){let next=openCheck(t)?t:addCheck(t,'periodic');const c=openCheck(next);next={...next,safety:{...next.safety,checks:next.safety.checks.map(x=>x.id===c.id?{...x,respondBy:Date.now()-1}:x)}};const r=safetyTick(next,Date.now());saveTrip(r.trip);render();if(r.event==='escalated')sosModal(r.trip,'no_response')}break;case'lang-toggle':setLang(getLang()==='hi'?'en':'hi');location.reload();break;case'alert-route':if(REMOTE){if(needSignIn())break;remoteDo(()=>backend.addAlert({from:query.from,to:query.to}),'Alert saved. We will notify you about new rides on '+query.from+' → '+query.to+'.');break}try{alerts=addAlert(alerts,{from:query.from,to:query.to,date:null});persist();toast('Alert saved. You will hear about new rides on '+query.from+' → '+query.to+'.')}catch(e){toast(e.message)}break;case'share-trip':if(t)share({title:'My RideAlong trip',text:tripShareText(t)});break;case'invite-whatsapp':share({title:'Join me on RideAlong',text:inviteText(inviteCode()),url:appUrl('find')});break;case'copy-invite':copyText(inviteCode()).then(ok=>toast(ok?'Invite code copied.':'Copy not available. Your code is '+inviteCode()));break;case'install-app':if(installPrompt){installPrompt.prompt();installPrompt.userChoice.finally(()=>{installPrompt=null;render()})}break;case'dismiss-install':installDismissed=true;render();break;case'swap':{
 const from=$('#from'),to=$('#to');
 if(from&&to){[from.value,to.value]=[to.value,from.value];query.originPoint=null;}
 break;
}case'profile':accountModal();break;
case'invite-options':openModal(`<h2 id="modal-title">Invite friends</h2>
 <div class="invite-code small"><span>Your invite code</span><strong data-no-tr>${esc(inviteCode())}</strong></div>
 <div class="actions"><button class="button" data-action="invite-whatsapp">${icon('share')} Invite on WhatsApp</button>
 <button class="button light" data-action="copy-invite">Copy code</button></div>`);break;
case'manage-alerts':openModal(`<div id="modal-title">${alertsPanel()}</div>`);break;
case'account-language':languageModal();break;
case'edit-profile':profileModal();break;case'auth-google':case'auth-facebook':runSocial(action==='auth-google'?'google':'facebook');break;case'auth-phone':phoneModal();break;case'auth-email':emailModal();break;case'email-resend':void emailSend($('#email-code-form'));break;case'phone-otp':phoneOtp();break;case'verification':verificationModal();break;case'demo-verified':demoVerification={licence:'approved',aadhaar:'approved'};verificationModal();break;case'demo-unverified':demoVerification={licence:'missing',aadhaar:'missing'};verificationModal();break;case'review':reviewModal();break;case'location':openLocationDisclosure();break;case'allow-location':useCurrentLocation();break;case'receipt':receiptModal();break;case'wallet':closeModal();navigate('wallet');break;case'signout':void signOut();break;case'reset-confirm':openModal('<h2 id="modal-title">Reset your preview?</h2><p>This removes locally saved trips and listings from this browser only.</p><button class="button danger wide" data-action="reset-data">Reset demo data</button>');break;case'reset-data':rides=seeds.map(r=>({...r}));trips=[];ledger=[];receipts=[];alerts=[];persist();closeModal();navigate('find');toast('Preview reset.');break;case'about':openModal('<h2 id="modal-title">A first look at a shared journey.</h2><p>RideAlong is a working title, not a cleared brand. This is an ad-free, browser-local product prototype with sample profiles and simulated tracking.</p><p>No real bookings, payments, background tracking, OTP or emergency support are connected. Real launch needs a shared backend, identity checks, permission-based location, support and Android release testing.</p><p>There are no ad SDKs or analytics trackers in this version. Fonts load from Google Fonts.</p>');break;case'safety':openModal(`<div class="modal-icon">${icon('shield')}</div><h2 id="modal-title">A clear plan, from seat to street.</h2><ol class="safety-list"><li>Search by route, departure date and available seats.</li><li>Request a seat. The driver must accept.</li><li>Driver sharing opens 30 minutes before departure, with consent.</li><li>Both people confirm pickup separately at departure time.</li><li>Complete or cancel the journey to stop sharing.</li></ol><p>This prototype uses fictional rides and local data. No real safety or emergency service is available.</p>`);break;case'pickup':pickupModal();break;case'consent-sharing':if(t&&role==='driver'&&trackingAllowed(t,nowFor(t))){closeModal();applyTrip({...t,sharing:true});toast('Simulated location sharing started.')}else toast('Sharing is no longer available.');break;case'confirm-cancel':if(t&&t.remote){closeModal();remoteDo(()=>backend.cancelBooking(t.id),'Trip cancelled.');break}if(t){const next=transition(t,'cancel');if(t.status==='confirmed'){const i=rides.findIndex(r=>r.id===t.rideId);if(i>=0)rides[i]={...rides[i],seats:rides[i].seats+t.seats}}ledger=refundDiscount(ledger,t);closeModal();applyTrip(next);toast('Trip cancelled. Sharing is off.')}break;default:tripAction(action)}}
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-ride],[data-trip],[data-route]');if(!b)return;if(b.dataset.shareRide){e.stopPropagation();const r=rides.find(x=>x.id===b.dataset.shareRide);if(r)share({title:'RideAlong ride: '+r.from+' → '+r.to,text:rideShareText(r),url:appUrl('ride='+r.id)});return}if(b.dataset.setGender){if(REMOTE){if(needSignIn())return;const ref=b.dataset.rideRef;remoteDo(()=>backend.saveProfile({gender:b.dataset.setGender}),'Seating details saved.').then(()=>details(ref));return}memberProfile={...memberProfile,gender:b.dataset.setGender};persist();details(b.dataset.rideRef);return}if(b.dataset.removeAlert){if(REMOTE){remoteDo(()=>backend.removeAlert(b.dataset.removeAlert)).then(()=>handleAction('manage-alerts'));return}alerts=removeAlert(alerts,b.dataset.removeAlert);persist();handleAction('manage-alerts');return}if(b.dataset.lang){if(b.dataset.lang!==getLang()){setLang(b.dataset.lang);location.reload()}return}if(b.dataset.discount){requestedDiscount=Number(b.dataset.discount);const ride=rides.find(r=>r.id===b.dataset.bookingRide);try{chooseDiscount(requestedDiscount,availableBalance(ledger,trips),ride.price*Number(query.seats)*100);const amount=ride.price*Number(query.seats)-requestedDiscount/100;$('#booking-total').innerHTML=money(amount)+'<small>Passenger total · app funds discount</small>';document.querySelectorAll('[data-discount]').forEach(el=>el.classList.toggle('selected',el===b))}catch(err){requestedDiscount=0;toast(err.message)}return}if(b.dataset.approveReceipt){reviewReceipt(b.dataset.approveReceipt,true);return}if(b.dataset.rejectReceipt){reviewReceipt(b.dataset.rejectReceipt,false);return}if(b.dataset.adjust){$('#price-adjust').value=b.dataset.adjust;updatePricePanel();return}if(b.dataset.date){
 const date=$('#date');
 if(date)date.value=b.dataset.date==='today'?localDate():day;
 updateDateSelection();
 return;
}if(b.dataset.view){navigate(b.dataset.view);return}if(b.dataset.action){handleAction(b.dataset.action);return}if(b.dataset.ride){details(b.dataset.ride);return}if(b.dataset.request){requestSeat(b.dataset.request);return}if(b.dataset.negotiate){const amount=Number($('#offer-price').value),consent=$('#fallback-consent').checked;requestSeat(b.dataset.negotiate,amount,consent);return}if(b.dataset.route){
 if(searchPending)return;
 const [from,to]=b.dataset.route.split('|');
 const form=$('#search-form');
 query={...(form?readSearchForm(form):query),from,to,originPoint:null,filter:'all'};
 if(form){form.elements.from.value=from;form.elements.to.value=to;}
 void showResults();
 return;
}if(b.dataset.filter){query.filter=b.dataset.filter;render();return}if(b.dataset.tab){tab=b.dataset.tab;render();return}if(b.dataset.trip){current=b.dataset.trip;view='detail';role='passenger';clock='actual';render();window.scrollTo(0,0);return}if(b.dataset.role){role=b.dataset.role;render();return}if(b.dataset.pickup&&current){const t=trips.find(x=>x.id===current);if(t?.remote){closeModal();remoteDo(()=>backend.answerPickup(t.id,b.dataset.pickup==='yes'),'Your pickup answer is saved.');return}try{const next=answerPickup(t,role,b.dataset.pickup==='yes',nowFor(t));closeModal();applyTrip(next);toast('Your pickup answer is saved.')}catch(err){toast(err.message)}}});
document.addEventListener('keydown',e=>{if(e.target.closest('button'))return;const card=e.target.closest('[data-ride]');if(card&&['Enter',' '].includes(e.key)){e.preventDefault();details(card.dataset.ride)}});
document.addEventListener('input',e=>{if(e.target.id==='price-adjust')updatePricePanel()});
document.addEventListener('change',e=>{if(e.target.id==='date')updateDateSelection();if(e.target.closest('#publish-form')&&['from','to'].includes(e.target.name))updatePricePanel();if(e.target.id==='sort'){query.sort=e.target.value;render()}if(e.target.id==='preview-clock'){clock=e.target.value;render()}});
document.addEventListener('submit',e=>{if(e.target.id==='profile-form'){e.preventDefault();void savePersonalDetails(e.target);return}if(e.target.id==='receipt-form'){e.preventDefault();submitReceipt(e.target);return}if(e.target.id==='review-form'){e.preventDefault();const f=new FormData(e.target),t=trips.find(x=>x.id===current);if(t?.remote){closeModal();remoteDo(()=>backend.leaveReview(t.id,Number(f.get('rating')),String(f.get('comment')||'')),'Your review is saved.');return}try{const updated=saveReview(t,role,Number(f.get('rating')),f.get('comment'));closeModal();applyTrip(updated);toast('Your review is saved. You can edit it later.')}catch(err){$('#review-error').textContent=err.message}return}if(e.target.id==='email-address-form'||e.target.id==='email-code-form'){
 e.preventDefault();
 void (e.target.id==='email-address-form'?emailSend(e.target):emailVerify(e.target));
 return;
}
if(e.target.id==='otp-form'){e.preventDefault();const code=new FormData(e.target).get('code');confirmPhoneOtp(code).then(afterSignIn).catch(err=>{$('#auth-error').textContent=err.message});return}if(e.target.id==='search-form'){
 e.preventDefault();
 if(searchPending)return;
 const next=readSearchForm(e.target);
 const error=$('#search-error');
 error.textContent='';
 if(!next.from||!next.to||cityKey(next.from)===cityKey(next.to)){
  error.textContent=tt('Choose two different cities.');
  return;
 }
 query={...next,filter:'all'};
 void showResults();
 return;
}if(e.target.id==='publish-form'){e.preventDefault();if(REMOTE&&!memberProfile.phone){requirePhone();return}void submitRide(e.target)}});
async function submitRide(form){
 if(needSignIn()||publishStep!==1)return;
 const data=Object.fromEntries(new FormData(form));
 {const fe=form.elements;if(fe.from?.dataset.city)data.from=fe.from.dataset.city;if(fe.to?.dataset.city)data.to=fe.to.dataset.city;
  const pk=fe.pickup?.dataset.lat?fe.pickup:fe.from;const la=parseFloat(pk?.dataset.lat),ln=parseFloat(pk?.dataset.lng);if(isFinite(la)&&isFinite(ln)){data.pickupLat=la;data.pickupLng=ln}
  if(!data.pickup&&fe.from?.dataset.label&&fe.from.dataset.label!==data.from)data.pickup=fe.from.dataset.label}
 const error=$('#publish-error');
 const submit=form.querySelector('[type="submit"]');
 if(submit.disabled)return;
 const time=depart(data.date,data.time);
 const car=data.car.trim();
 const seats=Number(data.seats);
 const price=Number(data.price);
 const ladiesOnly=data.ladiesOnly==='yes';
 error.textContent='';
 if(!car||!Number.isInteger(seats)||seats<1||seats>6){
  error.textContent=tt('Enter your car model and select the seats available.');
  return;
 }
 if(!Number.isFinite(time)||time<=Date.now()){
  error.textContent=tt('Departure must be in the future.');
  return;
 }
 if(ladiesOnly&&memberProfile.gender!=='female'){
  error.textContent=tt('Only women drivers can publish ladies-only rides.');
  return;
 }
 let dates;
 try{
  validateFare(data.from,data.to,price);
  dates=repeatDates(data.date,data.repeat||'once');
 }catch(err){
  error.textContent=tt(err.message);
  return;
 }
 const ride={
  from:data.from.trim(),to:data.to.trim(),pickup:data.pickup.trim()||'Meeting point to be agreed',
  drop:data.drop.trim()||'Drop-off point to be agreed',driver:memberProfile.name,car,
  notes:data.notes.trim(),date:data.date,time:data.time,departure:time,price,seats,
  duration:seeds.find(item=>cityKey(item.from)===cityKey(data.from)&&cityKey(item.to)===cityKey(data.to))?.duration||240,
  ac:data.ac==='yes',initials:memberProfile.name.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase(),
  sample:false,bookingMode:data.bookingMode==='instant'?'instant':'approval',
  verification:{...demoVerification},ladiesOnly,onboard:{women:0,men:0},pickupLat:data.pickupLat??null,pickupLng:data.pickupLng??null
 };
 const created=dates.map(date=>({...ride,id:uid(),date,departure:depart(date,data.time)}))
  .filter(item=>item.departure>Date.now());
 const vehicle={car,ac:ride.ac,capacity:Math.max(memberProfile.capacity,seats)};
 submit.disabled=true;
 try{
  if(REMOTE){
   const owner=backend.userId();
   if(vehicle.car!==memberProfile.car||vehicle.ac!==memberProfile.ac||vehicle.capacity!==memberProfile.capacity){
    await backend.saveProfile(vehicle);
    if(owner!==backend.userId())return;
    memberProfile={...memberProfile,...vehicle};
   }
   await backend.publishRide(ride,created.map(item=>backend.istDeparture(item.date,item.time)));
   if(owner!==backend.userId())return;
   await refreshRemote();
  }else{
   memberProfile={...memberProfile,...vehicle};
   rides.unshift(...created);
   persist();
   const matches=new Set(created.flatMap(item=>matchingAlerts(alerts,item).map(alert=>alert.id)));
   if(matches.size)toast('A saved route alert matches this ride.');
  }
  tab='offered';
  navigate('trips');
  toast(created.length>1?`${created.length} rides published.`:'Ride published.');
  if(REMOTE&&!localStorage.getItem('ra-loc-ok'))setTimeout(()=>{localStorage.removeItem('ra-loc-later');locPermissionModal()},1200);
 }catch(err){
  error.textContent=tt(err.message);
 }finally{
  submit.disabled=false;
 }
}
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){const r=$('#modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
function syncRoute(){
 const route=location.hash.slice(1);
 if(appViews.has(route)){
  view=route;
  current=null;
  render();
  window.scrollTo(0,0);
 }else if(!route||signedOut()){
  view='find';
  current=null;
  render();
 }
 if(!signedOut())void openRideLink();
}

async function openRideLink(){
 const match=location.hash.match(/^#ride=([\w-]+)$/);
 if(!match||signedOut())return;
 const id=match[1];
 const owner=backend.userId();
 let ride=rides.find(item=>item.id===id);
 if(!ride&&REMOTE&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)){
  try{ride=await backend.getRide(id)}catch{ride=null}
  if(owner!==backend.userId()||location.hash!==`#ride=${id}`)return;
  if(ride){
   searchCache=[...searchCache.filter(item=>item.id!==id),ride];
   mergeRemoteRides();
  }
 }
 if(!ride){
  toast('This ride is no longer available.');
  return;
 }
 query={...query,from:ride.from,to:ride.to,date:ride.date};
 details(ride.id);
}

window.addEventListener('hashchange',syncRoute);
setInterval(()=>{safetyScheduler();if(view==='detail'&&clock==='actual'&&!$('#modal').open&&!signedOut()&&!$('#chat-form input')?.value&&document.activeElement?.closest?.('#chat-form')==null)render()},15000);
document.querySelectorAll('[data-nav-icon]').forEach(element=>{element.innerHTML=icon(element.dataset.navIcon)});
setLang(getLang());
syncRoute();
if(REMOTE){
 document.body.classList.add('remote-mode');
 rides=[];trips=[];ledger=[];receipts=[];alerts=[];
 backend.init(()=>{
  // Supabase invokes auth subscribers before releasing its auth lock.
  setTimeout(()=>applyRemoteUser(backend.currentUser()),0);
 },{
  onGoogleError:authError,
  onGoogleSuccess:afterSignIn
 }).then(()=>applyRemoteUser(backend.currentUser())).catch(()=>{
  applyRemoteUser(null);
  authError('RideAlong could not connect. Check your connection and try again.');
 });
}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')&&!window.Capacitor?.isNativePlatform?.())navigator.serviceWorker.register('sw.js').catch(()=>{});


// ---------------------------------------------------------------- driver document verification (live)
const DOC_LABELS={licence:'Driving licence',aadhaar:'Aadhaar'};
const STATUS_LABELS={missing:'Not uploaded',pending:'Under review',approved:'Approved',rejected:'Not approved',expired:'Expired',revoked:'Needs re-upload'};
async function remoteVerificationModal(){
 if(needSignIn())return;
 let docs=[];
 try{docs=await backend.myVerificationDocs()}catch(err){toast(err.message)}
 const checks=memberProfile.verification||{};
 const both=checks.licence==='approved'&&checks.aadhaar==='approved';
 const card=type=>{
  const status=checks[type]||'missing';
  const latest=docs.find(d=>d.doc_type===type);
  const canUpload=!['approved','pending'].includes(status);
  return `<section class="verify-doc">
   <div class="flex-between"><strong>${DOC_LABELS[type]}</strong><span class="pill ${status==='approved'?'':status==='pending'?'orange':'neutral'}">${tt(STATUS_LABELS[status]||status)}</span></div>
   ${status==='rejected'&&latest?.reject_reason?`<p class="form-error">${esc(latest.reject_reason)}</p>`:''}
   ${status==='revoked'?`<p class="tiny">${tt('Your account name changed, so please upload this document again.')}</p>`:''}
   ${canUpload?`<form class="verify-form" data-doc="${type}">
    <label class="field"><span>${tt('Photo or PDF')}${type==='aadhaar'?' · '+tt('masked Aadhaar (only last 4 digits visible)'):''}</span><input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required></label>
    <p class="form-error verify-error" role="alert"></p>
    <button class="button wide" type="submit">${tt('Upload for review')}</button>
   </form>`:''}
  </section>`;
 };
 openModal(`<div class="modal-icon">${icon('shield')}</div>
  <h2 id="modal-title">Driver verification</h2>
  <div class="status-box ${both?'':'warning'}"><strong>${both?tt('You have the Verified driver badge.'):tt('How to get the Verified driver badge')}</strong>
   ${both?'':`<ol class="verify-rules"><li>${tt('Upload your driving licence and Aadhaar.')}</li><li>${tt('The name on both documents must match your account name:')} <b data-no-tr>${esc(memberProfile.name)}</b> <button class="subtle-link" data-action="edit-profile">${tt('Edit name')}</button></li><li>${tt('Our team checks the photos, usually within 24 hours.')}</li></ol>`}
  </div>
  ${card('licence')}${card('aadhaar')}
  <p class="tiny">${tt('Documents are private. Only you and the RideAlong review team can see them.')}</p>
`);
}
async function submitVerification(form){
 const f=new FormData(form),btn=form.querySelector('[type=submit]'),err=form.querySelector('.verify-error');
 err.textContent='';
 btn.disabled=true;btn.textContent=tt('Uploading…');
 try{
  await backend.uploadVerification(form.dataset.doc,f.get('file'));
  await refreshRemote();
  toast('Uploaded. We will review it soon.');
  remoteVerificationModal();
 }catch(e){err.textContent=e.message;btn.disabled=false;btn.textContent=tt('Upload for review')}
}
document.addEventListener('submit',e=>{if(e.target.classList?.contains('verify-form')){e.preventDefault();void submitVerification(e.target)}});



// ---------------------------------------------------------------- call + chat for a booking
function contactCard(t){
 const other=t.myRole==='driver'?tt('passenger'):tt('driver');
 const canCall=['confirmed','in_progress'].includes(t.status);
 const blocked=blockedSet.has(t.myRole==='driver'?t.passengerId:t.driverId);
 const canChat=['pending','confirmed','in_progress','completed'].includes(t.status)&&!blocked;
 return `<div class="side-card contact-card">
  <h3>${tt('Contact')} ${esc(t.myRole==='driver'?t.passengerName:t.driver)}</h3>
  ${canCall&&!blocked?liveSafetyBar(t):''}
 ${canCall?`<button class="button wide call-button" data-action="call-contact">📞 ${tt('Call')} ${other}${t.myRole==='driver'&&t.gender==='female'?` <small class="call-private">🔒 ${tt('private call · her number stays hidden')}</small>`:''}</button>`:`<p class="tiny">${tt('Calling opens once the booking is confirmed.')}</p>`}
  ${blocked?`<div class="status-box"><strong>🚫 ${tt('You blocked this person')}</strong>${tt('No messages or calls between you.')} <button class="subtle-link" data-action="unblock-user">${tt('Unblock')}</button></div>`:''}${canChat?`<div class="chat" id="chat" data-booking="${esc(t.id)}"><div class="chat-list" id="chat-list"><p class="tiny">${tt('Loading messages…')}</p></div>
   <div class="typing" id="typing" hidden>${esc(t.myRole==='driver'?t.passengerName:t.driver)} ${tt('is typing…')}</div>
   <form id="chat-form" class="chat-form"><input name="body" maxlength="500" placeholder="${tt('Write a message')}" autocomplete="off" required><button class="button small" type="submit">${tt('Send')}</button></form></div>`:''}
 <div class="safety-links"><button class="subtle-link report-link" data-action="report-user">🚩 ${tt('Report a problem')}</button>${blocked?'':`<button class="subtle-link report-link" data-action="block-user">🚫 ${tt('Block')}</button>`}</div>
 </div>`;
}
async function loadChat(){
 const box=$('#chat');if(!box)return;
 const id=box.dataset.booking,list=$('#chat-list');
 try{
  const msgs=await backend.listMessages(id);
  if(!$('#chat')||$('#chat').dataset.booking!==id)return;
  const me=backend.userId();
  list.innerHTML=msgs.length?msgs.map(m=>`<div class="bubble ${m.sender_id===me?'me':''}"><span>${esc(m.body)}</span><time>${formatTime(Date.parse(m.created_at))}${m.sender_id===me?` <i class="tick ${m.seen_at?'seen':''}" title="${m.seen_at?tt('Seen'):tt('Sent')}">${m.seen_at?'✓✓':'✓'}</i>`:''}</time></div>`).join(''):`<p class="tiny">${tt('No messages yet. Say hello!')}</p>`;
  if(msgs.some(m=>m.sender_id!==me&&!m.seen_at)&&document.visibilityState==='visible')void backend.markSeen(id);
  list.scrollTop=list.scrollHeight;
 }catch(err){list.innerHTML=`<p class="form-error">${esc(err.message)}</p>`}
}
document.addEventListener('submit',async e=>{
 if(e.target.id!=='chat-form')return;
 e.preventDefault();
 const input=e.target.elements.body,body=input.value.trim();if(!body)return;
 const btn=e.target.querySelector('button');btn.disabled=true;
 try{await backend.sendMessage($('#chat').dataset.booking,body);input.value='';await loadChat()}catch(err){toast(err.message)}finally{btn.disabled=false;input.focus()}
});

// keep chat and departed labels fresh
new MutationObserver(()=>{if($('#chat')&&!$('#chat').dataset.loaded){$('#chat').dataset.loaded='1';void loadChat()}}).observe(document.getElementById('app'),{childList:true,subtree:true});
setInterval(()=>{if(signedOut())return;if(view==='results'&&!$('#modal').open)render();if($('#chat'))void loadChat()},30000);

// ---------------------------------------------------------------- Chats inbox
const CHATTABLE=['pending','confirmed','in_progress','completed'];
const chatSeen=()=>{try{return JSON.parse(localStorage.getItem('ra-chat-seen')||'{}')}catch{return {}}};
let chatSummary={};
function chatPeople(){return trips.filter(t=>CHATTABLE.includes(t.status)&&!blockedSet.has(t.myRole==='driver'?t.passengerId:t.driverId)).sort((a,b)=>(chatSummary[b.id]?.at||b.departure)-(chatSummary[a.id]?.at||a.departure))}
function chatsView(){
 const list=chatPeople(),seen=chatSeen();
 return `<div class="shell"><div class="page-head"><div class="eyebrow">${icon('chat')} ${tt('Messages')}</div><h1>${tt('Chats')}</h1><p>${tt('Every conversation with your drivers and passengers, in one place.')}</p></div>
 <div class="chat-inbox">${list.length?list.map(t=>{const s=chatSummary[t.id],who=t.myRole==='driver'?t.passengerName:t.driver,unread=s&&s.lastId>(seen[t.id]||0)&&!s.mine;
  return `<button class="chat-row ${unread?'unread':''}" data-chat="${esc(t.id)}"><span class="chat-avatar">${esc((who||'?').trim()[0]||'?').toUpperCase()}</span>
  <span class="chat-main"><b>${esc(who||'')} <small class="role-tag">${t.myRole==='driver'?tt('Passenger'):tt('Driver')}</small></b>
  <small class="chat-route">${esc(t.from)} → ${esc(t.to)} · ${dateLabel(t.date)} ${formatTime(t.departure)}</small>
  <span class="chat-last">${s?esc((s.mine?tt('You')+': ':'')+s.body):tt('No messages yet. Say hello!')}</span></span>
  <span class="chat-side">${s?`<time>${formatTime(s.at)}</time>`:''}${unread?`<span class="chat-dot"></span>`:''}</span></button>`}).join('')
 :`<div class="empty-state"><p>${tt('No chats yet. Book or offer a ride and you can message here.')}</p></div>`}</div></div>`;
}
function chatThreadView(){
 const t=trips.find(x=>x.id===current);if(!t){view='chats';return chatsView()}
 return `<div class="shell chat-shell"><button class="button light small" data-view="chats">← ${tt('All chats')}</button>
 <div class="chat-trip"><b>${esc(t.from)} → ${esc(t.to)}</b><small>${dateLabel(t.date)} · ${formatTime(t.departure)} · ${esc(statusLabel(t))}</small>
 <button class="button light small" data-trip="${esc(t.id)}">${tt('View trip')}</button></div>${contactCard(t)}</div>`;
}
async function refreshChatSummary(){
 if(!REMOTE||signedOut())return;
 const ids=trips.filter(t=>CHATTABLE.includes(t.status)).map(t=>t.id);
 try{chatSummary=await backend.chatSummaries(ids)}catch{return}
 const seen=chatSeen(),n=ids.filter(id=>{const s=chatSummary[id];return s&&!s.mine&&s.lastId>(seen[id]||0)}).length;
 document.querySelectorAll('.chat-badge').forEach(b=>{b.textContent=n||'';b.hidden=!n});
 if(view==='chats'&&!$('#modal').open)render();
}
function markChatSeen(id){const s=chatSummary[id];if(!s)return;const seen=chatSeen();seen[id]=s.lastId;localStorage.setItem('ra-chat-seen',JSON.stringify(seen))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-chat]');if(!b)return;e.stopPropagation();
 view='chat';current=b.dataset.chat;history.pushState(null,'','#chat');markChatSeen(current);render();window.scrollTo({top:0})},true);
setInterval(()=>{void refreshChatSummary();if(view==='chat'&&current)markChatSeen(current)},20000);
setTimeout(refreshChatSummary,2500);
// ---------------------------------------------------------------- push notifications (Android app)
let pushStarted=false;
async function ensurePush(){
 if(pushStarted||!REMOTE||!backend.userId()||!window.Capacitor?.isNativePlatform?.())return;
 pushStarted=true;
 try{
  const {registerPush}=await import('./native-push.js');
  await registerPush({
   onToken:t=>{localStorage.setItem('ra-push-token',t);backend.savePushToken(t).catch(e=>console.warn('push token save failed',e))},
   onForeground:d=>{if(d.kind==='call'&&d.booking_id){void incomingCall(d.booking_id);return}toast(`🔔 ${d.title||'RideAlong'}${d.body?' — '+d.body:''}`);void refreshRemote().then(refreshChatSummary);if(view==='chat'&&$('#chat'))void loadChat()},
   onOpen:async d=>{
    if(String(d.kind||'').startsWith('support')){navigate('support');return}
    if(!d.booking_id){navigate('trips');return}
    if(d.kind==='call'){void incomingCall(d.booking_id);return}
    await refreshRemote();
    const t=trips.find(x=>x.id===d.booking_id);
    if(!t){navigate('trips');return}
    current=t.id;view=d.kind==='message'?'chat':'detail';
    if(view==='chat')markChatSeen(current);render();
   }});
 }catch(err){pushStarted=false;console.warn('push setup failed',err)}
}
setInterval(ensurePush,5000);setTimeout(ensurePush,1500);

// ---------------------------------------------------------------- live location share + SOS for everyone
const LIVE_BASE='https://ankitsaini1821-pixel.github.io/ridealong/live.html#';
const liveUrl=tok=>LIVE_BASE+tok;
const liveState=()=>{try{return JSON.parse(localStorage.getItem('ra-live')||'null')}catch{return null}};
function liveSafetyBar(t){
 const on=liveState()?.booking===t.id;
 return `<div class="live-bar">${on?`<span class="pill live-pill">📍 ${tt('Sharing live')}</span><button class="button light small" data-action="live-again">${tt('Send link')}</button><button class="button light small" data-action="live-stop">${tt('Stop')}</button>`
  :`<button class="button light wide" data-action="live-share">📍 ${tt('Share live location')}</button>`}
  <button class="button danger wide sos-all" data-action="sos-all">🆘 SOS</button></div>`;
}
async function getPrecise(){
 if(window.Capacitor?.isNativePlatform?.()){const m=await import('./native-location.js');return m.precisePosition()}
 return new Promise((ok,bad)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(ok,bad,{enableHighAccuracy:true,timeout:20000,maximumAge:10000}):bad(new Error('Location is not available.')));
}
let lastBgPost=0,drivingRides=[],engineOn=false,fgTimer=null;
const isNative=()=>!!window.Capacitor?.isNativePlatform?.();
async function sendFix(lat,lng,acc){
 const st=liveState();
 if(st)backend.postLivePoint(st.token,lat,lng,acc).catch(err=>{if(/ended/i.test(err.message))stopPosting()});
 for(const id of drivingRides)backend.postDriverLocation(id,lat,lng,acc).catch(err=>{if(/window|confirmed|not found/i.test(err.message))drivingRides=drivingRides.filter(x=>x!==id)});
}
async function syncEngine(){
 const need=!!liveState()||drivingRides.length>0;
 if(need===engineOn)return;
 engineOn=need;
 if(!isNative()){clearInterval(fgTimer);fgTimer=null;if(need){const tick=async()=>{try{const p=await getPrecise();sendFix(p.coords.latitude,p.coords.longitude,p.coords.accuracy)}catch{}};tick();fgTimer=setInterval(tick,30000)}return}
 try{
  const m=await import('./native-bg-location.js');
  if(need)await m.startBackgroundWatch(loc=>{if(Date.now()-lastBgPost<8000)return;lastBgPost=Date.now();sendFix(loc.latitude,loc.longitude,loc.accuracy)},err=>toast(err.message));
  else await m.stopBackgroundWatch();
 }catch(err){engineOn=false;console.warn('location engine',err)}
}
async function refreshDriving(){
 if(!REMOTE||signedOut()||!backend.userId())return;
 try{drivingRides=await backend.mySharingRides()}catch{return}
 void syncEngine();
}
setInterval(refreshDriving,60000);setTimeout(refreshDriving,3000);let lastDrivingUser=null;setInterval(()=>{const u=backend.userId?.();if(u&&u!==lastDrivingUser){lastDrivingUser=u;void refreshDriving()}},3000);
function startPosting(token,bookingId){
 localStorage.setItem('ra-live',JSON.stringify({token,booking:bookingId,since:Date.now()}));
 lastBgPost=0;void getPrecise().then(p=>sendFix(p.coords.latitude,p.coords.longitude,p.coords.accuracy)).catch(()=>{});
 engineOn=false;void syncEngine();
}
function stopPosting(){localStorage.removeItem('ra-live');void syncEngine()}
if(liveState())setTimeout(syncEngine,2000);
function liveMessage(t,link,sos){
 const who=t.myRole==='driver'?tt('driving'):`${tt('with')} ${t.driver}${t.car?' ('+t.car+(t.carColor?', '+t.carColor:'')+')':''}`;
 return `${sos?'🆘 SOS! I need help. ':''}📍 ${tt("I'm on a RideAlong trip")} ${t.from} → ${t.to} ${who}. ${tt('Track my live location')}: ${link}${memberProfile?.name?' — '+memberProfile.name:''}`;
}
function sosContactButtons(t,link){
 const list=(memberProfile?.emergencyContacts||[]).filter(c=>c?.phone);
 const msg=encodeURIComponent(liveMessage(t,link||'',true));
 const digits=p=>String(p).replace(/[^\d]/g,'').replace(/^0+/,'').replace(/^(\d{10})$/,'91$1');
 const btns=list.map(c=>`<a class="button wide" href="https://wa.me/${digits(c.phone)}?text=${msg}" target="_blank">💬 WhatsApp ${esc(c.name||c.phone)}</a><a class="button light wide" href="sms:${esc(c.phone)}?body=${msg}">📩 SMS ${esc(c.name||c.phone)}</a>`).join('');
 return (link?`<p class="tiny">${tt('Live location link')}: <a href="${esc(link)}" target="_blank">${esc(link)}</a></p>`:'')+
  (btns||`<button class="button light wide" data-action="emergency-contacts">➕ ${tt('Add emergency contacts')}</button>`)+
  (link?`<button class="button ghost wide" data-action="live-again">${tt('Share link on any app')}</button>`:'');
}
function emergencyContactsModal(){
 const list=[...(memberProfile?.emergencyContacts||[]),{},{},{}].slice(0,3);
 openModal(`<div class="contacts-modal"><h2 id="modal-title">🆘 ${tt('Emergency contacts')}</h2><p>${tt('In an SOS we send these people your live location link.')}</p>
 <form id="contacts-form">${list.map((c,i)=>`<div class="contact-row"><input name="n${i}" placeholder="${tt('Name')} (${tt('e.g.')} Maa)" maxlength="40" value="${esc(c.name||'')}"><input name="p${i}" type="tel" inputmode="tel" placeholder="+91 98xxxxxxxx" maxlength="16" value="${esc(c.phone||'')}"></div>`).join('')}
 <button class="button wide" type="submit">${tt('Save contacts')}</button></form></div>`);
}
document.addEventListener('submit',async e=>{
 if(e.target.id!=='contacts-form')return;e.preventDefault();
 const f=e.target.elements,list=[];
 for(let i=0;i<3;i++){const name=f['n'+i].value.trim(),raw=f['p'+i].value.replace(/[\s-]/g,'');if(!raw)continue;
  const phone=/^\d{10}$/.test(raw)?'+91'+raw:raw;if(!/^\+?\d{10,15}$/.test(phone)){toast(tt('Check the phone number for')+' '+(name||'#'+(i+1)));return}
  list.push({name:name||phone,phone})}
 try{await backend.saveEmergencyContacts(list);if(memberProfile)memberProfile.emergencyContacts=list;closeModal();toast(tt('Emergency contacts saved'))}catch(err){toast(err.message)}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action="live-share"],[data-action="live-again"],[data-action="live-stop"],[data-action="sos-all"],[data-action="emergency-contacts"]');if(!b)return;
 e.stopPropagation();e.preventDefault();
 const a=b.dataset.action,t=trips.find(x=>x.id===current);
 if(a==='emergency-contacts'){emergencyContactsModal();return}
 if(!t){toast(tt('Open the trip first.'));return}
 try{
  if(a==='live-stop'){const st=liveState();stopPosting();if(st)await backend.stopLiveShare(st.token).catch(()=>{});toast(tt('Live sharing stopped'));render();return}
  if(a==='sos-all'){
   b.disabled=true;let tok=null;
   try{tok=await backend.sosNow(t.id)}catch(err){toast(err.message)}
   if(tok)startPosting(tok,t.id);
   sosModal(t,'sos',tok?liveUrl(tok):null);notifyUser('SOS sent');return;
  }
  const tok=a==='live-again'&&liveState()?.booking===t.id?liveState().token:await backend.startLiveShare(t.id);
  startPosting(tok,t.id);render();
  share({title:tt('My live location'),text:liveMessage(t,liveUrl(tok),false)});
 }catch(err){toast(err.message)}finally{b.disabled=false}
},true);
// typing indicator for the open chat
let typing=null,typingHide=null;
function syncTyping(){
 const id=$('#chat')?.dataset.booking;
 if(typing&&typing.id===id)return;
 typing?.ch.close();typing=null;
 if(!id||!REMOTE)return;
 typing={id,ch:backend.typingChannel(id,()=>{const el=$('#typing');if(!el)return;el.hidden=false;clearTimeout(typingHide);typingHide=setTimeout(()=>{const x=$('#typing');if(x)x.hidden=true},3500)})};
}
new MutationObserver(syncTyping).observe(document.getElementById('app'),{childList:true,subtree:true});
document.addEventListener('input',e=>{if(e.target.closest?.('#chat-form'))typing?.ch.ping()});

// ---------------------------------------------------------------- live driver map in the trip screen
function liveDriverPanel(t){
 const mine=t.myRole==='driver',pk=t.pickupPoint||cityPoint(t.from);
 return `<div class="live-driver" id="live-driver" data-booking="${esc(t.id)}" data-ride="${esc(t.rideId||'')}" data-role="${mine?'driver':'passenger'}" data-plat="${pk?pk.lat:''}" data-plng="${pk?pk.lng:''}" data-pname="${esc(t.pickup||t.from)}">
  <div class="ld-head"><strong>${mine?'📡 '+tt('Your live location'):'🚗 '+tt('Driver live location')}</strong><span class="ld-status" id="ld-status">${tt('Loading…')}</span></div>
  <div class="ld-map" id="ld-map"><div class="ld-empty">${tt('Loading map…')}</div></div>
  <div class="ld-stats" id="ld-stats"></div>
  <div class="ld-foot" id="ld-foot"></div></div>`;
}
const agoText=ms=>{const s=Math.max(0,Math.round(ms/1000));return s<60?s+' '+tt('sec ago'):Math.round(s/60)+' '+tt('min ago')};
// one persistent map per booking that survives re-renders (the node is moved back into place)
let lm={booking:null,host:null,api:null,points:[],unsub:null,lastAt:0};
function dropMap(){try{lm.unsub?.()}catch{}try{lm.api?.destroy()}catch{}lm={booking:null,host:null,api:null,points:[],unsub:null,lastAt:0}}
async function ensureMap(box){
 const id=box.dataset.booking,slot=$('#ld-map');
 if(lm.booking===id&&lm.host){if(slot&&slot!==lm.host){slot.replaceWith(lm.host);lm.api?.invalidate()}return lm}
 dropMap();
 const host=document.createElement('div');host.id='ld-map';host.className='ld-map';
 slot?.replaceWith(host);
 const {createLiveMap}=await import('./live-map.js');
 const plat=parseFloat(box.dataset.plat),plng=parseFloat(box.dataset.plng);
 const api=createLiveMap(host,{pickup:isFinite(plat)?{lat:plat,lng:plng}:null,pickupLabel:box.dataset.pname||tt('Pickup'),selfLabel:tt('Driver')});
 lm={booking:id,host,api,points:[],unsub:null,lastAt:0};
 if(box.dataset.ride)lm.unsub=backend.subscribeLocation(box.dataset.ride,p=>{if(lm.booking!==id)return;lm.points=[...lm.points,p].slice(-60);paintStats(box.dataset.role==='driver')});
 return lm;
}
function paintStats(mine){
 const box=$('#live-driver');if(!box||!lm.api||!lm.points.length)return;
 const last=lm.points[lm.points.length-1],info=lm.api.update(lm.points);lm.lastAt=Date.parse(last.at);
 const age=Date.now()-lm.lastAt,fresh=age<2*60000;
 $('#ld-status').innerHTML=`<span class="pill ${fresh?'live-pill':'orange'}"><i class="ld-dot ${fresh?'on':''}"></i>${fresh?tt('Live'):tt('Last seen')} · <b id="ld-age">${agoText(age)}</b></span>`;
 const chips=[];
 if(info?.toPickM!=null&&!mine){const km=info.toPickM/1000;chips.push(info.toPickM<150?`<span class="ld-chip big">📍 ${tt('Driver has arrived')}</span>`:`<span class="ld-chip big">⏱ ~${info.etaMin} ${tt('min')}</span><span class="ld-chip">${km<1?Math.round(info.toPickM)+' m':km.toFixed(1)+' km'} ${tt('to pickup')}</span>`)}
 if(info?.kmh!=null)chips.push(`<span class="ld-chip">${info.kmh} km/h</span>`);
 if(last.acc)chips.push(`<span class="ld-chip">± ${Math.round(last.acc)} m</span>`);
 $('#ld-stats').innerHTML=chips.join('');
 $('#ld-foot').innerHTML=`<a class="button light small" href="https://www.google.com/maps/dir/?api=1&destination=${last.lat},${last.lng}" target="_blank" rel="noopener">🧭 ${tt('Navigate in Google Maps')}</a>`;
}
async function loadDriverPanel(){
 const box=$('#live-driver');if(!box)return;
 const id=box.dataset.booking,mine=box.dataset.role==='driver';
 let d;try{d=await backend.driverLocation(id)}catch(err){$('#ld-status').textContent=err.message;return}
 if(!$('#live-driver')||$('#live-driver').dataset.booking!==id)return;
 const opens=formatTime(Date.parse(d.opens_at));
 if(!d.open){
  if(lm.booking===id)dropMap();
  $('#ld-status').innerHTML=`<span class="pill neutral">🕒 ${tt('Starts')} ${opens}</span>`;
  $('#ld-map').innerHTML=`<div class="ld-empty"><div><div class="ld-big">🛰️</div>${mine?tt('From')+' '+opens+' '+tt('your location is shared automatically with confirmed passengers. Keep location on.'):tt('The driver\'s live location appears here automatically from')+' '+opens+'.'}</div></div>`;
  $('#ld-stats').innerHTML='';
  $('#ld-foot').innerHTML=mine&&!localStorage.getItem('ra-loc-ok')?`<button class="button light small" data-action="loc-permission">📍 ${tt('Allow location now')}</button>`:'';
  return;
 }
 await ensureMap(box);
 if(d.points.length)lm.points=d.points.slice(-60);
 if(!lm.points.length){
  $('#ld-status').innerHTML=`<span class="pill orange">${tt('Waiting')}</span>`;
  $('#ld-stats').innerHTML=`<span class="ld-chip">${mine?tt('Sending your first location… keep GPS on.'):tt('Waiting for the driver\'s phone…')}</span>`;
  return;
 }
 paintStats(mine);
}
new MutationObserver(()=>{const b=$('#live-driver');if(!b){if(lm.booking&&view!=='detail')dropMap();return}if(lm.booking===b.dataset.booking&&lm.host&&$('#ld-map')!==lm.host){$('#ld-map')?.replaceWith(lm.host);lm.api?.invalidate();paintStats(b.dataset.role==='driver');return}if(!b.dataset.loaded){b.dataset.loaded='1';void loadDriverPanel()}}).observe(document.getElementById('app'),{childList:true,subtree:true});
setInterval(()=>{if($('#live-driver')&&document.visibilityState==='visible')void loadDriverPanel()},20000);
setInterval(()=>{const a=$('#ld-age');if(a&&lm.lastAt)a.textContent=agoText(Date.now()-lm.lastAt)},1000);

// ---------------------------------------------------------------- location permission for anyone who publishes a ride
function locPermissionModal(){
 openModal(`<div class="loc-modal"><div class="modal-icon">📍</div><h2 id="modal-title">${tt('Allow location for your rides')}</h2>
 <p>${tt('From 30 minutes before departure, RideAlong shares your live location with your confirmed passengers automatically, even if the app is closed. It stops when the trip ends.')}</p>
 <ol class="loc-steps"><li>${tt('Tap Allow below')}</li><li>${tt('Choose')} <b>"${tt('Allow all the time')}"</b></li><li>${tt('Keep GPS on during the trip')}</li></ol>
 <button class="button wide" data-action="loc-permission">${tt('Allow location')}</button><button class="button ghost wide" data-action="loc-later">${tt('Later')}</button></div>`);
}
async function askLocationPermission(){
 try{
  if(isNative()){const m=await import('./native-location.js');await m.precisePosition()}else await getPrecise();
  localStorage.setItem('ra-loc-ok','1');closeModal();toast(tt('Location allowed. Choose "Allow all the time" if asked.'));
  if(isNative()){try{const bg=await import('./native-bg-location.js');await bg.startBackgroundWatch(()=>{},()=>{});if(!engineOn)await bg.stopBackgroundWatch()}catch{}}
  void loadDriverPanel();
 }catch(err){
  toast(err.message);
  if(isNative()){try{(await import('./native-bg-location.js')).openSettings()}catch{}}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action="loc-permission"],[data-action="loc-later"]');if(!b)return;
 e.stopPropagation();e.preventDefault();
 if(b.dataset.action==='loc-later'){localStorage.setItem('ra-loc-later',String(Date.now()));closeModal();return}
 void askLocationPermission();
},true);
async function maybeAskLocation(){
 if(!REMOTE||signedOut()||localStorage.getItem('ra-loc-ok')||$('#modal').open)return;
 const later=+localStorage.getItem('ra-loc-later')||0;if(Date.now()-later<6*3600e3)return;
 let hasRide=rides.some(r=>r.mine&&r.departure>Date.now()-12*3600e3)||drivingRides.length>0;
 if(!hasRide&&Date.now()-lastRideCheck>60000){lastRideCheck=Date.now();try{hasRide=(await backend.myRides()).some(r=>r.mine&&r.departure>Date.now()-12*3600e3)}catch{}}
 if(hasRide&&!$('#modal').open)locPermissionModal();
}
let lastRideCheck=0;
setTimeout(maybeAskLocation,4000);setInterval(maybeAskLocation,20000);

// ---------------------------------------------------------------- trust profile + report a problem
const initialsOf=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const stars=r=>{const f=Math.round(r||0);return '★'.repeat(f)+'☆'.repeat(5-f)};
async function trustModal(userId){
 let p;try{p=await backend.trustProfile(userId)}catch(err){toast(err.message);return}
 if(!p)return;
 const badges=[p.verified?`<span class="tb ok">✅ ${tt('Verified driver')}</span>`:p.id_verified?`<span class="tb ok">🪪 ${tt('ID verified')}</span>`:`<span class="tb">${tt('Not verified yet')}</span>`,
  p.trips>=10?`<span class="tb gold">🏅 ${tt('Experienced')}</span>`:'',p.rating>=4.5&&p.rating_count>=3?`<span class="tb gold">⭐ ${tt('Top rated')}</span>`:''].join('');
 openModal(`<div class="trust-modal"><div class="trust-head"><div class="avatar big">${esc(initialsOf(p.name))}</div><div><h2 id="modal-title">${esc(p.name)}</h2><p class="tiny">${tt('Member since')} ${esc(p.member_since)}</p></div></div>
 <div class="trust-badges">${badges}</div>
 <div class="trust-stats"><div><strong>${p.rating!=null?p.rating:'—'}</strong><span>${p.rating!=null?stars(p.rating):tt('No ratings yet')}</span><small>${p.rating_count} ${tt('ratings')}</small></div>
 <div><strong>${p.trips}</strong><span>${tt('Trips done')}</span></div><div><strong>${p.rides_offered}</strong><span>${tt('Rides offered')}</span></div></div>
 <h3>${tt('What riders say')}</h3>${p.reviews.length?p.reviews.map(r=>`<div class="trust-review"><div class="flex-between"><b>${esc(r.by)}</b><span class="stars">${stars(r.rating)}</span></div><p>${esc(r.comment)}</p></div>`).join(''):`<p class="tiny">${tt('No reviews yet.')}</p>`}</div>`);
}
const REPORT_REASONS=[['unsafe','Felt unsafe'],['harassment','Harassment'],['rash_driving','Rash driving'],['rude','Rude behaviour'],['no_show','Did not show up'],['fake_profile','Fake profile'],['other','Something else']];
function reportModal(t){
 openModal(`<div class="report-modal"><h2 id="modal-title">🚩 ${tt('Report a problem')}</h2><p>${tt('Tell the RideAlong team what happened. It stays private; the other person is not told who reported.')}</p>
 <form id="report-form" data-booking="${esc(t.id)}"><div class="report-reasons">${REPORT_REASONS.map(([k,l],i)=>`<label class="chip"><input type="radio" name="reason" value="${k}" ${i===0?'checked':''}> ${tt(l)}</label>`).join('')}</div>
 <textarea name="details" maxlength="600" rows="3" placeholder="${tt('What happened? (optional)')}"></textarea>
 <button class="button wide" type="submit">${tt('Send report')}</button><button class="button light wide" type="button" data-action="trip-support">📎 ${tt('Contact support with evidence (extra money, refund…)')}</button><p class="tiny">${tt('In danger? Use SOS or call 112.')}</p></form></div>`);
}
document.addEventListener('submit',async e=>{
 if(e.target.id!=='report-form')return;e.preventDefault();
 const f=e.target,btn=f.querySelector('[type=submit]');btn.disabled=true;
 try{await backend.reportUser(f.dataset.booking,f.elements.reason.value,f.elements.details.value);closeModal();toast(tt('Report sent. Our team will look into it.'))}catch(err){toast(err.message);btn.disabled=false}
});
document.addEventListener('click',e=>{
 const tr=e.target.closest('[data-trust]');if(tr&&tr.dataset.trust){e.stopPropagation();void trustModal(tr.dataset.trust);return}
 const rp=e.target.closest('[data-action="report-user"]');if(rp){e.stopPropagation();e.preventDefault();const t=trips.find(x=>x.id===current);if(t)reportModal(t)}
},true);

// ---------------------------------------------------------------- in-app voice calls (your number is never shared)
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},
 {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}];
let call=null;
function callUI(name,status){
 openModal(`<div class="call-modal"><div class="call-avatar">${esc(initialsOf(name))}<i></i></div><h2 id="modal-title">${esc(name)}</h2>
  <p class="call-status" id="call-status">${status}</p><p class="call-timer" id="call-timer"></p>
  <div class="call-actions" id="call-actions"></div><p class="tiny">🔒 ${tt('Private call through RideAlong. Your phone number is not shared.')}</p><audio id="call-audio" autoplay playsinline></audio></div>`);
}
function callButtons(kind){
 const a=$('#call-actions');if(!a)return;
 a.innerHTML=kind==='incoming'?`<button class="call-btn decline" data-call="decline">✕<span>${tt('Decline')}</span></button><button class="call-btn accept" data-call="accept">📞<span>${tt('Answer')}</span></button>`
  :`<button class="call-btn mute ${call?.muted?'on':''}" data-call="mute">${call?.muted?'🔇':'🎙️'}<span>${call?.muted?tt('Unmute'):tt('Mute')}</span></button><button class="call-btn decline" data-call="hangup">✕<span>${tt('End')}</span></button>`;
}
const setStatus=t=>{const el=$('#call-status');if(el)el.textContent=t};
function endCall(msg,notify=true){
 if(!call)return;const c=call;call=null;
 if(notify)try{c.ch.send('hangup')}catch{}
 clearInterval(c.ringT);clearInterval(c.timerT);clearTimeout(c.noAns);
 try{c.pc?.close()}catch{}try{c.stream?.getTracks().forEach(t=>t.stop())}catch{}
 setTimeout(()=>c.ch.close(),500);
 setStatus(msg||tt('Call ended'));const a=$('#call-actions');if(a)a.innerHTML=`<button class="button light wide" data-action="close">${tt('Close')}</button>`;
 setTimeout(()=>{if(!call&&$('.call-modal'))closeModal()},2500);
}
async function getMic(){
 if(!navigator.mediaDevices?.getUserMedia)throw new Error(tt('Calling is not supported on this device.'));
 return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
}
function makePeer(){
 const pc=new RTCPeerConnection({iceServers:ICE});
 pc.onicecandidate=e=>{if(e.candidate&&call)call.ch.send('ice',{c:e.candidate.toJSON()})};
 pc.ontrack=e=>{const a=$('#call-audio');if(a){a.srcObject=e.streams[0];a.play?.().catch(()=>{})}};
 pc.onconnectionstatechange=()=>{
  if(!call)return;const st=pc.connectionState;
  if(st==='connected'&&!call.startedAt){call.startedAt=Date.now();clearTimeout(call.noAns);setStatus(tt('Connected'));call.timerT=setInterval(()=>{const s=Math.floor((Date.now()-call.startedAt)/1000),el=$('#call-timer');if(el)el.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`},1000)}
  if(st==='failed')endCall(tt('Could not connect. Try again or send a message.'));
  if(st==='disconnected')setStatus(tt('Reconnecting…'));
 };
 return pc;
}
async function addIce(c){try{await call.pc.addIceCandidate(c)}catch{}}
async function startOutgoingCall(t){
 if(call){toast(tt('A call is already running.'));return}
 const name=t.myRole==='driver'?t.passengerName:t.driver;
 callUI(name,tt('Calling…'));
 call={booking:t.id,role:'caller',pending:[]};callButtons('outgoing');
 try{call.stream=await getMic()}catch(err){endCall(tt('Allow microphone to make calls.'),false);return}
 call.ch=backend.callChannel(t.id,async m=>{
  if(!call)return;
  if(m.t==='accept'){clearInterval(call.ringT);setStatus(tt('Connecting…'));call.pc=makePeer();call.stream.getTracks().forEach(tr=>call.pc.addTrack(tr,call.stream));const o=await call.pc.createOffer();await call.pc.setLocalDescription(o);call.ch.send('offer',{sdp:o})}
  if(m.t==='answer'&&call.pc){await call.pc.setRemoteDescription(m.sdp);call.pending.splice(0).forEach(addIce)}
  if(m.t==='ice'){if(call.pc?.remoteDescription)addIce(m.c);else call.pending.push(m.c)}
  if(m.t==='ringing')setStatus(tt('Ringing…'));
  if(m.t==='decline')endCall(tt('Call declined'),false);
  if(m.t==='hangup')endCall(tt('Call ended'),false);
 });
 try{await backend.startCall(t.id)}catch(err){endCall(err.message,false);return}
 call.ch.send('ring',{name:memberProfile?.name||''});call.ringT=setInterval(()=>call?.ch.send('ring',{name:memberProfile?.name||''}),2500);
 call.noAns=setTimeout(()=>{if(call&&!call.startedAt)endCall(tt('No answer. Send a message instead.'))},45000);
}
async function incomingCall(bookingId){
 if(call)return;
 await refreshRemote().catch(()=>{});
 const t=trips.find(x=>x.id===bookingId);if(!t)return;
 const name=t.myRole==='driver'?t.passengerName:t.driver;
 call={booking:bookingId,role:'callee',pending:[]};
 callUI(name,tt('Incoming call…'));callButtons('incoming');
 if(navigator.vibrate)navigator.vibrate([600,300,600,300,600]);
 call.ch=backend.callChannel(bookingId,async m=>{
  if(!call)return;
  if(m.t==='ring'&&!call.answered)call.ch.send('ringing');
  if(m.t==='offer'&&call.pc){await call.pc.setRemoteDescription(m.sdp);const a=await call.pc.createAnswer();await call.pc.setLocalDescription(a);call.ch.send('answer',{sdp:a});call.pending.splice(0).forEach(addIce)}
  if(m.t==='ice'){if(call.pc?.remoteDescription)addIce(m.c);else call.pending.push(m.c)}
  if(m.t==='hangup')endCall(tt('Call ended'),false);
 });
 call.noAns=setTimeout(()=>{if(call&&!call.answered)endCall(tt('Missed call'),false)},45000);
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-call],[data-action="call-contact"],[data-action="call-inapp"]');if(!b)return;
 if(b.dataset.action==='call-inapp'){const t=trips.find(x=>x.id===current);closeModal();if(t)setTimeout(()=>startOutgoingCall(t),150);return}
 e.stopPropagation();e.preventDefault();
 if(b.dataset.action==='call-contact'){
  const t=trips.find(x=>x.id===current);if(!t)return;
  try{
   const c=await backend.tripContact(t.id);
   if(c?.private_call){void startOutgoingCall(t);return}
   if(memberProfile?.gender==='female'){
    openModal(`<div class="call-choice"><h2 id="modal-title">📞 ${tt('Call')} ${esc(c.name)}</h2>
     <button class="button wide" data-action="call-inapp">🔒 ${tt('Private call in the app')}<small>${tt('Your number stays hidden')}</small></button>
     ${c.phone?`<a class="button light wide" href="tel:${esc(c.phone)}">📱 ${tt('Phone call')} · ${esc(c.phone)}<small>${tt('He will see your number')}</small></a>`:''}</div>`);
    return;
   }
   if(!c?.phone){toast(tt('This person has not added a phone number yet. Send a message instead.'));return}
   location.href='tel:'+c.phone;
  }catch(err){toast(err.message)}
  return;
 }
 const a=b.dataset.call;if(!call)return;
 if(a==='decline'){call.ch.send('decline');endCall(tt('Call declined'),false)}
 if(a==='hangup')endCall();
 if(a==='mute'){call.muted=!call.muted;call.stream?.getAudioTracks().forEach(tr=>tr.enabled=!call.muted);callButtons('outgoing')}
 if(a==='accept'){
  clearTimeout(call.noAns);call.answered=true;setStatus(tt('Connecting…'));
  try{call.stream=await getMic()}catch{endCall(tt('Allow microphone to answer calls.'));return}
  call.pc=makePeer();call.stream.getTracks().forEach(tr=>call.pc.addTrack(tr,call.stream));
  callButtons('outgoing');call.ch.send('accept');
  call.noAns=setTimeout(()=>{if(call&&!call.startedAt)endCall(tt('Could not connect. Try again or send a message.'))},30000);
 }
},true);

// ---------------------------------------------------------------- Help & Support (tickets with evidence)
const SUPPORT_CATS=[['extra_money','💸','Driver asked for extra money'],['safety','🛡️','Safety concern'],['driver','🚗','Problem with driver'],['passenger','🧍','Problem with passenger'],['refund','↩️','Refund / payment'],['app_problem','📱','App not working'],['account','👤','Account & verification'],['other','💬','Something else']];
const catLabel=k=>{const c=SUPPORT_CATS.find(x=>x[0]===k);return c?c[1]+' '+tt(c[2]):k};
const TICKET_STATUS={waiting_agent:['orange','Waiting for support'],waiting_user:['live-pill','Support replied'],resolved:['neutral','Resolved']};
let supportCache=[],ticketId=null,ticketMsgs=[];
function supportView(){
 return `<div class="shell support-shell"><div class="page-head"><div class="eyebrow">🎧 ${tt('Help & Support')}</div><h1>${tt('How can we help?')}</h1>
 <p>${tt('Tell us what happened and attach photos, videos, screenshots or any file. A support agent will reply here — you get a notification. We usually reply within 2 hours (8 am – 10 pm).')}</p></div>
 <button class="button wide" data-action="ticket-new">➕ ${tt('New support request')}</button>
 <h2 class="support-h">${tt('Your requests')}</h2><div id="ticket-list" class="ticket-list"><p class="tiny">${tt('Loading…')}</p></div>
 <div class="support-help"><b>🆘 ${tt('In danger right now?')}</b> ${tt('Use SOS on your trip or call')} <a href="tel:112">112</a>.</div></div>`;
}
async function loadTickets(){
 const box=$('#ticket-list');if(!box)return;
 try{supportCache=await backend.myTickets()}catch(err){box.innerHTML=`<p class="form-error">${esc(err.message)}</p>`;return}
 if(!$('#ticket-list'))return;
 box.innerHTML=supportCache.length?supportCache.map(t=>{const [cls,label]=TICKET_STATUS[t.status]||['neutral',t.status];
  return `<button class="ticket-row" data-ticket="${t.id}"><span class="ticket-top"><b>#${t.id} · ${esc(t.subject)}</b><span class="pill ${cls}">${tt(label)}</span></span>
   <small>${esc(catLabel(t.category))} · ${tt('updated')} ${new Date(t.updated_at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:true})}</small></button>`}).join('')
  :`<div class="empty-state"><p>${tt('No requests yet.')}</p></div>`;
}
function ticketView(){
 const t=supportCache.find(x=>x.id===ticketId);
 if(!t){view='support';return supportView()}
 const [cls,label]=TICKET_STATUS[t.status]||['neutral',t.status];
 return `<div class="shell support-shell"><button class="button light small" data-view="support">← ${tt('All requests')}</button>
 <div class="ticket-head"><div><h1>#${t.id} · ${esc(t.subject)}</h1><p class="tiny">${esc(catLabel(t.category))}</p></div><span class="pill ${cls}">${tt(label)}</span></div>
 ${t.status==='resolved'&&t.resolution?`<div class="status-box"><strong>✅ ${tt('Resolution')}</strong>${esc(t.resolution)}</div>`:t.status==='waiting_agent'?`<div class="status-box warning"><strong>⏳ ${tt('A support agent will reply soon')}</strong>${tt('Usually within 2 hours (8 am – 10 pm). You will get a notification.')}</div>`:''}
 <div class="ticket-thread" id="ticket-thread"><p class="tiny">${tt('Loading…')}</p></div>
 <form id="ticket-reply" class="ticket-reply"><textarea name="body" rows="2" maxlength="2000" placeholder="${t.status==='resolved'?tt('Still need help? Reply to reopen.'):tt('Add more details…')}"></textarea>
 <div class="ticket-reply-row"><label class="button light small file-pick">📎 ${tt('Attach')}<input type="file" name="files" multiple hidden></label><span class="tiny pick-count"></span><button class="button small" type="submit">${tt('Send')}</button></div></form></div>`;
}
async function renderAttachments(list){
 if(!list?.length)return '';
 const items=await Promise.all(list.map(async p=>{let url='#';try{url=await backend.evidenceUrl(p)}catch{}
  const name=p.split('/').pop().replace(/^\d+-[a-z0-9]{5}-/,'');
  return /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(p)?`<a href="${url}" target="_blank" rel="noopener" class="att img"><img src="${url}" alt="${esc(name)}" loading="lazy"></a>`
   :/\.(mp4|mov|3gp|webm|mkv)$/i.test(p)?`<video class="att vid" src="${url}" controls preload="metadata"></video>`
   :`<a href="${url}" target="_blank" rel="noopener" class="att file">📄 ${esc(name)}</a>`}));
 return `<div class="atts">${items.join('')}</div>`;
}
async function loadThread(){
 const box=$('#ticket-thread');if(!box||!ticketId)return;
 try{ticketMsgs=await backend.ticketMessages(ticketId)}catch(err){box.innerHTML=`<p class="form-error">${esc(err.message)}</p>`;return}
 const html=await Promise.all(ticketMsgs.map(async m=>`<div class="tmsg ${m.is_agent?'agent':'me'}"><div class="tmsg-who">${m.is_agent?'🎧 '+tt('RideAlong Support'):tt('You')}<time>${new Date(m.created_at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:true})}</time></div>${m.body?`<p>${esc(m.body)}</p>`:''}${await renderAttachments(m.attachments)}</div>`));
 if($('#ticket-thread'))$('#ticket-thread').innerHTML=html.join('');
}
async function uploadAll(files,statusEl){
 const out=[];let i=0;
 for(const f of files){i++;if(statusEl)statusEl.textContent=`${tt('Uploading')} ${i}/${files.length}…`;out.push(await backend.uploadEvidence(f))}
 return out;
}
function newTicketModal(bookingId=null){
 const recent=trips.filter(t=>t.remote).slice(0,8);
 openModal(`<div class="ticket-modal"><h2 id="modal-title">🎧 ${tt('New support request')}</h2>
 <form id="ticket-form"><p class="label">${tt('What is it about?')}</p><div class="cat-grid">${SUPPORT_CATS.map(([k,i,l],n)=>`<label class="cat"><input type="radio" name="category" value="${k}" ${n===0?'checked':''}><span>${i}</span>${tt(l)}</label>`).join('')}</div>
 <label class="label">${tt('Which trip? (optional)')}<select name="booking"><option value="">${tt('Not about a trip')}</option>${recent.map(t=>`<option value="${esc(t.id)}" ${t.id===bookingId?'selected':''}>${esc(t.from)} → ${esc(t.to)} · ${dateLabel(t.date)} · ${esc(t.myRole==='driver'?t.passengerName:t.driver)}</option>`).join('')}</select></label>
 <label class="label">${tt('Short title')}<input name="subject" maxlength="120" required placeholder="${tt('e.g. Driver asked ₹200 extra')}"></label>
 <label class="label">${tt('What happened?')}<textarea name="body" rows="4" maxlength="2000" required placeholder="${tt('Tell us the details: when, how much, what was said…')}"></textarea></label>
 <label class="evidence-pick">📎 ${tt('Add evidence from gallery or files')}<small>${tt('Photos, videos, screenshots, PDFs, audio — up to 6 files, 25 MB each')}</small><input type="file" name="files" multiple hidden></label>
 <div class="pick-list" id="pick-list"></div><p class="form-error" id="ticket-err"></p>
 <button class="button wide" type="submit">${tt('Send to support')}</button></form></div>`);
}
document.addEventListener('change',e=>{
 if(e.target.name!=='files'||e.target.type!=='file')return;
 const files=[...e.target.files].slice(0,6),form=e.target.closest('form');
 if(e.target.files.length>6)toast(tt('Only the first 6 files will be attached.'));
 const list=form.querySelector('#pick-list')||form.querySelector('.pick-count');
 if(list)list.innerHTML=files.map(f=>`<span class="pick">${/^image\//.test(f.type)?'🖼️':/^video\//.test(f.type)?'🎬':'📄'} ${esc(f.name)} <small>${(f.size/1048576).toFixed(1)} MB</small></span>`).join('');
});
document.addEventListener('submit',async e=>{
 const f=e.target;if(f.id!=='ticket-form'&&f.id!=='ticket-reply')return;e.preventDefault();
 const btn=f.querySelector('[type=submit]'),files=[...(f.elements.files?.files||[])].slice(0,6),err=f.querySelector('#ticket-err');
 btn.disabled=true;const old=btn.textContent;
 try{
  const paths=files.length?await uploadAll(files,btn):[];
  if(f.id==='ticket-form'){
   const id=await backend.createTicket({category:f.elements.category.value,subject:f.elements.subject.value,body:f.elements.body.value,bookingId:f.elements.booking.value,files:paths});
   closeModal();toast(tt('Request sent. Support will reply here.'));
   supportCache=await backend.myTickets();ticketId=id;view='ticket';history.pushState(null,'','#ticket');render();
  }else{
   await backend.ticketReply(ticketId,f.elements.body.value,paths);
   supportCache=await backend.myTickets();render();
  }
 }catch(ex){if(err)err.textContent=ex.message;else toast(ex.message);btn.disabled=false;btn.textContent=old}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action="ticket-new"],[data-action="help-support"],[data-action="trip-support"],[data-ticket]');if(!b)return;
 e.stopPropagation();e.preventDefault();
 if(b.dataset.ticket){ticketId=Number(b.dataset.ticket);view='ticket';history.pushState(null,'','#ticket');render();window.scrollTo({top:0});return}
 if(b.dataset.action==='help-support'){navigate('support');return}
 if(b.dataset.action==='trip-support'){closeModal();newTicketModal(current);return}
 newTicketModal();
},true);
new MutationObserver(()=>{
 const l=$('#ticket-list');if(l&&!l.dataset.loaded){l.dataset.loaded='1';void loadTickets()}
 const t=$('#ticket-thread');if(t&&t.dataset.for!==String(ticketId)){t.dataset.for=String(ticketId);void loadThread()}
}).observe(document.getElementById('app'),{childList:true,subtree:true});

// ---------------------------------------------------------------- Uber-style place search + "select on map"
const nearCityName=pt=>{const c=closestCity(pt,80);return c?(CITY_NAMES.find(n=>cityKey(n)===c.city)||c.city):''};
const POPULAR=['Delhi','Gurugram','Noida','Jaipur','Agra','Chandigarh','Lucknow','Dehradun'];
const PLACE_TITLES={from:'Pickup point',pfrom:'Starting point',to:'Where to?',pickup:'Exact pickup point',drop:'Drop point'};
let placeBox=null,placeCtl=null,placeTimer=null,placeList=[];
function closePlaces(){placeBox?.remove();placeBox=null;placeCtl?.abort()}
function setPlace(input,p){
 input.value=p.label;input.dataset.label=p.label;input.dataset.city=p.city||p.label;
 input.dataset.lat=p.lat??'';input.dataset.lng=p.lng??'';
 if(p.lat!=null)places.setBias(p);
 const kind=input.dataset.place;
 // starting point also fills the exact pickup (publish form) if empty
 if(kind==='pfrom'){const pk=input.form?.elements.pickup;if(pk&&!pk.value&&p.label!==p.city){pk.value=p.label;pk.dataset.lat=p.lat;pk.dataset.lng=p.lng}}
 closePlaces();input.dispatchEvent(new Event('change',{bubbles:true}));
 const order=['from','pfrom','to','pickup','drop'],next=[...(input.form?.querySelectorAll('[data-place]')||[])].find(el=>order.indexOf(el.dataset.place)>order.indexOf(kind)&&!el.value);
 if(next&&kind!=='pickup')setTimeout(()=>next.focus(),50);else input.blur();
}
function placeRow(p,i){return `<button type="button" class="pl-row" data-pi="${i}"><span class="pl-ic">${p.icon||'📍'}</span><span class="pl-tx"><b>${esc(p.label)}</b>${p.sub?`<small>${esc(p.sub)}</small>`:''}</span></button>`}
function showPlaces(input,list,{loading=false,error=''}={}){
 const kind=input.dataset.place,q=input.value.trim();placeList=list;
 if(!placeBox){placeBox=document.createElement('div');placeBox.className='pl-box';placeBox.setAttribute('role','listbox')}
 const anchor=input.closest('.home-route')||input.closest('label')||input.parentElement;
 if(placeBox.parentElement!==anchor){anchor.style.position='relative';anchor.appendChild(placeBox)}
 const actions=`${['from','pfrom','pickup'].includes(kind)?`<button type="button" class="pl-row pl-act" data-pact="here"><span class="pl-ic">🎯</span><span class="pl-tx"><b>${tt('Use current location')}</b><small>${tt('Pick up from where you are')}</small></span></button>`:''}
  <button type="button" class="pl-row pl-act" data-pact="map"><span class="pl-ic">🗺️</span><span class="pl-tx"><b>${tt('Select on map')}</b><small>${tt('Move the map and drop the pin')}</small></span></button>`;
 const body=loading?`<div class="pl-note">${tt('Searching…')}</div>`:error?`<div class="pl-note">${esc(error)}</div>`
  :list.length?list.map(placeRow).join(''):q.length>=2?`<div class="pl-note">${tt('No places found. Try a nearby landmark or select on map.')}</div>`
  :`<div class="pl-chips">${POPULAR.map(c=>`<button type="button" class="chip" data-pcity="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
 placeBox.innerHTML=q.length>=2?body+actions:actions+body;
}
async function runPlaceSearch(input){
 const q=input.value.trim();
 if(q.length<2){showPlaces(input,[]);return}
 showPlaces(input,[],{loading:true});
 placeCtl?.abort();placeCtl=new AbortController();
 try{const list=await places.searchPlaces(q,{signal:placeCtl.signal});if(document.activeElement===input)showPlaces(input,list)}
 catch(err){if(err.name!=='AbortError')showPlaces(input,[],{error:tt('No internet? Type the city name or select on map.')})}
}
async function pickOnMap(input){
 closePlaces();input.blur();
 const la=parseFloat(input.dataset.lat),ln=parseFloat(input.dataset.lng);
 const {openMapPicker}=await import('./map-picker.js');
 const p=await openMapPicker({title:tt(PLACE_TITLES[input.dataset.place]||'Choose on map'),confirmText:tt('Confirm location'),start:isFinite(la)?{lat:la,lng:ln}:null,
  locate:async()=>{const g=await getPrecise();return {lat:g.coords.latitude,lng:g.coords.longitude}}});
 if(p)setPlace(input,{...p,city:p.city||nearCityName({lat:p.lat,lng:p.lng})||p.label});
}
async function useHere(input){
 closePlaces();const old=input.placeholder;input.placeholder=tt('Finding your location…');input.value='';
 try{const g=await getPrecise(),lat=g.coords.latitude,lng=g.coords.longitude;places.setBias({lat,lng});
  let p;try{p=await places.reversePlace(lat,lng)}catch{p={label:tt('Current location'),sub:'',lat,lng,city:''}}
  setPlace(input,{...p,lat,lng,label:p.label||tt('Current location'),city:p.city||nearCityName({lat,lng})||''});
 }catch(err){toast(tt('Could not get your location. Turn on GPS or select on map.'))}finally{input.placeholder=old}
}
document.addEventListener('focusin',e=>{const i=e.target.closest?.('[data-place]');if(i){i.setAttribute('autocomplete','off');showPlaces(i,placeList.length&&placeBox?.parentElement?.contains(i)?placeList:[]);if(i.value.trim().length>=2)runPlaceSearch(i)}});
document.addEventListener('input',e=>{const i=e.target.closest?.('[data-place]');if(!i)return;delete i.dataset.lat;delete i.dataset.lng;i.dataset.city=i.value.trim();clearTimeout(placeTimer);placeTimer=setTimeout(()=>runPlaceSearch(i),280)});
document.addEventListener('pointerdown',e=>{if(placeBox&&!placeBox.contains(e.target)&&!e.target.closest('[data-place]'))closePlaces()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePlaces()});
document.addEventListener('click',e=>{
 const b=e.target.closest('.pl-box [data-pi],.pl-box [data-pact],.pl-box [data-pcity]');if(!b)return;
 e.preventDefault();e.stopPropagation();
 const input=placeBox?.parentElement?.querySelector('[data-place]');if(!input)return;
 if(b.dataset.pi!=null){setPlace(input,placeList[+b.dataset.pi]);return}
 if(b.dataset.pcity){const pt=cityPoint(b.dataset.pcity);setPlace(input,{label:b.dataset.pcity,city:b.dataset.pcity,lat:pt?.lat??null,lng:pt?.lng??null});return}
 if(b.dataset.pact==='map')void pickOnMap(input);
 if(b.dataset.pact==='here')void useHere(input);
},true);
// learn the user's area once for better suggestions (no prompt if permission not yet given)
navigator.permissions?.query({name:'geolocation'}).then(st=>{if(st.state==='granted')getPrecise().then(g=>places.setBias({lat:g.coords.latitude,lng:g.coords.longitude})).catch(()=>{})}).catch(()=>{});

// ---------------------------------------------------------------- block / unblock + delete account
let blockedSet=new Set();
async function refreshBlocks(){if(!REMOTE||signedOut())return;try{blockedSet=new Set(await backend.myBlocks())}catch{}}
setTimeout(refreshBlocks,2500);
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action="block-user"],[data-action="unblock-user"],[data-action="block-confirm"],[data-action="delete-account"],[data-action="delete-confirm"]');if(!b)return;
 e.stopPropagation();e.preventDefault();
 const t=trips.find(x=>x.id===current),a=b.dataset.action;
 try{
  if(a==='block-user'&&t){const who=t.myRole==='driver'?t.passengerName:t.driver;
   openModal(`<div class="report-modal"><h2 id="modal-title">🚫 ${tt('Block')} ${esc(who)}?</h2><p>${tt('They will not be able to message or call you, and you will not see their chat. They are not told. You can unblock anytime.')}</p><button class="button danger wide" data-action="block-confirm">${tt('Block')}</button><p class="tiny">${tt('Something serious happened? Also use Report a problem so our team can act.')}</p></div>`);return}
  if(a==='block-confirm'&&t){await backend.blockUser(t.id);await refreshBlocks();closeModal();toast(tt('Blocked.'));render();void refreshChatSummary?.();return}
  if(a==='unblock-user'&&t){await backend.unblockUser(t.id);await refreshBlocks();toast(tt('Unblocked.'));render();return}
  if(a==='delete-account'){
   openModal(`<div class="report-modal"><h2 id="modal-title">⚠️ ${tt('Delete your account')}</h2>
   <p>${tt('This permanently deletes your profile, rides, bookings, chats, documents and support requests. Upcoming trips will be cancelled and the other riders told. This cannot be undone.')}</p>
   <label class="label">${tt('Type DELETE to confirm')}<input id="delete-word" autocomplete="off" autocapitalize="characters"></label>
   <button class="button danger wide" data-action="delete-confirm">${tt('Delete my account')}</button></div>`);return}
  if(a==='delete-confirm'){
   const word=$('#delete-word')?.value||'';if(word.trim().toUpperCase()!=='DELETE'){toast(tt('Type DELETE to confirm.'));return}
   b.disabled=true;b.textContent=tt('Deleting…');
   await backend.deleteMyAccount(word);closeModal();stopPosting?.();localStorage.clear();toast(tt('Your account was deleted.'));setTimeout(()=>location.reload(),1200);
  }
 }catch(err){toast(err.message);b.disabled=false}
},true);
