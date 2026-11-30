// D2-09 isolated review candidate. D2-08 is unchanged.
export function createProgressionOpening({technicalCap=256}={}){
 const need=(x,m)=>{if(!x)throw Error(m)},nat=x=>Number.isSafeInteger(x)&&x>=0,copy=x=>JSON.parse(JSON.stringify(x)),keys=["mana","remains","material"],blank=()=>({mana:0,remains:0,material:0});
 need(nat(technicalCap)&&technicalCap>=8&&technicalCap<=256,"Invalid cap");
 const kinds={collector:"collect",refiner:"refine",channeler:"channel",assembler:"assemble"},builds={animate:"collector",forge:"refiner",createChanneler:"channeler",createAssembler:"assembler"},recipes={collector:{remains:2,mana:3},refiner:{remains:3,mana:5,material:1},channeler:{remains:3,mana:6,material:2},assembler:{remains:4,mana:8,material:3}};
 const durations={draw:2000,recover:1500,embody:5000,animate:3000,collect:12000,study:8000,imprintRefine:5000,refine:4000,forge:6000,imprintChannel:6000,conduit:8000,createChanneler:6000,channel:12000,imprintAssembly:7000,workshop:12000,createAssembler:8000,assemble:12000,foundry:15000,vault:6000,crypt:6000,empower:6000,advance:8000};
 const vectors={draw:[70,2],recover:[40,2],embody:[40,5],animate:[30,3],collect:[40,2],study:[30,2],imprintRefine:[40,5],refine:[50,4],forge:[30,6],imprintChannel:[65,5],conduit:[70,5],createChanneler:[70,5],channel:[90,3],imprintAssembly:[35,6],workshop:[30,6],createAssembler:[30,6],assemble:[20,3],foundry:[45,6],vault:[85,5],crypt:[20,5],empower:[90,6],advance:[50,6]};
 const imprints={imprintRefine:{kind:"collector",mastery:4,label:"Imprint of Transmutation",benefit:"Permanently unlock independent refinement."},imprintChannel:{kind:"refiner",mastery:3,label:"Imprint of Conduction",benefit:"Permanently unlock channelers and mana conduit."},imprintAssembly:{kind:"channeler",mastery:4,label:"Imprint of Assembly",benefit:"Permanently unlock independent construction."}};
 const ops={draw:["Work","Draw mana","+2 mana"],recover:["Work","Recover remains","+1 remains"],embody:["Discover","Restore your body","Unlock physical construction"],animate:["Build","Animate collector","Permanent collector · gathers remains"],study:["Work","Study history","Develop civilization knowledge"],imprintRefine:["Discover",imprints.imprintRefine.label,imprints.imprintRefine.benefit],refine:["Work","Refine remains","2 remains → 1 material"],forge:["Build","Construct refiner","Permanent independent refinement"],imprintChannel:["Discover",imprints.imprintChannel.label,imprints.imprintChannel.benefit],conduit:["Discover","Establish mana conduit","Two independent mana stations"],createChanneler:["Build","Construct channeler","Permanent mana generation"],imprintAssembly:["Discover",imprints.imprintAssembly.label,imprints.imprintAssembly.benefit],workshop:["Discover","Establish assembly workshop","One independent construction station"],createAssembler:["Build","Construct assembler","Permanent independent construction"],foundry:["Discover","Establish foundry","Remove fixed station limits; enter population simulation"],vault:["Build","Expand mana containment","+32 mana capacity"],crypt:["Build","Expand physical storage","+32 remains / +16 material capacity"],empower:["Evolve","Empower form","Increase one form's output"],advance:["Evolve","Advance lineage","Replace one mastered form with a stronger successor"]};
 const permanent=new Set(["embody","imprintRefine","imprintChannel","conduit","imprintAssembly","workshop","foundry"]),oneShot=new Set([...permanent,"empower","advance"]);
 const count=w=>w.count,population=v=>v.workers.reduce((n,w)=>n+count(w),0),macro=v=>v.phase==="expansion",worker=(v,id)=>v.workers.find(w=>w.id===id),job=(v,id)=>v.jobs.find(j=>j.actors.includes(id)),lichJob=v=>job(v,"lich"),locked=(v,id)=>lichJob(v)?.actors.includes(id)??false;
 const evt=(v,type,data={})=>v.events.push({at:v.now,type,...data}),done=(v,op)=>!!v.discoveries[op],nkind=(v,k)=>v.workers.filter(w=>w.kind===k).reduce((n,w)=>n+w.count,0),capacity=v=>macro(v)?1000000:technicalCap;
 const storageCaps=v=>{const n=macro(v)?population(v):0;return {mana:64+32*v.storage.mana+4*n,remains:64+32*v.storage.physical+4*n,material:32+16*v.storage.physical+2*n}};
 const available=v=>Object.fromEntries(keys.map(k=>[k,v.stock[k]-v.jobs.reduce((n,j)=>n+(j.cost[k]??0),0)]));
 const room=(v,k)=>Math.max(0,storageCaps(v)[k]-v.stock[k]-v.jobs.reduce((n,j)=>n+Math.max(0,(j.out[k]??0)-(j.cost[k]??0)),0));
 const pendingBirth=(v,k)=>v.jobs.filter(j=>j.birth&&(!k||j.birth===k)).reduce((n,j)=>n+j.n,0);
 const limit=(v,k)=>macro(v)?capacity(v):k==="channeler"?(done(v,"conduit")?2:0):k==="assembler"?(done(v,"workshop")?1:0):capacity(v);
 const ccount=(v,op)=>v.civilization.counts[op]??0,demo=(v,op)=>v.demonstration[op]??0;
 function start(){
 return {schema:"awakening-progression-1",now:0,phase:"awakening",migration:false,stock:blank(),storage:{mana:0,physical:0},discoveries:{},knowledge:0,workers:[],jobs:[],archive:[],selected:null,order:"collector",suspended:{collector:false,refiner:false,channeler:false,assembler:false},civilization:{effort:0,thermalEffort:0,bindingEffort:0,affinity:5000,counts:{},samples:[],major:null},demonstration:{},nextId:1,nextJob:1,journal:[],events:[],stats:{produced:blank(),spent:blank(),births:0,sacrificed:0,advanced:0,empowered:0,completed:0,interrupted:0}};
 }
 function credit(v,op,n){const c=v.civilization,[p,e]=vectors[op];c.effort+=e*n;c.thermalEffort+=p*e*n;c.bindingEffort+=(100-p)*e*n;c.counts[op]=ccount(v,op)+n;let x=c.samples.at(-1);if(!x||x.at!==v.now){x={at:v.now,effort:0,thermal:0};c.samples.push(x);if(c.samples.length>24)c.samples.shift()}x.effort+=e*n;x.thermal+=p*e*n;c.affinity=Math.round(100*c.samples.reduce((a,x)=>a+x.thermal,0)/c.samples.reduce((a,x)=>a+x.effort,0))}
 function candidate(v,op){const r=imprints[op];return v.workers.filter(w=>w.kind===r.kind&&w.mastery>=r.mastery&&!locked(v,w.id)).sort((a,b)=>a.mastery-b.mastery||a.power-b.power||a.generation-b.generation||a.id-b.id)[0]}
 function growth(v,op){return v.workers.filter(w=>!locked(v,w.id)&&w.kind!=="assembler"&&(op==="empower"?w.power<3:w.mastery>=8&&w.generation<3)).sort((a,b)=>op==="empower"?b.power-a.power||b.mastery-a.mastery||a.id-b.id:b.mastery-a.mastery||b.generation-a.generation||a.id-b.id)[0]}
 function split(v,w,n){need(nat(n)&&n>0&&n<=w.count&&!job(v,w.id),"Cannot split committed form");if(n===w.count)return w;const x={...w,id:v.nextId++,count:n};w.count-=n;v.workers.push(x);return x}
 function interrupt(v,j,n=j.n){need(j.actor!=="lich"&&n>0&&n<=j.n,"Cannot interrupt lich commitment");if(n===j.n)v.jobs=v.jobs.filter(x=>x!==j);else{const old=j.n;for(const k of keys){if(j.cost[k])j.cost[k]-=j.cost[k]/old*n;if(j.out[k])j.out[k]-=j.out[k]/old*n}j.n-=n}v.stats.interrupted+=n;evt(v,"interrupted",{op:j.op,count:n,jobId:j.id})}
 function detach(v,w){const j=job(v,w.id);if(w.count===1){if(j)interrupt(v,j);return w}if(j){interrupt(v,j,1);w.count--;const x={...w,id:v.nextId++,count:1};v.workers.push(x);return x}return split(v,w,1)}
 function merge(v){if(!macro(v))return;const seen=new Map();v.workers=v.workers.filter(w=>{if(job(v,w.id))return true;const key=[w.kind,w.mastery,w.power,w.generation].join("/"),x=seen.get(key);if(x){x.count+=w.count;return false}seen.set(key,w);return true})}
 function birth(v,k,n){need(nat(n)&&n>0,"Invalid birth");if(macro(v))v.workers.push({id:v.nextId++,kind:k,count:n,mastery:0,power:0,generation:0});else for(let i=0;i<n;i++)v.workers.push({id:v.nextId++,kind:k,count:1,mastery:0,power:0,generation:0});v.stats.births+=n;evt(v,"birth",{kind:k,count:n});if(v.phase==="awakening")v.phase="founding"}
 function remove(v,w,reason){need(w.count===1,"One committed form required");v.workers=v.workers.filter(x=>x!==w);v.archive.push({...w,at:v.now,reason})}
 const fact=(label,actual,required)=>({label,actual,required,met:actual>=required});
 const bestMastery=(v,k)=>v.workers.filter(w=>w.kind===k&&!locked(v,w.id)).reduce((n,w)=>Math.max(n,w.mastery),0);
 function requirements(v,op){switch(op){
 case "recover":return [fact("Draw mana cycles",ccount(v,"draw"),1)];
 case "embody":return [fact("Recovered remains",ccount(v,"recover"),1)];
 case "animate":return [fact("Body restored",+done(v,"embody"),1)];
 case "study":return [fact("Collector cycles",demo(v,"collect"),2)];
 case "imprintRefine":return [fact("Civilization knowledge",v.knowledge,2),fact("Best collector mastery",bestMastery(v,"collector"),4)];
 case "refine":case "forge":return [fact("Transmutation discovered",+done(v,"imprintRefine"),1)];
 case "imprintChannel":return [fact("Independent refinements",demo(v,"refine"),3),fact("Best refiner mastery",bestMastery(v,"refiner"),3)];
 case "conduit":return [fact("Conduction discovered",+done(v,"imprintChannel"),1)];
 case "createChanneler":return [fact("Mana conduit installed",+done(v,"conduit"),1)];
 case "imprintAssembly":return [fact("Independent mana cycles",demo(v,"channel"),4),fact("Best channeler mastery",bestMastery(v,"channeler"),4)];
 case "workshop":return [fact("Assembly discovered",+done(v,"imprintAssembly"),1)];
 case "createAssembler":return [fact("Workshop installed",+done(v,"workshop"),1)];
 case "foundry":return [fact("Workshop installed",+done(v,"workshop"),1),fact("Independent construction cycles",demo(v,"assemble"),8),fact("Independent mana cycles",demo(v,"channel"),12),fact("Independent refinements",demo(v,"refine"),8),fact("Living assemblers",nkind(v,"assembler"),1),fact("Living channelers",nkind(v,"channeler"),1)];
 case "vault":case "empower":return [fact("Civilization knowledge",v.knowledge,1)];
 case "crypt":case "advance":return [fact("Transmutation discovered",+done(v,"imprintRefine"),1)];
 default:return [];
 }}
 function visible(v,op){switch(op){case "draw":return true;case "recover":return ccount(v,"draw")>0;case "embody":return ccount(v,"recover")>0;case "animate":return done(v,"embody");case "study":case "imprintRefine":return demo(v,"collect")>=2;case "refine":case "forge":return done(v,"imprintRefine");case "imprintChannel":return ccount(v,"forge")>0;case "conduit":return done(v,"imprintChannel");case "createChanneler":return done(v,"conduit");case "imprintAssembly":return ccount(v,"createChanneler")>0;case "workshop":return done(v,"imprintAssembly");case "createAssembler":case "foundry":return done(v,"workshop");case "vault":case "empower":return v.knowledge>=1;case "crypt":case "advance":return done(v,"imprintRefine");default:return false}}
 function availableKind(v,k){return Object.entries(builds).some(([op,kind])=>kind===k&&visible(v,op))}
 function describe(v,op,actor="lich",target=null,n=1){
 need(Object.hasOwn(durations,op),"Unknown operation");const w=actor==="lich"?null:worker(v,actor),p={op,actor,target,actors:[actor],cost:{},out:{},birth:null,n,start:v.now,due:v.now+durations[op]};
 if(w){need(kinds[w.kind]===op,"Wrong worker architecture");need(!v.suspended[w.kind],"Worker type suspended");const bonus=Math.floor(w.mastery/6)+w.power+w.generation;
 if(op==="collect")p.out.remains=1+bonus;else if(op==="refine"){p.cost.remains=2;p.out.material=1+bonus}else if(op==="channel")p.out.mana=4+2*bonus;else if(op==="assemble"){need(availableKind(v,v.order),"Construction order locked");p.birth=v.order;p.cost={...recipes[v.order]}}}
 else {need(actor==="lich"&&visible(v,op),"Action not discovered");need(!v.migration,"Transition completing existing commitments");need(!permanent.has(op)||!done(v,op),"Already discovered");const unmet=requirements(v,op).filter(x=>!x.met);need(!unmet.length,unmet.map(x=>x.label+" "+Math.min(x.actual,x.required)+"/"+x.required).join(" · "));
 if(op==="draw")p.out.mana=2;else if(op==="recover"){p.out.remains=1;if(!done(v,"embody"))p.cost.mana=1}else if(op==="embody")p.cost={mana:3,remains:1};else if(builds[op]){p.birth=builds[op];p.cost={...recipes[p.birth]}}
 else if(op==="study"){need(v.knowledge<4,"Current research complete");p.cost.mana=2}
 else if(imprints[op]){const d=target==null?candidate(v,op):worker(v,target);need(d&&d.kind===imprints[op].kind&&d.mastery>=imprints[op].mastery&&!locked(v,d.id),"Qualified "+imprints[op].kind+" required");p.target=d.id;p.actors.push(d.id)}
 else if(op==="refine"){p.cost.remains=2;p.out.material=1}else if(op==="conduit")p.cost={mana:6,remains:8,material:4};else if(op==="workshop")p.cost={mana:8,remains:12,material:8};else if(op==="foundry")p.cost={mana:12,remains:24,material:16};
 else if(op==="vault")p.cost.mana=12+4*v.storage.mana;else if(op==="crypt")p.cost={remains:12+4*v.storage.physical,material:2};
 else if(["empower","advance"].includes(op)){const d=target==null?growth(v,op):worker(v,target);need(d&&!locked(v,d.id)&&d.kind!=="assembler"&&(op==="empower"?d.power<3:d.mastery>=8&&d.generation<3),"No eligible form");p.target=d.id;p.actors.push(d.id);p.cost=op==="empower"?{mana:8+4*d.power}:{mana:4+4*d.generation,remains:3,material:2+2*d.generation}}
 else throw Error("Invalid lich operation")}
 for(const k of keys){if(p.cost[k])p.cost[k]*=n;if(p.out[k])p.out[k]*=n}return p;
 }
 function issues(v,p){const a=available(v),r=[];for(const k of keys){if((p.cost[k]??0)>a[k])r.push("Need "+(p.cost[k]-a[k])+" more "+k);if(Math.max(0,(p.out[k]??0)-(p.cost[k]??0))>room(v,k))r.push("No output room for "+k)}if(p.birth){if(population(v)+pendingBirth(v)+p.n>capacity(v))r.push("Workforce capacity full");if(nkind(v,p.birth)+pendingBirth(v,p.birth)+p.n>limit(v,p.birth))r.push(p.birth+" stations full")}return r}
 function status(v,op){const current=lichJob(v)?.op===op,complete=permanent.has(op)&&done(v,op),base={id:op,category:ops[op]?.[0],title:ops[op]?.[1],benefit:ops[op]?.[2],visible:visible(v,op),facts:requirements(v,op),complete,current,selected:v.selected===op,ready:false,missing:[],cost:{},target:null};if(complete){base.missing=["Completed"];return base}if(current){base.missing=["In progress"];return base}try{const p=describe(v,op);base.cost=p.cost;base.target=p.target;base.missing=issues(v,p);base.ready=!base.missing.length}catch(e){base.missing=[e.message]}return base}
 function begin(v,p){need(!p.actors.some(id=>job(v,id)),"Actor committed");need(!issues(v,p).length,issues(v,p).join(" · "));p.id=v.nextJob++;v.jobs.push(p);evt(v,"started",{op:p.op,actor:p.actor,count:p.n,target:p.target,cost:p.cost,due:p.due})}
 function resolve(v,p){v.jobs=v.jobs.filter(j=>j!==p);for(const k of keys){const a=p.cost[k]??0,b=p.out[k]??0;need(v.stock[k]>=a,"Reservation violated");v.stock[k]+=b-a;v.stats.spent[k]+=a;v.stats.produced[k]+=b}credit(v,p.op,p.n);v.stats.completed+=p.n;
 const w=p.actor==="lich"?null:worker(v,p.actor);if(w){need(w.count===p.n,"Cohort commitment mismatch");w.mastery=Math.min(12,w.mastery+1);v.demonstration[p.op]=demo(v,p.op)+p.n}
 if(p.birth)birth(v,p.birth,p.n);if(p.op==="study")v.knowledge++;
 if(imprints[p.op]){const d=worker(v,p.target);remove(v,d,"imprint");v.stats.sacrificed++;v.discoveries[p.op]={at:v.now,donor:d.id,mastery:d.mastery};evt(v,"discovered",{op:p.op,label:imprints[p.op].label,benefit:imprints[p.op].benefit,donor:d.id})}
 if(permanent.has(p.op)&&!imprints[p.op]){v.discoveries[p.op]={at:v.now};evt(v,"discovered",{op:p.op,label:ops[p.op][1],benefit:ops[p.op][2]});if(p.op==="foundry")v.migration=true}
 if(p.op==="vault")v.storage.mana++;if(p.op==="crypt")v.storage.physical++;if(p.op==="empower"){worker(v,p.target).power++;v.stats.empowered++}
 if(p.op==="advance"){const d=worker(v,p.target),x={...d,id:v.nextId++,generation:d.generation+1,mastery:Math.min(6,d.mastery)};remove(v,d,"advance");v.workers.push(x);v.stats.advanced++;evt(v,"advanced",{predecessor:d.id,successor:x.id,generation:x.generation})}
 if(oneShot.has(p.op)&&v.selected===p.op)v.selected=null;evt(v,"completed",{op:p.op,actor:p.actor,count:p.n,cost:p.cost,out:p.out});
 }
 function settle(v){if(v.migration){if(v.jobs.length)return;v.migration=false;v.phase="expansion";v.selected=null;v.civilization.major={at:v.now,kind:"Foundry"};evt(v,"phaseChanged",{phase:v.phase,population:population(v)})}
 merge(v);if(v.selected&&!lichJob(v)){const s=status(v,v.selected);if(s.ready){let target=s.target;if(target!=null)target=detach(v,worker(v,target)).id;begin(v,describe(v,v.selected,"lich",target))}else if(s.complete)v.selected=null}
 for(const w of v.workers.slice().sort((a,b)=>a.id-b.id)){if(job(v,w.id)||v.suspended[w.kind])continue;const op=kinds[w.kind],p=describe(v,op,w.id);let n=w.count;
 for(const k of keys){if(p.cost[k])n=Math.min(n,Math.floor(available(v)[k]/p.cost[k]));const net=(p.out[k]??0)-(p.cost[k]??0);if(net>0)n=Math.min(n,Math.floor(room(v,k)/net))}
 if(p.birth)n=Math.min(n,capacity(v)-population(v)-pendingBirth(v),limit(v,p.birth)-nkind(v,p.birth)-pendingBirth(v,p.birth));
 if(n<1)continue;const x=split(v,w,n);begin(v,describe(v,op,x.id,null,n))}
 }
 function advance(v,t){need(nat(t)&&t>=v.now&&t<=1e12,"Invalid time");let i=0;while(v.now<t){need(++i<100000,"Event limit");const e=Math.min(Infinity,...v.jobs.map(j=>j.due));v.now=Math.min(t,e);if(e===v.now){for(const j of v.jobs.filter(j=>j.due===e).sort((a,b)=>a.id-b.id))resolve(v,j);settle(v)}}return v}
 function dispatch(v,r){need(r&&typeof r==="object","Invalid request");
 if(r.type==="select"){need(Object.keys(r).length===2&&Object.hasOwn(ops,r.op),"Invalid action");const s=status(v,r.op);need(s.ready||s.current,s.missing.join(" · "));v.selected=r.op}
 else if(r.type==="stop"){need(Object.keys(r).length===1,"Invalid stop");v.selected=null;const j=lichJob(v);if(j){v.jobs=v.jobs.filter(x=>x!==j);evt(v,"stopped",{op:j.op})}}
 else if(r.type==="suspend"){need(Object.keys(r).length===3&&Object.hasOwn(kinds,r.kind)&&typeof r.value==="boolean"&&nkind(v,r.kind)>0,"Invalid suspension");v.suspended[r.kind]=r.value;if(r.value)for(const j of v.jobs.filter(j=>j.actor!=="lich"&&worker(v,j.actor)?.kind===r.kind))interrupt(v,j)}
 else if(r.type==="order"){need(Object.keys(r).length===2&&done(v,"workshop")&&availableKind(v,r.kind),"Invalid construction order");v.order=r.kind}
 else throw Error("Unknown request");settle(v)}
 function submit(v,r){const x=copy(v);dispatch(x,r);need(x.journal.length<20000,"Journal limit");x.journal.push({at:x.now,request:copy(r)});return x}
 function save(v){return JSON.stringify({schema:v.schema,technicalCap,at:v.now,journal:v.journal})}
 function load(s){need(typeof s==="string"&&s.length<=5000000,"Invalid save");const d=JSON.parse(s);need(d.schema===start().schema&&d.technicalCap===technicalCap&&nat(d.at)&&Array.isArray(d.journal)&&d.journal.length<20000,"Incompatible save");let v=start();for(const e of d.journal){need(nat(e.at)&&e.at>=v.now&&e.at<=d.at,"Invalid journal time");advance(v,e.at);dispatch(v,e.request);v.journal.push(copy(e))}return advance(v,d.at)}
 function objectives(v){if(v.migration)return {id:"transition",title:"Establish the foundry network",benefit:"Existing commitments finish before population-scale production starts.",facts:[],category:"Discover",missing:[],ready:false};if(macro(v))return {id:"expansion",title:"Develop a scalable civilization",benefit:"Use assembly orders to grow dedicated populations; invest in power or lineage. Automatic ratio policy is not in this review slice.",category:"Strategy",facts:[],missing:[],ready:false};
 let op=!ccount(v,"draw")?"draw":!ccount(v,"recover")?"recover":!done(v,"embody")?"embody":!nkind(v,"collector")?"animate":demo(v,"collect")<2?"collect":!done(v,"imprintRefine")?"imprintRefine":!nkind(v,"refiner")?"forge":!done(v,"imprintChannel")?"imprintChannel":!done(v,"conduit")?"conduit":!nkind(v,"channeler")?"createChanneler":!done(v,"imprintAssembly")?"imprintAssembly":!done(v,"workshop")?"workshop":!nkind(v,"assembler")?"createAssembler":"foundry";
 if(op==="collect")return {id:op,title:"Demonstrate collection",benefit:"Experience reveals historical research and permanent refinement.",category:"Work",facts:[fact("Collector cycles",demo(v,"collect"),2)],missing:v.suspended.collector?["Resume collectors"]:room(v,"remains")===0?["Use remains or expand storage"]:[],ready:false};
 return status(v,op)}
 function actions(v){return Object.keys(ops).filter(op=>visible(v,op)).map(op=>status(v,op))}
 function workerStatus(v,k){const total=nkind(v,k),jobs=v.jobs.filter(j=>j.actor!=="lich"&&worker(v,j.actor)?.kind===k),active=jobs.reduce((a,j)=>a+j.n,0);return {kind:k,total,active,suspended:v.suspended[k],mastery:bestMastery(v,k),limit:limit(v,k),reason:v.suspended[k]?"Suspended":total&&!active?"Waiting for inputs, storage or capacity":""}}
 return Object.freeze({start,submit,advanceTo:(v,t)=>advance(copy(v),t),save,load,status,actions,objectives,workerStatus,available,storageCaps,population,count,lichJob,durations,macro,room,ops,kinds,recipes,availableKind});
}
export const progressionOpening=createProgressionOpening();
