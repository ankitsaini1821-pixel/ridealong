export function verificationStatus(profile={}){
 return profile.licence==='approved'&&profile.aadhaar==='approved'?'verified':'not_verified';
}
export function saveReview(trip,author,rating,comment='',now=Date.now()){
 if(trip.status!=='completed')throw new Error('Reviews open after the trip is completed.');
 if(!['driver','passenger'].includes(author))throw new Error('Unknown review author.');
 if(!Number.isInteger(rating)||rating<1||rating>5)throw new Error('Choose a rating from 1 to 5.');
 const text=String(comment).trim();if(text.length>500)throw new Error('Please keep the review under 500 characters.');
 const prior=trip.reviews?.[author];
 return {...trip,reviews:{...trip.reviews,[author]:{rating,comment:text,createdAt:prior?.createdAt??now,updatedAt:now,edited:!!prior}}};
}
// Same rule as SQL public.name_key / names_match: letters only, case and word order ignored.
export function nameKey(name){return String(name||'').toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean).sort().join(' ')}
export function namesMatch(a,b){const k=nameKey(a);return k!==''&&k===nameKey(b)}
