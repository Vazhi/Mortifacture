// Planning reference only: one raw resource, dense equivalents and distributed storage.
// All quantities in raw equivalents; actual dense units are abstracted as fractions.
// Paid capital budget is separate material, not free resource creation.
export const scenarios={
 burst:{seconds:180,source:t=>t%60<15?10:0,rawDemand:t=>t%60>=20&&t%60<35?4:0,flexDemand:t=>t%60>=35&&t%60<55?4:0},
 continuous:{seconds:180,source:t=>4,rawDemand:t=>1,flexDemand:t=>2.5},
 rawHeavy:{seconds:180,source:t=>t%45<20?7:1,rawDemand:t=>t%45>=20?5:1,flexDemand:t=>0},
 denseHeavy:{seconds:180,source:t=>t%45<20?8:1,rawDemand:t=>0.5,flexDemand:t=>t%45>=20?5:1},
 idleReserve:{seconds:180,source:t=>t<30?9:0,rawDemand:t=>t>=120?2:0,flexDemand:t=>t>=120?1:0}
};
export function allocations(budget=3){const a=[];for(let t=0;t<=budget;t++)for(let b=0;b<=budget-t;b++)for(let r=0;r<=budget-t-b;r++)a.push({t,b,r});return a}
const loss=(x,c,a,h)=>Math.min(Math.max(0,x-c),a*(2**(Math.max(0,x-c)/h)-1));
export function simulate(name,levels,{price=12,rate=1,conversionYield=.9}={}){
 const s=scenarios[name],{t,b,r}=levels;let raw=48,dense=0,remote=0,produced=0,delivered=0,requested=0,waste=0,conversionLoss=0,networkCost=0,converted=0,peak=raw,missed=0,rawDelivered=0,flexDelivered=0,history=[];
 const localCap=64,remoteCap=32*b,denseCap=16+16*t,convertRate=2*t,linkRate=2*b,stability=1/(1+.8*r); // diminishing returns
 for(let i=0;i<s.seconds;i++){
 // Loss before production; network upkeep and conversion are paid only from available stock.
 let a=loss(raw,localCap,rate*stability,16),d=loss(dense,denseCap,rate*stability,16),q=loss(remote,remoteCap,rate*stability,16);
 raw-=a;dense-=d;remote-=q;waste+=a+d+q;
 const supply=s.source(i);raw+=supply;produced+=supply;
 let rd=s.rawDemand(i),fd=s.flexDemand(i);requested+=rd+fd;
 // Return remote stores for actual demand, limited by link throughput. No reverse density conversion.
 let moved=Math.min(remote,linkRate,Math.max(0,rd+Math.max(0,fd-dense)-raw));remote-=moved;raw+=moved;
 const x=Math.min(raw,rd);raw-=x;rawDelivered+=x;
 const y=Math.min(dense,fd);dense-=y;const z=Math.min(raw,fd-y);raw-=z;flexDelivered+=y+z;delivered+=x+y+z;missed+=rd+fd-x-y-z;
 // Player chooses investment; policy routes excess, never blocks source. Binding uses the
 // unused link budget to distribute; Thermal converts only excess not needed for near-term raw reserve.
 if(b){const move=Math.min(Math.max(0,raw-localCap),Math.max(0,linkRate-moved),Math.max(0,remoteCap-remote));const upkeep=.03*move;raw-=move+upkeep;remote+=move;networkCost+=upkeep;}
 if(t){const input=Math.min(convertRate,Math.max(0,raw-localCap),Math.max(0,(denseCap-dense)/conversionYield));raw-=input;dense+=input*conversionYield;converted+=input;conversionLoss+=input*(1-conversionYield);}
 peak=Math.max(peak,raw);if(i%15===14)history.push({at:i+1,raw,dense,remote,delivered,waste});
 }
 const inventory=raw+dense+remote,capital=price*(t+b+r),balance=48+produced-delivered-waste-conversionLoss-networkCost-inventory;
 if(Math.abs(balance)>1e-7||Math.min(raw,dense,remote)<-1e-8)throw Error("conservation "+JSON.stringify({name,levels,balance,raw,dense,remote}));
 // No single weighted utility: delivery, operating losses and recoverable terminal stock separate.
 return {name,levels,capital,produced,requested,delivered,missed,rawDelivered,flexDelivered,waste,conversionLoss,networkCost,converted,inventory,raw,dense,remote,peak,balance,history};
}
export function screen(options={}){return Object.keys(scenarios).flatMap(name=>allocations().map(l=>simulate(name,l,options)))}
export function summarize(rows){return Object.keys(scenarios).map(name=>{const x=rows.filter(r=>r.name===name&&r.capital===36);const rank=[...x].sort((a,b)=>b.delivered-a.delivered||a.waste+a.conversionLoss+a.networkCost-b.waste-b.conversionLoss-b.networkCost);return {name,best:rank[0],pure:x.filter(r=>Object.values(r.levels).filter(n=>n>0).length===1),generalist:x.find(r=>r.levels.t===1&&r.levels.b===1&&r.levels.r===1)}})}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("containment-strategy-screen.mjs"))console.log(JSON.stringify({baseline:screen(),lowLoss:screen({rate:.5}),highLoss:screen({rate:2})},null,2));
