// Illustrative product-preview values only. These are NOT fetched bus fares.
// Production must use an operator/admin-managed, dated route + bus-class reference.
const references={
 'gurugram|chandigarh':500,'gurgaon|chandigarh':500,'delhi|chandigarh':500,'noida|chandigarh':550,
 'delhi|jaipur':400,'jaipur|delhi':400,
 'mumbai|pune':300,'pune|mumbai':300,
 'bengaluru|mysuru':300,'mysuru|bengaluru':300,
 'chandigarh|delhi':500,'delhi|agra':350,'agra|delhi':350,'delhi|dehradun':450,'dehradun|delhi':450,'delhi|lucknow':800,'lucknow|delhi':800,
 'bengaluru|chennai':550,'chennai|bengaluru':550,'hyderabad|vijayawada':450,'vijayawada|hyderabad':450,
 'ahmedabad|vadodara':200,'vadodara|ahmedabad':200,'indore|bhopal':300,'bhopal|indore':300,'kolkata|durgapur':250,'durgapur|kolkata':250
};
import {cityKey} from './nearby.js';
const key=(from,to)=>[from,to].map(cityKey).join('|');
export function farePolicy(from,to){
 const base=references[key(from,to)];
 return base?{base,min:Math.max(1,base-100),max:base+180,source:'Illustrative sample bus fare',sample:true}:null;
}
export function validateFare(from,to,price){
 const policy=farePolicy(from,to);
 if(!policy)throw new Error('A bus fare reference is not set for this route. Try Delhi–Jaipur, Delhi–Agra, Mumbai–Pune or Bengaluru–Chennai in this preview.');
 if(!Number.isInteger(price)||price<policy.min||price>policy.max)throw new Error(`Seat price must be between ₹${policy.min} and ₹${policy.max}.`);
 return price;
}
