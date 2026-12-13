// Daily-commute helpers: one publish can create a ride for several dates.
export const REPEAT_OPTIONS=[['once','Just this date'],['weekdays1','Every weekday · 1 week'],['weekdays2','Every weekday · 2 weeks'],['monsat2','Mon–Sat · 2 weeks'],['daily7','Every day · 7 days']];
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
export function repeatDates(start,mode='once'){
 const first=new Date(start+'T12:00:00');
 if(Number.isNaN(first.getTime()))throw new Error('Choose a valid date.');
 if(mode==='once')return [start];
 const span=mode==='weekdays2'||mode==='monsat2'?14:7,weekdaysOnly=mode!=='daily7',out=[];
 if(!['weekdays1','weekdays2','monsat2','daily7'].includes(mode))throw new Error('Unknown repeat option.');
 for(let i=0;i<span;i++){const d=new Date(first);d.setDate(first.getDate()+i);const wd=d.getDay();if(weekdaysOnly&&(wd===0||(wd===6&&mode!=='monsat2')))continue;out.push(iso(d))}
 return out;
}
