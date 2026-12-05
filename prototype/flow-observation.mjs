// Session-local observation only. No canonical state, journal, timer or ledger mutation.
import {channelDelta, manaMicro} from "./mana-flow.mjs";
const observationScale=1000000n;
const observationDirections=["produced","spent","lost","stock"];
const observationRoles=new Set(["lich","collector","refiner","channeler","assembler","relay","titan","other"]);
const observationKinds=new Set(["work","conversion","capital","research","recovery","transfer","other"]);
const observationBucket=t=>Math.max(1,Math.ceil(t/1000))*1000;
const observationFloor=t=>Math.floor(t/1000)*1000-60000;
const observationMicro=(n,f=0)=>BigInt(n??0)*observationScale+BigInt(f??0);
function observationSnapshot(v){
 const result={};
 for(const k of [...Object.keys(v.stock),"cinder"]){
  if(k==="cinder"){
   const c=v.thermal.combustion;
   result[k]={produced:observationMicro(c.cinderProduced),spent:observationMicro(c.cinderSpent),lost:0n,stock:observationMicro(c.cinderProduced-c.cinderSpent)};
  }else result[k]={produced:observationMicro(v.stats.produced[k],k==="mana"?v.manaProducedFraction:0),spent:observationMicro(v.stats.spent[k],k==="mana"?v.manaSpentFraction:0),lost:observationMicro(v.stats.lost[k]),stock:observationMicro(v.stock[k],k==="mana"?v.manaFraction:0)};
 }
 return result;
}
function observationEmpty(){return {produced:0n,spent:0n,lost:0n}}
function observationAdd(a,b){for(const d of ["produced","spent","lost"])a[d]+=b[d]??0n;return a}
function observationVector(cost={},out={},lost={}){
 return Object.fromEntries([...new Set([...Object.keys(cost),...Object.keys(out),...Object.keys(lost)])].map(k=>[k,{produced:observationMicro(out[k]),spent:observationMicro(cost[k]),lost:observationMicro(lost[k])}]));
}
function observationDifference(now,baseline){
 return Object.fromEntries(Object.keys(now).map(k=>[k,Object.fromEntries(observationDirections.map(d=>[d,now[k][d]-baseline[k][d]]))]));
}
function observationSame(a,b){return Object.keys(a).every(k=>observationDirections.every(d=>a[k][d]===b[k][d]))}
function observationFresh(v,reason="Session observation started"){
 const snap=observationSnapshot(v);
 return {origin:v.now,now:v.now,baseline:snap,current:snap,buckets:new Map(),boundaries:new Map(),details:[],admissions:new Map(),sequence:0,reason,fault:null};
}
// Fixed buckets (start,end]; t=0 point payments belong to the first bucket.
// Boundary snapshots are independent authoritative counters, never row sums.
export function createFlowObservation(initial,operationNames=[]){
 const allowed=new Set([...operationNames,"collect","channel","assemble","familyResearch","relay","repurposeForm","reclaimForm","discardForm","depowerForm","workforceOrder","retireInfrastructure","salvageArchitecture","titanOrder","runeOrder","fragmentStructure","unknown"]);
 let state=observationFresh(initial),cached=null;
 const reset=(v,reason)=>{state=observationFresh(v,reason);cached=null};
 function begin(v){
  const actual=observationSnapshot(v);
  const origin=v.now===state.now&&observationSame(actual,state.current)?state:observationFresh(v,"Observation reset: state/time changed outside observed commands");
  // Copy-on-write bucket maps. A failed public transaction never publishes this stage.
  const s={...origin,buckets:new Map(origin.buckets),boundaries:new Map(origin.boundaries),details:origin.details.slice(),admissions:new Map(origin.admissions)};
  const touched=new Set();
  const trim=t=>{
   const floor=observationFloor(t);
   for(const end of s.buckets.keys())if(end<=floor){s.buckets.delete(end);touched.delete(end)}
   for(const at of s.boundaries.keys())if(at<floor)s.boundaries.delete(at);
   s.details=s.details.filter(d=>observationBucket(d.at)>floor);
  };
  const checkpoint=(at,snap)=>{if(at%1000===0)s.boundaries.set(at,snap)};
  const bounded=()=>{while(s.admissions.size>16)s.admissions.delete(s.admissions.keys().next().value);while(s.admissions.size+s.details.length>32)s.details.shift()};
  const category=meta=>{
   const role=observationRoles.has(meta.role)?meta.role:"other",op=allowed.has(meta.op)?meta.op:"unknown",kind=observationKinds.has(meta.kind)?meta.kind:"other";
   return {role,op,kind};
  };
  const add=(at,meta,vector,count=0n,memberMs=0n)=>{
   const end=observationBucket(at);
   if(end<=observationFloor(s.now))return;
   const cat=category(meta),key=[cat.kind,cat.role,cat.op].join("|");
   let bucket=s.buckets.get(end);
   if(!touched.has(end)||!bucket){bucket=new Map(bucket);s.buckets.set(end,bucket);touched.add(end)}
   const prev=bucket.get(key);
   const row={...cat,count:(prev?.count??0n)+count,memberMs:(prev?.memberMs??0n)+memberMs,resources:{...(prev?.resources??{})}};
   for(const [k,d] of Object.entries(vector))row.resources[k]=observationAdd({...row.resources[k]??observationEmpty()},d);
   bucket.set(key,row);
  };
  const detail=(at,meta,vector,count,memberMs,extra={})=>{
   const frozen=s.admissions.get(meta.jobId);
   s.details.push({at,sequence:++s.sequence,...category(meta),jobId:meta.jobId??null,actor:meta.actor??null,quote:meta.quote??null,frozen:frozen??null,resources:vector,count,memberMs,...extra});
   bounded();
  };
  return {
   state:s,
   fail(error){s.fault=String(error?.message??error)},
   admit(meta){if(meta.jobId==null)return;s.admissions.set(meta.jobId,meta);bounded()},
   beforeTime(v,t,hasFlows){
    const old=v.now,snap=observationSnapshot(v);
    // The engine already slices actual accrual at aligned second boundaries.
    // If no accrual is possible, every skipped boundary has the same counters.
    checkpoint(old,snap);
    const first=Math.max(Math.floor(old/1000)*1000+1000,observationFloor(t));
    if(hasFlows&&first<t){s.fault="Actual accrual crossed an unsampled counter boundary";return}
    if(!hasFlows)for(let at=first;at<t;at+=1000)checkpoint(at,snap);
    s.now=t;trim(t);
   },
   afterTime(v){checkpoint(v.now,observationSnapshot(v))},
   point(at,meta,cost,out,cinderProduced=0,cinderSpent=0,count=1,endJob=true){
    const vector=observationVector(cost,out);
    if(cinderProduced||cinderSpent)vector.cinder={produced:observationMicro(cinderProduced),spent:observationMicro(cinderSpent),lost:0n};
    // Zero-resource completions retain paid count, without fake production.
    add(at,meta,vector,BigInt(count));detail(at,meta,vector,BigInt(count),0n);
    if(endJob&&meta.jobId!=null)s.admissions.delete(meta.jobId);
   },
   flow(start,from,funded,q,meta,actual){
    if(funded<=from)return;
    const absoluteEnd=start+funded,cut=Math.max(start+from,observationFloor(s.now));
    // A funded interval is split using the immutable cumulative rounding law,
    // never by dividing an aggregate or adding simulation ticks.
    for(let a=cut;a<absoluteEnd;){
     const b=Math.min(absoluteEnd,(Math.floor(a/1000)+1)*1000),d=a===start+from&&b===absoluteEnd?actual:channelDelta(q,a-start,b-start);
     const vector=observationVector(d.fuel);
     vector.mana=observationAdd(vector.mana??observationEmpty(),{produced:manaMicro(d.mana.whole,d.mana.fraction),spent:d.drain?manaMicro(d.drain.whole,d.drain.fraction):0n});
     const memberMs=BigInt(q.count)*BigInt(b-a);
     add(b,meta,vector,0n,memberMs);detail(b,meta,vector,0n,memberMs,{from:a,to:b,flowQuote:q});
     a=b;
    }
   },
   finish(v){
    s.now=v.now;s.current=observationSnapshot(v);checkpoint(v.now,s.current);trim(v.now);
    const floor=observationFloor(v.now);
    if(floor>=s.origin&&floor>0&&!s.boundaries.has(floor))s.fault="Missing independent retained-window boundary snapshot";
    // Retain metadata for current jobs only; details remain capped with it.
    const active=new Set(v.jobs.map(j=>j.id));
    for(const id of s.admissions.keys())if(!active.has(id))s.admissions.delete(id);
    bounded();
   }
  };
 }
 function commit(stage,v){stage.finish(v);state=stage.state;cached=null}
 function read(){
  if(cached)return cached;
  const floor=observationFloor(state.now),evicted=floor>=state.origin&&floor>0,start=evicted?floor:state.origin;
  const baseline=evicted?state.boundaries.get(floor):state.baseline;
  const totals=baseline?observationDifference(state.current,baseline):null;
  const merged=new Map();
  for(const [end,bucket] of state.buckets)if(end>floor)for(const [key,row] of bucket){
   let a=merged.get(key);if(!a){a={kind:row.kind,role:row.role,op:row.op,count:0n,memberMs:0n,resources:{}};merged.set(key,a)}
   a.count+=row.count;a.memberMs+=row.memberMs;
   for(const [k,d] of Object.entries(row.resources))observationAdd(a.resources[k]??=observationEmpty(),d);
  }
  const rows=[...merged.values()],residual={};
  if(totals)for(const [k,t] of Object.entries(totals)){
   const attributed=rows.reduce((sum,row)=>observationAdd(sum,row.resources[k]??{}),observationEmpty());
   residual[k]={produced:t.produced-attributed.produced,spent:t.spent-attributed.spent,lost:t.lost-attributed.lost,stock:t.stock-(t.produced-t.spent-t.lost)};
  }
  return cached={start,end:state.now,elapsed:state.now-start,origin:state.origin,evicted,reason:state.reason,fault:state.fault,totals,residual,rows,details:state.details.filter(d=>!evicted||observationBucket(d.at)>floor),bucketCount:state.buckets.size,boundaryCount:state.boundaries.size,detailCount:state.details.length,admissionCount:state.admissions.size};
 }
 return Object.freeze({begin,commit,read,reset,fault(v,error){reset(v,"Observation reset after instrumentation error");state.fault=String(error?.message??error)}});
}
