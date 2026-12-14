// Supabase adapter. Turns server rows into the same ride/trip shapes the app already renders,
// so app.js works the same in offline-preview mode and live mode.
import {supabaseConfig} from './backend-config.js';
import {ANDROID_GOOGLE_REDIRECT, parseAndroidGoogleReturn} from './google-oauth.js';

export const remoteEnabled=()=>!!(supabaseConfig&&supabaseConfig.url&&supabaseConfig.anonKey);
let sb=null,session=null;
let nativeGoogle;
const isAndroid=()=>globalThis.Capacitor?.getPlatform?.()==='android';
const pad=n=>String(n).padStart(2,'0');
// Rides are scheduled in India time regardless of the phone's timezone.
export function istDate(iso){const d=new Date(new Date(iso).getTime()+330*60000);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`}
export function istDeparture(date,time){return new Date(`${date}T${time}:00+05:30`).toISOString()}
const initials=name=>String(name||'S').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
function fail(error){if(error)throw new Error(error.message.replace(/^.*?ERROR:\s*/,''));}

export async function init(onAuthChange, {onGoogleError, onGoogleSuccess}={}) {
 if(!remoteEnabled())return null;
 const {createClient}=await import('./supabase.js');
 const android=isAndroid();
 sb=createClient(supabaseConfig.url,supabaseConfig.anonKey,{
  auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:!android,flowType:android?'pkce':'implicit'}
 });
 session=(await sb.auth.getSession()).data.session;
 sb.auth.onAuthStateChange((_e,s)=>{const changed=(s?.user?.id||null)!==(session?.user?.id||null);session=s;if(changed)onAuthChange?.(s)});
 if(android){
  const attemptedCodes=new Set();
  try {
   nativeGoogle=await import('./native-google.js');
   await nativeGoogle.listenForGoogleReturn(async url=>{
    const result=parseAndroidGoogleReturn(url);
    if(!result)return;
    if(result.error){onGoogleError?.(result.error);return;}
    if(attemptedCodes.has(result.code))return;
    attemptedCodes.add(result.code);
    try {
     const {data,error}=await sb.auth.exchangeCodeForSession(result.code);
     if(error||!data.session)throw new Error('Google session unavailable');
     session=data.session;
     onGoogleSuccess?.(data.user);
    } catch {
     onGoogleError?.('Google sign-in could not finish. Open RideAlong and try again.');
    }
   });
  } catch {
   // A missing or older native bridge should leave email and phone sign-in usable.
   nativeGoogle=null;
  }
 }
 return session;
}
export const currentUser=()=>session?.user??null;
export const userId=()=>currentUser()?.id??null;
export const client=()=>sb;

// ---------------------------------------------------------------- auth
export async function sendOtp(phone){fail((await sb.auth.signInWithOtp({phone})).error)}
export async function verifyOtp(phone,token){const {data,error}=await sb.auth.verifyOtp({phone,token,type:'sms'});fail(error);session=data.session;return data.user}
export async function sendEmailOtp(email){
 if(!sb)throw new Error('RideAlong is still connecting. Try again in a moment.');
 const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true}});
 if(error)throw Object.assign(new Error(error.message),{code:error.code});
}
export async function verifyEmailOtp(email,token){const {data,error}=await sb.auth.verifyOtp({email,token,type:'email'});fail(error);session=data.session;return data.user}
export async function googleSignIn(){
 if(!sb)throw new Error('RideAlong is still connecting. Try again in a moment.');
 const android=isAndroid();
 if(android&&!nativeGoogle)throw new Error('Update the RideAlong app to use Google sign-in on Android.');
 const redirectTo=android?ANDROID_GOOGLE_REDIRECT:location.origin+location.pathname;
 const {data,error}=await sb.auth.signInWithOAuth({
  provider:'google',
  options:{redirectTo,skipBrowserRedirect:android,queryParams:{prompt:'select_account'}}
 });
 fail(error);
 if(android){
  const authorizeUrl=new URL(data.url);
  if(authorizeUrl.origin!==new URL(supabaseConfig.url).origin||authorizeUrl.pathname!=='/auth/v1/authorize'){
   throw new Error('RideAlong could not open Google sign-in.');
  }
  await nativeGoogle.openGoogleBrowser(authorizeUrl.href);
 }
}
export async function signOut(){fail((await sb.auth.signOut()).error);session=null}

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
  pickupPoint:row.pickup_lat!=null&&row.pickup_lng!=null?{lat:row.pickup_lat,lng:row.pickup_lng}:null,status:row.status||'active',sharing:!!row.sharing};
}
export function mapTrip(b,ride,{me,driver,passenger,reviews=[],checks=[],incident=null}){
 const myRole=ride.driver_id===me?'driver':'passenger';
 const base=mapRide({...ride,driver_name:driver?.name,driver_verified:driver?.verified,driver_rating:driver?.rating,driver_rating_count:driver?.rating_count},me);
 const byRole=Object.fromEntries(reviews.map(r=>[r.author_role,{rating:r.rating,comment:r.comment,edited:r.edited,createdAt:Date.parse(r.created_at),updatedAt:Date.parse(r.updated_at)}]));
 return {...base,id:b.id,rideId:ride.id,remote:true,myRole,passengerId:b.passenger_id,passengerName:passenger?.name||'Passenger',
  seats:b.seats,price:b.price,status:b.status,bookingMode:b.booking_mode,
  negotiation:b.negotiation?{state:b.negotiation,proposedPrice:b.proposed_price,listedPrice:b.listed_price,fallbackConsent:b.fallback_consent}:null,
  driverPickup:b.driver_pickup,passengerPickup:b.passenger_pickup,pickupIssue:b.pickup_issue,
  gender:b.passenger_gender,seatPosition:b.seat_position,discountPaise:0,reviews:byRole,createdAt:Date.parse(b.created_at),
  completedAt:b.completed_at?Date.parse(b.completed_at):null,
  safety:{checks:checks.map(c=>({id:c.id,kind:c.kind,detail:c.detail,sentAt:Date.parse(c.sent_at),respondBy:Date.parse(c.respond_by),response:c.response,escalatedAt:c.escalated_at?Date.parse(c.escalated_at):null})),
   incident:incident?{reason:incident.reason,createdAt:Date.parse(incident.created_at),resolvedAt:incident.resolved_at?Date.parse(incident.resolved_at):null}:null}};
}
export function mapProfile(p){
 return p?{
  name:p.name,car:p.car||'',capacity:p.capacity||4,ac:p.ac!==false,
  gender:p.gender||null,phone:p.phone||null,emergencyContacts:Array.isArray(p.emergency_contacts)?p.emergency_contacts:[],referralCode:p.referral_code||null,
  verification:{licence:p.licence_status||'missing',aadhaar:p.aadhaar_status||'missing'}
 }:null;
}

// ---------------------------------------------------------------- reads
export async function myProfile(){
 const {data,error}=await sb.from('profiles').select('*').eq('id',userId()).maybeSingle();
 fail(error);
 return mapProfile(data);
}
export async function saveProfile({name,car,capacity,ac,gender,phone}){
 const patch={};
 if(phone!==undefined)patch.phone=phone;
 if(name!==undefined)patch.name=name;
 if(car!==undefined)patch.car=car;
 if(capacity!==undefined)patch.capacity=capacity;
 if(ac!==undefined)patch.ac=ac;
 if(gender)patch.gender=gender;
 if(Object.keys(patch).length)fail((await sb.from('profiles').update(patch).eq('id',userId())).error);
}
export async function getRide(id){
 const {data:ride,error}=await sb.from('rides').select('*').eq('id',id).maybeSingle();
 fail(error);
 if(!ride)return null;
 const driver=(await profilesById([ride.driver_id]))[ride.driver_id];
 return mapRide({...ride,driver_name:driver?.name,driver_verified:driver?.verified,
  driver_rating:driver?.rating,driver_rating_count:driver?.rating_count},userId());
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
 p_booking_mode:r.bookingMode,p_ladies_only:r.ladiesOnly===true,p_pickup:r.pickup||null,p_drop:r.drop||null,p_notes:r.notes||'',p_pickup_lat:r.pickupLat??null,p_pickup_lng:r.pickupLng??null});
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
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},p=>onChange('message',p.new))
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages'},p=>onChange('message_seen',p.new))
  .subscribe();
 return ()=>sb.removeChannel(ch);
}

// ---------------------------------------------------------------- driver document verification
const DOC_BUCKET='verification-docs';
export async function uploadVerification(docType,file){
 if(!file||!file.size)throw new Error('Choose a photo or PDF of the document.');
 if(file.size>5*1024*1024)throw new Error('The file must be smaller than 5 MB.');
 if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))throw new Error('Use a JPG, PNG, WebP or PDF file.');
 const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'}[file.type];
 const path=`${userId()}/${docType}-${Date.now()}.${ext}`;
 const up=await sb.storage.from(DOC_BUCKET).upload(path,file,{contentType:file.type,upsert:false});
 fail(up.error);
 const {data,error}=await sb.rpc('submit_verification',{p_doc_type:docType,p_file_path:path});
 if(error){await sb.storage.from(DOC_BUCKET).remove([path]);fail(error)}
 return data;
}
export async function myVerificationDocs(){
 const {data,error}=await sb.from('verification_documents').select('*').eq('user_id',userId()).order('created_at',{ascending:false});
 fail(error);return data||[];
}
// ---------------------------------------------------------------- call + chat
export async function tripContact(bookingId){const {data,error}=await sb.rpc('trip_contact',{p_booking:bookingId});fail(error);return (data||[])[0]||null}
export async function listMessages(bookingId){const {data,error}=await sb.from('messages').select('*').eq('booking_id',bookingId).order('id').limit(200);fail(error);return data||[]}
export async function sendMessage(bookingId,body){fail((await sb.from('messages').insert({booking_id:bookingId,body})).error)}

export async function chatSummaries(ids){if(!ids.length)return {};const me=userId();const {data,error}=await sb.from('messages').select('id,booking_id,sender_id,body,created_at').in('booking_id',ids).order('id',{ascending:false}).limit(500);fail(error);const out={};for(const m of data||[])if(!out[m.booking_id])out[m.booking_id]={lastId:m.id,body:m.body,at:Date.parse(m.created_at),mine:m.sender_id===me};return out}
export async function savePushToken(token){fail((await sb.rpc('save_push_token',{p_token:token,p_platform:'android'})).error)}

// realtime chat extras, SOS and live share
export async function markSeen(bookingId){const {error}=await sb.rpc('mark_messages_seen',{p_booking:bookingId});if(error)console.warn(error.message)}
export function typingChannel(bookingId,onTyping){
 if(!sb)return {ping(){},close(){}};
 const ch=sb.channel('typing-'+bookingId,{config:{broadcast:{self:false}}}).on('broadcast',{event:'typing'},m=>{if(m.payload?.user!==userId())onTyping()}).subscribe();
 let last=0;return {ping(){if(Date.now()-last<2500)return;last=Date.now();ch.send({type:'broadcast',event:'typing',payload:{user:userId()}})},close(){sb.removeChannel(ch)}};
}
export async function startLiveShare(bookingId){const {data,error}=await sb.rpc('start_live_share',{p_booking:bookingId});fail(error);return data}
export async function stopLiveShare(token){fail((await sb.rpc('stop_live_share',{p_token:token})).error)}
export async function postLivePoint(token,lat,lng,acc){const {error}=await sb.rpc('post_live_point',{p_token:token,p_lat:lat,p_lng:lng,p_accuracy:acc??null});if(error)throw new Error(error.message)}
export async function sosNow(bookingId){const {data,error}=await sb.rpc('sos_now',{p_booking:bookingId});fail(error);return data}
export async function saveEmergencyContacts(list){fail((await sb.from('profiles').update({emergency_contacts:list}).eq('id',userId())).error)}
export async function viewLiveShare(token){const {data,error}=await sb.rpc('view_live_share',{p_token:token});fail(error);return data}
// automatic driver location
export async function mySharingRides(){const {data,error}=await sb.rpc('my_sharing_rides');if(error)throw new Error(error.message);return (data||[]).map(r=>r.ride_id)}
export async function postDriverLocation(rideId,lat,lng,acc){const {error}=await sb.rpc('post_location',{p_ride:rideId,p_lat:lat,p_lng:lng,p_accuracy:acc??null});if(error)throw new Error(error.message)}
export async function driverLocation(bookingId){const {data,error}=await sb.rpc('driver_location',{p_booking:bookingId});fail(error);return data}
export function subscribeLocation(rideId,onPoint){
 if(!sb)return ()=>{};
 const ch=sb.channel('loc-'+rideId).on('postgres_changes',{event:'INSERT',schema:'public',table:'location_samples',filter:`ride_id=eq.${rideId}`},p=>onPoint({lat:p.new.lat,lng:p.new.lng,acc:p.new.accuracy_m,at:p.new.recorded_at})).subscribe();
 return ()=>sb.removeChannel(ch);
}
// trust + complaints
export async function trustProfile(userId){const {data,error}=await sb.rpc('trust_profile',{p_user:userId});fail(error);return data}
export async function reportUser(bookingId,reason,details){const {data,error}=await sb.rpc('report_user',{p_booking:bookingId,p_reason:reason,p_details:details||''});fail(error);return data}
// in-app calls (number masking): signalling over a realtime broadcast channel per booking
export async function startCall(bookingId){const {data,error}=await sb.rpc('start_call',{p_booking:bookingId});fail(error);return data}
export function callChannel(bookingId,onSignal){
 if(!sb)return {send(){},close(){}};
 let ready=false;const queue=[];
 const ch=sb.channel('call-'+bookingId,{config:{broadcast:{self:false,ack:false}}})
  .on('broadcast',{event:'sig'},m=>{if(m.payload?.from!==userId())onSignal(m.payload)})
  .subscribe(st=>{if(st==='SUBSCRIBED'){ready=true;queue.splice(0).forEach(p=>ch.send({type:'broadcast',event:'sig',payload:p}))}});
 return {send(t,data={}){const p={t,from:userId(),...data};if(ready)ch.send({type:'broadcast',event:'sig',payload:p});else queue.push(p)},close(){sb.removeChannel(ch)}};
}
// customer support tickets
const EVIDENCE='support-evidence';
export async function uploadEvidence(file){
 if(!file||!file.size)throw new Error('Choose a file.');
 if(file.size>25*1024*1024)throw new Error(`${file.name}: max 25 MB per file.`);
 const safe=String(file.name||'file').normalize('NFKD').replace(/[^A-Za-z0-9._-]+/g,'_').slice(-80)||'file';
 const path=`${userId()}/${Date.now()}-${Math.random().toString(36).slice(2,7)}-${safe}`;
 fail((await sb.storage.from(EVIDENCE).upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false})).error);
 return path;
}
export async function evidenceUrl(path){const {data,error}=await sb.storage.from(EVIDENCE).createSignedUrl(path,3600);fail(error);return data.signedUrl}
export async function createTicket({category,subject,body,bookingId,files}){const {data,error}=await sb.rpc('create_ticket',{p_category:category,p_subject:subject,p_body:body,p_booking:bookingId||null,p_files:files||[]});fail(error);return data}
export async function ticketReply(ticketId,body,files){fail((await sb.rpc('ticket_reply',{p_ticket:ticketId,p_body:body||'',p_files:files||[]})).error)}
export async function myTickets(){const {data,error}=await sb.from('support_tickets').select('*').order('updated_at',{ascending:false}).limit(50);fail(error);return data||[]}
export async function ticketMessages(ticketId){const {data,error}=await sb.from('support_messages').select('*').eq('ticket_id',ticketId).order('id').limit(300);fail(error);return data||[]}
// block + account deletion
export async function blockUser(bookingId){fail((await sb.rpc('block_user',{p_booking:bookingId})).error)}
export async function unblockUser(bookingId){fail((await sb.rpc('unblock_user',{p_booking:bookingId})).error)}
export async function myBlocks(){const {data,error}=await sb.from('user_blocks').select('blocked_id');fail(error);return (data||[]).map(x=>x.blocked_id)}
export async function deleteMyAccount(word){
 const me=userId();
 for(const bucket of ['verification-docs','support-evidence']){try{const {data}=await sb.storage.from(bucket).list(me,{limit:1000});if(data?.length)await sb.storage.from(bucket).remove(data.map(f=>`${me}/${f.name}`))}catch{}}
 fail((await sb.rpc('delete_my_account',{p_confirm:word})).error);
 try{await sb.auth.signOut()}catch{}
}
