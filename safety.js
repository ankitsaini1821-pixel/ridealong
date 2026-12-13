// Women-safety check-ins for the app (server copy lives in supabase/migrations/*_women_safety.sql).
export const SAFETY={checkinMinutes:15,responseMinutes:3,emergencyNumber:'112',supportNumber:null,sosCountdownSeconds:5};
const MIN=60000;
export function safetyApplies(trip,now=Date.now()){
 return trip?.gender==='female'&&(trip.status==='in_progress'||(trip.status==='confirmed'&&now>=trip.departure));
}
export function openCheck(trip){return (trip.safety?.checks||[]).find(c=>!c.response&&!c.escalatedAt)||null}
export function nextCheckAt(trip){
 const checks=trip.safety?.checks||[];const last=checks.filter(c=>c.kind!=='sos').slice(-1)[0];
 return last?last.sentAt+SAFETY.checkinMinutes*MIN:trip.departure;
}
export function addCheck(trip,kind,now=Date.now(),detail=''){
 if(openCheck(trip))return trip;
 const check={id:`chk-${now}-${Math.random().toString(36).slice(2,6)}`,kind,detail,sentAt:now,respondBy:now+SAFETY.responseMinutes*MIN,response:null};
 return {...trip,safety:{...trip.safety,checks:[...(trip.safety?.checks||[]),check]}};
}
function escalate(trip,checkId,reason,now){
 const checks=(trip.safety?.checks||[]).map(c=>c.id===checkId?{...c,escalatedAt:now}:c);
 const incident=trip.safety?.incident&&!trip.safety.incident.resolvedAt?trip.safety.incident:{reason,createdAt:now};
 return {...trip,safety:{...trip.safety,checks,incident}};
}
export function respondCheck(trip,checkId,safe,now=Date.now()){
 const c=(trip.safety?.checks||[]).find(x=>x.id===checkId);
 if(!c)throw new Error('Safety check not found.');
 if(c.response)throw new Error('You have already replied.');
 const next={...trip,safety:{...trip.safety,checks:trip.safety.checks.map(x=>x.id===checkId?{...x,response:safe?'safe':'unsafe',respondedAt:now}:x)}};
 return safe?next:escalate(next,checkId,'passenger_unsafe',now);
}
export function triggerSos(trip,now=Date.now()){
 const check={id:`sos-${now}`,kind:'sos',sentAt:now,respondBy:now,response:'unsafe',respondedAt:now};
 return escalate({...trip,safety:{...trip.safety,checks:[...(trip.safety?.checks||[]),check]}},check.id,'sos',now);
}
// One scheduler tick: send a due check-in, or escalate an unanswered one.
export function tick(trip,now=Date.now()){
 if(!safetyApplies(trip,now))return {trip,event:null};
 const open=openCheck(trip);
 if(open){if(now>open.respondBy)return {trip:escalate(trip,open.id,'no_response',now),event:'escalated'};return {trip,event:null}}
 if(now>=nextCheckAt(trip))return {trip:addCheck(trip,'periodic',now),event:'check'};
 return {trip,event:null};
}
