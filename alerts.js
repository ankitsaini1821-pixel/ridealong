// Route alerts: a passenger saves a route; a newly published ride that matches would notify them.
import {cityKey} from './nearby.js';
export const MAX_ALERTS=10;
export function addAlert(alerts,{from,to,date=null},now=Date.now()){
 const f=String(from||'').trim(),t=String(to||'').trim();
 if(!f||!t||cityKey(f)===cityKey(t))throw new Error('Choose two different cities for the alert.');
 if(alerts.some(a=>cityKey(a.from)===cityKey(f)&&cityKey(a.to)===cityKey(t)&&(a.date||null)===(date||null)))throw new Error('You already have an alert for this route.');
 if(alerts.length>=MAX_ALERTS)throw new Error(`You can keep up to ${MAX_ALERTS} alerts.`);
 return [{id:`alert-${now}-${Math.random().toString(36).slice(2,8)}`,from:f,to:t,date:date||null,createdAt:now},...alerts];
}
export function removeAlert(alerts,id){return alerts.filter(a=>a.id!==id)}
export function matchingAlerts(alerts,ride){
 return alerts.filter(a=>cityKey(a.from)===cityKey(ride.from)&&cityKey(a.to)===cityKey(ride.to)&&(!a.date||a.date===ride.date));
}
