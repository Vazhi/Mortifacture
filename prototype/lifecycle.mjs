export function prepareLifecycle(x,seed,weights){
 let s=x.enable(x.e.initial("continuity",{baselineMana:0}),seed,weights,{productive:true});
 const amb=id=>({op:"ambient",operator:id}),birth=id=>({op:"animate",operator:id,mode:"conservative"});
 const batch=cmd=>{s=x.routineBatch(s,cmd,true)};
 const demo=cmd=>{s=x.demonstrate(s,cmd,true)};
 const renew=(operator,target,property)=>{s=x.authorize(s,{op:"reincarnate",operator,target,property,retain:"both"},false);s=x.transitionStep(s,true);if(s.recovery.history.at(-1).outcome!=="advancement")throw Error("renewal demonstration failed");};
 for(let i=0;i<3;i++)batch([amb(1),amb(2),{op:"reclaim"}]);
 for(let i=0;i<2;i++)batch([birth(2),amb(1)]);
 for(let i=0;i<2;i++)batch([birth(1),amb(3),amb(4)]);
 demo({op:"retire",id:2,property:"runic",replacement:3});
 demo({op:"forge",operator:1,property:"runic"});
 batch([birth(7),amb(3),amb(5),amb(6)]);
 batch([birth(7),amb(5),amb(6)]);
 for(let i=0;i<2;i++)batch([birth(4),amb(5),amb(6),{op:"reclaim"}]);
 demo({op:"retire",id:3,property:"thermal",replacement:5});
 demo({op:"retire",id:4,property:"binding",replacement:6});
 demo({op:"forge",operator:7,property:"thermal"});
 demo({op:"forge",operator:7,property:"binding"});
 // Explicit dependable resource production from the existing workforce.
 batch(s.workers.filter(w=>w.property==="none"&&w.integrity>6).map(w=>amb(w.id)).concat({op:"reclaim"}));
 let runic=s.workers.find(w=>w.id===7);renew(runic.id,runic.id,"runic");
 let r=s.workers.find(w=>w.property==="runic"&&w.integrity>10);
 let t=s.workers.find(w=>w.property==="thermal");renew(r.id,t.id,"thermal");
 let q=s.workers.find(w=>w.property==="binding");renew(r.id,q.id,"binding");
 return s;
}

export function lifecycleRequests(s,e,p){
 const c=s.config,inv=s.inventory,ws=s.workers,cmd=[],used=new Set(),kinds=p.kinds??["runic","thermal","binding"];
 const add=(r,...ids)=>{if(ids.some(id=>used.has(id)))return false;cmd.push(r);ids.forEach(id=>used.add(id));return true};
 const free=w=>!used.has(w.id);
 const stable=w=>w.integrity>2&&!(w.stress??0)&&free(w);
 const sorted=ws.slice().sort((a,b)=>b.integrity-a.integrity||a.id-b.id);
 const count=k=>ws.filter(w=>w.property===k).length;
 const target=p.target??8;
 let risky=false,birth=false;
 if(inv.material<(p.materialReserve??8)&&inv.remains>=(p.reclaimMinimum??2))add({op:"reclaim"});
 if(p.renew&&inv.material>=c.renewMaterial&&inv.mana>=c.renewMana){
   const ts=ws.filter(w=>w.property!=="none"&&(!p.renewKinds||p.renewKinds.includes(w.property))&&w.integrity<=p.renewAt&&stable(w)&&s.mastery.includes("renew:"+w.property+":"+w.property+":both")).sort((a,b)=>(b.property==="runic")-(a.property==="runic")||a.integrity-b.integrity);
   for(const t of ts){const r=sorted.find(w=>w.property==="runic"&&stable(w)&&w.id!==t.id&&w.integrity>4)??(t.property==="runic"?t:null);
     if(r){add({op:"reincarnate",operator:r.id,target:t.id,property:t.property,retain:"both"},r.id,t.id);risky=true;break;}
   }
 }
 // Keep a modest imprint stock for each requested specialist. Harvest only real qualifications.
 if(p.horizontal){
   for(const k of kinds){
     if(!s.mastery.includes("retire:"+k)||inv[k]>=1)continue;
     const donor=ws.filter(w=>w.property==="none"&&free(w)&&e.eligibility(s,w,k)&&w.integrity<=p.harvestAt).sort((a,b)=>a.integrity-b.integrity)[0];
     const spare=sorted.find(w=>w.property==="none"&&w.role==="idle"&&w.id!==donor?.id&&free(w)&&w.integrity>4);
     if(donor&&spare&&ws.length>=4){add({op:"retire",id:donor.id,property:k,replacement:spare.id},donor.id,spare.id);break;}
   }
   if(!risky&&inv.material>=c.forgeMaterial&&inv.mana>=c.forgeMana){
     for(const k of kinds){
       if(count(k)>=p.specialists||!inv[k]||!s.mastery.includes("forge:"+k))continue;
       const w=sorted.find(w=>stable(w)&&w.binding>=c.bindingNeed);
       if(w){add({op:"forge",operator:w.id,property:k},w.id);risky=true;birth=true;break;}
     }
   }
 }
 const blanks=sorted.filter(w=>w.property==="none"&&free(w)&&w.integrity>4);
 const needed=p.horizontal?kinds.find(k=>!inv[k]&&!ws.some(w=>w.property==="none"&&e.eligibility(s,w,k)&&w.integrity>1)):null;
 const donor=needed?blanks.filter(w=>w.integrity>2*(Math.max(0,(needed==="binding"?0:c.thermalNeed)-w.thermal)+Math.max(0,(needed==="thermal"?0:c.bindingNeed)-w.binding))+2).sort((a,b)=>{
   const need=w=>Math.max(0,(needed==="binding"?0:c.thermalNeed)-w.thermal)+Math.max(0,(needed==="thermal"?0:c.bindingNeed)-w.binding);
   return need(a)-need(b)||b.integrity-a.integrity;
 })[0]:null;
 if(!birth&&!risky&&p.preferRebuild&&ws.length<target&&inv.material>=c.rebuildMaterial&&inv.mana>=c.bindMana){
   const binder=sorted.find(w=>w.property==="binding"&&stable(w));
   if(binder){add({op:"reconstruct",operator:binder.id},binder.id);birth=true;risky=true;}
 }
 if(!birth&&ws.length<target&&inv.remains>=2&&inv.mana>=s.recovery.conservativeMana+2){
   const apprentice=sorted.filter(w=>free(w)&&w.integrity>2*(c.bindingNeed-w.binding)+3&&w.binding<c.bindingNeed&&w.property!=="thermal").sort((a,b)=>b.binding-a.binding||b.integrity-a.integrity)[0];
   const b=donor&&needed!=="thermal"&&donor.binding<c.bindingNeed&&free(donor)?donor:apprentice??sorted.find(w=>free(w)&&w.integrity>3);
   if(b){add({op:"animate",operator:b.id,mode:"conservative"},b.id);birth=true;}
 }
 if(donor&&free(donor)&&needed!=="binding"&&donor.thermal<c.thermalNeed)add({op:"ambient",operator:donor.id},donor.id);
 // Collect energy when useful; leave other workers idle to preserve their lifetimes.
 if(inv.mana<target*4){
   for(const w of sorted){if(!free(w)||w.integrity<=2)continue;
     if(!risky&&w.property==="thermal"&&stable(w)&&inv.remains>=3){add({op:"convert",operator:w.id},w.id);risky=true;}
     else add({op:"ambient",operator:w.id},w.id);
   }
 }
 return cmd;
}
