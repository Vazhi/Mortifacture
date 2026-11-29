export function createScarcityExperiment(createEngine,createRecoveryEngine){
 const x=createRecoveryEngine(createEngine),keys=["remains","material","mana","thermal","binding","runic"],weights={thermal:.1,binding:.8,runic:.1};
 const birth=id=>({op:"animate",operator:id,mode:"conservative"});
 function prepare(interval,seed,w=weights,config={}){
   let s=x.enable(x.e.initial("conservation",{remainsInterval:interval,...config}),seed,w,{productive:true});
   const flow=Object.fromEntries(keys.map(k=>[k,{spent:0,produced:0}])),add=()=>{for(const k of keys)for(const dir of ["spent","produced"])flow[k][dir]+=s.recovery.flow[dir][k];};
   const batch=cmd=>{s=x.routineBatch(s,cmd,true);add();},demo=cmd=>{s=x.demonstrate(s,cmd,true);add();};
   const initial=JSON.parse(JSON.stringify(s));
   batch([birth(2)]);batch([birth(2)]);
   demo({op:"retire",id:2,property:"binding",replacement:3});
   function ensureMaterial(cost){
     for(let i=0;s.inventory.material<cost;i++){
       if(i>=30)throw Error("Preparation material unavailable");
       batch(s.inventory.remains>=1?[{op:"reclaim"}]:[]);
     }
   }
   ensureMaterial(s.config.rebuildMaterial);batch([{op:"reconstruct",operator:1}]);
   ensureMaterial(s.config.rebuildMaterial);batch([{op:"reconstruct",operator:1}]);
   ensureMaterial(s.config.forgeMaterial);demo({op:"forge",operator:1,property:"binding"});
   demo({op:"retire",id:3,property:"none",replacement:4});
   if(!s.mastery.includes("forge:binding")||!s.mastery.includes("retire:none")||s.stats.reconstructed!==2||s.stats.blocked)throw Error("invalid preparation");
   return {s,flow,initial};
 }
 function requests(s,p){
   const c=s.config,inv=s.inventory,ws=s.workers,sorted=ws.slice().sort((a,b)=>b.integrity-a.integrity||a.id-b.id),used=new Set(),out=[];
   const free=w=>!used.has(w.id),stable=w=>free(w)&&w.integrity>2&&!(w.stress??0),add=(cmd,...ids)=>{out.push(cmd);ids.forEach(id=>used.add(id))};
   const target=p.target??10,binders=ws.filter(w=>w.property==="binding");
   // Salvage only expiring forms. Preserve the last effective specialist whenever possible.
   if(p.recycle){
     const old=ws.filter(w=>w.integrity<=2&&(w.property!=="binding"||binders.length>1||w.integrity===1)).sort((a,b)=>a.integrity-b.integrity||a.id-b.id)[0];
     const spare=sorted.find(w=>w.id!==old?.id&&w.role==="idle"&&w.integrity>5);
     if(old&&spare&&ws.length>=3){
       const property=x.e.eligibility(s,old,"binding")&&inv.binding<2?"binding":"none";
       add({op:"retire",id:old.id,property,replacement:spare.id},old.id,spare.id);
     }
   }
   let made=false;
   if(p.recycle&&binders.length<(p.binders??2)&&inv.binding>0&&inv.material>=c.forgeMaterial&&inv.mana>=c.forgeMana){
     const op=sorted.find(w=>stable(w)&&w.binding>=c.bindingNeed);
     if(op){add({op:"forge",operator:op.id,property:"binding"},op.id);made=true;}
   }
   if(!made&&p.recycle&&ws.length<target&&inv.material>=c.rebuildMaterial&&inv.mana>=c.bindMana){
     const op=sorted.find(w=>w.property==="binding"&&stable(w));
     if(op){add({op:"reconstruct",operator:op.id},op.id);made=true;}
   }
   if(p.preferMaterial&&p.recycle&&binders.length&&inv.material<4&&inv.remains>=1&&ws.length>=3){add({op:"reclaim"});made=true;}
   if(!made&&ws.length<target&&inv.remains>=1&&inv.mana>=s.recovery.conservativeMana){
     const op=sorted.filter(w=>free(w)&&w.integrity>3).sort((a,b)=>(p.recycle?((b.binding===1)-(a.binding===1)):0)||b.integrity-a.integrity||a.id-b.id)[0];
     if(op){add(birth(op.id),op.id);made=true;}
   }
   if(p.reclaim&&!out.some(c=>c.op==="reclaim")&&inv.material<4&&inv.remains>=2&&!out.some(r=>r.op==="animate"&&inv.remains<3))add({op:"reclaim"});
   // Baseline mana is abundant in this fixture; do not burn lifespan on useless work.
   if(inv.mana<6)for(const w of sorted)if(free(w)&&w.integrity>4)add({op:"ambient",operator:w.id},w.id);
   return out;
 }
 function run(interval,seed,p,w=weights,forced,cycles=180){
   const prep=p.independent?(()=>{const s=x.enable(x.e.initial("conservation",{remainsInterval:interval}),seed,w,{productive:true});return {s,initial:s,flow:Object.fromEntries(keys.map(k=>[k,{spent:0,produced:0}]))};})():prepare(interval,seed,w),start=prep.s;let s=start;
   const flow=Object.fromEntries(keys.map(k=>[k,{spent:0,produced:0}])),trace=[],tail=[],stats=start.stats;let first=null,evidence=null,valid=true,popSum=0,scarce=0,firstCost=null;
   for(let i=0;i<cycles;i++){
     s=x.routineBatch(s,requests(s,p),forced);
     for(const k of keys)for(const dir of ["spent","produced"])flow[k][dir]+=s.recovery.flow[dir][k];
     valid&&=!!x.witness(s)&&s.stats.manual===start.stats.manual&&s.recovery.authorizations===start.recovery.authorizations&&keys.every(k=>s.inventory[k]===start.inventory[k]+flow[k].produced-flow[k].spent&&s.inventory[k]>=0)&&s.workers.length===start.workers.length+s.stats.births-stats.births-(s.stats.expired-stats.expired)-(s.stats.retired-stats.retired);
     const point={pop:s.workers.length,stats:{...s.stats},inventory:{...s.inventory}};trace.push(point);if(i>=cycles-90)tail.push(point);popSum+=point.pop;scarce+=s.inventory.remains===0;
     if(first===null&&i>=29){
       const b=i===29?start:trace[i-30],pop=b.workers?.length??b.pop,recon=s.stats.reconstructed-b.stats.reconstructed,births=s.stats.births-b.stats.births;
       if(Math.min(...trace.slice(-30).map(t=>t.pop))>=3&&point.pop>=pop&&recon>=4&&recon*2>=births&&s.stats.retired>b.stats.retired&&s.inventory.material>=b.inventory.material){
         first=s.tick;firstCost=Object.fromEntries(keys.map(k=>[k,flow[k].spent+prep.flow[k].spent]));evidence={startPopulation:pop,endPopulation:point.pop,reconstructed:recon,births,retired:s.stats.retired-b.stats.retired,materialChange:s.inventory.material-b.inventory.material};
       }
     }
   }
   const totalFlow=Object.fromEntries(keys.map(k=>[k,Object.fromEntries(["spent","produced"].map(d=>[d,flow[k][d]+prep.flow[k][d]]))]));
   valid&&=keys.every(k=>s.inventory[k]===prep.initial.inventory[k]+totalFlow[k].produced-totalFlow[k].spent);
   return {interval,cycles,first,met:first!==null,evidence,firstCost,valid,popMean:popSum/cycles,tailPopulation:tail.reduce((a,t)=>a+t.pop,0)/tail.length,finalPopulation:s.workers.length,minPopulation:Math.min(...trace.map(t=>t.pop)),zeroRemainsCycles:scarce,flow,totalFlow,tailStockChange:Object.fromEntries(keys.map(k=>[k,s.inventory[k]-trace[cycles-91].inventory[k]])),endStock:s.inventory,births:s.stats.births-stats.births,reconstructed:s.stats.reconstructed-stats.reconstructed,retired:s.stats.retired-stats.retired,forged:s.stats.forged-stats.forged,reclaimed:s.stats.reclaimed-stats.reclaimed,failures:Object.values(s.reliability.failures).reduce((a,b)=>a+b,0),prepared:{tick:start.tick,population:start.workers.length,inventory:start.inventory,mastery:start.mastery,flow:prep.flow}};
 }
 return {x,prepare,run,weights,requests};
}
