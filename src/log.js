// Finished rides, kept in the browser: the newest first, and the best one of every run.
const KEY='troll-paevik',read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v?.rides)?{...v,rides:v.rides.filter(r=>typeof r?.run==='string'),best:v.best||{}}:{rides:[],best:{}}}catch{return {rides:[],best:{}}}}
export const history=()=>read()
// Returns whether this was the best whole ride on that run so far.
export function record(ride){
 const v=read(),old=v.best[ride.run],better=ride.part==='koik'&&(!old||ride.score>old.score||ride.score===old.score&&ride.time<old.time)
 v.rides=[ride,...v.rides].slice(0,40);if(better)v.best[ride.run]=ride
 try{localStorage.setItem(KEY,JSON.stringify(v))}catch{}
 return better&&!!old
}
export const best=run=>read().best[run]
