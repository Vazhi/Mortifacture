// Focused real-command regression: no latched shutdown; individual work remains funded.
import assert from "node:assert/strict";
import {conversionOpening as api} from "../thermal-opening-polish-73-engine.mjs";
function witness(api,ok){
 let v=api.start();const send=r=>v=api.submit(v,r),advance=ms=>v=api.advanceTo(v,v.now+ms),recur=(op,ms)=>{send({type:"select",op});advance(ms);send({type:"stop"})},buy=op=>{send({type:"invoke",op});advance(api.lichJob(v).due-v.now)};
 send({type:"protectLichCommitment"});recur("draw",16000);recur("recover",9000);buy("embody");buy("animate");buy("animate");advance(15000);recur("draw",40000);buy("empower");buy("empower");recur("draw",20000);send({type:"project",op:"trialTransmutationThermal"});advance(16000);buy("deepenDraw");
 const beforeWait=v.stock.remains;advance(120000);ok(v.stock.remains>beforeWait,"independent gathering continues");ok(v.stats.failedByOp.refine>0,"actual unpaid failure");ok(!v.jobs.some(j=>j.op==="refine"),"unfunded refiner waits");const before=v.events.length;
 const failed=v.stats.failedByOp.refine;recur("draw",60000);const completed=v.events.slice(before).filter(x=>x.op==="refine"&&x.type==="completed").length;ok(completed>0,"automatic funded resumption");ok(v.stats.failedByOp.refine===failed,"no further failure in recovery witness");
 send({type:"suspend",kind:"refiner",value:true});const n=v.events.filter(x=>x.op==="refine"&&x.type==="completed").length;advance(24000);ok(v.events.filter(x=>x.op==="refine"&&x.type==="completed").length===n,"explicit suspension preserved");
 send({type:"suspend",kind:"refiner",value:false});advance(12000);ok(v.events.filter(x=>x.op==="refine"&&x.type==="completed").length>n,"deliberate suspension can resume");
 ok(JSON.stringify(v)===JSON.stringify(api.load(api.save(v))),"canonical replay");
 return {completed,failed,stock:v.stock,at:v.now,commands:v.journal.length};
}
console.log(witness(api,(b,m)=>assert(b,m)));console.log("Mana shortage: independent gathering, automatic funded resumption, explicit suspension and replay PASS.");
