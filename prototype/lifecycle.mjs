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
