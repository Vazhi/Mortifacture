import { createEngine } from './engine.mjs';
function filterExperiment(createEngine){
  const e=createEngine(),base={bindingShare:.5,target:8,reclaimBelow:12,idleReserve:1},checks=[];
  const assert=(name,pass)=>checks.push({name,pass:!!pass});
  function measure(start,run){
    const end=run.state,tail=run.trace.slice(-100),first=tail[0],last=tail.at(-1),delta={};
    for(const k of ["births","retired","expired","renewed","manual","forged","converted","blocked","reclaimed"])delta[k]=end.stats[k]-start.stats[k];
    return {from:start.tick,to:end.tick,population:end.workers.length,minLast100:Math.min(...tail.map(x=>x.population)),maxLast100:Math.max(...tail.map(x=>x.population)),last100StockChange:Object.fromEntries(["remains","material","mana"].map(k=>[k,last[k]-first[k]])),stock:end.inventory,delta,mastery:end.mastery,forms:end.workers.map(w=>({id:w.id,lineage:w.lineage,property:w.property,thermal:w.thermal,binding:w.binding,integrity:w.integrity}))};
  }
  const start=e.initial("continuity"),checkpoint=e.run(start,100,base).state;
  const waiting=e.run(checkpoint,214,base),wait=measure(checkpoint,waiting);
  let s=checkpoint;const intervention=[];
  function manual(cmd,p){s=e.step(s,cmd,p);intervention.push({tick:s.tick,commands:cmd,events:s.events,inventory:s.inventory});}
  for(const cmd of [
    [{op:"animate",operator:32},{op:"animate",operator:33}],
    [{op:"retire",id:32,property:"runic"},{op:"animate",operator:33},{op:"retire",id:36,property:"thermal"}],
    [{op:"forge",operator:33,property:"runic"}],
    [{op:"forge",operator:33,property:"thermal"}]
  ])manual(cmd,base);
  const p={...base,convert:true};s=e.run(s,8,p).state;
  manual([{op:"reincarnate",operator:43,target:43,property:"runic",retain:"both"}],p);
  manual([{op:"reincarnate",operator:s.workers.find(w=>w.property==="runic").id,target:44,property:"thermal",retain:"both"}],p);
  const rRun=e.run(s,200,{...p,renewAt:5,succession:[{property:"thermal",count:1,harvestAt:12}]});
  const hRun=e.run(s,200,{...p,succession:[{property:"thermal",count:1,harvestAt:12}]});
  const mRun=e.run(s,200,{...p,renewAt:5,succession:[{property:"thermal",count:2,harvestAt:12}]});
  const r=measure(s,rRun),h=measure(s,hRun),m=measure(s,mRun);
  const eligible=waiting.state.workers.find(w=>w.integrity>2);
  const denied=e.step(waiting.state,[{op:"reincarnate",operator:eligible.id,target:eligible.id,property:"none"}]);
  const alive=rRun.state.workers.find(w=>w.property==="runic");
  const permitted=e.step(rRun.state,[{op:"reincarnate",operator:alive.id,target:alive.id,property:"runic"}]);
  const deltaBirth=permitted.stats.births-rRun.state.stats.births,deltaLoss=permitted.stats.retired-rRun.state.stats.retired+permitted.stats.expired-rRun.state.stats.expired;
  const successor=permitted.workers.find(w=>w.lineage===alive.lineage&&w.predecessor===alive.id);
  assert("basic policy sustains population for 314 ticks without manual intervention",wait.minLast100>=6&&wait.maxLast100<=8&&waiting.state.stats.manual===0&&wait.delta.births>0&&wait.delta.expired>0&&Object.values(wait.last100StockChange).every(v=>v>=0));
  assert("waiting accumulates inputs but no new specialist or mastery",waiting.state.mastery.length===0&&waiting.state.workers.every(w=>w.property==="none")&&waiting.state.stats.forged===0&&waiting.state.stats.renewed===0&&waiting.state.inventory.mana>checkpoint.inventory.mana);
  assert("ample resources cannot substitute for a runic operator",denied.stats.renewed===waiting.state.stats.renewed&&denied.stats.blocked===waiting.state.stats.blocked+1);
  assert("legal intervention crosses limit without injected resources",s.stats.blocked===0&&s.stats.manual===9&&["forge:runic","forge:thermal","renew:runic:runic:both","renew:thermal:thermal:both"].every(k=>s.mastery.includes(k)));
  assert("mastered renewal maintains original lineages autonomously",r.delta.renewed>=2&&r.delta.manual===0&&[43,44].every(id=>r.forms.some(w=>w.lineage===id))&&r.delta.converted>0);
  assert("horizontal succession maintains thermal capability through repeated new lineages",h.delta.forged>=2&&h.delta.retired>=2&&h.delta.manual===0&&h.forms.some(w=>w.property==="thermal"&&w.lineage!==44)&&!h.forms.some(w=>w.lineage===43));
  assert("mixed strategy maintains two thermal lineages and runic continuity",m.delta.forged>=1&&m.delta.renewed>=2&&m.forms.filter(w=>w.property==="thermal").length===2&&m.forms.some(w=>w.lineage===43)&&m.delta.manual===0);
  assert("all tested autonomous branches sustain population and nondepleting end-window stocks",[r,h,m].every(x=>x.minLast100>=5&&Object.values(x.last100StockChange).every(v=>v>=0)));
  assert("runic operation executes and is population-neutral apart from unrelated births/losses",permitted.stats.renewed===rRun.state.stats.renewed+1&&!!successor&&!permitted.workers.some(w=>w.id===alive.id)&&successor.binding===alive.binding&&permitted.workers.length===rRun.state.workers.length+deltaBirth-deltaLoss);
  const qualified=rRun.state.workers.find(w=>w.property==="runic"&&w.binding>=rRun.state.config.bindingNeed);
  assert("renewed lineage retains binding qualification across forms",!!qualified&&qualified.id!==qualified.lineage&&qualified.binding>=2);
  const unknown=e.run(checkpoint,50,{...base,succession:[{property:"runic",count:1,harvestAt:12}],renewAt:5});
  assert("unmastered automation does not grant discovery",unknown.state.mastery.length===0&&unknown.state.stats.forged===0);
  let empty=e.initial("continuity");empty.workers=[];for(const k of Object.keys(empty.inventory))empty.inventory[k]=0;empty=e.run(empty,5).state;empty=e.step(empty,[{op:"animate"}]);
  assert("empty workforce and stock recover using normal source flow",empty.workers.length===1&&empty.stats.animated===1);
  return {checks,passed:checks.filter(x=>x.pass).length,total:checks.length,checkpoint:{tick:checkpoint.tick,population:checkpoint.workers.length,inventory:checkpoint.inventory},intervention,demonstrated:{tick:s.tick,stats:s.stats,mastery:s.mastery,inventory:s.inventory},branches:{waiting:wait,renewal:r,horizontal:h,mixed:m},counterfactual:{waitingRenewalBlocked:denied.stats.blocked-waiting.state.stats.blocked,learnedRenewalSucceeded:permitted.stats.renewed-rRun.state.stats.renewed,unrelatedBirths:deltaBirth,unrelatedLosses:deltaLoss,successor},notes:["Target 8 is chosen staffing policy, not technical cap 256.","All branches end at tick 314; advanced branches share tick 114 state.","Manual commands derived from observable deterministic fixture state; controller does not invent pathways.","End-window inventory drift and finite survival do not prove indefinite sustainability."]};
}
const result=filterExperiment(createEngine);
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)process.exitCode=1;
