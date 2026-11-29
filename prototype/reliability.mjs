import { createEngine } from './engine.mjs';
function reliabilityExperiment(createEngine){
  const e=createEngine(),checks=[];
  function check(name,pass){checks.push({name,pass:!!pass})}
  const base={bindingShare:.5,target:8,reclaimBelow:12,idleReserve:1};
  let s=e.run(e.initial("continuity"),100,base).state;
  for(const commands of [[{op:"animate",operator:32},{op:"animate",operator:33}],[{op:"retire",id:32,property:"runic"},{op:"animate",operator:33},{op:"retire",id:36,property:"thermal"}],[{op:"forge",operator:33,property:"runic"}],[{op:"forge",operator:33,property:"thermal"}]])s=e.step(s,commands,base);
  const p={...base,convert:true};s=e.run(s,8,p).state;
  s=e.step(s,[{op:"reincarnate",operator:43,target:43,property:"runic",retain:"both"}],p);
  s=e.step(s,[{op:"reincarnate",operator:s.workers.find(w=>w.property==="runic").id,target:44,property:"thermal",retain:"both"}],p);
  const weights={thermal:1/3,binding:1/3,runic:1/3};
  const profiles={
    equal:weights,thermalBinding:{thermal:.45,binding:.45,runic:.10},bindingRunic:{thermal:.10,binding:.45,runic:.45},bindingFocus:{thermal:.10,binding:.80,runic:.10},runicFocus:{thermal:.10,binding:.15,runic:.75}
  };
  const policies={
    horizontal:{...p,succession:[{property:"thermal",count:1,harvestAt:12}]},
    continuity:{...p,renewAt:5,succession:[{property:"thermal",count:1,harvestAt:12}]},
    mixed:{...p,renewAt:5,succession:[{property:"thermal",count:2,harvestAt:12}]}
  };
  const start=e.enableReliability(s,123456789,weights);
  const a=e.run(start,60,policies.mixed).state,b=e.run(JSON.parse(JSON.stringify(start)),60,policies.mixed).state;
  check("seed and state replay exactly",JSON.stringify(a)===JSON.stringify(b));
  let test=e.enableReliability(e.initial("expansion"),123456789,{thermal:0,binding:1,runic:0});
  test=e.step(test,[{op:"assign",id:1,role:"convert"}]);
  check("failed conversion consumes remains and wear but awards no experience",test.reliability.failures.convert===1&&test.workers[0].thermal===0&&test.workers[0].integrity===28&&test.inventory.remains===6&&test.inventory.mana===5);
  let blocked=e.enableReliability(e.initial("expansion"),123456789,weights);blocked.inventory.remains=0;const n=e.step(blocked,[{op:"assign",id:1,role:"convert"}]);
  check("blocked operation does not consume random draw",n.reliability.rng===blocked.reliability.rng&&!n.reliability.attempts.convert);
  const manual=e.step(e.enableReliability(e.initial("expansion"),123456789,weights),[{op:"animate"}]);
  check("manual bootstrap remains deterministic at normal cost",manual.stats.births===1&&manual.reliability.rng===123456789&&manual.inventory.mana===2);
  check("commitment changes chances in opposite directions",e.reliability(e.enableReliability(s,1,profiles.bindingFocus),"animate",s.workers[0])>e.reliability(start,"animate",s.workers[0])&&e.reliability(e.enableReliability(s,1,profiles.bindingFocus),"convert",s.workers[0])<e.reliability(start,"convert",s.workers[0]));
  const seeds=Array.from({length:48},(_,i)=>(Math.imul(i+1,2654435761)>>>0)||1),rows=[];
  for(const [profile,w] of Object.entries(profiles))for(const [policy,p] of Object.entries(policies)){
    let alive=0,thermal=0,runic=0,both=0,originalBoth=0,population=0,failures=0,attempts=0,nondepleting=0,accounting=true,conversions=0,renewals=0;
    for(const seed of seeds){
      const run=e.run(e.enableReliability(s,seed,w),200,p),v=run.state,tail=run.trace.slice(-100);
      const t=v.workers.some(w=>w.property==="thermal"),r=v.workers.some(w=>w.property==="runic");
      alive+=v.workers.length>0;thermal+=t;runic+=r;both+=t&&r;originalBoth+=[43,44].every(id=>v.workers.some(w=>w.lineage===id));population+=v.workers.length;
      conversions+=v.stats.converted-s.stats.converted;renewals+=v.stats.renewed-s.stats.renewed;
      failures+=Object.values(v.reliability.failures).reduce((a,b)=>a+b,0);attempts+=Object.values(v.reliability.attempts).reduce((a,b)=>a+b,0);
      nondepleting+=["remains","mana","material"].every(k=>tail.at(-1)[k]>=tail[0][k]);
      accounting&&=v.workers.length===s.workers.length+v.stats.births-s.stats.births-(v.stats.retired-s.stats.retired)-(v.stats.expired-s.stats.expired)&&Object.values(v.inventory).every(n=>n>=0)&&new Set(v.workers.map(w=>w.id)).size===v.workers.length;
    }
    rows.push({profile,policy,n:seeds.length,alive,thermal,runic,both,originalBoth,meanPopulation:population/seeds.length,meanConversions:conversions/seeds.length,meanRenewals:renewals/seeds.length,failures,attempts,nondepleting,accounting});
  }
  check("all stochastic runs conserve population, inventory and IDs",rows.every(r=>r.accounting));
  return {checks,passed:checks.filter(x=>x.pass).length,total:checks.length,checkpoint:{tick:s.tick,inventory:s.inventory,population:s.workers.length},profiles,seedList:seeds,rows,notes:["Paired seeds, common deterministic history and stock, 200 cycles per branch; random stream consumption differs by policy.","Fixed commitment weights are a provisional stand-in for real infrastructure trade-offs, not a committed UI or tech tree.","Automated animation, conversion, reconstruction, forging and reincarnation can fail. Manual direct commands, ambient collection, reclamation and retirement remain deterministic in this experiment; assigned work rolls even when manually assigned.","Failed renewal destroys the target and counts a permanent loss; other valid failed attempts consume inputs and operator wear. No successful-service experience.","One scenario, chosen target eight, abundant starting stock. No proof of long-run extinction probabilities or statistical unviability."]};
}
const report=reliabilityExperiment(createEngine);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
