import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
import { createSessionAPI } from './session.mjs';
import { createScarcityExperiment } from './scarcity.mjs';
export function sessionExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createSessionAPI,createScarcityExperiment){
 const a=createSessionAPI(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment),checks=[],refs=[],w={thermal:.1,binding:.15,runic:.75};
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 const init=(name,opts={})=>a.start(name,123456789,w,{...(name==="continuity"?{lineage:1}:{}),...opts});
 const tick=(s,commands)=>a.dispatch(s,commands===undefined?{type:"tick"}:{type:"tick",commands});
 const birth=id=>({op:"animate",operator:id,mode:"conservative"}),amb=id=>({op:"ambient",operator:id});
 const demo=(s,command)=>a.dispatch(s,{type:"demonstrate",command});
 const auth=(s,command,expose=false)=>a.dispatch(s,{type:"authorize",command,expose});
 const renew=(operator,target,property,retain="both")=>({op:"reincarnate",operator,target,property,retain});
 const round=s=>a.load(a.save(s)),same=(p,q)=>a.save(p)===a.save(q);
 const rejected=fn=>{try{fn();return false}catch{return true}};
 let s=init("expansion",{policy:"conservative"});const orig=a.save(s);
 s=a.dispatch(s,{type:"investigate",path:"retire:thermal"});const twice=a.dispatch(s,{type:"investigate",path:"retire:thermal"});
 assert("Artifact investigation is deterministic, idempotent, non-destructive and does not grant mastery",same(s,twice)&&s.state.tick===0&&s.state.mastery.length===0&&s.state.reliability.rng===123456789&&a.inspect(s).artifact.known["retire:thermal"].thermal===3);
 assert("Unknown investigation fails without mutation",rejected(()=>a.dispatch(s,{type:"investigate",path:"retire:fake"}))&&same(s,round(s)));
 for(let i=0;i<12;i++)s=tick(s);
 assert("Persisted selected Expansion objective completes through automatic policy",s.objective.completed?.tick===12&&s.state.stats.manual===0&&s.state.reliability.rng===123456789);
 refs.push({name:s.state.name,tick:s.objective.completed?.tick,evidence:s.objective.completed?.evidence});
 const manual=init("expansion");let m=manual;for(let i=0;i<12;i++){const actor=m.state.workers.find(v=>v.integrity>3);m=tick(m,[birth(actor.id),...m.state.workers.filter(v=>v.id!==actor.id&&v.integrity>3).map(v=>amb(v.id))]);}
 assert("Player-supplied command batches cannot be counted as autonomous growth",m.state.stats.manual===12&&m.objective.completed===null&&m.objective.trace.length===1);
 let c=init("conservation");c=tick(c,[birth(2),amb(1)]);c=tick(c,[birth(2),amb(1)]);c=demo(c,{op:"retire",id:2,property:"binding",replacement:3});c=tick(c,[birth(1),{op:"reclaim"},amb(3)]);c=tick(c,[birth(1),amb(3)]);c=demo(c,{op:"forge",operator:1,property:"binding"});c=a.dispatch(c,{type:"policy",name:"reconstruction",overrides:{target:10,specialists:3}});
 for(let i=0;i<90&&!c.objective.completed;i++)c=tick(c);
 assert("Deterministic session completes Conservation with binding-only mastery",!!c.objective.completed&&c.state.mastery.every(k=>k.endsWith(":binding"))&&c.objective.completed.evidence.reconstructed>=4);
 refs.push({name:c.state.name,tick:c.objective.completed?.tick,evidence:c.objective.completed?.evidence});
 function prepareContinuity(k){
 for(let i=0;i<3;i++)k=tick(k,[amb(2),amb(1)]);
 k=tick(k,[birth(1),amb(2)]);k=tick(k,[birth(1),amb(3)]);k=demo(k,{op:"retire",id:2,property:"thermal",replacement:3});k=demo(k,{op:"forge",operator:1,property:"thermal"});k=auth(k,renew(1,1,"runic"));k=a.dispatch(k,{type:"resolve"});return k;
 }
 let k=prepareContinuity(init("continuity"));k=a.dispatch(k,{type:"policy",name:"renew",overrides:{renewAt:23}});
 for(let i=0;i<90&&!k.objective.completed;i++)k=tick(k);
 assert("Selected Continuity lineage completes via autonomous qualified renewal and subsequent forging",!!k.objective.completed&&k.objective.completed.evidence.lineage===1&&k.objective.completed.evidence.qualifiedUses>=1&&!k.state.mastery.includes("forge:binding"));
 refs.push({name:k.state.name,tick:k.objective.completed?.tick,evidence:k.objective.completed?.evidence});
 const constrained=[];
 let ec=init("expansion",{fixture:"constrained",policy:"thermal"});for(let i=0;i<24&&!ec.objective.completed;i++)ec=tick(ec);constrained.push({name:"expansion",completed:ec.objective.completed});
 let cc=init("conservation",{fixture:"constrained"});cc=tick(cc,[birth(2)]);cc=tick(cc,[birth(2)]);cc=demo(cc,{op:"retire",id:2,property:"binding",replacement:3});cc=tick(cc,[{op:"reconstruct",operator:1}]);cc=tick(cc,[{op:"reconstruct",operator:1}]);cc=demo(cc,{op:"forge",operator:1,property:"binding"});cc=demo(cc,{op:"retire",id:3,property:"none",replacement:4});cc=a.dispatch(cc,{type:"policy",name:"materialFirst"});for(let i=0;i<180&&!cc.objective.completed;i++)cc=tick(cc);constrained.push({name:"conservation",completed:cc.objective.completed});
 let kc=prepareContinuity(init("continuity",{fixture:"constrained"}));kc=a.dispatch(kc,{type:"policy",name:"renew",overrides:{renewAt:15,materialReserve:4,reclaimMinimum:1}});for(let i=0;i<90&&!kc.objective.completed;i++)kc=tick(kc);constrained.push({name:"continuity",completed:kc.objective.completed});
 assert("All three named constrained configurations have deterministic objective completion through validated session commands",constrained.every(q=>q.completed)&&[ec,cc,kc].every(q=>same(q,round(q))));
 let t=init("continuity",{mode:"seeded"});t=auth(t,renew(1,1,"runic"));const replay=round(t);
 assert("Pending commitment, artifact and PRNG survive export/import",same(t,replay)&&same(a.dispatch(t,{type:"resolve"}),a.dispatch(replay,{type:"resolve"})));
 assert("Active commitment excludes ordinary ticks and committed background work",rejected(()=>tick(t))&&rejected(()=>a.dispatch(t,{type:"resolve",production:amb(1)})));
 const unchanged=a.save(t);
 assert("Malformed command/action cannot mutate live session",rejected(()=>a.dispatch(t,{type:"resolve",production:{...amb(2),demonstration:true}}))&&rejected(()=>a.dispatch(t,{type:"expireProtection"}))&&a.save(t)===unchanged);
 const corruptions=[
   v=>v.schema=999,v=>v.state.inventory.mana=-1,v=>v.state.workers.push({...v.state.workers[0]}),v=>v.state.nextId=1,v=>v.state.workers[0].property="unknown",v=>v.state.reliability.rng=0,v=>v.state.recovery.transition.ids=[],v=>v.state.stats.births++,v=>v.policy={name:"renew",overrides:{renewAt:999}},v=>v.objective.trace[0].pop++,v=>v.artifact.investigated=["reincarnate"],v=>v.state.config.baselineMana=0
 ];
 assert("Malformed and inconsistent saves rejected without affecting original",corruptions.every(change=>{const v=JSON.parse(unchanged);change(v);return rejected(()=>a.load(JSON.stringify(v)));})&&a.save(t)===unchanged);
 assert("Unsupported public zero-mana start rejected",rejected(()=>init("expansion",{config:{baselineMana:0}})));
 // Existing mastery survives a deliberately exposed collapse; no debug changes.
 let z=a.start("continuity",123456789,{thermal:.8,binding:.1,runic:.1},{lineage:1,mode:"seeded"});
 z=a.dispatch(z,{type:"manualAnimate"});z=demo(z,{op:"retire",id:2,property:"none",replacement:3});z=tick(z,[amb(3)]);
 while(z.state.tick<27)z=tick(z);
 const exposed=renew(1,3,"none");
 assert("Exposure requires explicit authorization when all recovery capacity is committed",!a.preview(z,exposed).recovery&&rejected(()=>auth(z,exposed,false)));
 z=auth(z,exposed,true);let n=0;while(z.state.recovery.transition&&n++<20)z=a.dispatch(z,{type:"resolve"});
 const collapsed=z.state.workers.length===0&&z.state.recovery.history.at(-1)?.outcome==="collapse",before=z;
 if(collapsed)z=a.dispatch(z,{type:"founder"});
 assert("Legal exposed collapse permits normal-cost lich foundation with previous mastery intact",collapsed&&z.state.workers.length===1&&z.state.inventory.remains===before.state.inventory.remains-1+before.state.config.remainsRate&&z.state.inventory.mana===before.state.inventory.mana-before.state.config.bindMana+before.state.config.baselineMana&&z.state.mastery.includes("retire:none"));
 assert("Objective and policy state replay byte-identically across subsequent autonomous ticks",same(tick(c),tick(round(c)))&&same(tick(k),tick(round(k))));
 assert("Initial inherited access is not pathway mastery",JSON.parse(orig).state.workers[0].property==="thermal"&&JSON.parse(orig).state.mastery.length===0);
 return {checks,passed:checks.filter(q=>q.pass).length,total:checks.length,refs,constrained,notes:["Session validation checks schema and consistency, not cryptographic authenticity or proof of all prior history.","Only supported protected variant C, positive passive mana public foundations; experimental overrides and A/B controls remain internal.","Deterministic and seeded mode chosen at foundation; no outcome override exposed.","Policy settings restricted to existing named generators; full player graph belongs to later interface."]};
}
const report=sessionExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createSessionAPI,createScarcityExperiment);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
