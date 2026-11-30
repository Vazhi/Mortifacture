// Isolated Thermal batch/identity/transaction contract screen; not gameplay.
function contract(){
 let checks=0;const ok=(v,m)=>{if(!v)throw Error(m);checks++},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m);
 const S=1000000000000n,F=999826728218n,U=1000000n,TH=14n*U,Q=[4,7,10,13],C=[1,2,3,4];
 const power=(n)=>{let b=F,a=S;while(n){if(n%2)a=a*b/S;b=b*b/S;n=Math.floor(n/2)}return a};
 const heatAt=(s,t)=>Number(BigInt(s.heat)*power(t-s.anchor)/S);
 const key=w=>`${w.member}:${w.incarnation}`;
 const init=(cap=32)=>({t:0,cap,mana:100,remains:100,material:0,heat:0,anchor:0,coupling:null,session:null,pending:null,lots:[],nextLot:1,nextSession:1,job:null,forms:{a:{member:1,incarnation:1,role:"collector",power:3,alive:true},b:{member:2,incarnation:1,role:"collector",power:0,alive:true},c:{member:3,incarnation:1,role:"collector",power:1,alive:true}},feed:0,waste:0,preserved:0,reclaimed:0,imprint:false,failed:0,pulsePaid:0});
 const occupied=s=>s.material+(s.pending?.mass??0)+s.lots.reduce((n,l)=>n+l.remaining,0);
 const invalidate=s=>{if(s.pending){s.waste+=s.pending.mass;s.pending=null}};
 function advance(s,t){if(!Number.isSafeInteger(t)||t<s.t||s.job&&t>s.job.due)throw Error("invalid advance");s.t=t}
 function start(s,id){if(s.job||s.session||s.imprint)throw Error("session already active or preserved");let w=s.forms[id];if(!w?.alive||w.role!=="collector")throw Error("invalid participant");let k=key(w);if(s.coupling!==k){invalidate(s);s.heat=0;s.anchor=s.t;s.coupling=k}s.session={id:s.nextSession++,form:id,contributor:k};return s.session.id}
 function cancel(s){s.job=null;invalidate(s);s.session=null}
 function quote(s){let w=s.forms[s.session?.form];if(!w?.alive||w.role!=="collector"||key(w)!==s.session.contributor)return null;let h=heatAt(s,s.t+2000),y=BigInt(h)<TH?0:Math.min(4,1+Math.floor((h-14000000)/5000000));return {session:s.session.id,contributor:key(w),power:w.power,mana:C[w.power],feed:y,minHeat:h,due:s.t+2000}}
 const fit=(s,j)=>s.mana>=j.mana&&s.remains>=j.feed&&occupied(s)+j.feed<=s.cap;
 function admit(s){if(!s.session||s.job)return false;let j=quote(s);if(!j||!fit(s,j)){cancel(s);return false}s.job=j;return true}
 function finish(s){let j=s.job;if(!j||s.t!==j.due)throw Error("not due");s.job=null;let w=s.forms[s.session?.form],same=w?.alive&&w.role==="collector"&&key(w)===j.contributor&&w.power===j.power&&s.session.id===j.session;
  if(!same||heatAt(s,s.t)!==j.minHeat||!fit(s,j)){s.failed++;invalidate(s);if(!same)cancel(s);return false}
  s.mana-=j.mana;s.remains-=j.feed;s.feed+=j.feed;s.pulsePaid++;
  s.heat=j.minHeat+Q[j.power]*1000000;s.anchor=s.t;
  if(!j.feed){invalidate(s);return true}
  if(!s.pending)s.pending={session:j.session,contributor:j.contributor,mass:0,pulses:[]};
  s.pending.mass+=j.feed;s.pending.pulses.push({at:s.t,mana:j.mana,feed:j.feed,minHeat:j.minHeat,power:j.power});
  if(s.pending.pulses.length===3){let p=s.pending;s.lots.push({id:s.nextLot++,stage:"Transmutation",contributor:p.contributor,session:p.session,initial:p.mass,remaining:p.mass,pulses:p.pulses});s.pending=null;cancel(s)}
  return true;
 }
 function pulse(s){if(!admit(s))return false;advance(s,s.job.due);return finish(s)}
 function burn(s,id,max=100){start(s,id);for(let i=0;i<max&&s.session;i++)pulse(s);if(s.session)cancel(s)}
 // Transaction quotes are not reservations. Commit revalidates immutable lot+incarnation and full current payment.
 function preserveQuote(s,id,form){let l=s.lots.find(x=>x.id===id),w=s.forms[form];if(s.imprint||s.session||s.job||!l||l.stage!=="Transmutation"||l.remaining<3||!w?.alive||w.role!=="collector"||key(w)!==l.contributor||s.mana<4||s.remains<2)return null;return {id,form,contributor:key(w),due:s.t+6000}}
 function preserveCommit(s,p){if(!p||s.t!==p.due)return false;let j=preserveQuote(s,p.id,p.form);if(!j||j.contributor!==p.contributor)return false;let l=s.lots.find(x=>x.id===p.id),w=s.forms[p.form];s.mana-=4;s.remains-=2;l.remaining-=3;s.preserved+=3;s.imprint=true;w.role="refiner";w.incarnation++;s.heat=0;s.anchor=s.t;s.coupling=null;return true}
 function reclaim(s,id,n){let l=s.lots.find(x=>x.id===id);if(!l||!Number.isSafeInteger(n)||n<1||n>l.remaining)return false;l.remaining-=n;s.material+=n;s.reclaimed+=n;return true}
 const balance=s=>{ok(s.feed===s.waste+s.preserved+(s.pending?.mass??0)+s.lots.reduce((n,l)=>n+l.remaining,0)+s.reclaimed,"transformed mass");ok(occupied(s)<=s.cap,"shared capacity");ok(s.mana>=0&&s.remains>=0,"nonnegative");ok(s.lots.every(l=>l.pulses.length===3&&l.initial===l.pulses.reduce((n,p)=>n+p.feed,0)&&l.pulses.every((p,i)=>p.minHeat>=14000000&&(!i||p.at-l.pulses[i-1].at===2000))),"paid consecutive evidence")};
 let s=init();burn(s,"a");eq(s.lots.map(x=>x.initial),[5],"tier3 first lot");let old=s.lots[0];let previous=JSON.stringify(old);burn(s,"b");eq(JSON.stringify(s.lots[0]),previous,"switch preserves completed evidence");eq(s.lots.length,1,"baseline cannot steal heat");balance(s);
 s=init();burn(s,"c");eq(s.lots.map(x=>x.initial),[3],"tier1 first lot");let p=preserveQuote(s,1,"c");ok(!!p,"matching donor");ok(!preserveQuote(s,1,"a"),"wrong donor");advance(s,p.due);s.mana=3;let before=JSON.stringify(s);ok(!preserveCommit(s,p)&&JSON.stringify(s)===before,"unpaid preserve atomic");s.mana=4;ok(preserveCommit(s,p),"paid preserve");ok(s.forms.c.power===1&&s.forms.c.role==="refiner","conversion power retained");ok(!preserveCommit(s,p),"cannot duplicate");balance(s);
 s=init();burn(s,"a");p=preserveQuote(s,1,"a");s.forms.a.incarnation++;advance(s,p.due);before=JSON.stringify(s);ok(!preserveCommit(s,p)&&JSON.stringify(s)===before,"successor cannot inherit donor proof");ok(reclaim(s,1,5),"old lot material use");balance(s);
 s=init();burn(s,"a");burn(s,"a");ok(s.lots.length===2,"same donor new session");reclaim(s,1,s.lots[0].remaining-2);reclaim(s,2,s.lots[1].remaining-2);ok(!preserveQuote(s,1,"a")&&!preserveQuote(s,2,"a"),"cannot pool undersized lots");balance(s);
 s=init(5);burn(s,"a");eq(occupied(s),5,"shared cap filled");ok(reclaim(s,1,5),"reclaim at full shared capacity");eq(occupied(s),5,"no extra space required");balance(s);
 s=init();start(s,"a");for(let i=0;i<3;i++)pulse(s);ok(s.pending?.mass===1,"pending");ok(admit(s),"paid forecast");let due=s.job.due,heat=s.heat,paid=s.pulsePaid,feed=s.feed;s.mana=0;advance(s,due);ok(!finish(s),"competing payment causes fail");eq([s.heat,s.pulsePaid,s.feed],[heat,paid,feed],"no heat, mastery proxy or mass on failure");ok(!s.pending&&s.waste===1,"unfinished batch ruined");ok(!admit(s)&&!s.session,"cannot retry stops finite session");balance(s);
 s=init();start(s,"a");for(let i=0;i<4;i++)pulse(s);let mass=s.pending.mass;cancel(s);ok(s.waste===mass&&!s.pending,"explicit cancel loses immature only");let h=heatAt(s,s.t+4000);advance(s,s.t+4000);eq(heatAt(s,s.t),h,"gap decay anchored");balance(s);
 // Partitioning evaluates anchored decay, not rounded intermediate states.
 s=init();start(s,"a");pulse(s);let target=s.t+12345,h0=heatAt(s,target);for(let t=s.t+1;t<=target;t+=97)advance(s,t);advance(s,target);eq(heatAt(s,s.t),h0,"anchored partition equivalence");
 // Fixed-point accuracy across a deterministic sampled domain.
 let maxErr=0,seed=91;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n};for(let i=0;i<2000;i++){let h=rand(50000000),t=rand(60000),x=Number(BigInt(h)*power(t)/S)/1e6,ideal=h/1e6*2**(-t/4000);maxErr=Math.max(maxErr,Math.abs(x-ideal));ok(Math.abs(x-ideal)<.000002,"fixed-point accuracy")}
 return {checks,maxHeatError:maxErr,model:"test-only ledger and explicit completion transactions; no native journal or full scheduling loop"};
}
console.log(JSON.stringify(contract(),null,2));
