import {session,comparison,apiFor,importWorkshop} from '../workshop-api.mjs';
const $=id=>document.getElementById(id),show=(id,value)=>{$(id).textContent=value??""},pretty=v=>JSON.stringify(v,null,2),clone=v=>JSON.parse(JSON.stringify(v)),num=id=>Number($(id).value),val=id=>$(id).value,cmdText=c=>Object.entries(c).map(([k,v])=>k==="op"?v:k+"="+v).join(" ");
let current=null,queue=[],timer=null,running=false,busy=false,initialSave=null,initialOptions=null,actions=[],activeMs=0,runStarted=null,wallOrigin=0,firstDecision=null,firstAutomation=null,firstObjective=null,visibleMs=0,visibleStarted=null;
const isComparison=()=>current?.schema==="comparison-1",api=()=>apiFor(current);
const modes=["thermal","binding","runic"];
const normalOps=["ambient","convert","animate","reconstruct","reclaim","assign","retire","forge","reincarnate"];
const opLabels={ambient:"Gather ambient mana",convert:"Convert remains to mana",animate:"Animate worker",reconstruct:"Reconstruct worker",reclaim:"Reclaim structural material",assign:"Assign service route",retire:"Retire form",forge:"Forge successor",reincarnate:"Reincarnate form",craft:"Craft fixed imprint"};
const objectiveLabels={expansion:"Expansion: net gain of ≥3 workers over 12 autonomous cycles.",conservation:"Conservation: 30 autonomous cycles; workforce ≥3 and no net loss, ≥4 reconstructions and at least half of births reconstructed, retirement, and no material depletion.",continuity:"Continuity: preserve selected binding qualification through ≥2 autonomous reincarnations and use it in a later forge.",comparison:"Comparison: construct a successor with the selected imprint. Only C gains its functional property."};
const nodeOps={source:"reclaim",thermal:"ambient",binding:"animate",retirement:"retire",successor:"forge"};
function element(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
function setOptions(id,items,fallback){const el=$(id),old=el.value;el.replaceChildren(...items.map(item=>{const [value,label]=typeof item==="string"?[item,item]:item;const o=element("option",label);o.value=value;return o;}));if(items.some(i=>String(Array.isArray(i)?i[0]:i)===old))el.value=old;else if(fallback!==undefined&&Array.from(el.options).some(o=>o.value===String(fallback)))el.value=String(fallback);}
function notice(text,error=false){for(const id of ["notice","portrait-notice"]){show(id,text);$(id).classList.toggle("error",error);}}
const portrait=()=>matchMedia("(max-width:700px)").matches;
function setupVisible(open){$("foundation-content").hidden=!open;$("toggle-foundation").setAttribute("aria-expanded",String(open));show("toggle-foundation",open?"Hide setup":"Show setup");}
$("toggle-foundation").addEventListener("click",()=>setupVisible($("foundation-content").hidden));
function stop(){if(timer!==null)clearTimeout(timer);timer=null;if(runStarted!==null){activeMs+=performance.now()-runStarted;runStarted=null;}running=false;buttons();}
function elapsed(){return Math.round(activeMs+(runStarted===null?0:performance.now()-runStarted));}
function activeWall(){return Math.round(visibleMs+(visibleStarted===null?0:performance.now()-visibleStarted));}
function updateVisibility(){if(document.hidden){if(visibleStarted!==null)visibleMs+=performance.now()-visibleStarted;visibleStarted=null;stop();}else if(current&&visibleStarted===null)visibleStarted=performance.now();}
function record(action,before,result){
 const ticked=result.state.tick!==before.state.tick;
 const events=ticked?result.state.events:action.type==="abort"?result.state.events:[];
 const delta={tick:result.state.tick,action:clone(action),events:clone(events),flow:ticked?clone(result.state.recovery.flow??null):null,manual:result.state.stats.manual,guarded:result.state.recovery.guarded,objective:clone(isComparison()?result.completed:result.objective.completed),wallMs:Math.round(performance.now()-wallOrigin),activeMs:activeWall(),runningMs:elapsed()};
 actions.push(delta);
 if(firstDecision===null&&!["tick"].includes(action.type)||firstDecision===null&&action.commands?.length)firstDecision=delta.wallMs;
 if(firstAutomation===null&&action.type==="policy"&&action.name!==null)firstAutomation=delta.wallMs;
 if(firstObjective===null&&delta.objective)firstObjective=delta.wallMs;
}
function apply(action,{keepRunning=false}={}){
 if(!current||busy)return false;
 if(!keepRunning)stop();busy=true;
 const before=current;
 try{const next=api().dispatch(current,action);current=next;record(action,before,next);notice("Accepted "+action.type+" · cycle "+next.state.tick);return true;}
 catch(e){notice(e.message,true);actions.push({tick:before.state.tick,action:clone(action),rejected:e.message,wallMs:Math.round(performance.now()-wallOrigin),activeMs:activeWall(),runningMs:elapsed()});return false;}
 finally{busy=false;render();}
}
function replaceSession(next,opts=null){
 stop();current=next;queue=[];actions=[];activeMs=0;wallOrigin=performance.now();visibleMs=0;visibleStarted=document.hidden?null:wallOrigin;firstDecision=firstAutomation=firstObjective=null;initialSave=api().save(current);initialOptions=opts;
 $("workshop").hidden=false;$("toggle-foundation").hidden=false;setupVisible(!portrait());$("save-text").value="";show("preview-result","Preview an operation before committing.");refreshFoundation();render(true);if(portrait())$("simulation-controls").scrollIntoView({block:"start"});
}
function startOptions(){
 const variant=val("variant"),scenario=val("scenario"),seed=num("seed");
 const weights=Object.fromEntries(modes.map(k=>[k,num("weight-"+k)/100]));
 return {variant,scenario,seed,weights,fixture:val("fixture"),mode:val("mode"),lineage:scenario==="continuity"?num("initial-lineage"):null,property:val("comparison-property")};
}
function build(o){return o.variant==="normal"?session.start(o.scenario,o.seed,o.weights,{fixture:o.fixture,mode:o.mode,lineage:o.lineage}):comparison.start(o.scenario,o.variant,o.seed,o.property);}
function refreshFoundation(){const compare=val("variant")!=="normal";for(const id of ["fixture","mode","weight-thermal","weight-binding","weight-runic","initial-lineage"])$(id).disabled=compare; $("comparison-property").disabled=!compare;
 const showField={fixture:!compare,mode:!compare,"weight-thermal":!compare&&val("mode")==="seeded","weight-binding":!compare&&val("mode")==="seeded","weight-runic":!compare&&val("mode")==="seeded","initial-lineage":!compare&&val("scenario")==="continuity","comparison-property":compare};for(const [id,on] of Object.entries(showField))$(id).closest("label").classList.toggle("portrait-optional",!on);
}
$("foundation").addEventListener("submit",e=>{e.preventDefault();stop();try{const o=startOptions(),next=build(o);if(current&&!confirm("Replace the current workshop? Export it first if you want to preserve it."))return;replaceSession(next,o);notice("Workshop founded. Start paused.");}catch(e){notice(e.message,true);}});
for(const id of ["variant","mode","scenario"])$(id).addEventListener("change",refreshFoundation);refreshFoundation();
$("restart").addEventListener("click",()=>{if(!initialOptions)return notice("Imported session has no foundation options. Use Foundation instead.",true);stop();if(confirm("Restart the same foundation and discard the current workshop?")){try{replaceSession(build(initialOptions),initialOptions);notice("Workshop restarted.");}catch(e){notice(e.message,true);}}});
function command(){
 const op=val("op"),operator=num("operator"),property=val("property"),id=operator;
 if(op==="reclaim")return {op};
 if(op==="craft")return {op,property};
 if(op==="assign")return {op,id,role:val("role")};
 if(op==="retire")return {op,id,property,replacement:num("replacement")};
 if(op==="forge")return {op,operator,property};
 if(op==="reincarnate")return {op,operator,target:num("target"),property,retain:val("retain")};
 if(op==="animate")return {op,operator,mode:val("animation")};
 return {op,operator};
}
function preview(kind){
 try{const c=command(),p=kind==="transition"?api().preview(current,c):api().describe(current,c,kind,kind==="routine"?queue:[]);const cost=p.cost??p.paid,output=p.produced;
 const units=v=>Object.entries(v??{}).filter(([,n])=>n>0).map(([k,n])=>n+" "+k).join(", ")||"none";
 const summary=p.accepted===false?"Unavailable: "+p.reason:kind==="transition"?"Commit forms "+p.ids.join(", ")+". Cost: "+units(cost)+". "+(p.recovery?"Independent recovery certified.":"No independent dependable recovery certificate; exposure required."):"Admissible. Paid inputs (including prior queued commands): "+units(cost)+". Staged outputs, including source income: "+units(output)+".";
 show("preview-result",summary+(p.probability!==undefined?"\nModeled success: "+(p.probability*100).toFixed(1)+"%":"")+"\n\n"+pretty({request:c,...p}));return p;}catch(e){show("preview-result",e.message);return null;}
}
$("preview").addEventListener("click",()=>preview("routine"));
$("demo-preview").addEventListener("click",()=>preview("demonstrate"));
$("transition-preview").addEventListener("click",()=>preview("transition"));
$("queue-add").addEventListener("click",()=>{stop();if(queue.length>=32)return notice("Maximum 32 queued requests.",true);queue.push(command());renderQueue();buttons();});
$("clear-queue").addEventListener("click",()=>{queue=[];renderQueue();buttons();});
$("execute").addEventListener("click",()=>{const list=queue.slice();if(apply({type:"tick",commands:list})){queue=[];renderQueue();buttons();}});
$("demonstrate").addEventListener("click",()=>{if(!queue.length)apply({type:"demonstrate",command:command()});});
$("authorize").addEventListener("click",()=>{if(queue.length)return;const p=preview("transition");if(p)apply({type:"authorize",command:command(),expose:false});});
$("expose").addEventListener("click",()=>{stop();if(queue.length)return;const p=preview("transition");if(!p)return;if(confirm("Deliberately expose recovery? Committed forms: "+p.ids.join(", ")+". This may remove the last dependable recovery path. Actual costs: "+JSON.stringify(p.cost)+". A failed transition can end in collapse. Confirm exposure."))apply({type:"authorize",command:command(),expose:true});});
$("lich").addEventListener("click",()=>apply({type:"manualAnimate"}));
$("resolve").addEventListener("click",()=>{const operator=num("background"),op=val("background-op");apply(operator?{type:"resolve",production:op==="animate"?{op,operator,mode:"conservative"}:{op,operator}}:{type:"resolve"});});
$("abort").addEventListener("click",()=>apply({type:"abort"}));
$("recover").addEventListener("click",()=>apply({type:"recover"}));
$("founder").addEventListener("click",()=>apply({type:"founder"}));
$("investigate").addEventListener("click",()=>apply({type:"investigate",path:val("investigation")}));
$("select-lineage").addEventListener("click",()=>apply({type:"selectLineage",lineage:num("lineage")}));
function advance(fromTimer=false){
 if(!current||queue.length)return false;
 const active=current.state.recovery.transition;
 return apply(active?{type:"resolve"}:{type:"tick"},{keepRunning:fromTimer});
}
function schedule(){if(!running)return;timer=setTimeout(()=>{timer=null;if(document.hidden||!running){stop();return;}if(!advance(true)){stop();return;}if(!isComparison()&&!["protected","exposed"].includes(api().inspect(current).recoveryStatus)){stop();return;}schedule();},num("speed"));}
$("step").addEventListener("click",()=>advance());
$("run").addEventListener("click",()=>{if(running||queue.length||!current||document.hidden)return;running=true;runStarted=performance.now();buttons();schedule();});
$("pause").addEventListener("click",()=>stop());
$("speed").addEventListener("change",()=>{if(running){if(timer!==null)clearTimeout(timer);schedule();}});
document.addEventListener("visibilitychange",updateVisibility);
window.addEventListener("pagehide",stop);
const namedKeys={expansion:["risky","thermal"],conservation:["target","specialists","harvestAt","preferRebuild","horizontal","binders","preferMaterial","reclaim"],continuity:["renew","renewAt","materialReserve","reclaimMinimum","allowSelfSupport"]};
function policyEditor(catalog){
 const p=val("policy"),fields=$("policy-options");fields.replaceChildren();
 if(!p)return;
 const defaultValues=p==="routes"?catalog.routeDefaults:catalog.policies[p]??{};
 const currentP=current.policy,overrides=typeof currentP==="object"&&currentP?.name===p?currentP.overrides:{};
 for(const [k,defaultValue] of Object.entries({...defaultValues,...overrides})){
   if(!isComparison()&&p!=="routes"&&!namedKeys[current.state.name]?.includes(k))continue;
   const label=element("label",k.replace(/([A-Z])/g," $1")),v=overrides[k]??defaultValue;
   let input;if(k==="property"){input=element("select");for(const m of modes){const o=element("option",m);o.value=m;input.append(o);}input.value=v;}
   else{input=element("input");if(typeof v==="boolean"){input.type="checkbox";input.checked=v;}else{input.type="number";input.min=1;input.max=256;input.value=v;}}
   input.dataset.option=k;input.id="policy-"+k;label.append(input);fields.append(label);
 }
}
$("policy").addEventListener("change",()=>policyEditor(api().catalog(current)));
$("apply-policy").addEventListener("click",()=>{const name=val("policy");if(!name)return apply({type:"policy",name:null});const overrides={};for(const el of $("policy-options").querySelectorAll("[data-option]"))overrides[el.dataset.option]=el.type==="checkbox"?el.checked:el.type==="number"?Number(el.value):el.value;apply({type:"policy",name,overrides});});
$("stop-policy").addEventListener("click",()=>{if(apply({type:"policy",name:null})){$("policy").value="";policyEditor(api().catalog(current));}});
function exportText(){const s=api().save(current);$("save-text").value=s;return s;}
function download(name,text){const u=URL.createObjectURL(new Blob([text],{type:"application/json"}));const a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
$("export").addEventListener("click",exportText);
$("download-save").addEventListener("click",()=>download("mortifacture-save.json",exportText()));
function importFrom(id){stop();try{const next=importWorkshop(val(id));if(current&&!confirm("Replace the current workshop and discard unsent requests?"))return;replaceSession(next);notice("Validated import. Unsent requests discarded; clock paused.");}catch(e){notice("Import rejected: "+e.message,true);}}
$("import").addEventListener("click",()=>importFrom("save-text"));$("initial-import").addEventListener("click",()=>importFrom("initial-save"));
for(const [id,target] of [["initial-file","initial-save"],["save-file","save-text"]])$(id).addEventListener("change",async()=>{const file=$(id).files[0];if(!file)return;stop();try{if(file.size>10000000)throw Error("Save file too large");$(target).value=await file.text();importFrom(target);}catch(e){notice("Import rejected: "+e.message,true);}finally{$(id).value="";}});
$("download-log").addEventListener("click",()=>download("mortifacture-experiment.json",pretty({schema:1,initialOptions,initialSave,finalSave:api().save(current),actions,activeMs:activeWall(),runningMs:elapsed(),wallMs:Math.round(performance.now()-wallOrigin),blockedCycles:actions.filter(a=>a.events?.some(e=>["blocked","batch-guard","recovery-guard","comparison-rejected"].includes(e.type))).length,rejectedActions:actions.filter(a=>a.rejected).length,firstDecision,firstAutomation,firstObjective})));
for(const b of document.querySelectorAll("[data-node]"))b.addEventListener("click",()=>{const op=nodeOps[b.dataset.node];if(Array.from($("op").options).some(o=>o.value===op))$("op").value=op;recipe();if(portrait())$("action-title").scrollIntoView({block:"start"});else $("op").focus();});
for(const id of ["op","operator","property","retain","target","animation","replacement","role"])$(id).addEventListener("change",recipe);
function recipe(){if(!current)return;const c=api().catalog(current),op=val("op"),p=val("property");
 const visible={operator:!["reclaim","craft"].includes(op),target:op==="reincarnate",replacement:op==="retire",property:["retire","forge","reincarnate","craft"].includes(op),retain:op==="reincarnate",animation:op==="animate",role:op==="assign"};for(const [id,on] of Object.entries(visible))$(id).closest("label").hidden=!on;let text=c.recipes[op==="animate"&&val("animation")==="conservative"&&!isComparison()?"conservative":op];if(!text&&["forge","retire","reincarnate"].includes(op)){const path=op==="reincarnate"?"renew:"+(current.state.workers.find(w=>w.id===num("target"))?.property??"none")+":"+p+":"+val("retain"):op+":"+p;const known=api().inspect(current).artifact.known;text=known[path]??(current.state.mastery.includes(path)?"Mastered. Preview for actual requirements.":"Investigate the pathway or preview a legal attempt.");}
 if(op==="assign"){const allowed=c.qualification.find(q=>q.id===num("operator"))?.roles??[];setOptions("role",allowed.length?allowed:["idle"]);}
 show("recipe",typeof text==="string"?text:pretty(text??{operation:op}));buttons();}
function renderQueue(){
 const list=$("queue");list.replaceChildren();let decisions=[];try{if(!isComparison()&&queue.length)decisions=api().plan(current,queue).decisions;}catch{}
 queue.forEach((c,i)=>{const d=decisions[i],li=element("li",cmdText(c)+(d?d.accepted?" · admissible":" · "+d.reason:""));const remove=element("button","Remove");remove.setAttribute("aria-label","Remove request "+(i+1));remove.addEventListener("click",()=>{queue.splice(i,1);renderQueue();buttons();});li.append(remove);list.append(li);});
}
function buttons(){
 if(!current)return;const compare=isComparison(),s=current.state,t=s.recovery.transition,status=compare?"protected":api().inspect(current).recoveryStatus,normal=!t&&status==="protected",hasQueue=queue.length>0;
 const enabled={step:!running&&!hasQueue&&(normal||!!t),run:!running&&!hasQueue&&(normal||!!t),pause:running,execute:normal&&hasQueue&&!running,"queue-add":normal&&!running,"clear-queue":hasQueue,preview:normal,"demo-preview":normal&&!compare,demonstrate:normal&&!compare&&!hasQueue&&["retire","forge"].includes(val("op")),"transition-preview":normal&&!compare&&val("op")==="reincarnate",authorize:normal&&!compare&&!hasQueue&&val("op")==="reincarnate",expose:normal&&!compare&&!hasQueue&&val("op")==="reincarnate",lich:normal&&!compare&&!hasQueue,resolve:!!t&&!running,abort:!!t,recover:status==="uncertified",founder:status==="collapsed",investigate:!compare&&!t,"apply-policy":!t,"stop-policy":!t,"select-lineage":!compare&&s.name==="continuity"&&!t&&!current.objective?.completed,restart:!!initialOptions};
 for(const [id,on] of Object.entries(enabled))$(id).disabled=!on;
 show("clock","Cycle "+s.tick+" · "+(running?"Running":"Paused"));
}
function render(resetEditor=false){
 if(!current)return;const s=current.state,inspect=api().inspect(current),c=api().catalog(current),compare=isComparison(),t=s.recovery.transition;
 show("session-status",(compare?"Experiment "+current.variant:current.fixture+" · "+s.name)+" · "+inspect.reliability.mode);
 $("stocks").replaceChildren(...Object.entries(s.inventory).map(([k,v])=>{const d=element("div",undefined,"stock"),n=element("strong",String(v)),l=element("small",k);n.id="stock-"+k;d.append(l,n);return d;}));
 show("node-source","+"+c.source.remains.amount+" remains / "+c.source.remains.period+" cycle(s); +"+c.source.mana.amount+" mana / "+c.source.mana.period);
 const planned=t||inspect.recoveryStatus!=="protected"?[]:api().plannedPolicy(current);
 const routes=planned.map(cmdText);show("planned",routes.length?"Planned policy requests: "+routes.length:"No policy requests this cycle");show("planned-detail",pretty(planned));
 const nodeGroups={thermal:["ambient","convert"],binding:["animate","reconstruct"],retirement:["retire"],successor:["forge","reincarnate","craft"]};
 for(const [node,ops] of Object.entries(nodeGroups))show("node-"+node,planned.filter(p=>ops.includes(p.op)).map(cmdText).join("; ")||"No planned request");
 const opts=s.workers.map(w=>[String(w.id),"#"+w.id+" · "+w.property+" · I"+w.integrity]);
 for(const id of ["operator","target","replacement"])setOptions(id,opts,id==="replacement"?s.workers[1]?.id:s.workers[0]?.id);
 setOptions("background",[["","Automatic recovery background"],...opts.filter(o=>!t?.ids.includes(Number(o[0])))]);
 setOptions("lineage",s.workers.map(w=>[String(w.lineage),"Lineage "+w.lineage+" · form "+w.id]),current.objective?.lineage);
 const opList=compare?["ambient","animate","reclaim","assign","retire","forge",...(current.variant==="A"?["craft"]:current.variant==="C"?["convert","reconstruct","reincarnate"]:[])]:normalOps;
 setOptions("op",opList.map(o=>[o,opLabels[o]]));
 if(compare)$("animation").value="conservative";$("animation").disabled=compare;
 const rows=s.workers.map(w=>{const tr=element("tr");if(t?.ids.includes(w.id))tr.className="committed";const q=c.qualification.find(v=>v.id===w.id),button=element("button","#"+w.id);button.setAttribute("aria-label","Select form "+w.id);button.addEventListener("click",()=>{$("operator").value=w.id;recipe();$("op").focus();});const td=element("td");td.append(button);tr.append(td);for(const v of [w.lineage+" / "+(w.predecessor??"—"),w.property,w.integrity+" / "+(w.stress??0),w.thermal+" / "+w.binding,q?.eligible.join(", ")??"",w.role+(t?.ids.includes(w.id)?" · committed":"")])tr.append(element("td",String(v)));return tr;});
 $("workers").replaceChildren(...rows);
 const net=s.stats.births-s.stats.expired-s.stats.retired;show("population",s.workers.length+" forms · "+s.stats.births+" births / "+s.stats.expired+" expired / "+s.stats.retired+" retired / "+s.stats.renewed+" renewed · net "+net+" ("+(net>0?"growth":net<0?"regression":"equilibrium")+") since foundation");
 const oldPolicy=val("policy");setOptions("policy",[["","No policy"],...Object.keys(c.policies).map(k=>[k,k]),...(!compare?[["routes","Custom guarded routes"]]:[])]);
 if(resetEditor||oldPolicy!==val("policy")){$("policy").value=typeof current.policy==="string"?current.policy:current.policy?.name??"";policyEditor(c);}
 show("active-policy",pretty(current.policy??null));
 setOptions("investigation",c.investigations);
 show("artifact","Target: "+inspect.artifact.target+". "+inspect.artifact.clue);
 show("known",pretty(inspect.artifact.known));show("mastery","Learned pathways: "+((compare?inspect.learned:s.mastery).join(", ")||"none")+" · inherited properties are not mastery.");
 show("objective-text",objectiveLabels[inspect.objective.name]+(compare?" Target: "+current.property:""));
 show("objective-evidence",pretty(inspect.objective.completed?{completed:inspect.objective.completed}:{selected:inspect.objective.lineage??null,autonomousSamples:inspect.objective.trace?.length??0,renewals:inspect.objective.renewals,qualifiedUses:inspect.objective.qualifiedUses}));
 show("recovery-status",inspect.recoveryStatus+" · "+(inspect.recoveryStatus==="uncertified"?"No dependable certificate; conditional routes may remain.":inspect.recoveryStatus==="collapsed"?"No workers remain.":inspect.recoveryStatus==="exposed"?"Player-authorized risk.":"Dependable recovery certified."));
 show("recovery",pretty({certificate:inspect.recovery,reliability:inspect.reliability}));show("transition",pretty(t??null));show("history",pretty(s.recovery.history));show("last-events",pretty({events:s.events,flow:s.recovery.flow??null,guarded:s.recovery.guarded}));
 $("alternatives").replaceChildren(...(inspect.recoveryAssessment?.alternatives??[]).map((r,i)=>{const div=element("div"),b=element("button","Attempt conditional "+cmdText(r.command));b.id="alternative-"+i;b.addEventListener("click",()=>{stop();if(confirm("Attempt conditional recovery? Success is not guaranteed. Cost: "+JSON.stringify(r.cost)))apply({type:"attemptRecovery",command:r.command});});div.append(element("p","Probability "+(100*r.probability).toFixed(1)+"% · cost "+JSON.stringify(r.cost)+" · failure certified: "+r.failureCertified),b);return div;}));
 show("log-summary",actions.length+" actions · "+Math.round(elapsed()/1000)+" running seconds · "+Math.round(activeWall()/1000)+" visible session seconds");show("log",pretty(actions.slice(-8)));
 renderQueue();recipe();buttons();
}
