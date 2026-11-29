import { createEngine } from './engine.mjs';
function runExperiments(createEngine){
  const e=createEngine(),checks=[];
  function check(name,fn){try{if(!fn())throw Error("assertion false");checks.push({name,pass:true});}catch(err){checks.push({name,pass:false,error:String(err)});}}
  function seed(name="expansion",config={},variant="C"){return e.initial(name,config,variant);}
  function copy(s){return JSON.parse(JSON.stringify(s));}
  check("deterministic replay and JSON round trip",()=>{const a=e.run(seed(),25,{bindingShare:.5,convert:true}).state,b=e.run(JSON.parse(JSON.stringify(seed())),25,{bindingShare:.5,convert:true}).state;return JSON.stringify(a)===JSON.stringify(b);});
  check("idle decay without service; productive wear",()=>{const s=seed(),n=e.step(s,[{op:"assign",id:1,role:"ambient"}]);return n.workers[0].integrity===s.config.integrity-s.config.decay-s.config.wear&&n.workers[0].thermal===1&&n.workers[1].integrity===s.config.integrity-s.config.decay&&n.workers[1].thermal===0;});
  check("thermal conversion is qualitative and consumes remains",()=>{let s=seed();const a=e.step(s,[{op:"assign",id:1,role:"convert"},{op:"assign",id:2,role:"convert"}]);return a.stats.converted===1&&a.workers[1].thermal===0&&a.inventory.remains===s.inventory.remains+s.config.remainsRate-1&&a.inventory.mana===s.inventory.mana+s.config.baselineMana+s.config.conversion;});
  check("lich animates from empty workforce at normal cost",()=>{let s=seed();s.workers=[];const n=e.step(s,[{op:"animate"},{op:"animate"}]);return n.workers.length===1&&n.stats.births===1&&n.inventory.mana===s.inventory.mana+s.config.baselineMana-s.config.bindMana;});
  check("outputs are unavailable until following tick",()=>{let s=seed();s.inventory.mana=0;s.inventory.remains=0;const n=e.step(s,[{op:"assign",id:1,role:"ambient"},{op:"animate"}]);return n.stats.births===0&&n.inventory.mana>0&&n.inventory.remains>0;});
  check("exclusive retirement; repeated ID rejected",()=>{let s=seed();s.workers[0].thermal=3;s.workers[0].binding=2;const n=e.step(s,[{op:"retire",id:1,property:"runic"},{op:"retire",id:1,property:"thermal"}]);return n.inventory.runic===1&&n.inventory.thermal===0&&n.stats.retired===1&&n.mastery.includes("retire:runic");});
  check("ineligible retirement leaves entity and inventory",()=>{let s=seed();const n=e.step(s,[{op:"retire",id:1,property:"runic"}]);return n.workers.length===2&&n.inventory.runic===0&&n.stats.retired===0;});
  check("actual binding work earns experience; blocked work does not",()=>{let s=seed();let a=e.step(s,[{op:"assign",id:2,role:"animate"}]);let b=copy(s);b.inventory.mana=0;b=e.step(b,[{op:"assign",id:2,role:"animate"}]);return a.workers.find(w=>w.id===2).binding===1&&b.workers.find(w=>w.id===2).binding===0;});
  check("qualified forge consumes imprint and material",()=>{let s=seed("conservation");s.workers[0].binding=2;s.inventory.thermal=1;const n=e.step(s,[{op:"forge",operator:1,property:"thermal"}]);return n.inventory.thermal===0&&n.workers.some(w=>w.id===3&&w.property==="thermal")&&n.stats.forged===1&&n.workers[0].binding===3;});
  check("reincarnation preserves selected history and lineage; no population gain or imprint",()=>{let s=seed("continuity");s.workers[1].thermal=4;s.workers[1].binding=3;s.inventory.binding=1;const n=e.step(s,[{op:"reincarnate",operator:1,target:2,property:"binding",retain:"thermal"}]);const w=n.workers.find(w=>w.predecessor===2);return n.workers.length===2&&n.stats.births===0&&n.stats.renewed===1&&w?.lineage===2&&w.thermal===4&&w.binding===0&&w.property==="binding"&&n.inventory.binding===0&&n.inventory.material===s.inventory.material-s.config.renewMaterial;});
  check("self-succession cannot double-count work or create copies",()=>{let s=seed("continuity");s.workers[0].binding=2;const n=e.step(s,[{op:"reincarnate",operator:1,target:1,property:"runic"},{op:"retire",id:1,property:"none"}]);return n.workers.length===2&&n.stats.renewed===1&&n.stats.retired===0&&n.workers.find(w=>w.lineage===1).binding===2;});
  check("terminal decay removes workforce; no phantom output",()=>{let s=seed();s.workers.forEach(w=>w.integrity=1);const n=e.step(s);return n.workers.length===0&&n.stats.expired===2&&n.inventory.material===s.inventory.material;});
  check("mastery guard blocks automatic retirement without demonstration",()=>{let s=seed();s.workers[0].role="ambient";s.workers[0].integrity=3;s.workers[0].thermal=3;s.workers[1].property="thermal";const n=e.step(s,[],{retireAt:4,harvest:"thermal"});return n.stats.retired===0;});
  check("guarded automatic retirement consumes exactly one and reserves existing replacement",()=>{let s=seed();s.workers[0].role="ambient";s.workers[0].integrity=3;s.workers[0].thermal=3;s.workers[1].property="thermal";s.mastery=["retire:thermal"];const n=e.step(s,[],{retireAt:4,harvest:"thermal"});return n.stats.retired===1&&n.workers.length===1&&n.workers[0].role==="ambient"&&n.workers[0].thermal===0&&n.inventory.thermal===1;});
  check("no negative stock or duplicated physical IDs in long runs",()=>Object.keys(e.fixtures).every(name=>{const r=e.run(seed(name),120,{bindingShare:.5,convert:true,preferRebuild:true,reclaimBelow:6,target:80});return r.trace.every(t=>["remains","material","mana","thermal","binding","runic"].every(k=>t[k]>=0))&&new Set(r.state.workers.map(w=>w.id)).size===r.state.workers.length&&r.state.workers.length===2+r.state.stats.births-r.state.stats.retired-r.state.stats.expired;}));
  // Paired history intervention: same stocks, same present roles, only past differs.
  const historyProbe=[];
  for(const variant of ["A","B","C"]){
    for(const prior of ["thermal","binding"]){
      const s=seed("expansion",{},variant);s.workers[0].property="none";s.workers[0].thermal=prior==="thermal"?3:0;s.workers[0].binding=prior==="binding"?2:0;s.inventory.material=4;s.inventory.mana=8;
      const action=variant==="A"?{op:"craft",property:"thermal"}:{op:"retire",id:1,property:"thermal"};
      const n=e.step(s,[action]);
      historyProbe.push({variant,prior,thermalImprint:n.inventory.thermal,population:n.workers.length,blocked:n.stats.blocked});
    }
  }
  // Counterfactual lineage vs retirement: test direct, matched initial history and resources.
  const line=seed("continuity");line.workers[1].thermal=4;line.workers[1].binding=3;line.workers[1].integrity=2;line.inventory.binding=1;
  const renew=e.step(line,[{op:"reincarnate",operator:1,target:2,property:"binding",retain:"both"}]);
  const retire=e.step(line,[{op:"retire",id:2,property:"binding"}]);
  const comparison=[{choice:"renew",population:renew.workers.length,qualifiedBinding:renew.workers.filter(w=>w.property==="binding"&&w.binding>=renew.config.bindingNeed).length,material:renew.inventory.material,bindingImprints:renew.inventory.binding},{choice:"retire",population:retire.workers.length,qualifiedBinding:retire.workers.filter(w=>w.property==="binding"&&w.binding>=retire.config.bindingNeed).length,material:retire.inventory.material,bindingImprints:retire.inventory.binding}];
  // Explore a small fixed policy grid; no optimizing claim.
  const policies=[
    {name:"ambient-heavy",bindingShare:.25,convert:false,preferRebuild:false,reclaimBelow:0,target:120},
    {name:"conversion-heavy",bindingShare:.5,convert:true,preferRebuild:false,reclaimBelow:0,target:120},
    {name:"rebuild-heavy",bindingShare:.5,convert:false,preferRebuild:true,reclaimBelow:8,target:120},
    {name:"birth-heavy",bindingShare:.75,convert:true,preferRebuild:true,reclaimBelow:5,target:120}
  ];
  const grid=[];
  for(const name of Object.keys(e.fixtures))for(const p of policies){
    const {state,trace}=e.run(seed(name),60,p);
    const at20=trace[19],at40=trace[39],end=trace[59];
    grid.push({scenario:name,policy:p.name,p20:at20.population,p40:at40.population,p60:end.population,lateNet:end.population-at40.population,births:state.stats.births,expired:state.stats.expired,remainingMana:end.mana,remainingRemains:end.remains,manual:state.stats.manual,blocked:state.stats.blocked});
  }
  return {checks,passed:checks.filter(t=>t.pass).length,total:checks.length,historyProbe,comparison,grid};
}
const report=runExperiments(createEngine);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
