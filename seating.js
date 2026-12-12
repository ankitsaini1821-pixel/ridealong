// Women-safety seating rules (same rules are enforced on the server in SQL).
//  • 1 woman            → she sits in the FRONT seat (next to the driver).
//  • 2 or more women    → women sit in the BACK; at most 1 man may join, and he sits in FRONT.
//  • A man never shares the back row with a woman.
//  • Once any woman is on board, at most MAX_MEN_WITH_WOMEN men are allowed in the ride.
//  • A ride with a woman on board (or a ladies-only ride) is shown as "Women-friendly" (pink).
export const MAX_MEN_WITH_WOMEN=1;
export const FRONT_SEATS=1;

const count=(list,g)=>list.reduce((n,p)=>n+(p.gender===g?(p.seats??1):0),0);

// people: [{gender:'female'|'male'|'other', seats:n}] — "other" is seated like a man for safety rules.
export function planSeats(capacity,people){
 const W=count(people,'female'),M=people.reduce((n,p)=>n+(p.gender==='female'?0:(p.seats??1)),0);
 const back=Math.max(0,capacity-FRONT_SEATS);
 if(W+M>capacity)return {ok:false,reason:'Not enough seats left in this car.'};
 if(W===0)return {ok:true,women:0,men:M,front:M>0?['male']:[],back:Array(Math.max(0,M-1)).fill('male')};
 if(M>MAX_MEN_WITH_WOMEN)return {ok:false,reason:`For women's safety, only ${MAX_MEN_WITH_WOMEN} man can ride when a woman is on board.`};
 if(W===1){
  // she takes the front seat; a man (if any) sits in the back alone
  if(M>back)return {ok:false,reason:'Not enough seats left in this car.'};
  return {ok:true,women:1,men:M,front:['female'],back:Array(M).fill('male')};
 }
 // 2+ women: women in the back, a man (if any) in front
 if(M===1){
  if(W>back)return {ok:false,reason:'The back row is full of women, so a man cannot join this ride.'};
  return {ok:true,women:W,men:1,front:['male'],back:Array(W).fill('female')};
 }
 const inBack=Math.min(W,back);
 return {ok:true,women:W,men:0,front:Array(W-inBack).fill('female'),back:Array(inBack).fill('female')};
}

// Can a new passenger (gender, seats) join a ride that already has `onboard` people?
export function canJoin(capacity,onboard,newcomer){
 if(!['female','male','other'].includes(newcomer?.gender))return {ok:false,reason:'Please set your gender in your profile to book. It is used only for women-safety seating.'};
 const people=[{gender:'female',seats:onboard.women||0},{gender:'male',seats:onboard.men||0},newcomer];
 const plan=planSeats(capacity,people);
 if(!plan.ok)return plan;
 const seat=newcomer.gender==='female'?(plan.women===1?'front':'back'):(plan.women===0?'any':plan.women===1?'back':'front');
 return {...plan,seat};
}

export function womenFriendly(ride,onboard=ride.onboard){return ride.ladiesOnly===true||(onboard?.women||0)>0}

// Auto "Ladies only": 2+ women already in the back AND the front seat is taken (by anyone).
// The only seats left are back seats next to women, so only women can book them.
export function autoLadiesOnly(capacity,onboard){
 const W=onboard?.women||0,M=onboard?.men||0;
 if(W+M>=capacity)return false;   // full car: nothing left to book
 const plan=planSeats(capacity,[{gender:'female',seats:W},{gender:'male',seats:M}]);
 return plan.ok&&plan.back.filter(g=>g==='female').length>=2&&plan.front.length>=1;
}
export function ladiesOnlyNow(ride,capacity,onboard){return ride.ladiesOnly===true||autoLadiesOnly(capacity,onboard)}
