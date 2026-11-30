// Isolated completion policy screen; not gameplay.
function edgeScreen(){
 let checks=0;const ok=(v,m)=>{if(!v)throw Error(m);checks++};const same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m);
 function simulate(stock,cap,jobs,policy){let paid=[],failed=[],deferred=[];stock=stock.slice();const isPure=j=>j.c.every(v=>v===0)&&j.o.some(v=>v>0)&&!j.mutation;const ordered=jobs.slice().sort((a,b)=>b.p-a.p||a.age-b.age||a.id-b.id);const fits=j=>stock.every((v,i)=>v>=j.c[i]&&v-j.c[i]+j.o[i]<=cap[i]);const settle=j=>{if(!fits(j)){failed.push(j.id);return}stock=stock.map((v,i)=>v-j.c[i]+j.o[i]);paid.push(j.id)};
 if(policy==="priority")ordered.forEach(settle);else{for(const j of ordered.filter(isPure)){if(policy==="defer"&&!fits(j))deferred.push(j);else settle(j)}for(const j of ordered.filter(j=>!isPure(j)))settle(j);deferred.forEach(settle)}
 return {stock,paid,failed}}
 const producer={id:1,c:[0],o:[2],p:1,age:0},consumer={id:2,c:[2],o:[0],p:2,age:0};
 const scenarios={empty:[0],full:[10],middle:[5]},results={};for(const [name,stock] of Object.entries(scenarios)){results[name]={};for(const p of ["priority","producerFirst","defer"])results[name][p]=simulate(stock,[10],[producer,consumer],p)}
 same(results.empty.defer.paid,[1,2],"empty both");same(results.full.defer.paid,[2,1],"full both");ok(results.full.producerFirst.failed.includes(1),"strict production first full fails");ok(results.empty.priority.failed.includes(2),"strict priority empty fails");
 // No dependency-loop iteration: two cyclic recipes cannot produce from zero.
 let cycle=[{id:1,p:1,age:0,c:[1,0],o:[0,1]},{id:2,p:1,age:0,c:[0,1],o:[1,0]}];same(simulate([0,0],[10,10],cycle,"defer").paid,[],"no free cyclic output");
 // A mixed converter is never elevated into producer phase.
 let mixed=[{id:1,p:0,age:0,c:[1,0],o:[0,2]},{id:2,p:2,age:0,c:[1,0],o:[0,0]}];same(simulate([1,0],[10,10],mixed,"defer").paid,[2],"priority among paid consumers");
 // Old expensive job skipped when unaffordable, and succeeds next simultaneous affordable event.
 let old={id:1,p:1,age:0,c:[3],o:[0]},cheap={id:2,p:1,age:10,c:[1],o:[0]};same(simulate([2],[10],[old,cheap],"defer").paid,[2],"no HOL blocking");same(simulate([3],[10],[old,cheap],"defer").paid,[1],"old affordable first");
 // Fixed order is deterministic across shuffled due inputs; accounting checked under many varying costs.
 let x=123456789;const rand=n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n};for(let i=0;i<2000;i++){let cap=[1+rand(20),1+rand(20)],st=cap.map(v=>rand(v+1)),jobs=Array.from({length:1+rand(10)},(_,id)=>({id,p:rand(3),age:rand(7),c:[rand(4),rand(4)],o:[rand(4),rand(4)]}));let a=simulate(st,cap,jobs,"defer"),b=simulate(st,cap,jobs.slice().reverse(),"defer");same(a,b,"permutation");ok(a.paid.length+a.failed.length===jobs.length&&new Set([...a.paid,...a.failed]).size===jobs.length,"exactly one disposition");same(a.stock,st.map((v,k)=>v+jobs.filter(j=>a.paid.includes(j.id)).reduce((n,j)=>n+j.o[k]-j.c[k],0)),"conservation");ok(a.stock.every((v,k)=>v>=0&&v<=cap[k]),"bounds")}
 return {checks,results}
}
console.log(JSON.stringify(edgeScreen(),null,2));
