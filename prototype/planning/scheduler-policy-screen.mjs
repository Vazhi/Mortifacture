// Isolated scheduler policy screen. Not gameplay implementation.
function screen(){
 let checks=0;const assert=(x,msg)=>{if(!x)throw Error(msg);checks++};
 const order=(due,policy,age,turn)=>{let a=due.slice().sort((a,b)=>a.id-b.id);if(policy==="rotate"&&a.length){let n=turn%a.length;a=a.slice(n).concat(a.slice(0,n))}if(policy==="age")a.sort((a,b)=>b.priority-a.priority||(age[a.id]??-1)-(age[b.id]??-1)||a.id-b.id);return a};
 const contention=(policy)=>{let age={},wins=[0,0,0,0];for(let t=0;t<20;t++){let due=(t%2?[2,3]:[0,1]).map(id=>({id,priority:0}));let w=order(due,policy,age,t)[0];wins[w.id]++;age[w.id]=t}return wins};
 const result={fixed:contention("fixed"),rotate:contention("rotate"),age:contention("age")};assert(result.age.every(x=>x===5),"interleaved fairness");assert(result.rotate.some(x=>x===0),"rotation counterexample");
 // Compare producer phase versus ordinary priority order; payment and capacity evaluated atomically.
 function settle(stock,cap,due,producerFirst=true){
  const age={};let paid=[],failed=[];
  let sorted=order(due,"age",age,0);if(producerFirst)sorted.sort((a,b)=>Number(!a.cost.every(x=>x===0))-Number(!b.cost.every(x=>x===0)));
  for(let j of sorted){let after=stock.map((v,i)=>v-j.cost[i]+j.out[i]);if(stock.every((v,i)=>v>=j.cost[i])&&after.every((v,i)=>v<=cap[i])){stock=after;paid.push(j.id)}else failed.push(j.id)}
  return {stock,paid,failed};
 }
 let due=[{id:0,priority:1,cost:[2,0],out:[0,1]},{id:1,priority:0,cost:[0,0],out:[2,0]}];
 let a=settle([0,0],[10,10],due,false),b=settle([0,0],[10,10],due,true);assert(a.failed.includes(0),"consumer first");assert(b.paid.length===2,"producer first");
 let c=settle([2,0],[10,0],[due[0]],true);assert(c.stock[0]===2&&c.paid.length===0,"output failure atomic");
 let d=settle([1,0],[10,10],[{id:0,priority:0,cost:[1,1],out:[0,0]}]);assert(d.stock[0]===1&&d.failed.length===1,"multi-input atomic");
 // Adversarial non-coincident starvation cannot be cured by tie arbitration.
 let stock=0,high=0,low=0;for(let t=0;t<40;t++){if(t%2===0){stock++;if(stock){stock--;low++}}else if(stock){stock--;high++}}assert(high===0&&low===20,"no reservation across timestamps");
 // Independent mask state; scope belongs to invocation not recipe. Finite project steps inherit one-time scope.
 let masks=new Map(),tasks=[{id:"refine",kind:"recurring",tags:["industry","mana"]},{id:"collect",kind:"recurring",tags:[]},{id:"burn",kind:"project",tags:["mana"]},{id:"forge",kind:"once",tags:["mana","industry"]},{id:"autoForge",kind:"recurring",tags:["mana","industry"]},{id:"default",kind:"recurring",tags:["mana"]}];
 const paused=t=>t.kind==="recurring"&&[...masks.values()].some(tags=>tags.some(x=>t.tags.includes(x)));
 masks.set("a",["industry"]);masks.set("b",["mana"]);assert(paused(tasks[0])&&paused(tasks[4])&&paused(tasks[5]),"masks");assert(!paused(tasks[1])&&!paused(tasks[2])&&!paused(tasks[3]),"exempt");
 masks.delete("a");assert(paused(tasks[0])&&paused(tasks[4]),"independent restore");masks.delete("b");assert(tasks.every(t=>!paused(t)),"resume");
 // Reference lifecycle: demand assignment is not funding. Cancellation returns request once.
 let queue=2,job=null,stock2=1,produced=0;
 function start(){if(!job&&queue&&stock2>=1){queue--;job={active:true}}}
 function cancel(){if(job){queue++;job=null}}
 function complete(){if(!job)return false;job=null;if(stock2<1){queue++;return false}stock2--;produced++;return true}
 start();assert(queue===1,"admit");cancel();cancel();assert(queue===2&&produced===0,"idempotent cancel");start();stock2=0;assert(!complete()&&queue===2,"failed cycle restores request");stock2=1;start();assert(complete()&&queue===1&&produced===1&&stock2===0,"success");
 // Finite project internal pulses exempt; failed project returns to configured eligible default.
 function lich(project,eligible,defaultTask){return project&&eligible?"project":defaultTask&&!paused(defaultTask)?"default":"idle"}
 masks.set("b",["mana"]);assert(lich(true,true,tasks[5])==="project","project during pause");assert(lich(true,false,tasks[5])==="idle","paused fallback");masks.delete("b");assert(lich(false,false,tasks[5])==="default","restore fallback");
 // deterministic order with varying input array permutation
 for(let n=2;n<=20;n++){let list=Array.from({length:n},(_,id)=>({id,priority:id%3,cost:[1,0],out:[0,1]}));let x=settle([n-1,0],[n,n],list),y=settle([n-1,0],[n,n],list.slice().reverse());assert(JSON.stringify(x)===JSON.stringify(y),"deterministic ordering");assert(x.stock[0]===0&&x.stock[1]===n-1&&x.paid.length===n-1,"conservation")}
 return {checks,contention:result,consumerFirst:a,producerFirst:b,nonCoincident:{high,low}};
}
console.log(JSON.stringify(screen(),null,2));
