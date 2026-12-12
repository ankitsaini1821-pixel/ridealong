import {confirmBooking} from './model.js';
import {farePolicy} from './pricing.js';
export function requestTerms(ride,seats,{offerPrice=null,fallbackConsent=false}={}){
 if(!Number.isInteger(seats)||seats<1||seats>ride.seats)throw new Error('These seats are no longer available.');
 const bookingMode=ride.bookingMode==='instant'?'instant':'approval';
 if(offerPrice!==null){
  const floor=farePolicy(ride.from,ride.to)?.min??1;
  if(!Number.isInteger(offerPrice)||offerPrice<floor||offerPrice>=ride.price)throw new Error(`Offer a lower price between ₹${floor} and ₹${ride.price-1} per person.`);
  if(!fallbackConsent)throw new Error('Please agree to the listed-price fallback before sending your offer.');
  return {bookingMode,status:'pending',price:ride.price,negotiation:{state:'pending',proposedPrice:offerPrice,listedPrice:ride.price,fallbackConsent:true}};
 }
 return {bookingMode,status:'pending',price:ride.price,negotiation:null};
}
export function confirmListedBooking(trip,ride){
 if(trip.negotiation?.state==='pending')throw new Error('The driver must respond to the price offer first.');
 return confirmBooking(trip,ride);
}
export function acceptPriceOffer(trip,ride){
 if(trip.status!=='pending'||trip.negotiation?.state!=='pending')throw new Error('No pending price offer.');
 const proposed={...trip,price:trip.negotiation.proposedPrice,negotiation:{...trip.negotiation,state:'accepted'}};
 return confirmBooking(proposed,ride);
}
export function declinePriceOffer(trip,ride){
 if(trip.status!=='pending'||trip.negotiation?.state!=='pending'||!trip.negotiation.fallbackConsent)throw new Error('No authorised price fallback.');
 const fallback={...trip,price:trip.negotiation.listedPrice,negotiation:{...trip.negotiation,state:'declined'}};
 if(fallback.bookingMode==='instant')return confirmBooking(fallback,ride);
 return {trip:fallback,ride};
}
