// Supabase adapter. Turns server rows into the same ride/trip shapes the app already renders,
// so app.js works the same in offline-preview mode and live mode.
import {supabaseConfig} from './backend-config.js';

export const remoteEnabled=()=>!!(supabaseConfig&&supabaseConfig.url&&supabaseConfig.anonKey);
let sb=null,session=null;
const pad=n=>String(n).padStart(2,'0');
// Rides are scheduled in India time regardless of the phone's timezone.
export function istDate(iso){const d=new Date(new Date(iso).getTime()+330*60000);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`}
export function istDeparture(date,time){return new Date(`${date}T${time}:00+05:30`).toISOString()}
const initials=name=>String(name||'S').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
function fail(error){if(error)throw new Error(error.message.replace(/^.*?ERROR:\s*/,''));}

export async function init(onAuthChange){
 if(!remoteEnabled())return null;
 const {createClient}=await import('./supabase.js');
 sb=createClient(supabaseConfig.url,supabaseConfig.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 session=(await sb.auth.getSession()).data.session;
 sb.auth.onAuthStateChange((_e,s)=>{const changed=(s?.user?.id||null)!==(session?.user?.id||null);session=s;if(changed)onAuthChange?.(s)});
 return session;
}
export const userId=()=>session?.user?.id||null;
export const client=()=>sb;

// ---------------------------------------------------------------- auth
export async function sendOtp(phone){fail((await sb.auth.signInWithOtp({phone})).error)}
export async function verifyOtp(phone,token){const {data,error}=await sb.auth.verifyOtp({phone,token,type:'sms'});fail(error);session=data.session;return data.user}
export async function sendEmailOtp(email){const web=/^https?:/.test(location.protocol)&&!window.Capacitor?.isNativePlatform?.();fail((await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true,...(web?{emailRedirectTo:location.origin+location.pathname}:{})}})).error)}
export async function verifyEmailOtp(email,token){const {data,error}=await sb.auth.verifyOtp({email,token,type:'email'});fail(error);session=data.session;return data.user}
// Sign in from a pasted sign-in link: either the email link itself (…/verify?token=…&type=…)
// or the page address it redirected to (…#access_token=…&refresh_token=…).
export function parseSignInLink(text){
 const s=String(text||'').trim();if(!s)return null;
 const hashPart=s.includes('#')?s.slice(s.indexOf('#')+1):'';const h=new URLSearchParams(hashPart);
 if(h.get('access_token')&&h.get('refresh_token'))return {kind:'session',access_token:h.get('access_token'),refresh_token:h.get('refresh_token')};
 if(h.get('error_description'))return {kind:'error',message:h.get('error_description').replace(/\+/g,' ')};
 let u;try{u=new URL(s)}catch{return null}
 const token=u.searchParams.get('token_hash')||u.searchParams.get('token');if(!token)return null;
 const t=u.searchParams.get('type');return {kind:'token',token_hash:token,type:t==='signup'?'signup':t==='invite'?'invite':'magiclink'};
}
export async function signInFromLink(text){
 const p=parseSignInLink(text);
 if(!p)throw new Error('Paste the full sign-in link from the email.');
 if(p.kind==='error')throw new Error(p.message);
 const {data,error}=p.kind==='session'?await sb.auth.setSession({access_token:p.access_token,refresh_token:p.refresh_token}):await sb.auth.verifyOtp({token_hash:p.token_hash,type:p.type});
 if(error)throw new Error(/expired|invalid/i.test(error.message)?'This link was already used or has expired. Request a new email.':error.message);
 session=data.session;return data.user;
}
export async function googleSignIn(){fail((await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}})).error)}
export async function signOut(){await sb.auth.signOut();session=null}

// ---------------------------------------------------------------- mapping (pure, unit-tested)
export function mapRide(row,me=null){
 const women=row.women_onboard??0,men=row.men_onboard??0;
 return {id:row.id,remote:true,sample:false,mine:!!me&&row.driver_id===me,driverId:row.driver_id,
  from:row.from_city,to:row.to_city,pickup:row.pickup,drop:row.drop_point,date:istDate(row.departure),
  time:new Date(row.departure).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'}),
  departure:Date.parse(row.departure),duration:row.duration_min,price:row.price,seats:row.seats_left,
  capacity:row.seats_total??(row.seats_left+women+men),onboard:{women,men},
  bookingMode:row.booking_mode,ladiesOnly:!!row.ladies_only,ac:!!row.ac,car:row.car||'Car',color:row.car_color||'',notes:row.notes||'',
  driver:row.driver_name||'RideAlong driver',initials:initials(row.driver_name),
  rating:row.driver_rating!=null?String(row.driver_rating):null,count:row.driver_rating_count||0,
  verification:row.driver_verified?{licence:'approved',aadhaar:'approved'}:{licence:'missing',aadhaar:'missing'},
  pickupPoint:null,status:row.status||'active',sharing:!!row.sharing};
}
export function mapTrip(b,ride,{me,driver,passenger,reviews=[],checks=[],incident=null}){
 const myRole=ride.driver_id===me?'driver':'passenger';
 const base=mapRide({...ride,driver_name:driver?.name,driver_verified:driver?.verified,driver_rating:driver?.rating,driver_rating_count:driver?.rating_count},me);
 const byRole=Object.fromEntries(reviews.map(r=>[r.author_role,{rating:r.rating,comment:r.comment,edited:r.edited,createdAt:Date.parse(r.created_at),updatedAt:Date.parse(r.updated_at)}]));
 return {...base,id:b.id,rideId:ride.id,remote:true,myRole,passengerName:passenger?.name||'Passenger',
  seats:b.seats,price:b.price,status:b.status,bookingMode:b.booking_mode,
  negotiation:b.negotiation?{state:b.negotiation,proposedPrice:b.proposed_price,listedPrice:b.listed_price,fallbackConsent:b.fallback_consent}:null,
  driverPickup:b.driver_pickup,passengerPickup:b.passenger_pickup,pickupIssue:b.pickup_issue,
  gender:b.passenger_gender,seatPosition:b.seat_position,discountPaise:0,reviews:byRole,createdAt:Date.parse(b.created_at),
  completedAt:b.completed_at?Date.parse(b.completed_at):null,
  safety:{checks:checks.map(c=>({id:c.id,kind:c.kind,detail:c.detail,sentAt:Date.parse(c.sent_at),respondBy:Date.parse(c.respond_by),response:c.response,escalatedAt:c.escalated_at?Date.parse(c.escalated_at):null})),
   incident:incident?{reason:incident.reason,createdAt:Date.parse(incident.created_at),resolvedAt:incident.resolved_at?Date.parse(incident.resolved_at):null}:null}};
}
export function mapProfile(p){return p?{name:p.name,car:p.car||'',capacity:p.capacity||4,ac:p.ac!==false,gender:p.gender||null,phone:p.phone||null,referralCode:p.referral_code||null,isSupport:!!p.is_support}:null}

// ---------------------------------------------------------------- reads
export async function myProfile(){const {data,error}=await sb.from('profiles').select('*').eq('id',userId()).maybeSingle();fail(error);return mapProfile(data)}
export async function saveProfile({name,car,capacity,ac,gender}){
 const patch={name,car,capacity,ac};if(gender)patch.gender=gender;
 fail((await sb.from('profiles').update(patch).eq('id',userId())).error);
}
export async function searchRides(q){
 const {data,error}=await sb.rpc('search_rides',{p_from:q.from,p_to:q.to,p_date:q.date,p_seats:Number(q.seats)||1,
  p_origin_lat:q.originPoint?.lat??null,p_origin_lng:q.originPoint?.lng??null,p_radius_km:q.nearby?40:0});
 fail(error);return (data||[]).map(r=>mapRide(r,userId()));
}
export async function popularRoutes(){const {data,error}=await sb.rpc('popular_routes',{p_limit:6});fail(error);return (data||[]).map(r=>({from:r.from_city,to:r.to_city,count:r.rides,min:r.min_price}))}
export async function myRides(){
 const {data,error}=await sb.from('rides').select('*').eq('driver_id',userId()).order('departure',{ascending:false}).limit(100);fail(error);
 const me=await profilesById([userId()]);
 return (data||[]).map(r=>mapRide({...r,driver_name:me[userId()]?.name,driver_verified:me[userId()]?.verified},userId()));
}
async function profilesById(ids){
 const uniq=[...new Set(ids.filter(Boolean))];if(!uniq.length)return {};
 const {data,error}=await sb.from('public_profiles').select('*').in('id',uniq);fail(error);
 return Object.fromEntries((data||[]).map(p=>[p.id,p]));
}
export async function myTrips(){
 const me=userId();
 const {data:bookings,error}=await sb.from('bookings').select('*, ride:rides(*)').order('created_at',{ascending:false}).limit(200);fail(error);
 const list=(bookings||[]).filter(b=>b.ride);if(!list.length)return [];
 const ids=list.map(b=>b.id);
 const [people,rv,ck,inc]=await Promise.all([
  profilesById(list.flatMap(b=>[b.ride.driver_id,b.passenger_id])),
  sb.from('reviews').select('*').in('booking_id',ids),
  sb.from('safety_checks').select('*').in('booking_id',ids).order('id'),
  sb.from('support_incidents').select('*').in('booking_id',ids).order('id',{ascending:false})]);
 for(const r of [rv,ck,inc])fail(r.error);
 return list.map(b=>mapTrip(b,b.ride,{me,driver:people[b.ride.driver_id],passenger:people[b.passenger_id],
  reviews:rv.data.filter(r=>r.booking_id===b.id),checks:ck.data.filter(c=>c.booking_id===b.id),
  incident:inc.data.find(i=>i.booking_id===b.id&&!i.resolved_at)||null}));
}
export async function myAlerts(){const {data,error}=await sb.from('ride_alerts').select('*').order('created_at',{ascending:false});fail(error);return (data||[]).map(a=>({id:a.id,from:a.from_city,to:a.to_city,date:a.travel_date,createdAt:Date.parse(a.created_at)}))}
export async function addAlert({from,to,date=null}){fail((await sb.from('ride_alerts').insert({from_city:from,to_city:to,travel_date:date})).error)}
export async function removeAlert(id){fail((await sb.from('ride_alerts').delete().eq('id',id)).error)}
export async function safetyConfig(){const {data}=await sb.from('safety_config').select('*').maybeSingle();return data}

// ---------------------------------------------------------------- writes (all go through server RPCs)
async function call(fn,args){const {data,error}=await sb.rpc(fn,args);fail(error);return data}
export const publishRide=(r,departures)=>call('publish_ride',{p_from:r.from,p_to:r.to,p_departures:departures,p_price:r.price,p_seats:r.seats,
 p_booking_mode:r.bookingMode,p_ladies_only:r.ladiesOnly===true,p_pickup:r.pickup||null,p_drop:r.drop||null,p_notes:r.notes||''});
export const requestBooking=(rideId,seats,offer=null,consent=false)=>call('request_booking',{p_ride:rideId,p_seats:seats,p_offer_price:offer,p_fallback_consent:consent});
export const respondBooking=(id,action)=>call('respond_booking',{p_booking:id,p_action:action});
export const cancelBooking=id=>call('cancel_booking',{p_booking:id});
export const answerPickup=(id,answer)=>call('answer_pickup',{p_booking:id,p_answer:answer});
export const completeBooking=id=>call('complete_booking',{p_booking:id});
export const leaveReview=(id,rating,comment)=>call('leave_review',{p_booking:id,p_rating:rating,p_comment:comment});
export const setSharing=(rideId,on)=>call('set_sharing',{p_ride:rideId,p_on:on});
export const respondSafetyCheck=(id,safe)=>call('respond_safety_check',{p_check:id,p_safe:safe});
export const triggerSos=bookingId=>call('trigger_sos',{p_booking:bookingId});

// ---------------------------------------------------------------- realtime: safety check-ins + notifications
export function subscribe(onChange){
 if(!sb||!userId())return ()=>{};
 const ch=sb.channel('me-'+userId())
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'safety_checks',filter:`passenger_id=eq.${userId()}`},p=>onChange('safety',p.new))
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:`user_id=eq.${userId()}`},p=>onChange('notification',p.new))
  .on('postgres_changes',{event:'*',schema:'public',table:'bookings'},p=>onChange('booking',p.new))
  .subscribe();
 return ()=>sb.removeChannel(ch);
}
