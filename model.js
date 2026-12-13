import {nearbyRouteMatch} from './nearby.js';
export const WINDOW_MS=30*60*1000;
export const TERMINAL=new Set(['completed','cancelled','declined']);
export function trackingAllowed(trip,now=Date.now()){
 return ['confirmed','in_progress'].includes(trip.status)&&now>=trip.departure-WINDOW_MS&&now<=trip.departure+12*60*60*1000;
}
export function locationVisible(trip,now=Date.now()){
 return trackingAllowed(trip,now)&&trip.sharing===true;
}
export function pickupDue(trip,role,now=Date.now()){
 return trip.status==='confirmed'&&now>=trip.departure&&trip[role+'Pickup']==null;
}
export function answerPickup(trip,role,answer,now=Date.now()){
 if(!['driver','passenger'].includes(role)||typeof answer!=='boolean'||!pickupDue(trip,role,now))throw new Error('Pickup confirmation is not available yet.');
 const next={...trip,[role+'Pickup']:answer};
 if(next.driverPickup===true&&next.passengerPickup===true)next.status='in_progress';
 return next;
}
export function transition(trip,action){
 const next={...trip};
 if(action==='confirm'&&trip.status==='pending')next.status='confirmed';
 else if(action==='decline'&&trip.status==='pending')next.status='declined';
 else if(action==='cancel'&&['pending','confirmed'].includes(trip.status))next.status='cancelled';
 else if(action==='complete'&&trip.status==='in_progress'){next.status='completed';next.completedAt=Date.now();}
 else throw new Error('This action is not available for this trip.');
 if(TERMINAL.has(next.status))next.sharing=false;
 return next;
}
export function normalizeCity(value){return String(value).trim().toLowerCase().replace(/\s+/g,' ');}
export function searchRides(rides,query,now=Date.now()){
 const {date,seats=1,filter='all',sort='earliest'}=query;
 return rides.filter(r=>nearbyRouteMatch(r,query)&&r.date===date&&r.seats>=Number(seats)&&r.departure>now-10*60000&&(filter!=='ac'||r.ac)&&(filter!=='two'||r.seats>=2)&&(filter!=='ladies'||r.ladiesOnly===true||((r.onboard?.women||0)>=2&&(r.onboard?.men||0)>=1))&&(filter!=='women'||r.ladiesOnly===true||(r.onboard?.women||0)>0)&&(filter!=='instant'||r.bookingMode==='instant')).sort((a,b)=>sort==='price'?a.price-b.price:a.departure-b.departure);
}
export function confirmBooking(trip,ride){
 if(trip.status!=='pending'||trip.seats>ride.seats)throw new Error('Not enough seats available.');
 if(ride.departure<=Date.now())throw new Error('This ride has already departed.');
 return {trip:transition(trip,'confirm'),ride:{...ride,seats:ride.seats-trip.seats}};
}
export function localDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function formatTime(ms){return new Date(ms).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false});}
