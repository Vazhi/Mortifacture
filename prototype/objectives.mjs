export function createObjectiveExperiment(createEngine,createRecoveryEngine,lifecycleRequests){
 const x=createRecoveryEngine(createEngine),kinds=["remains","material","mana","thermal","binding","runic"],weights={thermal:.1,binding:.45,runic:.45};
 const init=(name,seed=123456789,w=weights,config={})=>x.enable(x.e.initial(name,config),seed,w,{productive:true});
 const birth=id=>({op:"animate",operator:id,mode:"conservative"}),amb=id=>({op:"ambient",operator:id});
 function prepare(name,seed,w,config={},report=false){
   let s=init(name,seed,w,config);const start=s,flow=Object.fromEntries(kinds.map(k=>[k,{spent:0,produced:0}]));
   const capture=()=>{for(const k of kinds)for(const d of ["spent","produced"])flow[k][d]+=s.recovery.flow[d][k];};
   const finish=()=>report?{state:s,start,flow}:s;
   const batch=cmd=>{s=x.routineBatch(s,cmd,true);capture()};
   const demo=cmd=>{s=x.demonstrate(s,cmd,true);capture()};
   if(name==="expansion")return finish();
   if(name==="conservation"){
     batch([birth(2),amb(1)]);batch([birth(2),amb(1)]);
     demo({op:"retire",id:2,property:"binding",replacement:3});
     batch([birth(1),{op:"reclaim"},amb(3)]);
     batch([birth(1),amb(3)]);
     demo({op:"forge",operator:1,property:"binding"});
     return finish();
   }
   for(let i=0;i<3;i++)batch([amb(2),amb(1)]);
   batch([birth(1),amb(2)]);batch([birth(1),amb(3)]);
   demo({op:"retire",id:2,property:"thermal",replacement:3});
   demo({op:"forge",operator:1,property:"thermal"});
   s=x.authorize(s,{op:"reincarnate",operator:1,target:1,property:"runic",retain:"both"},false);s=x.transitionStep(s,true);capture();
   if(s.recovery.history.at(-1).outcome!=="advancement")throw Error("renewal demonstration failed");
   return finish();
 }
 function expansionRequests(s,policy){
   const ws=s.workers.slice().sort((a,b)=>b.integrity-a.integrity),out=[];
   const actor=ws.find(w=>w.integrity>3&&(!policy.risky||!(w.stress??0))&&(!policy.thermal||w.property!=="thermal"));
   if(actor&&s.inventory.remains>=1&&s.inventory.mana>=(policy.risky?s.config.bindMana:s.recovery.conservativeMana))out.push({op:"animate",operator:actor.id,mode:policy.risky?"ambitious":"conservative"});
   for(const w of ws){
     if(out.some(c=>c.operator===w.id)||w.integrity<=2)continue;
     if(policy.thermal&&w.property==="thermal"&&!(w.stress??0)&&w.integrity>3&&s.inventory.remains>=2&&!out.some(c=>c.mode==="ambitious"||c.op==="convert"))out.push({op:"convert",operator:w.id});
     else if(s.inventory.mana<8)out.push(amb(w.id));
   }
   return out;
 }
 function continuityRequests(s,policy){
   if(!policy.renew)return lifecycleRequests(s,x.e,{horizontal:true,kinds:["thermal"],specialists:1,harvestAt:20,target:7});
   const c=s.config,w=s.workers.find(w=>w.lineage===(policy.lineage??1)&&w.property==="runic"),out=[],used=new Set();
   const add=(r,...ids)=>{out.push(r);ids.forEach(id=>used.add(id));};
   const sorted=s.workers.slice().sort((a,b)=>b.integrity-a.integrity||a.id-b.id),free=v=>!used.has(v.id),ready=v=>v.integrity>2&&!(v.stress??0)&&free(v);
   let risk=false,born=false;
   if(s.inventory.material<(policy.materialReserve??6)&&s.inventory.remains>=(policy.reclaimMinimum??2))add({op:"reclaim"});
   if(w&&ready(w)&&w.integrity<=policy.renewAt&&s.inventory.mana>=c.renewMana&&s.inventory.material>=c.renewMaterial){add({op:"reincarnate",operator:w.id,target:w.id,property:"runic",retain:"both"},w.id);risk=true;}
   if(!s.inventory.thermal){
     const donor=sorted.filter(v=>v.property==="none"&&free(v)&&x.e.eligibility(s,v,"thermal")&&v.integrity<=22).sort((a,b)=>a.integrity-b.integrity)[0],spare=sorted.find(v=>v.property==="none"&&v.id!==donor?.id&&free(v)&&v.integrity>4);
     if(donor&&spare&&sorted.length>=4)add({op:"retire",id:donor.id,property:"thermal",replacement:spare.id},donor.id,spare.id);
   }
   if(w&&ready(w)&&!risk&&w.integrity>policy.renewAt&&w.binding>=c.bindingNeed&&s.inventory.thermal&&s.inventory.material>=c.forgeMaterial&&s.inventory.mana>=c.forgeMana&&!s.workers.some(v=>v.property==="thermal")){
      add({op:"forge",operator:w.id,property:"thermal"},w.id);risk=true;born=true;
   }
   if(!born&&sorted.length<7&&s.inventory.mana>=s.recovery.conservativeMana+3&&s.inventory.remains>=2){const b=sorted.find(v=>v.id!==w?.id&&free(v)&&v.integrity>3)??(policy.allowSelfSupport&&w&&ready(w)&&w.integrity>policy.renewAt+c.decay+c.wear+1&&s.inventory.material>=c.renewMaterial?w:null);if(b){add(birth(b.id),b.id);born=true;}}
   if(!s.inventory.thermal&&!sorted.some(v=>v.property==="none"&&x.e.eligibility(s,v,"thermal")&&v.integrity>1)){
     const d=sorted.filter(v=>v.property==="none"&&free(v)&&v.integrity>2*(c.thermalNeed-v.thermal)+2).sort((a,b)=>b.thermal-a.thermal||b.integrity-a.integrity)[0];
     if(d)add(amb(d.id),d.id);
   }
   if(s.inventory.mana<18)for(const v of sorted)if(v.id!==w?.id&&free(v)&&v.integrity>2)add(amb(v.id),v.id);
   return out;
 }
 function run(name,policy,seed,w=weights,forced,options={}){
   const prep=prepare(name,seed,w,options.config??{},true);let s=prep.state;const initial=s,trace=[],counts={renewals:0,qualifiedUses:0},flow=Object.fromEntries(kinds.map(k=>[k,{spent:0,produced:0}]));
   let valid=true,first=null,evidence=null,firstCost=null,zeroMaterial=0,zeroRemains=0,zeroMana=0;
   const cycles=options.cycles??(name==="expansion"?24:90);
   const delta=(a,b,k)=>b.stats[k]-a.stats[k];
   for(let i=0;i<cycles;i++){
     const before=s,requests=name==="expansion"?expansionRequests(s,policy):name==="conservation"?lifecycleRequests(s,x.e,policy):continuityRequests(s,policy);
     s=x.routineBatch(s,requests,forced);
     for(const k of kinds)for(const dir of ["spent","produced"])flow[k][dir]+=s.recovery.flow[dir][k];
     for(const e of s.events){
       if(e.type==="reincarnation"){const old=before.workers.find(v=>v.id===e.old),next=s.workers.find(v=>v.id===e.new);if(old?.lineage===1&&old.binding>=s.config.bindingNeed&&next?.binding===old.binding)counts.renewals++;}
       if(e.type==="forged"){const actor=before.workers.find(v=>v.id===e.operator);if(actor?.lineage===1&&actor.predecessor!==null&&actor.binding>=s.config.bindingNeed&&counts.renewals>=2)counts.qualifiedUses++;}
     }
     valid&&=!!x.witness(s)&&s.stats.manual===initial.stats.manual&&s.recovery.authorizations===initial.recovery.authorizations&&JSON.stringify(s.mastery)===JSON.stringify(initial.mastery)&&s.workers.length===initial.workers.length+delta(initial,s,"births")-delta(initial,s,"retired")-delta(initial,s,"expired")&&kinds.every(k=>s.inventory[k]===initial.inventory[k]+flow[k].produced-flow[k].spent&&s.inventory[k]>=0);
     trace.push({pop:s.workers.length,stats:{...s.stats},inv:{...s.inventory}});zeroMaterial+=s.inventory.material===0;zeroRemains+=s.inventory.remains===0;zeroMana+=s.inventory.mana===0;
     let met=false;
     if(name==="expansion"&&trace.length>=12){const base=trace.length===12?initial:trace[trace.length-13];const pop=base.workers?.length??base.pop;met=s.workers.length-pop>=3&&s.stats.births-base.stats.births>=3;if(met&&first===null)evidence={window:12,startPopulation:pop,endPopulation:s.workers.length,births:s.stats.births-base.stats.births,retired:s.stats.retired-base.stats.retired,expired:s.stats.expired-base.stats.expired};}
     if(name==="conservation"&&trace.length>=30){const base=trace.length===30?initial:trace[trace.length-31],pop=base.workers?.length??base.pop,recon=s.stats.reconstructed-base.stats.reconstructed,births=s.stats.births-base.stats.births;met=Math.min(...trace.slice(-30).map(t=>t.pop))>=3&&s.workers.length>=pop&&recon>=4&&recon*2>=births&&s.stats.retired>base.stats.retired&&s.inventory.material>=(base.inventory??base.inv).material;if(met&&first===null)evidence={window:30,startPopulation:pop,endPopulation:s.workers.length,minPopulation:Math.min(...trace.slice(-30).map(t=>t.pop)),reconstructed:recon,births,retired:s.stats.retired-base.stats.retired,materialChange:s.inventory.material-(base.inventory??base.inv).material,reclaimed:s.stats.reclaimed-base.stats.reclaimed};}
     if(name==="continuity")met=counts.renewals>=2&&counts.qualifiedUses>=1&&s.workers.some(v=>v.lineage===1&&v.binding>=s.config.bindingNeed);
     if(met&&first===null){first=s.tick;firstCost=Object.fromEntries(kinds.map(k=>[k,flow[k].spent+prep.flow[k].spent]));if(name==="continuity")evidence={...counts,lineage:1,currentForm:s.workers.find(v=>v.lineage===1).id};}
   }
   const totalFlow=Object.fromEntries(kinds.map(k=>[k,Object.fromEntries(["spent","produced"].map(d=>[d,flow[k][d]+prep.flow[k][d]]))]));
   valid&&=kinds.every(k=>s.inventory[k]===prep.start.inventory[k]+totalFlow[k].produced-totalFlow[k].spent);
   return {name,first,met:first!==null,evidence,firstCost,totalFlow,zeroMaterial,zeroRemains,zeroMana,meanPopulation:trace.reduce((a,t)=>a+t.pop,0)/trace.length,failures:Object.values(s.reliability.failures).reduce((a,b)=>a+b,0),attempts:Object.values(s.reliability.attempts).reduce((a,b)=>a+b,0),guarded:s.recovery.guarded,valid,initialTick:initial.tick,initialPopulation:initial.workers.length,finalPopulation:s.workers.length,minPopulation:Math.min(...trace.map(t=>t.pop)),stats:Object.fromEntries(["births","retired","expired","renewed","reconstructed","converted","forged","reclaimed","ambient","work"].map(k=>[k,delta(initial,s,k)])),counts,flow,stockChange:Object.fromEntries(kinds.map(k=>[k,s.inventory[k]-initial.inventory[k]])),originalRetained:s.workers.some(v=>v.lineage===1),mastery:initial.mastery};
 }
 const policies={expansion:{conservative:{},thermal:{thermal:true},ambitious:{risky:true}},conservation:{reconstruction:{horizontal:true,kinds:["binding"],specialists:3,harvestAt:20,target:10,preferRebuild:true},direct:{horizontal:true,kinds:["binding"],specialists:3,harvestAt:20,target:10},basic:{target:10}},continuity:{renew:{renew:true,renewAt:23},late:{renew:true,renewAt:7},horizontal:{renew:false}}};
 return {run,prepare,policies,weights,requests:(s,p)=>s.name==="expansion"?expansionRequests(s,p):s.name==="conservation"?lifecycleRequests(s,x.e,p):continuityRequests(s,p)};
}
