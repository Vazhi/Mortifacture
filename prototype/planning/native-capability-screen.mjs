import {challengeOpening as api} from "../challenge-opening.mjs";
import {assemblyRoute} from "../assembly-fixtures.mjs";
const F={T:"Thermal",B:"Binding",R:"Runic"};
function ctl(initial){let v=api.load(api.save(initial));const req=r=>v=api.submit(v,r),wait=t=>v=api.advanceTo(v,v.now+t);
 function buy(op){const end=v.now+180000;while(v.now<end){if(api.status(v,op).ready){const n=v.civilization.counts[op]??0;req({type:"invoke",op});const j=api.lichJob(v);if(j){wait(j.due-v.now);if((v.civilization.counts[op]??0)>n)return true}}wait(4000)}return false}
 function ensure(kind,n){const station={channeler:"expandConduit",assembler:"expandWorkshop"}[kind];if(station)while(api.limit(v,kind)<n)if(!buy(station))throw Error(station);const q=n-api.workerStatus(v,kind).total;if(q>0){req({type:"demand",kind,count:q});const end=v.now+240000;while(v.now<end&&(api.queued(v)||api.delegated(v)))wait(4000);if(api.queued(v)||api.delegated(v))throw Error("demand "+kind)}}
 return {get v(){return v},req,wait,buy,ensure}}
export function mature(seq){const c=ctl(assemblyRoute(api,{sequence:[...seq].map(s=>F[s])}));c.req({type:"default",op:null});c.req({type:"stop"});for(let i=0;i<2;i++)if(!c.buy("developAssembly"))throw Error("develop");c.ensure("assembler",4);c.ensure("refiner",api.workerStatus(c.v,"refiner").total+4);c.ensure("collector",api.workerStatus(c.v,"collector").total+8);c.wait(24000);return c.v}
export function trial(initial,policy,profile="standard"){const c=ctl(initial),start=c.v.now,history=JSON.stringify(c.v.discoveries),e0=c.v.events.length,p0=api.population(c.v);let lost=null;
 if(policy==="selective"){c.ensure("channeler",8)}
 if(policy==="switch"){
 const p=api.abandonPreview(c.v,"imprintAssembly");lost=p;c.req({type:"abandonArchitecture",stage:p.stage,assetId:p.assetId});
 const op="trialAssemblyRunic";if(api.status(c.v,op).trial.gen===0){c.req({type:"modifyTarget",op:"advance",kind:"channeler"});if(!c.buy("advance"))throw Error("advance");c.wait(24000)}
 for(let i=0;i<3&&!c.v.activeTraits.imprintAssembly;i++)if(!c.buy(op))throw Error("trial");
 if(c.v.activeTraits.imprintAssembly!=="Runic")throw Error("not commissioned");c.ensure("assembler",4);
 }
 const prep=(c.v.now-start)/1000,initialStock={...c.v.stock};c.req({type:"beginCapability",profile});c.req({type:"demand",kind:"refiner",count:8});c.req({type:"demand",kind:"collector",count:policy==="aggressive"?16:4});c.wait(60000);
 const v=c.v,z=api.capabilityStatus(v).last;return {policy,profile,prep,preparationBirths:api.population(v)-p0-z.metrics.births,initialStock,finalStock:v.stock,success:z.success,common:z.common,alternatives:z.alternatives,net:z.net,peak:z.peak,metrics:z.metrics,lost,retained:v.activeTraits,history:JSON.stringify(v.discoveries)===history,manual:v.events.slice(e0).filter(e=>e.type==="completed"&&e.actor==="lich"&&["draw","recover","refine"].includes(e.op)).length,replay:JSON.stringify(v)===JSON.stringify(api.load(api.save(v)))};
}
export function screen(seq,profile="standard"){const v=mature(seq);return ["aggressive","retain","selective",...(seq[2]!=="R"?["switch"]:[])].map(policy=>{try{return {seq,...trial(v,policy,profile)}}catch(e){return {seq,policy,error:e.message}}})}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("native-capability-screen.mjs"))console.log(JSON.stringify((process.argv[2]?[process.argv[2]]:["TTT","BBB","RRR","RTT","RTB","TBR"]).flatMap(seq=>screen(seq,process.argv[3]??"standard")),null,2));
