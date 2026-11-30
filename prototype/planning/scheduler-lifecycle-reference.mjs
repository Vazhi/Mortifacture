// Standalone planning reference, not production kernel.
function reference(){
 const clone=x=>JSON.parse(JSON.stringify(x));let checks=0;const ok=(x,m)=>{if(!x)throw Error(m);checks++},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m);
 const defs={draw:{dt:2,c:[0,0],o:[2,0]},collect:{dt:3,c:[0,0],o:[0,1]},refine:{dt:4,c:[1,2],o:[0,1]},forge:{dt:4,c:[2,1],o:[0,0]},burn:{dt:2,c:[2,0],o:[0,0]},recover:{dt:2,c:[0,0],o:[0,1]}};
 const tags=op=>[...(defs[op].c[0]>0?["mana"]:[]),...(["refine","forge"].includes(op)?["industry"]:[])];
 const create=(stock=[0,0],cap=[100,100])=>({t:0,stock:stock.slice(),cap:cap.slice(),workers:{},jobs:{},masks:{},selected:null,defaultOp:null,project:null,demand:0,fulfilled:0,seq:0,age:{},counts:{},events:[],spent:[0,0],produced:[0,0]});
 const event=(s,type,more={})=>s.events.push({t:s.t,type,...more});
 const paused=(s,inv)=>inv.kind==="recurring"&&Object.values(s.masks).some(m=>(m.actor==null||m.actor===inv.actor)&&(m.tag==null||tags(inv.op).includes(m.tag)));
 const quote=(s,inv)=>defs[inv.op];
 const affordable=(s,q)=>s.stock.every((v,i)=>v>=q.c[i]&&v-q.c[i]+q.o[i]<=s.cap[i]);
 const eligible=(s,inv)=>!paused(s,inv)&&affordable(s,quote(s,inv))&&(inv.source!=="demand"||s.demand>0);
 function launch(s,inv){if(s.jobs[inv.actor]||!eligible(s,inv))return false;let q=quote(s,inv);if(inv.source==="demand")s.demand--;s.jobs[inv.actor]={...inv,c:q.c.slice(),o:q.o.slice(),due:s.t+q.dt,id:++s.seq};event(s,"start",{actor:inv.actor,op:inv.op,id:s.seq,kind:inv.kind});return true}
 function cancel(s,actor,reason){let j=s.jobs[actor];if(!j)return false;delete s.jobs[actor];if(j.source==="demand")s.demand++;event(s,"cancel",{id:j.id,reason});return true}
 function dispatch(s){
  if(!s.jobs.L){
   if(s.project){if(!launch(s,{actor:"L",op:"burn",kind:"project",source:"project",priority:s.project.priority})){event(s,"projectEnd",{reason:"ineligible",remaining:s.project.remaining});s.project=null}}
   if(!s.jobs.L&&s.selected){let a={actor:"L",op:s.selected.op,kind:s.selected.kind,source:"selected",priority:s.selected.priority};if(!launch(s,a))s.selected=null}
   if(!s.jobs.L&&s.defaultOp)launch(s,{actor:"L",op:s.defaultOp,kind:"recurring",source:"default",priority:1});
  }
  for(const [actor,w] of Object.entries(s.workers).sort(([a],[b])=>a.localeCompare(b)))launch(s,{actor,op:w.op,kind:"recurring",source:w.op==="forge"?"demand":"worker",priority:w.priority});
 }
 function resolve(s,j){
  delete s.jobs[j.actor];const success=affordable(s,j);
  if(success){for(let i=0;i<2;i++){s.stock[i]+=j.o[i]-j.c[i];s.spent[i]+=j.c[i];s.produced[i]+=j.o[i]}s.counts[j.actor]=(s.counts[j.actor]??0)+1;s.age[j.actor]=s.t;if(j.source==="demand")s.fulfilled++;if(j.source==="project"&&--s.project.remaining===0){event(s,"projectEnd",{reason:"complete",remaining:0});s.project=null}if(j.source==="selected"&&j.kind==="once")s.selected=null}
  else if(j.source==="demand")s.demand++;
  event(s,success?"success":"failure",{id:j.id,actor:j.actor,op:j.op});
 }
 const producer=j=>j.c.every(x=>x===0)&&j.o.some(x=>x>0);
 function order(s,js){return js.slice().sort((a,b)=>Number(producer(b))-Number(producer(a))||b.priority-a.priority||(s.age[a.actor]??-1)-(s.age[b.actor]??-1)||a.actor.localeCompare(b.actor)||a.id-b.id)}
 function advance(s,t){if(t<s.t)throw Error("backwards");while(true){let next=Math.min(Infinity,...Object.values(s.jobs).map(j=>j.due));if(next>t)break;s.t=next;for(const j of order(s,Object.values(s.jobs).filter(j=>j.due===next)))resolve(s,j);dispatch(s)}s.t=t;return s}
 function command(s,t,c){advance(s,t);switch(c.type){
 case "worker":s.workers[c.id]={op:c.op,priority:c.priority??1};break;
 case "default":s.defaultOp=c.op;break;
 case "select":cancel(s,"L","select");s.project=null;s.selected={op:c.op,kind:c.kind??"recurring",priority:c.priority??1};break;
 case "project":cancel(s,"L","project");s.selected=null;s.project={remaining:c.n,priority:c.priority??1};break;
 case "stop":cancel(s,"L","explicit-stop");s.project=null;s.selected=null;break;
 case "pause":s.masks[c.id]=c.mask;for(const j of Object.values(s.jobs))if(paused(s,j))cancel(s,j.actor,"pause");break;
 case "resume":delete s.masks[c.id];break;
 case "demand":s.demand+=c.n;break;
 default:throw Error("unknown command")}
 dispatch(s);return s}
 const run=(initial,commands,end)=>{let s=create(...initial);for(const [t,c] of commands)command(s,t,c);return advance(s,end)};
 // Competing jobs start using same actual inputs, no reservation; failure consumes no resource.
 let s=run([[2,1],[100,100]],[[0,{type:"demand",n:2}],[0,{type:"worker",id:"A",op:"forge"}],[0,{type:"worker",id:"B",op:"forge"}]],4);
 eq(s.stock,[0,0],"atomic shared spend");eq([s.fulfilled,s.demand],[1,1],"return failed demand");ok(s.events.filter(e=>e.type==="failure").length===1,"one failed");
 // Failed worker stays assigned and automatically resumes after producer.
 command(s,4,{type:"worker",id:"D",op:"draw"});command(s,4,{type:"worker",id:"C",op:"collect"});advance(s,20);ok(s.fulfilled===2,"demand recovery");ok(s.workers.B.op==="forge","assignment retained");
 // Independent masks, in-flight cancellation, recurring default blocked, finite project still runs.
 s=create([20,20]);command(s,0,{type:"worker",id:"A",op:"refine"});command(s,0,{type:"demand",n:2});command(s,0,{type:"worker",id:"B",op:"forge"});command(s,0,{type:"default",op:"refine"});
 command(s,1,{type:"pause",id:"industrial",mask:{tag:"industry"}});eq(s.demand,2,"restore in-flight demand");ok(!Object.keys(s.jobs).length,"cancel unpaid cycles");eq(s.stock,[20,20],"no charge cancel");
 command(s,1,{type:"pause",id:"fuel",mask:{tag:"mana"}});command(s,1,{type:"project",n:3});advance(s,7);ok(s.counts.L===3&&s.project===null,"finite pulses finish under masks");ok(!s.jobs.L,"blocked default remains configured");eq(s.defaultOp,"refine","retain default");eq(s.stock,[14,20],"paid burn only");
 command(s,7,{type:"resume",id:"industrial"});ok(!Object.keys(s.jobs).length,"overlap preserved");command(s,7,{type:"resume",id:"fuel"});ok(s.jobs.A&&s.jobs.B&&s.jobs.L,"resume all");
 // Failed project cannot restart under exemption; default if eligible.
 s=create([2,2]);command(s,0,{type:"default",op:"draw"});command(s,0,{type:"project",n:3});advance(s,2);ok(s.project===null&&s.jobs.L.op==="draw","project terminates no fuel fallback");
 // Explicit stop cancels finite project, no free pulse; default independently remains.
 s=create([6,3]);command(s,0,{type:"default",op:"recover"});command(s,0,{type:"project",n:3});command(s,1,{type:"stop"});advance(s,3);eq(s.stock,[6,4],"explicit stop");ok(s.project===null&&s.jobs.L.op==="recover","fallback after stop");
 // One-shot same recipe exempt versus recurring demand.
 s=create([10,10]);command(s,0,{type:"pause",id:"fuel",mask:{tag:"mana"}});command(s,0,{type:"demand",n:1});command(s,0,{type:"worker",id:"A",op:"forge"});command(s,0,{type:"select",op:"forge",kind:"once"});advance(s,4);ok(s.counts.L===1&&!s.jobs.A&&s.demand===1,"same recipe invocation scope");
 // Due completions before external command at same timestamp.
 s=create([0,0]);command(s,0,{type:"default",op:"draw"});command(s,2,{type:"pause",id:"all",mask:{}});eq(s.stock,[2,0],"due before pause");ok(!s.jobs.L,"new cycle canceled");
 // No input paid if output room insufficient at completion.
 s=create([2,2],[10,3]);command(s,0,{type:"worker",id:"A",op:"collect"});command(s,0,{type:"default",op:"recover"});advance(s,3);eq(s.stock,[2,3],"output capacity contention");ok(s.events.some(e=>e.type==="failure"&&e.actor==="A"),"output full failure");
 // Heterogeneous costs: old expensive action cannot be afforded, cheaper still succeeds.
 s=create([1,2]);let j1={actor:"A",id:1,priority:1,c:[2,1],o:[0,0]},j2={actor:"B",id:2,priority:1,c:[1,2],o:[0,1]};for(let j of order(s,[j2,j1]))resolve(s,j);eq(s.stock,[0,1],"unaffordable oldest does not block cheaper");ok(s.counts.B===1&&!s.counts.A,"heterogeneous feasible");
 // Replay equivalence and time partition consistency: identical state/events.
 const commands=[[0,{type:"default",op:"draw"}],[0,{type:"worker",id:"C",op:"collect"}],[0,{type:"worker",id:"R",op:"refine"}],[5,{type:"pause",id:"m",mask:{tag:"mana"}}],[7,{type:"project",n:2}],[12,{type:"resume",id:"m"}],[20,{type:"demand",n:5}],[20,{type:"worker",id:"F",op:"forge"}]];
 const baseline=run([[6,5],[40,40]],commands,80);
 let partitioned=create([6,5],[40,40]);for(const [t,c] of commands){while(partitioned.t<t)advance(partitioned,Math.min(t,partitioned.t+1));command(partitioned,t,c)}while(partitioned.t<80)advance(partitioned,partitioned.t+1);eq(partitioned,baseline,"partition consistency");eq(run([[6,5],[40,40]],clone(commands),80),baseline,"replay");
 // Cohort compression: settle homogeneous consecutive members without changing scalar outcomes.
 // Count of consecutive successes: initial affordability + per-member delta bound. Once same recipe fails, no further member can change stocks.
 function scalar(stock,cap,c,o,n){let k=0,st=stock.slice();for(let i=0;i<n;i++){let q={c,o};if(affordable({stock:st,cap},q)){st=st.map((x,j)=>x-c[j]+o[j]);k++}}return {k,st}}
 function batch(stock,cap,c,o,n){let k=n;for(let i=0;i<stock.length;i++){let d=o[i]-c[i];if(stock[i]<c[i]||stock[i]+d>cap[i]){k=0;break}if(d<0)k=Math.min(k,1+Math.floor((stock[i]-c[i])/-d));if(d>0)k=Math.min(k,Math.floor((cap[i]-stock[i])/d))}return {k,st:stock.map((v,i)=>v+k*(o[i]-c[i]))}}
 let seed=82;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};let cohortCases=0;
 for(let i=0;i<5000;i++){let cap=[1+rand(80),1+rand(80)],stock=cap.map(c=>rand(c+1)),c=[rand(9),rand(9)],o=[rand(9),rand(9)],n=1+rand(40);eq(batch(stock,cap,c,o,n),scalar(stock,cap,c,o,n),"cohort scalar equivalence");cohortCases++}
 // Preserve ordered identity segments when success and failure diverge; grouping entire mixed-priority cohort would change results.
 const members=[{id:1,age:0},{id:2,age:8},{id:3,age:2},{id:4,age:8}].sort((a,b)=>a.age-b.age||a.id-b.id);let k=batch([2,0],[10,10],[1,0],[0,1],members.length).k;eq(members.slice(0,k).map(x=>x.id),[1,3],"split by fairness not cohort ID");
 // Large homogeneous reference math is O(resources), not a performance benchmark for full scheduler.
 eq(batch([1000000,0],[1000000,1000000],[1,0],[0,1],1000000),{k:1000000,st:[0,1000000]},"million homogeneous settlement");
 eq(baseline.stock,baseline.stock.map((_,i)=>[6,5][i]+baseline.produced[i]-baseline.spent[i]),"accounting conservation");
 return {checks,cohortCases,integratedEvents:baseline.events.length,integratedSuccesses:baseline.events.filter(e=>e.type==="success").length,integratedFailures:baseline.events.filter(e=>e.type==="failure").length,finalStock:baseline.stock};
}
console.log(JSON.stringify(reference(),null,2));
