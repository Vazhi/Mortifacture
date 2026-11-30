// Planning-only screen. Not a native game implementation. Run with node.
// Discrete pulses with fixed cadence; no native event scheduler, gap timing, mastery, or construction economics.
// Ledger invariants count stored transformed mass only, not all remains expenditure.
function thermalScreen(){
 let checks=0;const ok=(v,m)=>{if(!v)throw Error(m);checks++};
 const q=[4,7,10,13],fuel=[1,2,3,4],r=2**(-.5),floor=14;
 const residual=[];for(let p=0;p<4;p++){let h=q[3]/(1-r);let n=0;for(let i=0;i<10;i++){h*=r;if(h>=floor)n++;else break;h+=q[p]}residual.push(n)}
 ok(residual[0]>=3,"hot transfer allows baseline proof");
 const init=(cap=32)=>({cap,raw:0,mana:100,remains:100,heat:0,actor:null,pending:null,lots:[],next:1,forms:{a:{power:3,alive:true},b:{power:0,alive:true},c:{power:1,alive:true}},imprint:false,spent:0,waste:0,converted:0});
 const mass=s=>s.raw+(s.pending?.mass??0)+s.lots.reduce((n,l)=>n+l.remaining,0);
 function ruin(s){if(s.pending){s.waste+=s.pending.mass;s.pending=null}}
 function attach(s,id){if(s.actor!==id){ruin(s);s.heat=0;s.actor=id}}
 function pulse(s,id){const a=s.forms[id];if(!a?.alive)throw Error("invalid participant");attach(s,id);const h=s.heat*r,y=h<floor?0:Math.min(4,1+Math.floor((h-floor)/5));s.heat=h;
  if(s.mana<fuel[a.power]||s.remains<y||mass(s)+y>s.cap){ruin(s);return false}
  s.mana-=fuel[a.power];s.remains-=y;s.spent+=y;s.heat+=q[a.power];if(!y){ruin(s);return true}
  if(!s.pending)s.pending={actor:id,cycles:0,mass:0};s.pending.cycles++;s.pending.mass+=y;if(s.pending.cycles===3){s.lots.push({id:s.next++,actor:id,remaining:s.pending.mass,initial:s.pending.mass});s.pending=null}return true}
 const close=s=>ruin(s);
 function preserve(s,id,actor){const l=s.lots.find(l=>l.id===id);if(s.imprint||!l||l.actor!==actor||!s.forms[actor]?.alive||l.remaining<3||s.mana<4||s.remains<2)return false;s.mana-=4;s.remains-=2;l.remaining-=3;s.converted+=3;s.imprint=true;return true}
 function reclaim(s,id,n){const l=s.lots.find(l=>l.id===id);if(!l||!Number.isInteger(n)||n<1||n>l.remaining)return false;l.remaining-=n;s.raw+=n;return true}
 const balance=s=>ok(mass(s)+s.waste+s.converted===s.spent,"mass accounting");
 let s=init();for(let i=0;i<10;i++)pulse(s,"a");ok(s.lots.length>0,"mature");const saved=JSON.stringify(s.lots);for(let i=0;i<40;i++)pulse(s,"b");ok(JSON.stringify(s.lots)===saved,"unpowered replacement can't mature");balance(s);
 s=init();for(let i=0;i<6;i++)pulse(s,"a");ok(s.lots.length>0,"lot available");const l=s.lots[0];let before=JSON.stringify(s);ok(!preserve(s,l.id,"b")&&JSON.stringify(s)===before,"wrong donor atomic failure");s.forms.a.alive=false;before=JSON.stringify(s);ok(!preserve(s,l.id,"a")&&JSON.stringify(s)===before,"dead donor atomic failure");ok(reclaim(s,l.id,l.remaining),"dead donor lot ordinary use");balance(s);
 s=init();for(let i=0;i<8;i++)pulse(s,"a");let lot=s.lots[0];let beforeMass=mass(s);ok(reclaim(s,lot.id,lot.remaining-2),"convert surplus");ok(mass(s)===beforeMass,"shared capacity transfer");ok(!preserve(s,lot.id,"a"),"single lot below threshold");for(let i=0;i<12;i++)pulse(s,"a");lot=s.lots.find(l=>l.remaining>=3);ok(!!lot,"replacement lot");s.mana=3;before=JSON.stringify(s);ok(!preserve(s,lot.id,"a")&&JSON.stringify(s)===before,"payment failure atomic");s.mana=4;ok(preserve(s,lot.id,"a"),"paid preservation");ok(!preserve(s,lot.id,"a"),"no duplicate credit");balance(s);
 s=init(2);for(let i=0;i<40;i++)pulse(s,"c");ok(!s.lots.length&&mass(s)<=2,"capacity no bypass");balance(s);
 s=init();for(let i=0;i<4;i++)pulse(s,"a");ok(s.pending&&s.pending.mass>0,"unfinished");const m=s.pending.mass;close(s);ok(s.waste===m&&!s.pending,"cancellation discards unfinished only");balance(s);
 let seed=1234;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>16)%n};
 for(let i=0;i<300;i++){s=init(3+rand(50));for(let j=0;j<100;j++){if(rand(9)===0)close(s);else if(rand(7)===0&&s.lots.length){let l=s.lots[rand(s.lots.length)];if(l.remaining)reclaim(s,l.id,1+rand(l.remaining))}else{const actor=["a","b","c"][rand(3)];pulse(s,actor)}balance(s);ok(mass(s)<=s.cap,"capacity");ok(s.lots.every(l=>l.actor!=="b"),"baseline never matures")}}
 return {checks,residualHotTransferQualifyingCycles:residual,baselineCeiling:q[0]*r/(1-r),note:"isolated proposal; actor switch vents reaction heat; same-participant interrupted heat would decay during time gap in native model"};
}
function flowScreen(){const rows=[];for(let p=1;p<=3;p++){for(let n of [0,2,5]){let remain=Math.max(0,.5-n/12),duty=Math.min(1,1/((p+2)/4),(1+n/8)/((p+2)/4+.75)),collectorDuty=Math.min(1,remain/((1+2*p)/12)),retainLoad=.5+p*collectorDuty/12+1.5*Math.max(0,remain-(1+2*p)*collectorDuty/12);rows.push({power:p,otherCollectors:n,conversionDuty:duty,conversionMaterialPerSec:duty*(3+2*p)/4,retentionMaterialPerSec:.75,retentionManualTimeFraction:retainLoad})}}return rows}
console.log(JSON.stringify({provenance:thermalScreen(),flow:flowScreen()},null,2));
