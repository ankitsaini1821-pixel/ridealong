// Sharing: WhatsApp-first (most Indian users), native share sheet when available.
const fmtTime=ms=>new Date(ms).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true});
const fmtDate=d=>new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
export function appUrl(hash=''){
 const base=typeof location!=='undefined'?location.origin+location.pathname:'https://ridealong.app/';
 return base+(hash?'#'+hash:'');
}
export function rideShareText(r){
 return `🚗 ${r.from} → ${r.to}\n📅 ${fmtDate(r.date)} · ${fmtTime(r.departure)}\n💺 ${r.seats} seat${r.seats===1?'':'s'} left · ₹${r.price}/person${r.ladiesOnly?'\n👩 Ladies-only ride':''}\n📍 Pickup: ${r.pickup}\n\nBook on RideAlong:`;
}
export function tripShareText(t){
 return `Hi! I'm travelling with RideAlong carpool 🚗\n${t.from} → ${t.to}\n📅 ${fmtDate(t.date)} · pickup ${fmtTime(t.departure)}\n👤 Driver: ${t.driver}\n🚘 ${t.color?t.color+' ':''}${t.car}\n📍 Pickup: ${t.pickup}\n📍 Drop: ${t.drop}\nExpected arrival ~${fmtTime(t.departure+t.duration*60000)}. I'll message when I reach.`;
}
export function inviteText(code){
 return `I use RideAlong to share car rides between cities — cheaper than a cab, more comfortable than a bus, and no ads 🙌\nJoin with my code ${code}:`;
}
export function whatsappUrl(text,url=''){return 'https://wa.me/?text='+encodeURIComponent(url?text+'\n'+url:text)}
export async function share({title='RideAlong',text,url=''}){
 if(typeof navigator!=='undefined'&&navigator.share){
  try{await navigator.share({title,text,url:url||undefined});return 'shared'}catch(e){if(e&&e.name==='AbortError')return 'cancelled'}
 }
 window.open(whatsappUrl(text,url),'_blank','noopener');
 return 'whatsapp';
}
export async function copyText(text){
 try{await navigator.clipboard.writeText(text);return true}catch{return false}
}
export function referralCode(seed){
 let h=0;for(const c of String(seed||'saath'))h=(h*31+c.charCodeAt(0))>>>0;
 return 'RIDE'+h.toString(36).toUpperCase().slice(0,5).padEnd(5,'X');
}
