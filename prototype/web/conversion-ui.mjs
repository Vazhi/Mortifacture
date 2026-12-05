import {createFlowObservation} from "../flow-observation.mjs";
export function mountConversionOpening(api){
 const $=id=>document.getElementById(id),esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),num=x=>(typeof x==="bigint"?x:Number(x)).toLocaleString("en-US"),money=c=>Object.entries(c??{}).filter(([,n])=>n).map(([k,n])=>num(n)+" "+k).join(" + ")||"No resource cost",seconds=n=>Math.max(0,Math.ceil(n/1000))+"s",roles=Object.keys(api.kinds),glyph={Work:"◆",Build:"▦",Discover:"✧",Evolve:"⟲",Strategy:"≋",Thermal:"♨",Binding:"◇",Runic:"✧"};
 const saveVersion=69,saveSchema="awakening-conversion-"+saveVersion,key="mortifacture-conversion-"+saveVersion;
 const legacyArtifacts={
  68:"https://github.com/Vazhi/Mortifacture/blob/f9f896f7ca124fabda1e98e44039b3972eabe56c/prototype/web/mortifacture-D-R.13-industrial.html",
  67:"https://github.com/Vazhi/Mortifacture/blob/7a4a8dae80e36ae67885a23e634bd9488ba00e72/prototype/web/mortifacture-D-R.13-industrial.html",
  66:"https://github.com/Vazhi/Mortifacture/blob/d1306403196f599257d7e887799449a9c8617633/prototype/web/mortifacture-D-R.13-industrial.html",
  65:"https://github.com/Vazhi/Mortifacture/blob/3dfebd34c14e3bff5a8cfae0aaa47528f3262b84/prototype/web/mortifacture-D-R.13-industrial.html",
  63:"https://github.com/Vazhi/Mortifacture/blob/160c5fe5ef273dbdc8297d20380498a308c3573e/prototype/web/mortifacture-D-R.13-industrial.html",
  64:"https://github.com/Vazhi/Mortifacture/blob/06217f0ab840acd32c8c48872cfbc2380fa0d964/prototype/web/mortifacture-D-R.13-industrial.html"
 };
 let v=api.submit(api.start(),{type:"protectLichCommitment"}),screen="Work",choice="draw",seen=new Set(["draw"]),muted=new Set(),sceneContinued=false,broken=false,message="",last=performance.now(),lastSave=0,eventIndex=0,notice="",rendered={},batches={},completion=null,tutorial=false,expandedExperiment=null,repeatStop=null,lastGain={},lastWorkerFailure={},participantReturn=null,resourceInfoKey=null,trialEdits={},titanEdits={},titanLot="",titanSpans={},autosaveBlocked=false,autosaveProblem="",allocationConfirmation=null;
 const observation=createFlowObservation(v,Object.keys(api.ops));
 const name=op=>api.ops[op]?.[1]??op,request=(r,label,disabled=false)=>'<button data-request="'+esc(JSON.stringify(r))+'" '+(disabled?"disabled":"")+'>'+esc(label)+'</button>',goLink=(op,label)=>'<button data-go="'+esc(op)+'">'+esc(label??name(op))+'</button>',openPolicy=(section,label)=>'<button data-policy-open="'+esc(section)+'">'+esc(label)+'</button>';
 function setHTML(id, markup) {
  const el = $(id), active = document.activeElement;
  if (!el || rendered[id] === markup) return;
  const editing = el.contains(active) && active.matches("input,select,textarea");
  if (editing && id !== "workshop") return;
  const focusAttributes = ["data-workshop","data-go","data-request","data-admit","data-op","data-resource","data-disclosure","data-receiver-member","data-first","data-cohort","data-modify","data-firing","data-trial-id","data-trial-op","data-resource-view","data-detailed","data-policy-open","data-custom-trial"];
  const focusKey = node => JSON.stringify([node.id,node.tagName,...focusAttributes.map(key=>node.getAttribute(key))]);
  const focus = el.contains(active) ? focusKey(active) : null;
  const scrollTop = el.scrollTop;
  const open = new Map([...el.querySelectorAll("details[data-disclosure]")].map(d=>[d.dataset.disclosure,d.open]));
  const candidates = node => [...node.querySelectorAll("button,summary,input,select,textarea,[tabindex]")];
  const ordinal = focus ? candidates(el).filter(node=>focusKey(node)===focus).indexOf(active) : -1;
  if (editing) {
   // Preserve the focused editable node in place while updating its live surroundings.
   const fresh=document.createElement("div"); fresh.innerHTML=markup;
   const next=candidates(fresh).filter(node=>focusKey(node)===focus)[Math.max(0,ordinal)];
   if (next) {
    const update=(oldParent,newParent)=>{
     if(oldParent===active){
      // Preserve the live edit, not obsolete constraints or ARIA state.
      if(receiverField(active))for(const key of ["min","max","step","required","disabled","aria-invalid","aria-describedby"]){
       if(newParent.hasAttribute(key))oldParent.setAttribute(key,newParent.getAttribute(key));
       else oldParent.removeAttribute(key);
      }
      return;
     }
     const oldChild=[...oldParent.childNodes].find(n=>n===active||n.contains?.(active));
     const newChild=[...newParent.childNodes].find(n=>n===next||n.contains?.(next));
     if(!oldChild||!newChild)return;
     const before=[],after=[];let passed=false;
     for(const n of [...newParent.childNodes]){if(n===newChild){passed=true;continue}(passed?after:before).push(n)}
     for(const n of [...oldParent.childNodes])if(n!==oldChild)n.remove();
     oldChild.before(...before);oldChild.after(...after);
     update(oldChild,newChild);
    };
    update(el,fresh);
   } else {el.innerHTML=markup; $("workshop-heading")?.focus({preventScroll:true})}
  } else el.innerHTML = markup;
  for (const d of el.querySelectorAll("details[data-disclosure]")) {
   if (open.has(d.dataset.disclosure)) d.open = open.get(d.dataset.disclosure);
  }
  el.scrollTop = scrollTop;
  if (focus && !editing && (!$("info").open||id==="info-content")) {
   const restored = candidates(el).filter(node => focusKey(node) === focus)[Math.max(0,ordinal)];
   restored?.focus({preventScroll:true});
  }
  rendered[id] = markup;
 }
 function saveUI(){return {ack:[...seen],muted:[...muted],screen,choice,sceneContinued,batches,completion,tutorial,repeatStop,workshopPage,receiverOpen}}
 function reportAutosave(problem){if(problem===autosaveProblem)return;autosaveProblem=problem;const button=$("menu-open"),status=$("autosave-status");button.textContent=problem?"Save!":"⋯";button.setAttribute("aria-label",problem?"Session options — automatic save unavailable":"Session options");button.title=problem;status.textContent=problem;status.hidden=!problem}
 function persist(){if(autosaveBlocked)return false;try{localStorage.setItem(key,JSON.stringify({save:api.save(v),ui:saveUI()}));reportAutosave("");return true}catch{reportAutosave("Automatic save failed. Export a save before closing this session.");return false}}
 function replaceSession(state,u){restoreSession(state,u);autosaveBlocked=false;return persist()}
 // Normalize the incoming simulation before replacing the running civilization.
 function restoreSession(state,u={}){
  if(!u||typeof u!=="object"||Array.isArray(u))u={};
  workshopPage = workshopDestinations.includes(u.workshopPage) ? u.workshopPage : "Work";
  receiverOpen = workshopPage === "Discoveries" && u.receiverOpen === true;
  receiverTargets = []; receiverCharge = 6; receiverInputDrafts.clear(); investmentOpen = null; review = null; workshopNotice = "";
  workshopReturn = null; returnFocus = null; investmentConfig = null;
  if(!state.lichCommitmentProtection)state=api.submit(state,{type:"protectLichCommitment"});
  if(state.suspendAll&&!state.resumeLichDuringAll)state=api.submit(state,{type:"suspendWorkers",value:true});
  allocationConfirmation=null;if($("allocation-confirm").open)$("allocation-confirm").close();
  v=state;observation.reset(v,"Observation began at restored session; earlier history is not attributed");participantReturn=null;expandedExperiment=null;resourceInfoKey=null;trialEdits={};titanEdits={};titanLot="";titanSpans={};rendered={};
  repeatStop=u.repeatStop&&Object.hasOwn(api.ops,u.repeatStop.op)&&typeof u.repeatStop.reason==="string"?{op:u.repeatStop.op,reason:u.repeatStop.reason}:null;
  lastGain={};lastWorkerFailure={};for(const e of v.events)recordGain(e);
  if(typeof u.tutorial==="boolean")tutorial=u.tutorial;screen=typeof u.screen==="string"?u.screen:"Work";choice=typeof u.choice==="string"?u.choice:"draw";completion=null;
  const saved=u.completion;if(saved&&Number.isSafeInteger(saved.event)&&saved.source===choice&&[...sharedTabs,...families].includes(saved.category)&&completedChoice(choice,v.events[saved.event]))completion={event:saved.event,source:saved.source,category:saved.category};
  seen=new Set(Array.isArray(u.ack)?u.ack.filter(x=>typeof x==="string"):[]);muted=new Set(Array.isArray(u.muted)?u.muted.filter(x=>typeof x==="string"):[]);sceneContinued=!!u.sceneContinued;batches={};for(const k of roles){let n=u.batches?.[k];if(Number.isSafeInteger(n)&&n>0)batches[k]=n}
  eventIndex=v.events.length;broken=false;message="";notice="";last=performance.now();lastSave=last;
 }
 function showSaveCompatibility(){
  const note=document.createElement("p");
  note.className="muted";
  let prior=[];
  try{prior=Object.keys(legacyArtifacts).filter(version=>localStorage.getItem("mortifacture-conversion-"+version)!==null)}catch{}
  const stored=prior.length?"This browser stores earlier autosaves separately for "+(prior.length===1?"schema ":"schemas ")+prior.join(" and ")+". ":"";
  note.textContent=stored+"This build uses schema "+saveVersion+". Start a new civilization or load a schema "+saveVersion+" save. To continue an earlier run, choose its standalone. ";
  for(const [index,[version,href]] of Object.entries(legacyArtifacts).entries()){
   const link=document.createElement("a");
   link.href=href;
   link.textContent="schema "+version+" standalone";
   if(index)note.append(" or ");
   note.append(link);
  }
  note.append(". To export an earlier autosave, reopen its original file first.");
  $("save-status").after(note);
 }
 function restore(){try{const data=JSON.parse(localStorage.getItem(key)||"null");if(data){restoreSession(api.load(data.save),data.ui)}}catch(e){message="Stored save was not loaded: "+e.message;autosaveBlocked=true;reportAutosave("Stored save could not be loaded. Automatic saving is paused to preserve it. Load a save or explicitly begin again to resume automatic saving.")}}
 const families=["Thermal","Binding","Runic"],sharedTabs=["Work","Build","Discover","Evolve","Strategy"],familyOps=new Set(["condenseMana","compactRemains","densifyMaterial","installCompression","expandCompression","installPressureChamber","expandPressureChamber","installCirculation","expandCirculation","circulate","installRelay","expandRelay","thermalReclaim","developTransmutation","developConduction","developAssembly"]);
 function correctionCard(id,title,category,mode,technique="basic"){return {id,title,category,correction:{mode,technique},fresh:!seen.has(id),actionable:false}}
 let renderTabs = null;
 function tabs(){
  if (renderTabs) return renderTabs;
  const source=api.navigation(v,[...seen]).flatMap(t=>t.items),cards=[];
  for(const c of source){if(c.stage&&!tutorial)continue;if(c.id==="architectures"||c.id==="release"||c.id==="thermalPilot")continue;const family=c.id==="thermalReclaim"?"Thermal":c.strategy;if(families.includes(family)&&(familyOps.has(c.id)||c.trial||c.thermal))cards.push({...c,category:family});else cards.push(c)}
  if(v.activeTraits.imprintRefine==="Thermal")cards.unshift({id:"thermal-allocation",title:"Thermal allocation",category:"Work",fresh:!seen.has("thermal-allocation"),actionable:false});
  if(v.discoveries.embody){
   for(const [id,title] of [["direction","Industrial direction"],["recovery","Collector recovery"],["architectures","Family overview"]])cards.push({id,title,category:"Strategy",fresh:!seen.has(id),actionable:false});
   for(const family of families){const id="architecture-"+family,q=api.familyResearchStatus(v).find(x=>x.family===family),rid="research-"+family;cards.unshift({id,title:family+" Architecture",category:family,family,fresh:!seen.has(id),actionable:false},{id:rid,title:family+" Research",category:family,researchUpgrade:q,fresh:!seen.has(rid),actionable:q.ready})}
   const titans=api.titanStatus(v);if(titans.eligible||titans.groups.length||titans.stock)cards.push({id:"titans",title:"Titans and intact remains",category:"Binding",titans:true,fresh:!seen.has("titans"),actionable:false});const runes=api.runeStatus(v);if(runes.eligible||runes.installed)cards.push({id:"runes",title:"Worker inscriptions",category:"Runic",runes:true,fresh:!seen.has("runes"),actionable:false});
   if(api.population(v)>0){for(const [id,title,mode] of [["release","Dismantle form","discard"],["reclaimForm","Reclaim form","reclaim"],["depowerForm","Reduce power","depower"],["repurposeForm","Repurpose form","repurpose"]])if(mode!=="depower"||api.cohortStatus(v).some(w=>w.power>0))if(mode!=="repurpose"||roles.filter(x=>api.availableKind(v,x)).length>1)cards.push(correctionCard(id,title,"Evolve",mode));
    for(const q of api.workforceTechniques(v).filter(x=>x.id!=="basic"))cards.push(correctionCard("correction-"+q.id,q.name,families.find(f=>f.toLowerCase()===q.id),q.mode,q.id))}
  }
  if(completion&&choice===completion.source){const ix=cards.findIndex(c=>c.id===completion.source);if(ix>=0)cards.splice(ix,1);cards.unshift({id:completion.source,title:"Completed",category:completion.category,result:v.events[completion.event],fresh:false,actionable:false})}
  return [...sharedTabs,...families].map(name=>{const items=cards.filter(c=>c.category===name).map(c=>({...c,muted:muted.has(c.id),actionable:c.actionable&&!muted.has(c.id)}));return {name,items,count:items.filter(c=>c.actionable).length,fresh:items.some(c=>c.fresh)}}).filter(t=>t.items.length)
 }
 function find(id){return tabs().flatMap(t=>t.items).find(x=>x.id===id)}
 function revealChoice(){const nav=$("subnav"),b=[...nav.querySelectorAll("[data-choice]")].find(x=>x.dataset.choice===choice);if(!b)return;const r=b.getBoundingClientRect(),n=nav.getBoundingClientRect();if(r.top<n.top)nav.scrollTop+=r.top-n.top;else if(r.bottom>n.bottom)nav.scrollTop+=r.bottom-n.bottom}
 function go(id){let c=find(id);if(!c){message="This opportunity is not currently available.";render();return}if(completion&&id!==completion.source)completion=null;const changed=id!==choice;if(changed){expandedExperiment=null;if(participantReturn&&id!==participantReturn.target)participantReturn=null;}screen=c.category;choice=id;workshopPage=workshopDestination(c);receiverOpen=id===receiverAction;investmentOpen=null;review=null;workshopNotice="";seen.add(id);render();if(changed)$("workshop-heading")?.focus();persist()}
 function send(r){if(broken)return false;try{v=api.submit(v,r,observation);if(["select","invoke","project","stop","default"].includes(r.type))repeatStop=null;message="";persist();events();render();return true}catch(e){message=e.message;render();return false}}
 // A single canonical entry chooses ordinary recurring work or a deliberate finite action.
 const recurringActions=new Set(["draw","recover","refine","empower","advance","condenseMana","compactRemains","densifyMaterial","circulate","expandWorkshop","expandConduit",...Object.keys(api.builds)]);
 const actionMode=c=>recurringActions.has(c.id)&&!c.recoveryExposure&&!c.recurringSuspended?"select":"invoke";
 const actionButton=(c,primary=true)=>'<button '+(primary?'class="primary" ':'')+'data-admit="'+actionMode(c)+'" data-op="'+esc(c.id)+'" '+(!c.ready||c.current||broken?"disabled":"")+'>'+esc(c.current?"In progress":c.title)+'</button>';
 function admit(type,op){const s=api.status(v,op);const r={type,op};if(s.recoveryExposure){if(!confirm(s.recoveryExposure.reason+". Proceed with this paid action on member "+s.recoveryExposure.member+"?"))return false;r.acceptExposure=true}return send(r)}
 function completedChoice(id,e){return !!e&&["discovered","architectureChanged"].includes(e.type)&&e.op!=="embody"&&(id===e.op||id==="trialTransmutationThermal"&&e.op==="imprintRefine"&&e.method==="Thermal"||api.trials[id]?.imprint===e.op&&api.trials[id]?.method===e.method)}
 function recordGain(e){if(e.type==="failed"&&e.actor!=="lich")lastWorkerFailure[e.op]=e;if(e.type==="completed")for(const [k,n] of Object.entries(e.out??{}))if(n>0&&!(k==="mana"&&["draw","channel"].includes(e.op)))lastGain[k]={amount:n,op:e.op,at:e.at}}
 function events(){for(let i=eventIndex;i<v.events.length;i++){const e=v.events[i];recordGain(e);if(completedChoice(choice,e)){completion={event:i,source:choice,category:screen};persist()}if(["titanCapacityUnlocked","discovered","commissioned","architectureDeveloped","architectureAbandoned","recoveryCertified","recoveryExposed","phaseChanged","workforceDismantled","workforceDepowered","workforceRepurposed","infrastructureRetired"].includes(e.type)){notice=e.type==="titanCapacityUnlocked"?"Titan capacity unlocked: "+num(e.capacity)+" constituents":e.type==="phaseChanged"?"Foundry established":e.type==="recoveryCertified"?"Independent remains anchor witnessed":e.type==="recoveryExposed"?"Recovery anchor exposed":(e.label??e.name??e.method??e.type)+" · recorded"}}eventIndex=v.events.length}
 function facts(fs){return '<div class="facts">'+(fs??[]).map(f=>'<div class="fact '+(f.met?"met":"")+'">'+(f.met?"✓ ":"")+esc(f.label)+' <b>'+num(f.actual)+' / '+num(f.required)+'</b>'+(f.action&&find(f.action)?goLink(f.action,"Remedy"):"")+'</div>').join("")+'</div>'}
 function remedies(c){const a=[];for(const [k,n] of Object.entries(c.cost??{}))if(n>(api.available(v)[k]??0)){const op={mana:"draw",remains:"recover",material:"refine",crystal:"condenseMana",compact:"compactRemains",matrix:"densifyMaterial"}[k];if(op&&find(op))a.push(goLink(op,"Obtain "+k))}return [...new Set(a)].join("")}
 function approach(c){return '<div class="approaches">'+(c.choices??[]).map(x=>x.available&&find(x.action)?'<button class="approach '+esc(x.strategy.toLowerCase())+'" data-go="'+esc(x.action)+'" '+(x.demonstrated?'data-method="'+esc(x.method)+'"':"")+'><b>'+esc(x.strategy)+'</b><span>'+esc(x.why)+'</span></button>':'<div class="approach unavailable"><b>'+esc(x.strategy)+'</b><small>'+esc(x.why)+'</small></div>').join("")+'</div>'}
 function quoteRate(w){const p=api.production(w,v),seconds=(p.duration??api.durations[api.kinds[w.kind]])/1000;return {cost:p.cost,out:p.out,seconds}}
 function rate(n){return Number(n).toLocaleString("en-US",{maximumFractionDigits:3,minimumFractionDigits:0})}
 function workerRates(k){const members=v.workers.filter(w=>w.kind===k),flows={cost:{},out:{}};if(k==="assembler"||!members.length)return "";for(const w of members){const q=quoteRate(w),n=api.stationAllowance(v,w);for(const type of ["cost","out"])for(const [r,x] of Object.entries(q[type]))flows[type][r]=(flows[type][r]??0)+n*x/q.seconds}const fmt=x=>Object.entries(x).filter(([,n])=>n>0).map(([r,n])=>rate(n)+" "+r+"/s").join(" + ")||"none";return '<p class="worker-flow"><b>Ongoing at full operation:</b> consumes '+esc(fmt(flows.cost))+'; produces '+esc(fmt(flows.out))+'.</p>'}
 function collectorInfo(c){if(c.id==="empower"&&c.targetKind!=="collector")return "";if(c.id!=="animate"&&c.id!=="empower"&&c.id!=="developExcavation"&&c.id!=="developExcavationTools")return "";return (c.id==="animate"?'<p>New collectors start unpowered and gather remains without mana. Empowerment may add a recurring mana cost.</p>':"")+workerRates("collector")}
 function empowermentControls(c){if(c.id!=="empower")return "";const q=api.empowermentPlan(v),labels={highest:"Highest",lowest:"Lowest",equalize:"Equalize"},explain={highest:"Improve the highest-power form. Stop if its next upgrade is unaffordable.",lowest:"Improve the lowest-power form first.",equalize:"Raise the closest form below the rounded-down average; then catch up toward the next level.",legacy:"Previously selected behavior prioritizes the highest affordable form. Choose a policy to use strict targeting."};return '<section class="empower-policy"><b>Power targeting</b><div class="controls">'+Object.entries(labels).map(([mode,label])=>'<button data-empower-policy="'+mode+'" aria-pressed="'+(q.mode===mode)+'">'+label+'</button>').join("")+'</div><p>'+esc(explain[q.mode])+'</p>'+(q.mode==="equalize"?'<p>Average floor '+num(q.floor)+' · '+num(q.count)+' forms · current leveling goal '+num(q.goal??q.floor)+'</p>':"")+'</section>'}
 function empowerPreview(c){if(c.id!=="empower")return "";const w=v.workers.find(w=>w.id===c.target);if(!w)return "";const before=quoteRate(w),after=quoteRate({...w,power:w.power+1}),line=q=>w.kind==="channeler"?"Channels "+rate((q.out.mana??0)/q.seconds)+" mana/s; uses "+money(q.cost).replace("No resource cost","no fuel")+" per "+rate(q.seconds)+"s of work":"Consumes "+money(q.cost).replace("No resource cost","nothing")+"; produces "+money(q.out).replace("No resource cost","no resource output")+" every "+rate(q.seconds)+"s";return '<section class="flow-preview"><b>Power '+num(w.power)+' → '+num(w.power+1)+'</b><p>Target cannot produce while being empowered. Repeating may keep it out of production. Each successive power level costs more.</p><b>Recurring operation (per form)</b><p>Before: '+esc(line(before))+'.</p><p>After: '+esc(line(after))+'.</p>'+(w.kind==="collector"&&(after.cost.mana??0)>0?'<p class="risk">This collector will consume mana every productive cycle, even while the lich is idle. The empowerment price above is separate.</p>':"")+'</section>'}
 function resourceFlows(){
  const observed=observation.read(),elapsed=observed.totals?observed.elapsed/1000:0,actual={},possible={},committed={};
  for(const k of [...Object.keys(v.stock),"cinder"]){
   const t=observed.totals?.[k];
   actual[k]={input:elapsed?Number(t.spent)/1000000/elapsed:0,output:elapsed?Number(t.produced)/1000000/elapsed:0,loss:elapsed?Number(t.lost)/1000000/elapsed:0};
   possible[k]={input:0,output:0};committed[k]={input:0,output:0};
  }
  for(const w of v.workers){if(w.kind==="assembler")continue;const q=quoteRate(w),n=api.stationAllowance(v,w);for(const k of Object.keys(v.stock)){possible[k].input+=(q.cost[k]??0)*n/q.seconds;possible[k].output+=(q.out[k]??0)*n/q.seconds}}
  for(const j of v.jobs){const dt=(j.due-j.start)/1000;if(dt<=0)continue;for(const k of Object.keys(v.stock)){committed[k].input+=(j.cost[k]??0)/dt;committed[k].output+=(j.out[k]??0)/dt}}
  const channeling=v.jobs.filter(j=>j.flow).reduce((n,j)=>{const delay=j.integration?.sustain?.warmup??j.outputDelay??0;return n+(v.now<j.start+delay?0:(j.out.mana??0)*1000/(j.due-j.start-delay))},0);
  const drain=v.jobs.filter(j=>j.flow).reduce((n,j)=>n+(j.cost.mana??0)*1000/(j.due-j.start),0);
  return {actual,possible,committed,elapsed,channeling,drain,observed};
 }
 function quantity(k,n){const fraction=k==="mana"?v.manaFraction:0;return num(n)+(fraction?"."+String(fraction).padStart(6,"0").replace(/0+$/,""):"")}
 function stockSummary(k,x){
  const protectedLabel=k==="remains"?"intact remains":k==="material"?"Thermal substrate":"protected";
  return '<p><b>'+quantity(k,x.owned)+' owned</b> · '+num(x.available)+' available for general use</p>'+
   (x.allocated?'<p>'+num(x.allocated)+' allocated to local equipment</p>':"")+
   (x.protected?'<p>'+num(x.protected)+' '+protectedLabel+' held separately</p>':"")+
   ((api.lichReservation(v)[k]??0)>0?'<p>'+num(api.lichReservation(v)[k])+' reserved for the lich · '+num(x.uncommitted)+' after lich reserve</p>':"");
 }
 function openResourceInfo(k,detailed=false){
  if(!Object.hasOwn(v.stock,k)&&k!=="cinder")return;
  const f=resourceFlows(),x=api.inventoryStatus(v)[k],dense=api.dense[k],raw=api.raw.find(r=>api.dense[r]===k);
  const op={mana:"draw",remains:"recover",material:"refine",crystal:"condenseMana",compact:"compactRemains",matrix:"densifyMaterial"}[k];
  resourceInfoKey=raw??k;
  $("info").classList.toggle("resource-overview",!detailed);$("info").classList.toggle("resource-detail-mode",detailed);$("info-title").textContent=k.charAt(0).toUpperCase()+k.slice(1)+(detailed?" · resource flows":" · overview");
  const view=(resource,label,isDetailed=false)=>'<button data-resource-view="'+esc(resource)+'" data-detailed="'+isDetailed+'">'+esc(label)+'</button>';
  const gross = resourceReadings(k,f.observed,detailed);
  if(detailed){
   setHTML("info-content",'<div class="resource-detail">'+gross+resourceProjections(k,f)+view(k,"Refresh readings",true)+view(k,"Back to resource overview")+'</div>');
  }else{
   const related=k==="cinder"?"":dense&&v.discoveries.lattice?view(dense,num(v.stock[dense])+" "+dense+" owned"):raw?view(raw,"View "+raw):find("lattice")?goLink("lattice","Concentrated resources"):"";
   setHTML("info-content",'<div class="resource-summary"><div class="resource-summary-stats">'+(k==="cinder"?'<p><b>'+num(v.thermal.combustion.cinderProduced-v.thermal.combustion.cinderSpent)+' Cinder owned</b> · separate combustion ledger, not general stock.</p>':stockSummary(k,x))+gross+
    '</div><div class="resource-summary-actions"><div class="controls">'+(op&&find(op)?goLink(op,name(op)):"")+related+'</div>'+
    view(k,"Refresh readings")+view(k,"Detailed resource flows",true)+'<p class="ui-note">Snapshot at last refresh. Tap Refresh readings for the current observation window.</p></div></div>');
  }
  if(!$("info").open)$("info").showModal();
 }
 function activityText(a){return a?'<p class="state '+(a.state==="working"?"ready":"")+'">'+esc(a.reason)+'</p>':""}
 function activityRows(a,k){if(!a?.length)return "";const sorted=a.slice().sort((x,y)=>(x.state==="working")-(y.state==="working")||y.count-x.count),line=x=>'<p class="state '+(x.state==="working"?"ready":"")+'">'+num(x.count)+' · '+esc(x.reason)+'</p>';return line(sorted[0])+(sorted.length>1?'<details data-disclosure="worker-'+esc(k)+'"><summary>Other worker states</summary>'+sorted.slice(1).map(line).join("")+'</details>':"")}
 function thermalFiringControl(){if(v.activeTraits.imprintChannel!=="Thermal")return "";const jobs=v.jobs.filter(j=>j.op==="channel"&&j.method==="Thermal"),forms=v.workers.filter(w=>w.kind==="channeler"),total=jobs.reduce((n,j)=>n+j.n,0),charging=jobs.filter(j=>j.outputDelay&&v.now<j.start+j.outputDelay).reduce((n,j)=>n+j.n,0),mana=jobs.reduce((n,j)=>n+(j.out.mana??0),0),crystal=jobs.reduce((n,j)=>n+(j.out.crystal??0),0),ready=api.thermalConcentrationReady(v);return '<section class="thermal-firing"><h3>Thermal firing</h3><div class="controls">'+request({type:"thermalFiring",mode:"steady"},"Steady default",v.thermalFiring==="steady")+request({type:"thermalFiring",mode:"burst"},"Burst default",v.thermalFiring==="burst")+'</div><div class="heat-cycle"><i style="width:'+(total?100*charging/total:0)+'%"></i></div><p>'+num(charging)+' charging · '+num(mana)+' mana / '+num(crystal)+' crystal committed</p><small>Steady supplies energy throughout. Burst consumes triple fuel, charges for 8s, then releases double energy over 4s.</small>'+(api.macro(v)&&!ready?'<p>Install concentration tooling to dedicate channelers to industrial fuel production.</p>'+goLink(v.discoveries.lattice?"installCompression":"lattice","Concentration tooling"):"")+forms.map(w=>{const p=api.production(w,v),mode=api.thermalChannelMode(v,w),j=jobs.find(j=>j.actor===w.id);return '<div class="thermal-cohort"><b>'+num(w.count)+' × channeler #'+num(w.firstMember)+'</b><small>'+esc(money(p.cost))+' → '+esc(money(p.out))+' / '+seconds(p.duration??12000)+'</small>'+(j?'<div class="heat-cycle"><i style="width:'+Math.max(0,Math.min(100,100*(v.now-j.start)/(j.due-j.start)))+'%"></i></div>':"")+'<select aria-label="Channeler firing mode" data-firing="'+esc(JSON.stringify({id:w.id,firstMember:w.firstMember,cohortCount:w.count}))+'">'+["default","steady","burst",...(ready||w.thermalFiring==="concentrate"?["concentrate"]:[])].map(k=>'<option value="'+k+'" '+((w.thermalFiring??"default")===k?"selected":"")+'>'+k+'</option>').join("")+'</select>'+(p.thermalConcentration?'<small>'+num(p.thermalConcentration.converted)+' internal mana bound · '+num(p.thermalConcentration.dissipated)+' heat dissipated</small>':"")+'</div>'}).join("")+'<small>Assign modes by cohort. Changes apply to the next cycle. Concentration uses the same fuel but directs internal energy into crystals instead of the mana pool.</small></section>'}
 // A view of the existing shared-stock policy, not a second allocator.
 function allocationRequest(f){
  const d=new FormData(f),p=api.productionPolicyStatus(v,"refiner"),inputs={...p?.inputs};
  const integer=k=>{const raw=d.get(k),n=Number(raw);if(raw===null||String(raw).trim()===""||!Number.isSafeInteger(n)||n<0)throw Error("Enter a non-negative whole number for "+k);return n};
  const floor=integer("mana floor");if(floor)inputs.mana=floor;else delete inputs.mana;
  let output=null;if(d.get("material band")==="on"){const low=integer("resume material"),high=integer("hold material");if(low>=high)throw Error("Material resume level must be below hold level.");output={resource:"material",low,high}}
  return {type:"productionPolicy",kind:"refiner",inputs,output};
 }
 // Compare settings, not the live latch. Keep historical whole-policy command semantics.
 function refinerSettings(p){
  const inputs={};for(const [k,n] of Object.entries(p?.inputs??{}).sort(([a],[b])=>a.localeCompare(b))){if(!Object.hasOwn(v.stock,k)||!Number.isSafeInteger(n)||n<0)throw Error("Invalid refiner input reserve");if(n)inputs[k]=n}
  const b=p?.output;let output=null;if(b){if(b.resource!=="material"||!Number.isSafeInteger(b.low)||!Number.isSafeInteger(b.high)||b.low<0||b.high<=b.low)throw Error("Material resume level must be below hold level.");output={resource:"material",low:b.low,high:b.high}}
  return {inputs,output};
 }
 function allocationDecision(r,source){
  const p=api.productionPolicyStatus(v,"refiner"),current=refinerSettings(p),requested=refinerSettings(r),same=JSON.stringify(current)===JSON.stringify(requested),b=p?.output;
  // Material is ordinary stock; flow jobs have no remaining material output (engine flowRemaining).
  const pending=v.jobs.reduce((n,j)=>n+(j.flow?0:(j.out.material??0)),0),stock=v.stock.material;
  const bandChanged=JSON.stringify(current.output)!==JSON.stringify(requested.output),earlyReopen=!same&&!!b?.held&&stock>b.low&&(source!=="allocation"||bandChanged)&&(!requested.output||stock+pending<requested.output.high);
  return {same,earlyReopen,signature:JSON.stringify({settings:current,held:!!b?.held}),current,request:{type:"productionPolicy",kind:"refiner",...requested},patch:{type:"refinerPolicyPatch",...((current.inputs.mana??0)!==(requested.inputs.mana??0)?{mana:requested.inputs.mana??0}:{}),...(bandChanged?{output:requested.output}:{})}};
 }
 function closeAllocationConfirmation(){allocationConfirmation=null;if($("allocation-confirm").open)$("allocation-confirm").close()}
 function allocationFeedback(text,source){message=text;if(source==="policies")$("policy-error").textContent=text;render()}
 function applyRefinerPolicy(r,source){
  const q=allocationDecision(r,source);
  if(q.same){allocationFeedback("Allocation unchanged; no policy command sent.",source);return}
  if(q.earlyReopen){
   allocationConfirmation={request:q.request,signature:q.signature,source};
   const b=q.current.output,next=q.request.output;
   $("allocation-confirm-text").textContent="Material output is held until "+b.low+". This deliberate policy change would reopen the band before that level and may admit new refinement now.";
   $("allocation-confirm-settings").textContent="Requested reserves: "+(Object.keys(q.request.inputs).length?money(q.request.inputs):"none")+". Material band: "+(next?"resume "+next.low+", hold "+next.high:"off")+". Existing committed jobs retain their terms.";
   $("allocation-confirm").showModal();return;
  }
  if(send(source==="allocation"?q.patch:q.request)){if(source==="policies")updatePolicies()}else if(source==="policies")$("policy-error").textContent=message;
 }
 function confirmRefinerPolicy(){
  const pending=allocationConfirmation;if(!pending)return;
  closeAllocationConfirmation();
  try{
   // Re-evaluate against the actual current state; a natural wake or changed policy invalidates consent.
   const q=allocationDecision(pending.request,pending.source);
   if(q.signature!==pending.signature||!q.earlyReopen||q.same){allocationFeedback("Allocation conditions changed. Review current settings and apply again; no policy command sent.",pending.source);if(pending.source==="policies"){const note=message;updatePolicies();$("policy-error").textContent=note}return}
   if(send(pending.source==="allocation"?q.patch:q.request)){if(pending.source==="policies")updatePolicies()}else if(pending.source==="policies")$("policy-error").textContent=message;
  }catch(e){allocationFeedback(e.message,pending.source)}
 }
 function allocationRole(k){
  const state=api.workerStatus(v,k),members=v.workers.filter(w=>w.kind===k),cohorts=new Map(api.cohortStatus(v).filter(w=>w.kind===k).map(w=>[w.id,w])),full={cost:{},out:{}},committed={cost:{},out:{}};
  const add=(dest,q,n,dt)=>{if(dt<=0)return;for(const side of ["cost","out"])for(const [r,x] of Object.entries(q[side]??{}))dest[side][r]=(dest[side][r]??0)+x*n/dt};
  let stationed=0,paused=0;for(const w of members){const n=api.stationAllowance(v,w),q=quoteRate(w);stationed+=n;if(cohorts.get(w.id)?.suspended)paused+=n;add(full,q,n,q.seconds)}
  for(const j of v.jobs.filter(j=>j.op===api.kinds[k]&&cohorts.has(j.actor)))add(committed,j,1,(j.due-j.start)/1000);
  const fmt=x=>Object.entries(x).filter(([,n])=>n>0).map(([r,n])=>rate(n)+" "+r+"/s").join(" + ")||"none";
  const line=q=>esc(fmt(q.cost))+" → "+esc(fmt(q.out));
  const label=k[0].toUpperCase()+k.slice(1)+"s";
  return {full,committed,html:'<div class="allocation-role"><div class="worker-top"><b>'+label+'</b>'+((k==="refiner"||k==="channeler")&&state.total?request({type:"suspend",kind:k,value:!v.suspended[k]},v.suspended[k]?"Enable role":"Suspend role",v.suspendAll||broken):"")+'</div><p>'+num(state.active)+' working / '+num(stationed)+' stationed · '+num(paused)+' stationed suspended · '+num(state.total-stationed)+' unstationed · '+num(state.failedCycles)+' cumulative failed cycles</p><p>Committed cycle average: '+line(committed)+'</p><p>Full stationed operation: '+line(full)+'</p>'+state.activity.filter(x=>x.state!=="working").map(x=>'<p class="ui-note">'+num(x.count)+' · '+esc(x.reason)+'</p>').join("")+'</div>'};
 }
 function allocationInvestments(){
  const rows=[["forge","Additional refiner","Adds one independently operating refiner with the selected lineage and retained refinement method."],["developTransmutation","Reaction chamber",""],["empower","Refiner empowerment",""],["conduit","Mana conduit","Adds two independent channeler stations."],["createChanneler","Additional channeler","Adds independent energy production; uses fuel according to the retained method and firing mode."],["expandConduit","Expand conduit","Adds two paid channeler stations."],["developConduction","Conduction amplifier",""]];
  const visible=new Set(tabs().flatMap(t=>t.items).map(c=>c.id));
  return rows.map(([op,label,effect])=>{const q=api.status(v,op);if(!q.visible||q.complete||!visible.has(op))return "";if(op==="empower"&&v.modifyTarget.empower!=="refiner")return '<div class="allocation-investment"><b>Refiner empowerment</b><p>Choose refiners as the empowerment target to see the actual price and recurring effect.</p>'+request({type:"modifyTarget",op:"empower",kind:"refiner"},"Target refiners",broken)+goLink(op,"Review targeting")+'</div>';
   let detail=q.effect||effect;
   // Births begin at power/mastery zero; quote the selected lineage via the same production function.
   // Later inherited inscriptions and apparatus have their own construction/equipment views.
   if(!api.macro(v)&&!api.runeStatus(v).installed&&["forge","createChanneler"].includes(op)){
    const kind=api.builds[op],generation=q.inheritedGeneration??q.inheritance?.generation??0,fresh=api.production({kind,power:0,mastery:0,generation},v),dt=fresh.duration??api.durations[api.kinds[kind]];
    detail+=" New form at lineage "+generation+": "+money(fresh.cost).replace("No resource cost","no input")+" → "+money(fresh.out)+" per "+rate(dt/1000)+"s of ordinary work.";
   }
   const extra=op==="empower"&&q.target!=null?" · target #"+q.target:"";
   return '<div class="allocation-investment"><b>'+esc(op==="developTransmutation"||op==="developConduction"?q.title:label)+esc(extra)+'</b><p>'+esc(money(q.cost))+(op==='forge'?(q.current?' · committed price':' · next formation'):'')+(q.development?.cinderCost?" + "+num(q.development.cinderCost)+" Cinder":"")+' · '+rate((q.duration??api.durations[op]??0)/1000)+'s</p><p>'+esc(detail)+'</p><p class="state '+(q.ready?"ready":"")+'">'+esc(q.current?"Committed":q.ready?"Available":q.missing.join(" · ")||"Unavailable")+'</p>'+goLink(op,"Review "+label.toLowerCase())+'</div>';
  }).join("");
 }
 function pilotRequest(repeat){
  const edit=trialEdits.thermalPilot??{},targets=api.pilotOptions(v).map(w=>({id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:Math.min(w.maximum,edit[w.firstMember]??0)})).filter(w=>w.count>0);
  return {type:"thermalPilot",targets,intensity:edit.intensity??1,repeat};
 }
 function pilotQuoteText(q){
  const r=q.reaction;
  return '<p><b>Paid inputs:</b> '+esc(money(q.cost))+' · '+rate(q.duration/1000)+'s</p><p>'+num(q.internallyRefined)+' material routed internally · '+num(r.grossMana)+' generated mana · '+num(r.burnMana)+' burned · '+num(r.cinder)+' Cinder</p><p><b>Spendable output:</b> '+num(q.out.mana)+' mana · '+(q.netMana>=0?"+":"")+num(q.netMana)+' net mana after paid mana input · '+rate(q.netMana*1000/q.duration)+'/s.</p><p>Uses lich service and '+num(q.participantCount)+' selected refiner(s). Foregoes '+num(q.internallyRefined)+' ordinary material output; internal feed is not added to stock.</p>';
 }
 function pilotControl(){
  const p=api.pilotStatus(v),edit=trialEdits.thermalPilot??{},op="thermalPilot",paused=!!v.masks["thermal-pilot-ui"],pause=request(paused?{type:"suspendMask",id:"thermal-pilot-ui",value:false}:{type:"suspendMask",id:"thermal-pilot-ui",tag:"op",target:op,value:true},paused?"Resume reactions":"Pause repeat",broken),stop=v.events.findLast(e=>e.type==="thermalPilotStopped"),last=v.events.findLast(e=>e.type==="thermalPilotSettled");
  const head='<section class="allocation-panel"><h3>Productive Thermal reaction</h3><p>Use selected refiners for recurring energy instead of material. Gross feed, ignition and consumable are paid on settlement. This is production, not commissioning. Explicit lich reactions can spend mana below the ordinary refiner reserve. Pause cancels unfinished unpaid work but retains the configured members for repeat; Stop cancels unfinished unpaid work and clears the repeat plan. Ordinary work continues when a repeating reaction cannot be funded.</p>';
  const lastText=last?'<p class="ui-note">Last paid reaction: '+num(last.netMana)+' net mana · '+num(last.reaction.cinder)+' Cinder · '+esc(money(last.cost))+' paid.</p>':"";
  if(p.current||p.plan)return head+'<p><b>'+esc(p.current?"Committed reaction":p.missing.join(" · ")||"Waiting to dispatch")+'</b>'+(p.plan?" · repeat armed":" · once")+(p.current?" · "+seconds(p.due-v.now)+" remaining":"")+'</p>'+(p.quote?pilotQuoteText(p.quote):"")+'<div class="controls">'+(p.plan?pause:"")+request({type:"stop"},"Stop reaction",broken)+'</div>'+lastText+'</section>';
  const options=api.pilotOptions(v),r=pilotRequest(false);
  let quote='<p>Select feed forms to preview costs and output.</p>';
  if(r.targets.length)try{const q=api.pilotPlan(v,r);quote=pilotQuoteText(q)+(q.missing.length?'<p class="risk">'+esc(q.missing.join(" · "))+'</p>':"")+'<div class="controls"><button class="primary" data-pilot="once" '+(!q.ready||broken?"disabled":"")+'>React once</button><button data-pilot="repeat" '+(broken?"disabled":"")+'>Repeat when funded</button></div>'}catch(e){quote='<p class="risk">'+esc(e.message)+'</p>'}
  return head+(paused?'<p>Reaction admissions paused.</p>'+pause:"")+(stop?'<p class="ui-note">Last repeat stopped: '+esc(stop.reason)+'</p>':"")+options.map(w=>'<label>Refiner #'+num(w.firstMember)+' · power '+num(w.power)+' · lineage '+num(w.generation)+' · mastery '+num(w.mastery)+'<input type="number" min="0" max="'+w.maximum+'" step="1" data-trial-op="'+op+'" data-trial-id="'+w.id+'" value="'+Math.min(w.maximum,edit[w.firstMember]??0)+'"></label>').join("")+'<label>Working charge (4 internal mana each)<input type="number" min="1" step="1" data-trial-intensity="'+op+'" value="'+r.intensity+'"></label>'+quote+lastText+(find("trialConductionThermal")?goLink("trialConductionThermal","Configure Conduction receiver"):"")+'</section>';
 }
 function thermalAllocation(){
  const p=api.productionPolicyStatus(v,"refiner"),b=p?.output,floor=p?.inputs.mana??0,other=Object.fromEntries(Object.entries(p?.inputs??{}).filter(([k])=>k!=="mana")),f=resourceFlows(),r=allocationRole("refiner"),c=allocationRole("collector"),hasChannel=api.workerStatus(v,"channeler").total>0,h=allocationRole("channeler"),a=api.uncommitted(v);
  const amount=(x,k)=>rate(x[k]??0),balance=q=>rate(q.output-q.input-q.loss);
  const reserve=form("thermalAllocation",'<label>Mana reserve for refiners<input name="mana floor" type="number" min="0" max="'+Number.MAX_SAFE_INTEGER+'" step="1" inputmode="numeric" required value="'+floor+'"></label>'+sel("material band",["off","on"],b?"on":"off")+field("resume material",b?.low??0)+field("hold material",b?.high??20,1),"Apply allocation");
  return '<section class="allocation-panel"><p>Refiner-only reserve: new refinement waits if admission would cross the mana floor after job claims. Zero removes the floor. Explicit lich reactions, other consumers and existing jobs may spend this mana; it is not guaranteed purchase funds.</p><p><b>'+num(a.mana)+' mana after lich reserve</b> · '+num(floor)+' refiner floor · '+num(api.lichReservation(v).mana??0)+' reserved for lich. Not all-job spending headroom.</p>'+reserve+(b?'<p>Material band: '+num(b.low)+' resume / '+num(b.high)+' hold · '+(b.held?"held":"open")+'. Editing only the mana floor preserves the hold. A band change that would reopen early requires confirmation.</p>':'<p class="ui-note">Optional material band holds new output at the upper level and resumes at the lower level; paid batches may cross the upper level.</p>')+(Object.keys(other).length?'<p>Other refiner reserves retained: '+esc(money(other))+'</p>':"")+openPolicy("production","Other production policies")+'</section>'+pilotControl()+
   '<section class="allocation-panel"><h3>Shared energy and fuel</h3><p><b>At full stationed operation:</b> channelers supply '+amount(h.full.out,"mana")+' mana/s · refiners consume '+amount(r.full.cost,"mana")+' mana/s · collectors consume '+amount(c.full.cost,"mana")+' mana/s.</p><p>Remains: collectors supply '+amount(c.full.out,"remains")+'/s · refiners use '+amount(r.full.cost,"remains")+'/s · channelers use '+amount(h.full.cost,"remains")+'/s.</p><p class="ui-note">Quote-based rates include suspended stationed forms, ignore shortages and exclude optional apparatus; not forecasts. Committed cycle averages describe admitted ordinary jobs over their full durations, not actual current output. Continuous mana flows now: +'+rate(f.channeling)+'/s · −'+rate(f.drain)+'/s (includes lich work; excludes discrete spending/output).</p>'+r.html+(hasChannel?h.html:"")+c.html+
   '<h3>Recent paid economy</h3>'+(f.elapsed?'<p>Last '+rate(f.elapsed)+'s · all sources, including lich work and purchases</p><table class="allocation-table"><thead><tr><th>Resource</th><th>Gross/s</th><th>Spent/s</th><th>Net/s</th></tr></thead><tbody>'+api.raw.map(k=>{const q=f.actual[k];return '<tr><th>'+esc(k)+'</th><td>'+rate(q.output)+'</td><td>'+rate(q.input)+'</td><td>'+balance(q)+'</td></tr>'}).join("")+'</tbody></table>':'<p>Collecting paid-flow samples.</p>')+'<p class="ui-note">Holding refinement can retain mana and reduce gross output. Rates reflect recent activity.</p></section>'+
   (v.activeTraits.imprintChannel==="Thermal"?thermalFiringControl():"")+'<section class="allocation-panel"><h3>Productive investment</h3><p>Prices and availability reflect the current economy. Review an action to choose and commit it.</p>'+allocationInvestments()+'</section>';
 }
 function thermalForgeControl(inArchitecture=false){
  if(!api.macro(v)||v.activeTraits.imprintAssembly!=="Thermal")return "";
  const forge=api.thermalForgeStatus(v),combustion=api.chamberStatus(v).combustion,development=api.developmentQuote(v,"imprintAssembly");
  const heated=v.jobs.filter(j=>j.pattern?.method==="Thermal");
  const committed=heated.map(j=>{
   const burn=j.pattern.burn;
   return '<p>'+num(j.birthCount)+' '+esc(j.birth)+' forms in '+seconds(j.due-v.now)+' · '+esc(money(j.cost))+' → '+num(burn.cinder)+' Cinder on completion</p>';
  }).join("");
  const tooling=goLink(v.discoveries.lattice?"installCompression":"lattice","Concentration tooling");
  const compressionAction={compact:"compactRemains",matrix:"densifyMaterial"}[forge.fuel];
  const fuelLink=compressionAction?(api.status(v,compressionAction).visible?goLink(compressionAction):tooling):api.thermalConcentrationReady(v)?
   openPolicy("production","Channeler firing modes"):
   tooling;
  const fuelOptions=Object.entries(combustion.fuels).map(([resource,profile])=>'<option value="'+esc(resource)+'" '+(forge.fuel===resource?"selected":"")+'>'+esc(resource)+' · '+num(profile.mana)+' mana · '+num(profile.cinder)+' Cinder</option>').join("");
  const tuning=inArchitecture?"":goLink("architecture-Thermal","Forge development and Cinder lining");
  const controls=forge.available?
   '<label>Maximum forms per heated batch <select id="thermal-forge-batch">'+Array.from({length:Math.min(forge.maximum,100)},(_,i)=>i+1).map(n=>'<option value="'+n+'" '+(forge.batch===n?"selected":"")+'>'+n+'</option>').join("")+'</select></label>'
   +'<label>Foundry fuel <select id="thermal-forge-fuel">'+fuelOptions+'</select></label>'
   +'<small>Each unit releases the shown mana into construction and leaves the shown Cinder on completion. Demand and space can limit batch size. Heated orders wait for the chosen fuel. Committed batches keep their terms. At 1 form, build normally.</small>':
   '<p>Native Thermal Assembly development unlocks heated batches.</p>'
   +(development&&!development.retrofit?goLink("developAssembly","Review forge development"):"");
  return '<section class="thermal-firing"><h3>Thermal Foundry · heated construction</h3>'
   +'<p>'+num(api.available(v)[forge.fuel])+' '+esc(forge.fuel)+' available · '+num(combustion.cinder)+' Cinder available</p>'
   +committed+controls+'<div class="controls">'+fuelLink+tuning+'</div></section>';
 }
 function worker(k){const w=api.workerStatus(v,k);if(!w.total)return "";const members=v.workers.filter(x=>x.kind===k),limit=["channeler","assembler"].includes(k)?" · "+num(w.limit)+" stations":"";return '<section class="worker"><div class="worker-top"><strong>'+esc(k)+'s · '+num(w.total)+limit+'</strong>'+request({type:"suspend",kind:k,value:!v.suspended[k]},v.suspended[k]?"Enable role":"Suspend role",v.suspendAll)+'</div><p>'+num(w.active)+' working · '+num(w.total-w.active)+' not working · '+num(w.failedCycles)+' failed</p>'+(lastWorkerFailure[api.kinds[k]]?'<p class="ui-note">Last failed cycle: '+esc(lastWorkerFailure[api.kinds[k]].reason)+' · '+seconds(v.now-lastWorkerFailure[api.kinds[k]].at)+' ago</p>':"")+workerRates(k)+(k==="channeler"?thermalFiringControl():"")+'<p>Highest power '+Math.max(...members.map(x=>x.power))+' · lineage '+Math.max(...members.map(x=>x.generation))+'</p>'+(k==="collector"?(()=>{const q=api.collectorProficiency(w.mastery);return '<p>Highest collector proficiency: '+num(q.cycles)+' completed cycles · +'+num(q.tier)+' base remains/cycle'+(q.next===null?" · representation limit":' · next gain at '+num(q.next))+'</p>'})():"")+(k==="collector"?(()=>{const i=w.inheritance,trained=members.reduce((n,x)=>n+(x.inheritedPractice?x.count:0),0),best=members.reduce((n,x)=>Math.max(n,x.inheritedPractice??0),0);return '<p>Inherited practice: '+num(trained)+' forms · highest '+num(best)+' cycles-equivalent. Future selected lineage: '+num(i.practice.practice)+' cycles-equivalent. Inherited practice improves early output, not work history.</p>'})():"")+(k==="refiner"&&members.some(x=>x.handlingPractice)?'<p>Material handling: '+num(members.reduce((n,x)=>n+(x.handlingPractice?x.count:0),0))+' converted refiners · highest skill '+num(members.reduce((n,x)=>Math.max(n,x.handlingPractice??0),0))+' · faster processing, same inputs per cycle. More output and input demand per second.</p>':"")+activityRows(w.activity,k)+openPolicy("production","Production policy")+'</section>'}
 function architecture(family){const s=api.architectureStatus(v),active=s.retained.filter(x=>x.method===family);return (family==="Thermal"?(v.activeTraits.imprintRefine==="Thermal"?goLink("thermal-allocation","Thermal production and allocation"):"")+thermalForgeControl(true):"")+ '<p>'+esc(family)+' retained architecture · '+active.length+' commissioned domains.</p>'+(active.length?"":"<p>No retained assets. Available experiments are listed in this tab.</p>")+active.map(x=>{const p=api.abandonPreview(v,x.stage),q=api.developmentQuote(v,x.stage),op={imprintRefine:"developTransmutation",imprintChannel:"developConduction",imprintAssembly:"developAssembly"}[x.stage];return '<section class="policy-section"><h3>'+esc(name(x.stage))+'</h3><p>'+esc(api.traitText[x.stage][x.method])+'</p><p>Native level '+p.nativeDevelopment+' · '+p.thermalRetrofits+' Cinder retrofits · '+esc(money(p.principalLost))+' invested</p>'+(q?goLink(op,q.retrofit?"Install Cinder retrofit":"Develop retained method"):"")+(api.chamberStatus(v).combustion.eligible&&["imprintRefine","imprintAssembly"].includes(x.stage)?'<div class="controls">'+request({type:"developmentMode",stage:x.stage,mode:"native"},q?.retrofit?"Select native development":"Native selected",!q?.retrofit)+request({type:"developmentMode",stage:x.stage,mode:"thermal"},q?.retrofit?"Cinder selected":"Select Cinder retrofit",!!q?.retrofit)+'</div><p class="ui-note">Cinder tuning improves paid combustion only. Installed tuning remains part of this asset until retirement.</p>':"")+'<button data-retire="'+esc(x.stage)+'" data-asset="'+p.assetId+'" '+(!p.ready?"disabled":"")+'>Review retirement</button></section>'}).join("")}
 function titanCard(){const z=api.titanStatus(v),n=z.targets.reduce((s,w)=>s+w.cohortCount,0);return '<p>Join existing collectors into a coordinated entity. Their bodies, power and lineage remain invested, but they no longer work individually. Larger deposits need more simultaneous points of contact. Coordination and empowered constituents consume mana.</p><p>Intact remains '+num(z.stock)+' · held as structures · reused '+num(z.used)+' · fragmented '+num(z.fragmented)+' · lost '+num(z.lost)+'</p>'+(z.eligible&&n>=2?'<p>Unlocked composite capacity: <b>'+num(z.progress.capacity)+'</b> constituents. '+(z.progress.next===null?"Supported numeric limit reached.":"Recover an intact deposit of span "+num(z.progress.capacity)+" to unlock capacity "+num(z.progress.next)+".")+' Choose any size from 2 to the unlocked capacity.</p>'+z.targets.map(w=>'<label>Collector #'+num(w.firstMember)+' · power '+num(w.power)+' · lineage '+num(w.generation)+'<input type="number" min="0" max="'+w.cohortCount+'" step="1" data-titan-target="'+w.id+'" value="'+Math.min(w.cohortCount,titanEdits[w.firstMember]??0)+'"></label>').join("")+'<label>Intact structure for reconstruction <select id="titan-lot"><option value="">None</option>'+z.lots.filter(l=>l.remaining===l.mass).map(l=>'<option '+(String(l.id)===titanLot?"selected ":"")+'value="'+l.id+'">Structure #'+l.id+' · '+num(l.mass)+' remains equivalent</option>').join("")+'</select></label><button data-titan-join="true">Review joining</button>':"")+z.groups.map(g=>'<section class="worker"><h3>Titan #'+g.id+' · '+num(g.count)+' constituents</h3><p>'+(g.active?(g.remaining!==null?"Excavating · "+seconds(g.remaining):esc(g.missing.join(" · ")||"Idle")):"Dormant — source architecture retired")+'</p><p>Deposit span '+g.span+' · '+esc(money(g.quote.cost))+' → '+num(g.quote.mass)+' intact remains + '+esc(money(g.quote.out))+' in '+seconds(g.quote.duration)+'</p><label>Deposit span <input data-titan-span="'+g.id+'" id="titan-span-'+g.id+'" type="number" min="2" max="'+g.count+'" step="1" value="'+(titanSpans[g.id]??g.span)+'"></label><button data-titan-policy="'+g.id+'" data-enabled="true" '+(!g.active?"disabled":"")+'>Apply and enable harvesting</button>'+(g.enabled?request({type:"titanPolicy",id:g.id,span:g.span,enabled:false},"Stop harvesting"):"")+'<button data-titan-separate="'+g.id+'">Review separation</button></section>').join("")+z.lots.map(l=>'<p>Structure #'+l.id+' · '+num(l.remaining)+' / '+num(l.mass)+' remains equivalent · '+(l.remaining===l.mass?"intact":"damaged")+'</p><button data-fragment-structure="'+l.id+'">Review fragmentation</button>').join("")}
 function runeCard(){const z=api.runeStatus(v),targets=z.targets.filter(w=>!w.locked);return '<p>Rune of Temperance: a permanent instruction for a refiner. Saves 1 ordinary productive mana when power exceeds lineage, but that work takes 25% longer. Requires retained Runic architecture for its effect. No combustion or construction discount.</p><p>'+num(z.installed)+' inscribed forms · '+(z.eligible?"Runic patterns active":"Runic patterns dormant; removal still available")+'</p>'+(z.current?'<p>Inscription work in progress · '+num(z.current.count)+' forms. Unpaid work can be stopped.</p>':"")+(targets.length?'<label>Source <select id="rune-target">'+targets.map(w=>'<option value="'+esc(JSON.stringify({id:w.id,firstMember:w.firstMember,cohortCount:w.count,mode:w.receiptId?"erase":"embed"}))+'">'+esc(w.kind)+' #'+num(w.firstMember)+' · '+num(w.count)+' forms · '+(w.receiptId?(w.active?"inscribed / active":"inscribed / idle effect"):"uninscribed")+'</option>').join("")+'</select></label><label>Quantity <input id="rune-quantity" type="number" min="1" step="1" value="1"></label><p>Embed: 6 mana + 2 material per form. Remove: 2 mana per form, recover 1 material. Both occupy the lich and selected workers.</p><p>'+(z.master?'Active master · reproduction 4 mana + 2 material per form, reduced installation time. '+(z.inheritance?'Delegated refiners inherit paid Temperance.':'New refiners are uninscribed by default.') :z.masterEligible?'Create a reusable master from a marked refiner: 12 mana + 4 material, 12s. No copy included.':'Master reproduction requires retained Runic Assembly.')+'</p>'+(z.master?request({type:"runeInheritance",masterId:z.inheritance?null:z.master.jobId},z.inheritance?"Disable paid refiner inheritance":"Enable paid refiner inheritance"):"")+'<button class="primary" data-rune-order="true">Review inscription order</button>'+(z.master?'<button data-rune-order="copy">Reproduce from master</button>':z.masterEligible?'<button data-rune-order="master">Create master from marked refiner</button>':"")+'':'<p>No eligible uncommitted forms.</p>')}
 function correction(c){const {mode,technique}=c.correction,cohorts=api.cohortStatus(v).filter(w=>!w.titanId&&!api.lichJob(v)?.actors.includes(w.id)&&(mode!=="depower"||w.power>0)),eligible=roles.filter(k=>cohorts.some(w=>w.kind===k)),targets=eligible.map(k=>'<option value="'+esc(JSON.stringify({kind:k}))+'">'+esc(k)+' · '+num(cohorts.filter(w=>w.kind===k).reduce((n,w)=>n+w.count,0))+' forms</option>').join("")+cohorts.map(w=>'<option value="'+esc(JSON.stringify({id:w.id,firstMember:w.firstMember,cohortCount:w.count}))+'">'+esc(w.kind)+' #'+num(w.firstMember)+' · '+num(w.count)+' forms · power '+num(w.power)+' · actual work '+num(w.mastery)+(w.inheritedPractice?' · inherited '+num(w.inheritedPractice):"")+(w.handlingPractice?' · handling '+num(w.handlingPractice):"")+'</option>').join(""),label={discard:"Dismantle",reclaim:"Reclaim",depower:"Reduce power",repurpose:"Repurpose"}[mode];return '<p>'+esc(technique==="basic"?{discard:"Remove forms without recovery.",reclaim:"Remove forms and recover part of their physical investment.",depower:"Lower power without destroying forms.",repurpose:"Change a form’s productive role. A collector’s actually earned extraction competence can become refiner material-handling skill; role mastery resets. Select a veteran deliberately if you want that transfer."}[mode]:api.workforceTechniques(v).find(t=>t.id===technique)?.name??"Specialized correction")+'</p><label>Source <select id="correction-cohort">'+targets+'</select></label><label>Quantity <input id="correction-quantity" type="number" min="1" step="1" value="1"></label>'+(mode==="depower"?'<label>Lower power to <input id="correction-power" type="number" min="0" step="1" value="0"></label>':"")+(mode==="repurpose"?'<label>New role <select id="correction-role">'+roles.filter(k=>api.availableKind(v,k)).map(k=>'<option value="'+esc(k)+'">'+esc(k)+'</option>').join("")+'</select></label>':"")+'<button class="primary" data-correction="'+mode+'" data-technique="'+technique+'" '+(!cohorts.length||broken?"disabled":"")+'>Review '+label.toLowerCase()+'</button><p class="ui-note">Review actual costs and consequences before committing. Bulk source selection chooses the least-invested eligible forms first.</p>'}

 function recoverySummary(){
  const {anchors,refound}=api.recoveryStatus(v);
  const count='<p class="'+(anchors?"state":"risk")+'">'+num(anchors)+' fuel-independent '+(anchors===1?"collector":"collectors")+'</p>';
  if(anchors)return count+'<p>These collectors gather remains without spending mana when working.</p>';
  if(!refound.paidCost)return count+'<p>Restore your body before animating collectors.</p>';
  const cost='<p>Animating a generation-zero collector costs '+esc(money(refound.paidCost))+'.</p>';
  const room=refound.room<=0?'<p>There is no unreserved body slot.</p>':"";
  const inheritance=api.inheritanceStatus(v,"collector").generation;
  const settings=inheritance>0?'<p>Collector construction currently inherits generation '+num(inheritance)+'. Set Collector inheritance to 0 in Production for the quoted cost.</p>'+openPolicy("production","Production settings"):"";
  return count+cost+room+settings+(find("animate")?goLink("animate","Review construction"):"");
 }
 function thermalAssemblyDetails(c){const q=c.trial,j=c.current?api.lichJob(v):null;return '<section class="experiment-details"><h3>Thermal assembly</h3><p>Channel energy into a six-form construction batch within a 20-second working window. Participating channelers feed the experiment rather than the general mana pool. Burn surplus internal energy to accelerate construction.</p>'+(j?'<div class="heat-cycle"><i style="width:'+Math.min(100,100*(v.now-j.start)/(j.due-j.start))+'%"></i></div><p>'+num(j.integration?.participantCount??0)+' committed · '+seconds(j.due-v.now)+' remaining</p>':'')+'</section>'}
 function isThermalAllocation(op){return op==="trialConductionThermal"||op==="trialAssemblyThermal"}
 function thermalTrialRequest(op){const options=api.trialOptions(v,op),edit=trialEdits[op]??{},targets=options.map(w=>({id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:Math.min(w.maximum,edit[w.firstMember]??0)})).filter(w=>w.count>0);return {type:"invokeTrial",op,targets,intensity:edit.intensity??1,...(op==="trialAssemblyThermal"?{birthGoal:edit.goal??6}:{})}}
 function thermalTrialAllocation(c){const op=c.id,r=thermalTrialRequest(op),options=api.trialOptions(v,op),edit=trialEdits[op]??{};let preview='<p>Select participating forms to see the actual fuel and release.</p>';if(r.targets.length){try{const q=api.trialPlan(v,r),reaction=q.reaction,energy=reaction?.grossMana??0,burn=reaction?.burnMana??0;preview='<div class="thermal-energy"><div class="heat-cycle"><i style="width:'+(energy?100*burn/energy:0)+'%"></i></div><p>'+num(energy)+' internal mana · '+num(burn)+' burned · '+rate((reaction?.duration??0)/1000)+'s release</p><p>Inputs: '+esc(money(q.cost))+' · '+seconds(q.duration)+'</p><p>Output: '+esc(q.receiver?num(q.out.mana)+" mana surplus":q.birth?num(q.birthCount)+' forms':money(q.out))+'</p>'+(q.receiver?'<p><b>Receiver:</b> '+num(q.receiver.delivered)+' / '+num(q.receiver.load)+' mana delivered · '+num(q.receiver.release)+' / 1000 ms · '+num(q.receiver.surplus)+' spendable surplus if commissioned.</p><p>'+num(q.receiver.delivered-(q.cost.mana??0))+' direct energy after paid mana input (must be positive; not spendable profit). '+num(q.receiver.load)+' mana committed to receiver work; stock mana change from this job alone: '+num(q.out.mana-(q.cost.mana??0))+' before concurrent work.</p><p>'+esc(q.receiver.conduitNeeded?"Installs conduit stations; physical principal "+money(q.receiver.conduitPhysical)+".":"Existing conduit retained; no duplicate principal.")+'</p>':"")+(q.missing.length?'<p class="risk">'+esc(q.missing.join(" · "))+'</p>':'')+'</div><button class="primary" data-thermal-experiment="'+op+'" '+(!q.ready||broken?"disabled":"")+'>'+ (q.receiver?"Commission receiver":"Run experiment")+'</button>'}catch(e){preview='<p class="risk">'+esc(e.message)+'</p>'}}return '<section class="thermal-firing"><h3>Configure reaction</h3><p>More internal combustion accelerates release but leaves less energy for useful work.</p>'+options.map(w=>'<label>Form #'+num(w.firstMember)+' · power '+num(w.power)+' · mastery '+num(w.mastery)+'<input type="number" min="0" max="'+w.maximum+'" step="1" data-trial-op="'+op+'" data-trial-id="'+w.id+'" value="'+Math.min(w.maximum,edit[w.firstMember]??0)+'"></label>').join("")+'<label>Working charge (4 internal mana each)<input type="number" id="trial-intensity" min="1" step="1" data-trial-intensity="'+op+'" value="'+r.intensity+'"></label>'+(op==="trialAssemblyThermal"?'<label>Target forms<input type="number" id="trial-birth-goal" min="1" step="1" data-trial-goal="'+op+'" value="'+r.birthGoal+'"></label>':'')+preview+'</section>'}
 function trialAllocationCard(c){if(c.current||!c.trial.integrated)return "";const options=api.trialOptions(v,c.id),edit=trialEdits[c.id]??{};return options.length?'<details data-disclosure="allocation"><summary>Choose experiment allocation</summary><p>Suggested quantities are optional. Select any available forms. Costs, output and qualification use the actual allocation.</p>'+options.map(w=>'<label>Form #'+num(w.firstMember)+' · power '+num(w.power)+' · lineage '+num(w.generation)+' · mastery '+num(w.mastery)+'<input type="number" min="0" max="'+w.maximum+'" step="1" data-trial-op="'+esc(c.id)+'" data-trial-id="'+w.id+'" value="'+Math.min(w.maximum,edit[w.firstMember]??w.suggested)+'"></label>').join("")+(c.trial.sustain?'<label>Ritual intensity <input type="number" id="trial-intensity" min="1" step="1" data-trial-intensity="'+esc(c.id)+'" value="'+(edit.intensity??c.trial.sustain.intensity)+'"></label><p>Increasing intensity raises conversion capacity with diminishing returns, at higher continuous mana drain.</p>':"")+(c.trial.birthGoal!=null?'<label>Target forms <input id="trial-birth-goal" type="number" min="1" step="1" data-trial-goal="'+esc(c.id)+'" value="'+(edit.goal??Math.max(1,c.trial.birthGoal))+'"></label>':"")+((["trialConductionBinding","trialAssemblyBinding"].includes(c.id)&&api.titanStatus(v).lots.some(l=>l.remaining===l.mass&&l.mass>0))?'<label>Optional intact framework <select id="trial-framework" data-trial-framework="'+esc(c.id)+'"><option value="">Ordinary setup</option>'+api.titanStatus(v).lots.filter(l=>l.remaining===l.mass&&l.mass>0).map(l=>'<option value="'+l.id+'" '+(String(edit.lot??"")===String(l.id)?"selected":"")+'>Structure #'+l.id+' · '+num(l.mass)+' remains</option>').join("")+'</select></label><p>Replaces setup material and shortens setup. Maximum mass depends on the selected allocation; productive inputs remain unchanged.</p>':"")+'<button data-custom-trial="'+esc(c.id)+'">Review selected experiment</button></details>':""}
 function experimentDisclosure(op){const expanded=expandedExperiment===op;return '<button data-experiment-detail="'+esc(op)+'" aria-expanded="'+expanded+'">'+(expanded?"Hide calculations":"View calculations")+'</button>'}
 function thermalAssemblyChecks(q,duration){
  return '<h4>Breakthrough conditions</h4>'+facts([
   {label:"Forms constructed",actual:q.birthCount,required:6,met:q.birthCount>=6},
   {label:"Working charge",actual:q.charge,required:2,met:q.charge>=2},
   {label:"Time limit (ms)",actual:duration,required:20000,met:duration<=20000}
  ]);
 }
 function experimentHistory(c){
 const e=v.events.findLast(x=>x.op===c.id&&(x.type==="experimentUnderprepared"||x.type==="experimentInterrupted"||x.type==="failed"&&x.actor==="lich"));if(!e||c.current)return "";
 if(e.type==="experimentInterrupted")return '<section class="experiment-history"><h3>Last attempt: interrupted</h3><p>'+esc(e.reason)+' · '+seconds(e.elapsed)+' funded · paid '+esc(money(e.paid))+' · earned '+rate((e.earned?.whole??0)+(e.earned?.fraction??0)/1000000)+' mana. No breakthrough.</p></section>';if(e.type==="failed")return '<section class="experiment-history"><h3>Last attempt: did not settle</h3><p>'+esc(e.reason)+'. The quoted experiment cost was not paid and no experiment output was produced. '+(e.settlement?.blocker==="dependency"?" The specific changed dependency was not captured.":"")+'</p><p>Unpaid quote: '+esc(money(e.cost))+'</p></section>';
 const q=e.integration,w=e.participantState?.[0],n=e.participants?.length??0,duration=e.duration;let detail="",lead=e.metric;
 if(c.id==="trialAssemblyThermal"&&q&&w){const unmet=[n<1?"Participant unavailable":null,q.birthCount<6?"Insufficient internal mana for six forms":null,q.charge<2?"Insufficient working charge":null,duration>20000?"Construction exceeded the time limit":null].filter(Boolean);lead=unmet.join(" · ")||"Breakthrough conditions not met";detail='<p>Actual result: '+num(q.birthCount)+' collector'+(q.birthCount===1?"":"s")+' constructed; no architecture commissioned.</p><p>Participant power '+num(w.power)+' · '+rate(duration/1000)+'s elapsed.</p>'+experimentDisclosure(c.id)+(expandedExperiment===c.id?thermalAssemblyChecks(q,duration)+'<p>'+esc(e.metric)+'</p>':"")}
 else if(q&&w){detail='<p>Actual participant'+(n===1?"":"s")+' '+num(n)+' · power '+num(w.power)+' · lineage '+num(w.generation)+'.</p>'+(q.birthCount!=null?'<p>Actual result: '+num(q.birthCount)+' forms constructed.</p>':'<p>Actual output: '+esc(money(e.out))+'</p>')}
 return '<section class="experiment-history"><h3>Last attempt: paid, but no breakthrough</h3><p><b>'+esc(lead)+'</b></p>'+detail+'<p>Paid: '+esc(money(e.cost))+'</p><p>No breakthrough was commissioned.</p></section>'
 }
 function earnedResult(c){
 const e=c.result,p=e.proof??e,q=p.integration,op=c.id,started=v.events.findLast(x=>x.type==="started"&&x.op===op&&x.actor==="lich"&&x.due===e.at),duration=started?started.due-started.at:null;
 let outcome="",detail="",effect=e.benefit??p.trait??"The completed capability is now available.";
 if(e.op==="imprintAssembly"&&q?.qualified&&Number.isFinite(q.birthCount)){
 const n=q.birthCount,feed=Math.max(12000,...(q.feed??[]).map(f=>f.duration));
 outcome='<div class="experiment-key"><b>'+num(n)+' forms constructed</b>'+(duration!==null?'<span>'+rate(duration/1000)+'s elapsed</span>':"")+'</div>';
 if(e.method==="Thermal"){outcome+='<p>'+(q.participantCount===1?'Channeler':'Channelers')+' supplied '+num(q.internalMana)+' internal mana; '+num(q.burnMana??0)+' released as working charge. '+(duration!==null?'Construction met the 20s limit.':'The required construction speed was demonstrated.')+'</p>';effect="Independent assembly cycles are 3s shorter (minimum 4s), with 1 extra mana fuel per cycle."}
 else outcome+='<p>'+esc(q.metric)+'</p>';
 detail='<p>Generated '+num(q.internalMana)+' internal mana; used '+num(q.usedMana)+' at '+num(q.energyPer)+' per form; '+num(q.burnMana??0)+' burned for acceleration; '+num(q.unusedMana??0)+' unused; '+num(q.reaction?.cinder??0)+' Cinder recovered.</p>'+(duration!==null?'<p>'+rate(feed/1000)+'s channeling + '+rate((duration-feed)/1000)+'s assembly.</p>':"")+(e.method==="Thermal"&&duration!==null?thermalAssemblyChecks(q,duration):"");
 }else if(e.op==="imprintChannel"&&q?.qualified&&Number.isFinite(q.netMana)){
 outcome='<div class="experiment-key"><b>'+(q.receiver?num(q.receiver.load)+' mana committed to receiver':num(q.netMana)+' net mana')+'</b>'+(duration!==null?'<span>'+rate(duration/1000)+'s elapsed</span>':"")+'</div><p>'+esc(q.metric)+'</p>';
 detail='<p>'+num(q.internallyRefined)+' material routed internally into mana; '+esc(money(p.out))+' spendable output.</p>'+(q.receiver?'<p>Core workload '+num(q.receiver.core)+' mana; '+(q.receiver.conduitNeeded?'conduit installed with '+num(q.receiver.conduitEnergy)+' internal mana and '+esc(money(q.receiver.conduitPhysical))+' physical principal.':'existing conduit retained.')+' Separate paid channeler construction required.</p>':"")+(q.reaction?'<p>'+num(q.reaction.grossMana)+' generated; '+num(q.reaction.burnMana)+' consumed to accelerate the reaction; '+num(q.reaction.cinder)+' Cinder recovered.</p>':"");
 }else if(e.op==="imprintRefine"&&e.method==="Thermal"&&Number.isFinite(p.out?.substrate)){
 outcome='<div class="experiment-key"><b>'+num(p.out.substrate)+' substrate matured</b><span>Collector converted</span></div><p>Sustained paid heat preserved the participant’s power in its new refining role.</p>';
 }else if(q?.qualified){outcome='<p>'+esc(q.metric)+'</p>';if(Object.values(p.out??{}).some(n=>n>0))outcome+='<p>Produced '+esc(money(p.out))+'.</p>'}
 const more=detail?experimentDisclosure(op)+(expandedExperiment===op?'<div class="experiment-calculations">'+detail+'</div>':""):"";
 return outcome+'<div class="earned-effect"><b>Unlocked capability</b><p>'+esc(effect)+'</p></div>'+more;
 }
 function orderBlock(d){const first=d.missing[0];if(!d.queued&&d.committed)return "Under construction";if(!first)return d.queued?"Queued — awaiting dispatch":"Ready to request";const summary=d.destination&&d.destination.occupied+d.destination.reserved>=d.destination.total?"Blocked — no vacant "+(d.kind==="assembler"?"workshop":"conduit")+" station":first.startsWith("Need ")?"Awaiting resources":first.includes("suspend")?"Suspended":(first.includes("committed")||first.includes("occupied"))?"Awaiting available assembler":"Blocked";return summary+" · "+first}
 function destinationInfo(d){const x=d.destination;return x?'<p class="ui-note">'+esc(d.kind==="assembler"?"Workshop":"Conduit")+' stations: '+num(x.occupied)+' occupied + '+num(x.reserved)+' reserved / '+num(x.total)+' total</p>':""}
 function orderDetail(d){
  const q=d.nextQuote,showQuote=d.queued||!d.committed;
  const active=(d.active??[]).length?'<p>'+num(d.committed)+' under construction · next delivery in '+seconds(Math.min(...d.active.map(x=>x.remaining)))+'</p><ul>'+d.active.map(x=>'<li>'+num(x.count)+' committed · '+esc(money(x.cost))+' · '+seconds(x.remaining)+' remaining</li>').join('')+'</ul>':"";
  const next=q&&showQuote?'<p class="ui-note">Next estimated job: '+num(q.count)+' form'+(q.count===1?'':'s')+' · '+esc(money(q.cost))+' · '+seconds(q.duration)
   +(q.burn?' · '+num(q.burn.quantity)+' '+esc(q.burn.resource)+' combustion · '+num(q.burn.cinder)+' Cinder on completion':q.pressure?' · charged lane':'')
   +(q.patient?' · patient batch':'')+(q.coordinated?' · coordinated batch':'')+(q.thermalForge?' · '+seconds(q.burn.ordinaryDuration)+' for the same forms at ordinary speed':'')+'</p>':"";
  const fuelBlocker=d.queued&&q?.thermalForge?d.missing.find(reason=>reason.startsWith("Need ")&&reason.includes(" more "+q.burn.resource)):null;
  const fuel=fuelBlocker?
   (fuelBlocker===d.missing[0]?"":'<p class="state">'+esc(fuelBlocker)+'</p>')
   +'<p class="ui-note">Turning off heated batches changes future construction across all orders. Committed jobs keep their terms.</p>'
   +request({type:"thermalForgeBatch",batch:1},"Turn off heated batches"):"";
  const other=d.missing.slice(1).filter(reason=>reason!==fuelBlocker);
  const details=showQuote&&other.length?'<details data-disclosure="order-'+esc(d.kind)+'"><summary>Other constraints</summary>'+other.map(reason=>'<p>'+esc(reason)+'</p>').join("")+'</details>':"";
  return active+'<p class="state '+(!d.missing.length?"ready":"")+'">'+esc(orderBlock(d))+'</p>'+destinationInfo(d)+next+fuel+details;
 }
 function constructionOverview(){
 const w=api.workerStatus(v,"assembler"),queued=api.queued(v),committed=api.delegated(v),options=Object.entries(api.builds).filter(([op,k])=>api.availableKind(v,k)),orders=options.map(([op,k])=>({op,k,...api.demandStatus(v,k)})),waiting=orders.filter(o=>o.queued>0);
 const state=!w.total?"No assemblers":w.dormant===w.total?"No available workshop stations":w.suspended?"Assembly suspended":committed?"Constructing requested forms":waiting.length?"Orders waiting — see each order below":"No worker orders";
 return '<p class="benefit">Assemblers construct workers independently, leaving the lich free for other tasks. Each completed form uses real resources.</p><section class="construction-overview"><div class="experiment-key"><b>'+num(w.total)+' assembler'+(w.total===1?"":"s")+'</b><span>'+num(w.total+w.reserved)+' / '+num(w.limit)+' workshop stations occupied or reserved</span></div><p>'+num(w.active)+' working · '+num(Math.max(0,w.total-w.dormant-w.active))+' stationed, not working</p><p class="state '+(committed?"ready":"")+'">'+esc(state)+'</p>'+(!w.total?'<p>Construct an assembler to accept independent construction orders.</p>'+goLink("createAssembler","Construct assembler"):'<p>'+num(queued)+' queued · '+num(committed)+' under construction</p><p>Orders are finite. Assemblers build them automatically when resources and destination capacity are available. Orders can be queued ahead of capacity.</p>')+'</section>'+(w.total?'<section class="construction-orders"><h3>Order workers</h3>'+orders.map(o=>'<div class="construction-order">'+goLink(o.op,"Order "+o.k+"s")+((o.queued||o.committed)?'<small>'+num(o.queued)+' queued · '+num(o.committed)+' under construction</small>':'')+(o.queued||o.committed?orderDetail(o):"")+'</div>').join("")+'</section><div class="controls">'+(w.suspended?openPolicy("production","Production policies"):"")+goLink("expandWorkshop","Workshop capacity")+'</div>':"")
 }
 function participantContext(c){
  const k=c.thermal?"collector":api.trials[c.id]?.kind;if(!k||c.current)return "";
  const op={collector:"animate",refiner:"forge",channeler:"createChanneler"}[k],work={collector:"recover",refiner:"refine",channeler:"draw"}[k],w=api.workerStatus(v,k),q=api.status(v,op),n=c.thermal?c.thermal.participants.length:c.trial?.ids.length??0,required=c.facts?.[0]?.required??1,workers=v.workers.filter(x=>x.kind===k),trained=workers.reduce((a,x)=>a+(x.mastery>=1?x.count:0),0),occupied=workers.reduce((a,x)=>a+(api.lichJob(v)?.actors.includes(x.id)?x.count:0),0);
  const facts=[num(w.total)+" owned",num(n)+" quoted for this experiment",trained<w.total?num(w.total-trained)+" without work experience":null,occupied?num(occupied)+" occupied by lich work":null,w.dormant?num(w.dormant)+" without retained stations":null].filter(Boolean);
  return '<section class="construction-overview"><p><b>'+esc(k[0].toUpperCase()+k.slice(1))+' participants</b> · '+esc(facts.join(" · "))+'</p>'+(n<required?'<p class="ui-note">Eligible participants must have productive experience and be available. Constructing a new form is one option, not a requirement if existing forms can qualify.</p>':"")+(find(op)?'<button data-participant-go="'+esc(op)+'">'+esc(name(op))+'</button><p class="ui-note">'+esc(q.ready?"Personal construction available · "+money(q.cost):q.missing?.join(" · ")||"Personal construction currently unavailable")+'</p>':"")+(find(work)?'<button data-participant-go="'+esc(work)+'">View '+esc(k)+' production</button>':"")+'</section>';
 }
 const neutralActions=new Set(["draw","recover","embody","animate","forge","refine","conduit","createChanneler","workshop","createAssembler","foundry","expandWorkshop","expandConduit","assembly","lattice","empower","advance"]);
 function card(c){if(!c)return '<article class="decision">No decision available.</article>';const h='<article class="decision" data-card="'+esc(c.id)+'"><h2>'+esc(c.result?"Completed successfully":c.title)+(c.strategy&&!neutralActions.has(c.id)?' <small class="strategy-label '+esc(c.strategy.toLowerCase())+'">'+esc(c.strategy)+'</small>':"")+'</h2>',end=(!c.result&&(Object.hasOwn(api.ops,c.id)||c.id==="assembly"||c.researchUpgrade)?'<div class="controls"><button data-mute="'+esc(c.id)+'" aria-pressed="'+muted.has(c.id)+'">'+(muted.has(c.id)?"Unmute tab alert":"Mute tab alert")+'</button></div>':"")+'</article>',benefit=(c.benefit?'<p class="benefit">'+esc(c.benefit)+'</p>':"")+(neutralActions.has(c.id)&&c.activeMethod?'<p class="ui-note">Current architecture: '+esc(c.activeMethod)+'</p>':"")+(participantReturn?.target===c.id&&find(participantReturn.source)?goLink(participantReturn.source,"Return to experiment"):"");
 if(c.result){const e=c.result;return h+'<div class="completion-result"><h3>'+esc(e.label??"Development achieved")+'</h3>'+earnedResult(c)+(e.proof?.cost?'<p>Paid investment: '+esc(money(e.proof.cost))+'</p>':"")+'<p class="ui-note">This result remains until you choose another action.</p>'+(e.method&&families.includes(e.method)?goLink("architecture-"+e.method,"View architecture"):"")+(e.op==="imprintRefine"&&find("refine")?goLink("refine","View refinement"):"")+(v.activeTraits.imprintRefine==="Thermal"&&["imprintRefine","imprintChannel"].includes(e.op)?goLink("thermal-allocation","Thermal production and allocation"):"")+'</div>'+end}
 if(c.id==="thermal-allocation")return h+thermalAllocation()+end;
 if(c.id==="direction"||c.id==="scale")return h+'<div class="policy-summary">'+openPolicy("proofs","Capital construction")+openPolicy("production","Production and inheritance")+openPolicy("equipment","Equipment")+openPolicy("logistics","Circulation and relays")+openPolicy("salvage","Recover retired material")+'</div>'+end;
 if(c.id==="recovery")return h+recoverySummary()+openPolicy("recovery","Recovery and technical limits")+end;
 if(c.id==="architectures")return h+'<p>Retained families: '+esc(api.architectureStatus(v).families.join(" · ")||"None")+'</p>'+families.map(f=>goLink("architecture-"+f,f)).join("")+end;
 if(c.family)return h+architecture(c.family)+end;
 if(c.titans)return h+titanCard()+end;if(c.runes)return h+runeCard()+end;
 if(c.researchUpgrade){const q=c.researchUpgrade;return h+'<h3>'+esc(q.title)+'</h3><p>'+esc(q.benefit)+'</p><p class="cost">Tier '+q.tier+' · '+q.count+' / '+q.tier+' retained '+esc(q.family)+' breakpoints</p><p class="ui-note">Purchased knowledge remains owned. Its effect applies to new work only while the required family breakpoints are retained. Dormant research reactivates without repurchase.</p>'+(q.bought?'<p class="state '+(q.active?"ready":"")+'">'+(q.active?"Purchased · active":"Purchased · dormant")+'</p>':'<p class="cost">'+esc(money(q.cost))+'</p><p class="state">'+esc(q.ready?"Available · instant purchase":q.missing.join(" · ")||"Unavailable")+'</p>'+request({type:"buyFamilyResearch",family:q.family},"Purchase",!q.ready||broken))+end}
 if(c.correction)return h+correction(c)+end;
 if(c.id==="idleDefault")return h+benefit+'<label>Idle fallback <select id="default-select"><option value="">None</option>'+api.defaultOptions(v).map(op=>'<option value="'+esc(op)+'" '+(v.defaultAction===op?"selected":"")+'>'+esc(name(op))+'</option>').join("")+'</select></label><p>Stop selected work does not erase the idle fallback. Recurring pause parks the selection.</p>'+end;
 if(c.id==="ledger")return h+Object.entries(v.discoveries).map(([op,d])=>'<p><b>'+esc(name(op))+'</b> · '+seconds(d.at)+' · '+esc(d.method??"shared")+'</p>').join("")+end;
 if(c.id==="history")return h+'<p>Research '+api.familyResearchStatus(v).filter(q=>q.active).length+' active / '+api.familyResearchStatus(v).filter(q=>q.bought).length+' purchased · '+num(v.civilization.effort)+' paid productive effort · '+v.stats.sacrificed+' sacrificed/dismantled forms.</p><p>Thermal orientation '+(v.civilization.affinity/100).toFixed(1)+'% (history, not an advancement gate).</p>'+goLink("architectures","Retained architecture")+end;
 if(c.id==="assembly")return h+benefit+thermalForgeControl()+constructionOverview()+end;
 if(c.stage)return h+benefit+approach(c)+'<section class="tutorial-guidance"><h3>Optional preparation suggestions</h3><p>These are example preparation targets, not requirements. You can attempt any available experiment without completing this checklist. Actual prerequisites are shown on each action.</p>'+facts(c.guidance)+'</section>'+end;
 if(c.id==="salvageArchitecture")return h+benefit+openPolicy("salvage","Select retired asset and quantity")+end;
 if(c.id==="thermalReclaim")return h+benefit+c.lots.map(l=>'<p>Lot '+l.id+' · '+l.remaining+' material · '+(l.eligible?"eligible":"ordinary substrate")+'</p>'+request({type:"reclaim",lotId:l.id,quantity:l.remaining},"Reclaim all · 2s",c.current)).join("")+end;
 let extra=(v.activeTraits.imprintRefine==="Thermal"&&["refine","forge","draw","empower","developTransmutation","trialConductionThermal","conduit","createChanneler","developConduction","expandConduit"].includes(c.id)?goLink("thermal-allocation","Thermal production and allocation"):"")+participantContext(c)+(c.development?.retrofit?'<p class="cost">'+num(c.development.cinderCost)+' Cinder in addition to physical inputs</p><p class="ui-note">Retiring the host loses this investment; Cinder is not recoverable.</p>'+goLink("architecture-"+c.development.hostMethod,"View retained host"):""),controls="",kind=api.builds[c.id],s=c;
 if(c.id==="foundry"&&!c.complete&&c.facts?.some(f=>!f.met&&f.action==="assembly"))extra+='<p class="ui-note">Independent construction requires an installed workshop and an assembler. A completed delegated order demonstrates this capability; personal construction does not.</p>'+(!api.workerStatus(v,"assembler").total?goLink("createAssembler","Construct assembler"):goLink("assembly","Independent construction"));
 if(c.thermal){const t=c.thermal;extra+=analogDial(t.heat,t.threshold,"Actual crucible heat against the pulse threshold",false,n=>n.toFixed(1))+'<label>Participant <select id="thermal-participant" '+(v.project?"disabled":"")+'><option value="">Auto</option>'+t.participants.map(w=>'<option value="'+w.id+'" '+(t.chosen===w.id?"selected":"")+'>'+"Collector #"+w.member+" · power "+w.power+'</option>').join("")+'</select></label><p>Heat '+t.heat.toFixed(1)+' · cycle minimum '+t.minimum.toFixed(1)+'/14 · '+t.streak+'/3 paid productive pulses · '+t.pending+' unfinished substrate.</p><p>Success converts the participant into a refiner. Cancellation loses unfinished substrate.</p>';controls='<button class="primary" data-admit="project" data-op="'+c.id+'" '+(!c.ready||broken?"disabled":"")+'>Sustain burn</button>'}
 else if(c.trial&&isThermalAllocation(c.id)){extra+=c.id==="trialAssemblyThermal"?thermalAssemblyDetails(c):'<p>Refine material and direct it into an energy-producing reaction. Working charge accelerates release at the cost of internal mana. Commission the actual Thermal receiver with '+num(api.thermalReceiverCore+api.thermalConduit.mana)+' delivered mana ('+num(api.thermalReceiverCore)+' with an installed conduit), release within 1s, and positive direct energy after feed and ignition. Receiver work consumes the required load; only surplus returns to stock, and paid mana inputs still reduce stock. The first channeler is a separate paid construction.</p>';extra+=(c.current?"":thermalTrialAllocation(c))+experimentHistory(c);controls=""}else if(c.trial){extra+=c.id==="trialAssemblyThermal"?thermalAssemblyDetails(c):'<p>Participants '+num(c.trial.participantCount??c.trial.ids.length)+' · '+esc(c.trial.metric??(c.trial.qualified?"Qualified":"Inspect preparation"))+'</p><p>Actual quoted output: '+esc(c.trial.birth?(c.trial.birthCount??1)+" "+c.trial.birth:money(c.trial.out))+'</p>';if(c.trial.sustain){const z=c.trial.sustain,j=c.current?api.lichJob(v):null;extra+='<p>Warm-up '+seconds(z.warmup)+' · sustained conversion '+seconds(z.window)+' · intensity '+num(z.intensity)+' · '+rate(c.trial.cost.mana*1000/c.trial.duration)+' mana/s total drain. '+num(c.trial.internallyRefined)+' internally refined material; '+num(z.transformed)+' transformed, '+num(z.unusedMaterial)+' unused and discarded. Physical inputs paid at each batch start; mana accrues only after warm-up. Projected opening mana '+num(z.openingMana)+' (concurrent supply can offset drain).</p>'+(j?.flow?'<p>Funded '+seconds(j.flow.elapsed)+' / '+seconds(j.due-j.start)+'. Interruption retains actual paid output but cannot commission a breakthrough.</p>':"")}const framework=c.current?api.lichJob(v)?.integration?.structure:null;if(framework)extra+='<p>Committed intact framework #'+framework.lotId+' · '+num(framework.mass)+' remains consumed only on completion.</p>';extra+=trialAllocationCard(c)+experimentHistory(c);controls='<button class="primary" data-admit="invoke" data-op="'+c.id+'" '+(!c.ready||c.current||broken?"disabled":"")+'>'+(c.trial.integrated&&!c.trial.qualified?"Run suggested partial experiment":"Use suggested allocation")+'</button>'}
 else if(kind&&api.workerStatus(v,"assembler").total){const d=c.demand,w=api.workerStatus(v,kind);extra+='<p>'+num(w.total)+' '+esc(kind)+'s · '+num(d.queued)+' queued · '+num(d.committed)+' under construction</p><p><b>Next ordinary form estimate:</b> '+esc(money(d.cost))+'</p>'+orderDetail(d)+'<label>Additional forms <input id="demand-count" type="number" min="1" step="1" inputmode="numeric" value="'+(batches[kind]??1)+'" data-batch="'+kind+'"></label>';controls='<button class="primary" data-demand="'+kind+'" '+(!d.canRequest||broken?"disabled":"")+'>Queue '+esc(kind)+'s</button>'+request({type:"cancelDemand",kind},"Cancel unpaid",!d.queued&&!d.committed)+'<button data-admit="invoke" data-op="'+c.id+'" '+(!c.ready||broken?"disabled":"")+'>Build personally</button>'}
 else {if(["empower","advance","release"].includes(c.id))extra+='<label>Target type <select id="modify-target" data-modify="'+c.id+'"><option value="">Any eligible</option>'+roles.filter(k=>api.availableKind(v,k)).map(k=>'<option value="'+k+'" '+(v.modifyTarget[c.id]===k?"selected":"")+'>'+k+'</option>').join("")+'</select></label>';controls=actionButton(c)}

 if(["expandWorkshop","expandConduit"].includes(c.id)){try{const q=api.infrastructureQuote(v,c.id);extra+='<p>Remove latest expansion: lose '+esc(money(q.capacityLoss))+' capacity; reclaim '+esc(money(q.output))+' · '+seconds(q.duration)+'</p><button data-retire-infrastructure="'+esc(c.id)+'" data-receipt="'+q.jobId+'" '+(broken?"disabled":"")+'>Remove expansion</button>'}catch{}}
 const target=c.targetKind?'<p>Target '+esc(c.targetKind)+' #'+num(c.target)+'</p>':"",risk=c.recoveryExposure?'<p class="risk">'+esc(c.recoveryExposure.reason)+' · explicit confirmation required.</p>':"",state=c.current?"In progress":c.ready?(c.recurringSuspended?"Recurring work paused; manual action available":"Ready"):c.missing?.join(" · ")||"Not available";
 const policyOps=["condenseMana","empower","expandRelay","installPressureChamber","expandPressureChamber","installCirculation","expandCirculation","circulate","installRelay"];
 return h+benefit+(c.trial&&isThermalAllocation(c.id)&&!c.current?"":'<p class="cost">'+esc(money(c.cost))+' · '+seconds(c.duration??api.durations[c.id]??0)+'</p>'+target+risk+empowerPreview(c)+collectorInfo(c)+'<p class="state '+(c.ready?"ready":"")+'">'+esc(state)+'</p>')+extra+empowermentControls(c)+(c.effect&&c.id!=="empower"?'<p>'+esc(c.effect)+'</p>':"")+(repeatStop?.op===c.id?'<p class="repeat-stopped">Repeat ended: '+esc(repeatStop.reason)+'</p>':"")+'<div class="controls">'+controls+'</div>'+(policyOps.includes(c.id)?openPolicy(["circulate","installCirculation","expandCirculation","installRelay","expandRelay"].includes(c.id)?"logistics":"equipment","Configure equipment"):"")+((c.facts??[]).length?'<h3 class="prerequisite-heading">Action prerequisites</h3>'+facts(c.facts):"")+(c.trial&&isThermalAllocation(c.id)?"":remedies(c)+(tutorial&&c.choices?.length?approach(c):""))+(c.worker?worker(c.worker.kind):"")+end;
 }
 const opt=(a,selected)=>a.map(x=>'<option value="'+esc(x)+'" '+(String(x)===String(selected)?"selected":"")+'>'+esc(x)+'</option>').join(""),sel=(n,a,x)=>'<label>'+esc(n)+'<select name="'+esc(n)+'">'+opt(a,x)+'</select></label>',field=(n,x,min=0,max=null)=>'<label>'+esc(n)+'<input name="'+esc(n)+'" type="number" step="1" min="'+min+'" '+(max===null?"":'max="'+max+'"')+' value="'+esc(x??"")+'" inputmode="numeric"></label>',form=(type,body,label="Apply",attrs={})=>'<form data-policy-form="'+type+'" '+Object.entries(attrs).map(([k,x])=>'data-'+k+'="'+esc(x)+'"').join(" ")+'>'+body+'<button type="submit">'+esc(label)+'</button></form>',section=(title,body)=>'<section class="policy-section"><h3>'+esc(title)+'</h3>'+body+'</section>';
 function policyHtml(which){let h="";if(which==="proofs"){if(!api.macro(v))return section("Capital construction","<p>Establish the Foundry first.</p>");const st=api.stationOrderStatus(v);h+=section("Productive station construction",st.active?'<p>'+esc(name(st.active.op))+' · '+(st.active.count-st.active.remaining)+'/'+st.active.count+' paid · '+st.committed+' under construction · '+esc(money(st.active.cost))+' spent</p>'+activityText(st.activity)+request({type:"cancelStationOrder"},"Cancel unpaid station order"):st.available?form("stationOrder",sel("op",["expandWorkshop","expandConduit"],"expandWorkshop")+field("count",1,1)+sel("priority",["births","capital"],"capital")+sel("payment",["raw","reserves"],"raw"),"Order station expansions"):'<p>Establish the Foundry and concentration lattice; finish or cancel the current capital order.</p>')}
 if(which==="production"){for(const k of roles.filter(k=>api.availableKind(v,k))){const p=api.productionPolicyStatus(v,k),r={collector:"remains",refiner:"material",channeler:"mana"}[k],i=api.inheritanceStatus(v,k),z=api.patientProcessStatus(v,k);h+=section(k,worker(k)+form("productionPolicy",(r?sel("band",["off","on"],p?.output?"on":"off")+field("low",p?.output?.low??0)+field("high",p?.output?.high??20,1):"")+Object.keys(v.stock).map(x=>field("reserve-"+x,p?.inputs[x]??0)).join(""),"Apply reserve policy",{kind:k})+form("inheritancePolicy",sel("mode",["default","explicit"],i.selected===null?"default":"explicit")+field("generation",i.generation,0,i.known),"Set inheritance",{kind:k})+'<p>Known lineage '+i.known+' · selected '+i.generation+' · premium '+esc(money(i.premium))+(k==="collector"?' · inherited practice '+num(i.practice.practice)+' cycles-equivalent; actual work starts at zero':"")+'</p>'+(z.available?form("patientProcess",field("batch",z.batch,1,z.maximum)+sel("feed",v.discoveries.lattice?["raw","reserves"]:["raw"],z.feed??"raw")+'<p>Patient processing commits several cycles at once, sharing remains at the cost of a longer duration. Reserves-first substitutes one compact for four paid remains after batch savings.</p>',"Set patient batch",{kind:k}):""))}const b=api.bindingAssemblyStatus(v);if(b.available)h+=section("Binding coordinated construction",form("bindingAssemblyBatch",field("batch",b.batch,1,b.maximum)+'<p>Build multiple requested bodies in a shared commitment. Full inputs per body; each additional body adds 65% of ordinary construction time. Batch 1 uses ordinary construction.</p>',"Set coordinated batch"));const p=api.patientStatus(v);if(p.available)h+=section("Runic replication",request({type:"patientReplication",enabled:!p.enabled},p.enabled?"Disable patient replication":"Enable patient replication")+'<p>Maximum batch '+p.maximum+'; paid shared setup, longer commitment.</p>')}
 if(which==="equipment"){const c=api.chamberStatus(v);const assets=api.infrastructureOptions(v);h+=section("Installed capital reclamation",assets.length?assets.map(q=>'<p><b>'+esc(name(q.op))+'</b> · '+esc(q.effect)+' · reclaim '+esc(money(q.output))+' · '+seconds(q.duration)+'</p><button data-retire-infrastructure="'+esc(q.op)+'" data-receipt="'+q.jobId+'">Remove paid asset</button>').join(""):'<p>No removable capital or remove dependent equipment first.</p>');if(v.compression.installation){const q=api.status(v,"condenseMana").compression;h+=section("Compression",(!c.legacyEligible?'<p>Concentration and accelerated empowerment require retained Thermal architecture. Installed equipment and stored resources are preserved.</p>':"")+form("compressionBatch",field("batch",q.batch,1,q.maximum),"Set conversion batch")+form("empowerMode",sel("mode",c.legacyEligible?["raw","crystal","pressure"]:["raw"],v.compression.empowerMode),"Set empowerment energy")+form("pressureCharge",field("charge",v.compression.charge,1,c.perLaneMaximum),"Set working charge")+(find("condenseMana")?goLink("condenseMana"):"")+goLink("expandCompression"))}else if(find("installCompression"))h+=section("Compression",goLink("installCompression"));if(c.installation)h+=section("Pressure chamber",'<p>'+c.stored+'/'+c.capacity+' charge · '+c.locked+' locked · '+c.lanes+' lanes; '+c.fuel+' fuel consumed.</p>'+form("chamberPolicy",sel("mode",[...new Set(["off",...(c.legacyEligible?["burst","sustain","linked"]:[]),...(c.combustion.eligible?["combustion"]:[]),c.mode])],c.mode)+field("target",c.target,0,c.capacity),"Set refill")+(!c.legacyEligible?'<p>Working pressure is dormant without retained Thermal architecture. Existing charge may still be returned.</p>':"")+'<p>Choose which process uses the paid charge lanes. Fabricate station connects delegated station expansion.</p>'+form("chamberRoute",sel("operation",["refine","assemble","fabricateStation"],c.operation)+field("materialTarget",c.materialTarget),"Connect process")+form("chamberLaneCharge",field("charge",c.laneCharge,1,c.perLaneMaximum),"Set per-lane quantity (blank: auto pressure / one combustion fuel)")+form("chamberReserve",field("quantity",c.stored,0,c.capacity),"Allocate local charge")+section("Paid combustion",'<p>Thermal Conduction enables direct combustion in the same working lanes. Paid fuel accelerates useful production without adding mana to general stock. Ordinary production resumes when fuel is unavailable.</p><p><b>'+num(c.combustion.cinder)+' Cinder</b> · '+num(c.combustion.releasedMana)+' mana released into completed work. Spend Cinder on refinement or assembly architecture development, including non-Thermal hosts.</p>'+(c.combustion.eligible?form("combustionFuel",sel("resource",Object.keys(c.combustion.fuels),c.combustion.selected),"Select combustion fuel")+Object.entries(c.combustion.fuels).map(([k,q])=>'<p>'+esc(k)+' · '+q.mana+' mana released / '+q.cinder+' Cinder per unit</p>').join("")+'<p>'+num(c.combustion.units)+' fuel per accelerated job · '+num(c.combustion.pending.length)+' jobs committed. Cost and residue settle only when useful work completes.</p>'+["imprintRefine","imprintAssembly"].filter(stage=>v.activeTraits[stage]).map(stage=>goLink("architecture-"+v.activeTraits[stage],stage==="imprintRefine"?"Refinement architecture":"Assembly architecture")).join(""):'<p>Requires retained Thermal Conduction; ordinary operation remains available.</p>'))+goLink("expandPressureChamber"));else if(find("installPressureChamber"))h+=section("Pressure chamber",goLink("installPressureChamber"))}
 if(which==="logistics"){const c=api.circulationStatus(v);h+=section("Lich circulation",c.installation?'<p>'+c.stored+'/'+c.capacity+' directed stock · batch '+c.batch+'</p>'+activityText(c.activity)+form("circulationRoute",sel("kind",roles,c.kind??"refiner")+sel("resource",api.raw,c.resource??"remains")+sel("direction",["deliver","return"],c.direction)+sel("mode",["manual","auto"],c.mode)+field("target",c.target,0,c.capacity),"Set circulation route")+goLink("circulate")+goLink("expandCirculation"):find("installCirculation")?goLink("installCirculation"):"<p>Concentration lattice required.</p>");if(find("installRelay"))h+=section("Independent relays",goLink("installRelay")+'<p>With retained Thermal architecture, reserve + condense spends available raw stock after Foundry to produce general concentrated stock (4:1, plus one remains per service). It can spend the source down to zero after other claims are honored. Without retained Thermal, condensation routes remain dormant; ordinary resource delivery and return still work. The target is dense units, not raw units. Titan + mana directs actual mana exclusively to composite excavation; retained Binding Conduction increases transfer batch size. Intact frameworks may replace expansion material, but do not replace the relay service fuel.</p>');for(const r of api.relayStatus(v)){h+=section("Relay "+r.id,'<p>'+esc(r.kind??"unrouted")+' / '+esc(r.resource??"none")+' · '+(r.kind==="reserve"?num(v.stock[{mana:"crystal",remains:"compact",material:"matrix"}[r.resource]])+"/"+r.target+" global dense reserve target; spends available raw stock":r.local+"/"+r.capacity+" local")+' · batch '+r.batch+'</p>'+activityText(r.activity)+form("relayRoute",sel("kind",[...roles,"titan","chamber","reserve"],r.kind??"refiner")+sel("resource",[...api.raw,"crystal"],r.resource??"remains")+sel("direction",["deliver","return","condense"],r.direction)+field("target",r.target,0)+sel("enabled",["true","false"],r.enabled),"Set relay route",{id:r.id})+request({type:"relayEnable",id:r.id,enabled:!r.enabled},r.enabled?"Disable relay":"Enable relay")+request({type:"relayCancel",id:r.id},"Cancel transfer")+request({type:"relayTarget",id:r.id},"Select relay for expansion")+goLink("expandRelay","Expand selected relay")+(r.expansion&&api.titanStatus(v).lots.some(l=>l.remaining===l.mass&&l.mass<=r.expansion.cost.material)?form("expandRelayWithStructure",'<label>Intact framework <select name="lotId">'+api.titanStatus(v).lots.filter(l=>l.remaining===l.mass&&l.mass<=r.expansion.cost.material).map(l=>'<option value="'+l.id+'">Structure #'+l.id+' · '+num(l.mass)+' remains; save '+num(l.mass)+' material</option>').join("")+'</select></label><p>One paid expansion; normal capacity increase. Framework consumed on completion.</p>',"Review framework expansion",{id:r.id}):""))}}
 if(which==="salvage"){for(const a of api.salvageStatus(v).assets){const left=a.bound-a.recovered;if(left)h+=section(a.method+" asset #"+a.assetId,'<p>'+left+' recoverable of '+a.bound+' · cost ceil(quantity / 4) mana · duration 2s + 1s per material.</p>'+form("salvageArchitecture",field("quantity",1,1,left),"Recover material",{id:a.assetId}))}if(!h)h="<p>No recoverable retired development material.</p>"}
 if(which==="recovery"){const z=api.technicalStatus(v);h+=section("Collector recovery",recoverySummary())+section("Representation and persistence",'<p>'+esc(z.population.mode)+' · '+num(z.population.represented)+' forms · '+(z.population.individualLimit===null?"no arbitrary population cap":z.population.individualLimit+" individual representation limit")+'</p><p>'+esc(z.persistence)+'</p><p>Commands '+num(z.journalCommands)+' · events '+num(z.diagnosticEvents)+' · safe integer '+num(z.safeInteger)+'. Time/event partitions remain bounded by implementation.</p>')}
 return h}
 let policyPage="proofs";function openPolicies(which){policyPage=which;$("policy-error").textContent="";$("policy-content").innerHTML='<div class="controls">'+["proofs","production","equipment","logistics","salvage","recovery"].map(x=>openPolicy(x,x==="proofs"?"construction":x)).join("")+'</div>'+policyHtml(which);if(!$("policies").open)$("policies").showModal()}
 function updatePolicies(){if($("policies").open)openPolicies(policyPage)}
 function policyRequest(f){if(f.dataset.policyForm==="thermalAllocation")return allocationRequest(f);const d=new FormData(f),get=k=>d.get(k),n=k=>Number(get(k)),nullable=k=>get(k)===""?null:n(k),kind=f.dataset.kind,id=Number(f.dataset.id),type=f.dataset.policyForm;
 if(type==="productionPolicy"){const resource={collector:"remains",refiner:"material",channeler:"mana"}[kind],inputs={};for(const k of Object.keys(v.stock))if(n("reserve-"+k)>0)inputs[k]=n("reserve-"+k);return {type,kind,output:get("band")==="on"?{resource,low:n("low"),high:n("high")}:null,inputs}}
 if(type==="inheritancePolicy")return {type,kind,generation:get("mode")==="default"?null:n("generation")};if(type==="bindingAssemblyBatch")return {type,batch:n("batch")};if(type==="patientProcess")return {type,kind,batch:n("batch"),feed:n("batch")===1?"raw":get("feed")};if(type==="expandRelayWithStructure"){const r={type,id,lotId:n("lotId")},q=api.relayFrameworkQuote(v,id,r.lotId);if(!q.ready)throw Error(q.missing.join(" · "));return r}if(type==="relayRoute")return {type,id,kind:get("kind"),resource:get("resource"),direction:get("direction"),target:n("target"),enabled:get("enabled")==="true"};if(type==="circulationRoute")return {type,kind:get("kind"),resource:get("resource"),direction:get("direction"),mode:get("mode"),target:n("target")};if(type==="salvageArchitecture")return {type,assetId:id,quantity:n("quantity")};if(type==="combustionFuel")return {type,resource:get("resource")};if(type==="chamberPolicy")return {type,mode:get("mode"),target:n("target")};if(type==="chamberRoute")return {type,operation:get("operation"),materialTarget:nullable("materialTarget")};if(type==="chamberLaneCharge")return {type,charge:nullable("charge")};if(type==="chamberReserve")return {type,quantity:n("quantity")};if(type==="pressureCharge")return {type,charge:n("charge")};if(type==="compressionBatch")return {type,batch:n("batch")};if(type==="empowerMode")return {type,mode:get("mode")};if(type==="stationOrder")return {type,op:get("op"),count:n("count"),priority:get("priority"),payment:get("payment")};throw Error("Unknown policy")}

 const workshopDestinations = ["Work", "Discoveries", "Develop"];
 const receiverAction = "trialConductionThermal";
 const investmentNames = {forge:"Construct refiner", empower:"Empower a refiner", developTransmutation:"Shared Thermal refinement"};
 let workshopPage = "Work", receiverOpen = false, investmentOpen = null, review = null;
 let workshopReturn = null, investmentConfig = null;
 let receiverTargets = [], receiverCharge = 6, returnFocus = null, workshopNotice = "";
 const receiverInputDrafts=new Map();
 function workshopDestination(card) {
  if (card.trial || card.thermal || card.proof || card.result ||
      card.category === "Discover" || card.id === "ledger" || card.id.startsWith("trial")) return "Discoveries";
  if (["draw","recover","refine","embody","assembly","thermal-allocation","idleDefault"].includes(card.id)) return "Work";
  return "Develop";
 }
 function workshopButton(action, label) {
  return '<button data-workshop="'+esc(action)+'">'+esc(label)+'</button>';
 }
 function showWorkshop(page, focus) {
  investmentConfig = null;
  workshopPage = page;
  receiverOpen = page === "Discoveries" && choice === receiverAction;
  investmentOpen = null;
  review = null;
  workshopNotice = "";
  render();
  if (focus) $("workshop-heading")?.focus();
  persist();
 }
 function workshopResources() {
  const keys = ["mana","remains"];
  if (v.discoveries.imprintRefine || v.stock.material) keys.push("material");
  return keys;
 }
 function workshopLane(kind, op, label, terminal) {
  const status = api.status(v, op);
  if (!status.visible) return "";
  const state = api.workerStatus(v, kind);
  const worker = v.workers.find(w => w.kind === kind);
  const cycle = worker && quoteRate(worker);
  return '<section class="workshop-lane"><h3>'+esc(label)+'</h3><p>'+num(state.active)+' active / '+num(state.total)+' installed</p>'+
   (state.reason ? '<p class="lane-reason">'+esc(state.reason)+'</p>' : state.total ? '<p>Working</p>' : '<p>None installed</p>')+
   (cycle ? '<p>Sample member #'+num(worker.firstMember)+' · '+esc(money(cycle.cost))+' → '+esc(money(cycle.out))+
    ' per '+esc(seconds(cycle.seconds * 1000))+' cycle</p>' : '')+measuredRoleFlow(kind)+
   goLink(op, terminal)+
   (kind === "channeler" && v.activeTraits.imprintChannel==="Thermal" && worker ? '<p>Mode: '+esc(api.thermalChannelMode(v,worker))+' (sample member)</p><details data-disclosure="channeler-modes"><summary>Firing modes and cohorts</summary>'+thermalFiringControl()+'</details>' : '')+
   (kind === "refiner" && v.activeTraits.imprintRefine==="Thermal" ? '<details data-disclosure="refiner-lane-details"><summary>Other improvements and optional reactions</summary>'+workshopButton("prepare-refiners","Compare refiner investments")+goLink("thermal-allocation","React and allocate")+'</details>' : '')+'</section>';
 }
 function receiverAvailable() {
  return v.activeTraits.imprintRefine && (api.status(v, receiverAction).visible ||
   v.activeTraits.imprintChannel === "Thermal" || api.lichJob(v)?.op === receiverAction);
 }
 function workshopWork() {
  const draw = api.status(v,"draw"), improve = api.status(v,"deepenDraw");
  const receiver = receiverAvailable() ? api.receiverInstrument(v) : null;
  const q = receiver?.quote, blockers = receiver ? receiverBlockers(receiver) : [];
  const upgrade = improve.productiveInvestment, drawSeconds = api.durations.draw / 1000;
  const drawRates = upgrade ? '<p>'+rate(upgrade.current/drawSeconds)+' → '+rate(upgrade.next/drawSeconds)+
   ' mana/s while drawing · '+esc(money(improve.cost))+' · '+esc(seconds(upgrade.duration))+' lich occupation</p>' : '';
  const goal = receiver ? '<section class="workshop-goal"><h3>Conduction receiver</h3><p>Unlock independent mana production. Refiners supply the direct reaction feed.</p>'+
   (q?.receiver ? analogDial(q.receiver.delivered,q.receiver.load,receiver.kind==="settled"?"Settled delivery":receiver.kind==="committed"?"Committed contractual delivery":"Reference capacity",true)+'<p>'+esc(receiver.kind === "settled" ? "Settled delivery" : receiver.kind === "committed" ? "Committed contract" : "Reference capacity")+
    ' · '+num(q.internallyRefined)+' / '+num(BigInt(q.feedRequired))+' Mat per reaction</p>' : '')+
   (blockers.length ? '<p>'+esc(blockers.join(" · "))+'</p>' : '')+
   workshopButton("prepare",receiver.kind === "settled" ? "Receiver result" : receiver.kind === "committed" ? "View contract" : "Prepare")+'</section>' : '<section class="workshop-goal"><h3>Known inquiries</h3>'+
   workshopButton("page:Discoveries","Discoveries")+'</section>';
  return '<div class="workshop-work"><section class="workshop-personal"><h3>Personal work</h3>'+
   actionButton(draw)+actionButton(api.status(v,"recover"))+
   (api.status(v,"refine").visible ? actionButton(api.status(v,"refine")) : '')+
   (improve.visible ? goLink("deepenDraw","Improve Draw")+drawRates : '')+'</section>'+goal+
   '<div class="workshop-lanes">'+(api.workerStatus(v,"channeler").total?workshopLane("channeler","createChanneler","Generate mana","Construct channeler"):"")+workshopLane("collector","animate","Collect remains","Construct collector")+
   workshopLane("refiner","forge","Refine material","Construct refiner")+
   (!api.workerStatus(v,"channeler").total?workshopLane("channeler","createChanneler","Generate mana","Construct channeler"):"")+
   workshopLane("assembler","createAssembler","Independent construction","Construct assembler")+'</div></div>';
 }
 // Fixed ratio scale from zero to twice the target, with exact overshoot retained.
 function analogDial(value,target,label,compact=false,format=num) {
  const fraction=Math.max(0,Math.min(2,value/target)),angle=-90+90*fraction;
  const exact=format(value)+" / "+format(target),extra=value>target?" · "+format(value-target)+" above target":"";
  return '<figure class="analog-dial '+(compact?'compact-dial':'')+'"><svg viewBox="0 0 220 125" role="img" aria-label="'+esc(label+' · '+exact+extra)+'"><path d="M20 105 A90 90 0 0 1 110 15" fill="none" stroke="#b88d58" stroke-width="9"/><path d="M110 15 A90 90 0 0 1 200 105" fill="none" stroke="#76b59b" stroke-width="9"/><g stroke="currentColor" stroke-width="1.5"><path d="M20 105H32 M110 10V28 M188 105H200"/><path d="M46 41l9 9 M174 41l-9 9"/></g><g transform="rotate('+angle+' 110 105)" class="analog-needle"><path d="M107 105 L110 29 L113 105Z" fill="#f4d698"/><circle cx="110" cy="105" r="5" fill="#f4d698"/></g><g fill="currentColor" font-size="10" text-anchor="middle"><text x="19" y="120">0</text><text x="110" y="9">target</text><text x="199" y="120">2×</text></g></svg><figcaption>'+esc(exact+extra+(fraction===2&&value>target*2?" · beyond scale":""))+'</figcaption></figure>';
 }
 function measurement(label, value) {
  return '<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>';
 }
 const attributionLabels={work:"Productive work / operating fuel",conversion:"Conversion / experiments",capital:"Capital investment",research:"Research",recovery:"Dismantle / reclamation",transfer:"Transfer service fuel",other:"Other recorded settlement"};
 const attributionNames={collect:"Gather remains",channel:"Generate mana",assemble:"Assemble forms",familyResearch:"Family research",relay:"Relay service",workforceOrder:"Workforce order",repurposeForm:"Repurpose form",reclaimForm:"Reclaim form",discardForm:"Discard form",depowerForm:"Depower form",retireInfrastructure:"Retire equipment",unknown:"Unclassified action"};
 function observedAmount(n,k){
  const a=n<0n?-n:n,f=a%1000000n;
  return (n<0n?"−":"")+num(a/1000000n)+(f?"."+String(f).padStart(6,"0").replace(/0+$/,""):"")+" "+(k==="cinder"?"Cinder":k);
 }
 function observedRate(n,k,elapsed){
  if(!elapsed)return "";
  const numerator=n*1000n,denominator=BigInt(elapsed);
  return (numerator%denominator?"≈":"")+observedAmount(numerator/denominator,k)+"/s";
 }
 function observedSigned(n,k,elapsed){
  const sign=n>0n?"+":"";
  return sign+observedAmount(n,k)+(elapsed?" · "+sign+observedRate(n,k,elapsed):"");
 }
 function observedAction(row){return attributionNames[row.op]??name(row.op)}
 function observedSpan(report){
  return report.elapsed?"Observed "+rate(report.elapsed/1000)+" s (simulation "+rate(report.start/1000)+"–"+rate(report.end/1000)+" s)":"Zero elapsed: amounts since baseline, no rate";
 }
 function resourceReadings(k,report,detailed=false){
  const total=report.totals?.[k],residual=report.residual[k];
  const heading='<section class="causal-observation"><h3>Actual sources and sinks</h3><p>'+esc(observedSpan(report))+'</p><p class="ui-note">'+esc(report.reason)+(report.evicted?" · older history excluded":"")+'. No retroactive history.</p>';
  if(!total)return heading+'<p class="risk">Independent counter baseline unavailable; actual rates unknown.</p></section>';
  const format=n=>observedAmount(n,k),signed=n=>observedSigned(n,k,report.elapsed);
  const net=total.produced-total.spent-total.lost;
  const rows=report.rows.filter(row=>{const q=row.resources[k];return q&&(q.produced||q.spent||q.lost||row.op==="trialConductionThermal"&&row.count)});
  const groups=Object.entries(attributionLabels).map(([category,label])=>{
   const relevant=rows.filter(r=>r.kind===category);if(!relevant.length)return "";
   return '<section class="causal-category"><h4>'+esc(label)+'</h4>'+relevant.map(r=>{
    const q=r.resources[k],label=r.role+" · "+observedAction(r)+(r.op==="trialConductionThermal"&&r.kind==="capital"?" (conduit principal)":"");
    return '<div class="causal-row" data-flow-role="'+esc(r.role)+'" data-flow-op="'+esc(r.op)+'" data-flow-category="'+esc(r.kind)+'"><b>'+esc(label)+'</b>'+
     (q.produced?'<span class="flow-source">'+esc(signed(q.produced))+'</span>':"")+
     (q.spent?'<span class="flow-sink">'+esc(signed(-q.spent))+'</span>':"")+
     (q.lost?'<span class="flow-loss">Lost '+esc(signed(-q.lost))+'</span>':"")+
     (!q.produced&&!q.spent&&!q.lost?'<span>'+esc(format(0n))+'</span>':"")+
     '<small>'+(r.count?num(r.count)+' settled unit(s) · ':"")+(r.memberMs?num(r.memberMs/1000n)+(r.memberMs%1000n?"."+String(r.memberMs%1000n).padStart(3,"0").replace(/0+$/,""):"")+' funded member-seconds · ':"")+'actual observed amounts</small></div>';
   }).join("")+'</section>';
  }).join("");
  const uncovered=Object.values(residual).some(n=>n!==0n),uncategorized=rows.some(r=>r.op==="unknown"||r.kind==="other"||r.role==="other");
  const status=report.fault?"Observation fault: "+report.fault:uncovered?"Unreconciled amounts — attribution incomplete.":uncategorized?"Some actions have unclassified provenance.":"Recorded gross directions and stock reconcile for this window.";
  const receiver=rows.filter(r=>r.op==="trialConductionThermal").reduce((a,r)=>({produced:a.produced+r.resources[k].produced,spent:a.spent+r.resources[k].spent,count:a.count+r.count}),{produced:0n,spent:0n,count:0n});
  const gross='<dl class="instrument-data">'+measurement("Gross produced",format(total.produced))+measurement("Gross spent",format(total.spent))+
   measurement("Gross lost",format(total.lost))+measurement("Net recorded",format(net))+measurement("Stock change",format(total.stock))+
   (receiver.count&&k==="mana"?measurement("Receiver stock surplus",format(receiver.produced)):"")+
   (receiver.count?measurement("Receiver gross payment",format(receiver.spent)):"")+
   measurement("Unattributed production",format(residual.produced))+measurement("Unattributed spending",format(residual.spent))+
   measurement("Unattributed loss",format(residual.lost))+measurement("Stock reconciliation residual",format(residual.stock))+'</dl>';
  const recent=detailed?'<details data-disclosure="flow-paid-terms" open><summary>Recent actual paid terms (bounded records)</summary>'+
   report.details.filter(d=>d.resources[k]&&(d.resources[k].produced||d.resources[k].spent||d.resources[k].lost)).slice().reverse().map(d=>{
    const x=d.resources[k],q=d.quote,m=d.frozen?.modifiers;
    const terms=q?.cost&&q?.out?money(q.cost)+" → "+money(q.out)+" · "+rate(q.duration/1000)+"s · "+(q.count??1)+" quoted unit(s)"+(q.outputDelay?" · output delay "+rate(q.outputDelay/1000)+"s":""):q?.family?"Family "+q.family:q?.direction?"Relay "+q.direction+" · "+q.quantity+" units · "+q.fuel+" remains fuel":"Frozen details unavailable";
    const special=(q?.chamber?" · chamber "+(q.chamber.burn?"combustion: "+q.chamber.burn.quantity+" "+q.chamber.burn.resource+" → "+q.chamber.burn.cinder+" Cinder; retrofit level "+q.chamber.burn.retrofitLevel:"working charge "+q.chamber.charge+"; fuel "+q.chamber.fuel+" crystal(s)"):"")+(q?.cinderCost?" · "+q.cinderCost+" Cinder paid":"")+(q?.level!=null?" · development "+q.level+" → "+q.nextLevel:"")+(q?.investment?" · investment "+q.investment.level+" → "+q.investment.nextLevel:"")+(q?.pulse?" · pulse power "+q.pulse.power+" · internal substrate feed "+q.pulse.feed:"")+(q?.affected?" · "+q.affected+" affected forms ("+q.workforceMode+")":"");
    const reaction=q?.reaction?" · "+(q.participantCount??"?")+" selected forms · "+(q.internalFeed??"?")+" internal material · "+q.reaction.burnMana+" internal mana burned"+(q.receiverLoad!=null?" · "+q.receiverLoad+" receiver load · "+q.stockSurplus+" stock surplus":"")+" · "+q.reaction.cinder+" Cinder (separate ledger)":"";
    const modifiers=m?(m.role?m.role+" #"+m.member+" · power "+m.power+" · mastery "+m.mastery+" · lineage "+m.generation+" · inherited practice "+m.inheritedPractice+" · shared level "+m.sharedLevel+" · "+(m.retainedMethod??"neutral")+(m.firing?" · "+m.firing:"")+" · base "+money(m.base.cost)+" → "+money(m.base.out):"Personal Draw level "+m.personalDraw+" · Recovery "+m.personalRecovery+" · refinement "+(m.retainedRefinement??"neutral")+" level "+m.refinementLevel)+" · excavation "+m.excavation+" / tooling "+m.excavationTools+" · research "+(Object.entries(m.research).filter(([,on])=>on).map(([f])=>f).join(", ")||"none")+(m.energyMode?" · energy "+m.energyMode:""):"Admission modifiers not retained; quoted job terms remain actual.";
    return '<div class="causal-detail"><b>'+esc(d.role+" · "+observedAction(d))+'</b> · '+esc(rate(d.at/1000)+" s · record "+d.sequence)+
     '<p>'+esc((x.produced?signed(x.produced):"")+(x.produced&&x.spent?" / ":"")+(x.spent?signed(-x.spent):"")+(x.lost?" / lost "+format(x.lost):""))+'</p>'+
     '<p>Actual '+(d.from!=null?esc(rate(d.from/1000)+"–"+rate(d.to/1000)+" s funded interval") :d.count?num(d.count)+" settled unit(s)":"Component of the same settlement")+'</p><p>Frozen job terms: '+esc(terms+reaction+special)+'</p><small>'+esc(modifiers)+'</small></div>';
   }).join("")+'<p class="ui-note">Recent records are capped; aggregate rows include all retained activity. Admission factors unavailable for jobs already running at load or evicted from the bounded metadata cache. Internal reaction feed and allocated transfers are not extra stock.</p></details>':"";
  return heading+'<p class="'+(report.fault||uncovered||uncategorized?"risk":"ui-note")+'">'+esc(status)+'</p>'+
   '<p><b>Net '+esc(signed(net))+'</b></p>'+(groups||'<p>No recorded source or sink in this interval.</p>')+
   (detailed?gross:'<details data-disclosure="flow-gross"><summary>Gross totals and reconciliation</summary>'+gross+'</details>')+
   recent+'<p class="ui-note">Scope: exact observed payment paths; full causal verification is bounded to early Thermal. Outside-scope or unmatched amounts remain explicit. Local allocation is not a second payment.</p></section>';
 }
 function resourceProjections(k,f){
  if(k==="cinder")return '<p class="ui-note">Cinder is produced and spent by actual combustion/development. No general-stock rate forecast.</p>';
  const p=f.possible[k],c=f.committed[k];
  const fmt=q=>"Input "+rate(q.input)+" "+k+"/s · output "+rate(q.output)+" "+k+"/s";
  const samples=["collector","refiner","channeler"].map(role=>{
   const w=v.workers.find(w=>w.kind===role);if(!w)return "";
   const base=api.production(w),effective=api.production(w,v),stage={refiner:"imprintRefine",channeler:"imprintChannel"}[role];
   return '<p><b>'+esc(role+" sample #"+w.firstMember)+'</b> · '+esc("power "+w.power+" · mastery "+w.mastery+" · lineage "+w.generation+" · inherited practice "+(w.inheritedPractice??0)+(stage?" · "+(v.activeTraits[stage]??"neutral")+" shared level "+api.developmentLevel(v,stage):"")+(role==="channeler"?" · "+api.thermalChannelMode(v,w):""))+
    '<br>Base '+esc(money(base.cost)+" → "+money(base.out))+'<br>Current effective '+esc(money(effective.cost)+" → "+money(effective.out)+" per "+rate((effective.duration??api.durations[api.kinds[role]])/1000)+"s")+'</p>';
  }).join("");
  const personal=api.status(v,"deepenDraw").productiveInvestment,recovery=api.status(v,"deepenRecovery").productiveInvestment,excavation=api.status(v,"developExcavation").productiveInvestment,tooling=api.status(v,"developExcavationTools").productiveInvestment,research=api.familyResearchStatus(v).filter(x=>x.active).map(x=>x.title).join(", ");
  return '<section class="causal-projections"><h3>Conditional and committed — not actual</h3><p>Installed producers at full operation: '+esc(fmt(p))+'</p><p>Committed job cycle average: '+esc(fmt(c))+'</p><p class="ui-note">Possible ignores suspension, shortages, construction and optional apparatus. Committed jobs can be interrupted or fail; averages are not release timing.</p>'+
   '<details data-disclosure="flow-current-modifiers"><summary>Current effective modifiers (not historical)</summary><p>Current personal Draw '+esc(personal?("level "+personal.level+" · "+personal.current+" mana per Draw cycle"):"not available before embodiment")+" · Recovery "+esc(recovery?("level "+recovery.level+" · "+recovery.current+" remains per cycle"):"not available")+" · excavation level "+esc(excavation?.level??0)+" · tooling level "+esc(tooling?.level??0)+" · paid productive research "+esc(research||"none")+'</p>'+samples+'<p>These are current sample terms, not a retrospective decomposition of interacting modifiers. See individual work and equipment controls for all available configurations.</p></details></section>';
 }
 function measuredRoleFlow(kind){
  const report=observation.read();if(!report.totals)return "";
  const rows=report.rows.filter(r=>r.role===kind&&r.kind==="work"),totals={};
  for(const r of rows)for(const [k,x] of Object.entries(r.resources)){
   const t=totals[k]??={produced:0n,spent:0n,lost:0n};t.produced+=x.produced;t.spent+=x.spent;t.lost+=x.lost;
  }
  const pieces=Object.entries(totals).flatMap(([k,x])=>[...(x.produced?[observedSigned(x.produced,k,report.elapsed)]:[]),...(x.spent?[observedSigned(-x.spent,k,report.elapsed)]:[]),...(x.lost?["Lost "+observedSigned(-x.lost,k,report.elapsed)]:[])]);
  return pieces.length?'<p class="role-measured">Actual · '+esc(rate(report.elapsed/1000)+" s · "+pieces.join(" / "))+'</p>':"";
 }
 function receiverBlockers(instrument) {
  const feedback = instrument.missing.filter(x => !x.startsWith("Receiver underprepared:"));
  const q = instrument.quote;
  if (q?.receiver && ["reference","selected"].includes(instrument.kind)) {
   if (!q.receiver.sourceAsset) feedback.push("Retain a refinement architecture");
   if (q.receiver.delivered < q.receiver.load) feedback.push("Delivery below receiver load");
   if (q.receiver.release > q.releaseLimit) feedback.push("Release exceeds "+num(q.releaseLimit)+" ms");
   if (q.directAfterInput <= 0) feedback.push("Useful direct energy after input must be positive");
   if (instrument.kind === "reference") feedback.push("Select participants before commissioning");
   if (instrument.suspended.length) feedback.push("Suspended members: "+instrument.suspended.join(", "));
  }
  return feedback;
 }
 function receiverReadings(q,kind) {
  const r = q.receiver, charge = q.requestedCharge;
  return '<dl class="instrument-data">'+
   measurement("Direct feed / required at requested charge",num(q.internallyRefined)+" / "+num(BigInt(q.feedRequired))+" Mat per reaction")+
   measurement("Synchronized feed period",seconds(q.reaction.feedDuration))+
   measurement("Working charge",charge+" requested · "+num(q.reaction.internalCrystal)+" effective")+
   measurement("Release",num(r.release)+" / "+num(q.releaseLimit)+" ms")+
   measurement("Useful direct energy after input",num(q.directAfterInput ?? r.delivered-(q.cost.mana??0))+" mana")+
   measurement(kind==="settled"?"Actual receiver-only stock change":"Conditional receiver-only stock change",num(q.stockManaChange ?? q.netMana)+" mana")+
   measurement(kind==="settled"?"Actual gross payment":"Gross payment due on settlement",money(q.cost))+
   measurement("Conduit physical principal",money(r.conduitPhysical))+
   measurement("Ignition",money(r.ignition))+measurement("Direct feed inputs",money(r.feedCost))+
   '</dl>';
 }
 // Invalid drafts are separate from the last explicitly valid quote.
 function receiverField(x){return x?.id==="receiver-charge"||!!x?.dataset.receiverMember}
 function receiverFieldKey(x){return x.id==="receiver-charge"?"charge":[x.dataset.receiverMember,x.dataset.first,x.dataset.cohort].join(":")}
 function receiverMemberKey(w){return [w.id,w.firstMember,w.cohortCount].join(":")}
 function receiverFieldValue(x){
  return x.id==="receiver-charge"?receiverCharge:receiverTargets.find(t=>receiverMemberKey(t)===receiverFieldKey(x))?.count??0;
 }
 function receiverFieldProblem(x){
  const n=x.valueAsNumber, charge=x.id==="receiver-charge";
  if(charge)return x.value===""||x.validity.badInput||!Number.isSafeInteger(n)||n<1?"Working charge: enter a positive whole number.":"";
  const w=api.trialOptions(v,receiverAction).find(w=>receiverMemberKey(w)===receiverFieldKey(x));
  const label="Refiner #"+x.dataset.first+" (cohort "+x.dataset.receiverMember+")";
  if(!w||x.disabled)return label+": interval no longer available; clear the selection or explicitly revert the edit.";
  return x.value===""||x.validity.badInput||!Number.isSafeInteger(n)||n<0||n>w.maximum?
    label+": enter a whole count from 0 to "+num(w.maximum)+".":"";
 }
 function receiverInputEdit(x){
  // Input fires before change/blur, so unfinished edits disarm immediately.
  if(review)workshopNotice="Quote changed. Review the updated terms before confirming.";
  review=null;
  const k=receiverFieldKey(x),problem=receiverFieldProblem(x);
  if(problem)receiverInputDrafts.set(k,{value:x.value,reason:problem});
  else{
   receiverInputDrafts.delete(k);
   const n=x.valueAsNumber;
   if(k==="charge")receiverCharge=n;
   else{
    const member=Number(x.dataset.receiverMember),target={id:member,firstMember:Number(x.dataset.first),cohortCount:Number(x.dataset.cohort),count:n};
    const ix=receiverTargets.findIndex(t=>t.id===member);
    if(ix<0){if(n)receiverTargets.push(target)}
    else if(n)receiverTargets[ix]=target;
    else receiverTargets.splice(ix,1);
   }
  }
  render();
 }
 function receiverInputsValid(){
  // Recheck the actual DOM too, including changes with no dispatched event.
  for(const x of document.querySelectorAll("#workshop #receiver-charge,#workshop [data-receiver-member]")){
   const k=receiverFieldKey(x),problem=receiverFieldProblem(x);
   if(problem||x.valueAsNumber!==receiverFieldValue(x)){
    receiverInputDrafts.set(k,{value:x.value,reason:problem||"Displayed input differs from the last valid quote. Edit it explicitly or revert inputs."});
   }
  }
  return receiverInputDrafts.size===0;
 }
 function receiverDraftAttrs(k,value){
  const d=receiverInputDrafts.get(k);
  return ' required step="1" value="'+esc(d?.value??value)+'"'+(d?' aria-invalid="true" aria-describedby="receiver-input-errors"':"");
 }
 function receiverInputNotice(){
  return receiverInputDrafts.size?'<div id="receiver-input-errors" class="risk" role="alert"><p>Unresolved receiver input. Figures reflect the last valid configuration, not these edits. Review and confirmation are unavailable.</p><ul>'+
   [...receiverInputDrafts.values()].map(d=>'<li>'+esc(d.reason)+'</li>').join("")+'</ul>'+workshopButton("revert-inputs","Revert invalid edits to last valid inputs")+'</div>':"";
 }
 function receiverPanel() {
  const target = receiverTargets.length ? receiverTargets : null;
  const instrument = api.receiverInstrument(v, target, receiverCharge);
  const q = instrument.quote;
  const labels = {reference:"Reference capacity", selected:"Selected quote", committed:"Committed contract",
   settled:"Settled delivery", empty:"No refiners installed", locked:"No available participants",
   invalid:"Unavailable quote", unselected:"No participants selected", unavailable:"No retained refinement", undiscovered:"Inquiry unavailable"};
  const feedback = receiverBlockers(instrument);
  const editable = !["committed","settled","undiscovered"].includes(instrument.kind);
  const members = (instrument.options ?? []).map(w => {
   const n = receiverTargets.find(t => t.id === w.id && t.firstMember === w.firstMember && t.cohortCount === w.cohortCount)?.count ?? 0;
   return '<label>Refiner #'+num(w.firstMember)+' <input type="number" min="0" max="'+w.maximum+'"'+receiverDraftAttrs(receiverMemberKey(w),n)+
    ' data-receiver-member="'+w.id+'" data-first="'+w.firstMember+'" data-cohort="'+w.cohortCount+'"></label>';
  }).join("");
  const stale=receiverTargets.filter(t=>!(instrument.options??[]).some(w=>w.id===t.id&&w.firstMember===t.firstMember&&w.cohortCount===t.cohortCount&&t.count<=w.maximum));
  const staleText=editable&&stale.length?'<p class="risk">Stale selected intervals (not substituted): '+esc(stale.map(t=>"#"+t.firstMember+"–"+(t.firstMember+t.cohortCount-1)+"; selected "+t.count+"; cohort "+t.id).join(" · "))+'</p>':'';
  const r = q?.receiver;
  const data = r ? '<p class="receiver-value">'+num(r.delivered)+' / '+num(r.load)+' mana'+
   (r.delivered > r.load ? ' · '+num(r.delivered-r.load)+' above load' : '')+'</p>'+
   analogDial(r.delivered,r.load,labels[instrument.kind]+" · energy against receiver load")+
   '<p>Direct feed '+num(q.internallyRefined)+' / '+num(BigInt(q.feedRequired))+' Mat per reaction at requested charge · release '+num(r.release)+' / '+num(q.releaseLimit)+' ms.</p>'+
   '<p>Useful direct energy after input: '+num(q.directAfterInput)+' mana · gross '+esc(money(q.cost))+' · '+(instrument.kind==="settled"?"actual":"conditional")+' stock net '+num(q.stockManaChange)+' mana.</p>'+
   '<details data-disclosure="receiver-terms"><summary>Charge, payment and reaction terms</summary>'+receiverReadings(q,instrument.kind)+'</details>' :
   '<p>Required delivery: '+num(api.thermalReceiverCore+(v.discoveries.conduit?0:api.thermalConduit.mana))+' mana. No valid delivery estimate.</p>';
  let phase = '';
  if (instrument.kind === "committed") {
   const feedEnd = instrument.start + q.reaction.feedDuration;
   phase = '<p>'+esc(instrument.now < feedEnd ? "Feeding · "+seconds(feedEnd-instrument.now) :
    "Releasing · "+seconds(instrument.due-instrument.now))+' · Payment due at settlement</p>';
  }
  const roster = (instrument.parts ?? instrument.participants ?? q?.parts ?? []).map(x => "#"+x.firstMember+" × "+x.count).join(", ");
  const interruptions = instrument.interruptions?.map(x => "#"+x.member+" "+name(x.op)+" × "+x.count).join(", ");
  return '<section class="receiver-instrument"><h3>Conduction receiver</h3><p>Unlock independent mana production. Refine material directly into reaction feed.</p>'+
   '<h4>'+esc(labels[instrument.kind] ?? instrument.kind)+'</h4>'+data+phase+
   (roster ? '<p>'+esc(instrument.kind==="reference"?"Suggested bounded roster (not installed maximum)":instrument.kind==="committed"?"Locked roster":"Selected/recorded roster")+' · '+esc(roster)+'</p>' : '')+staleText+
   (interruptions ? '<p>Unpaid member work interrupted on commission · '+esc(interruptions)+'</p>' : '')+
   (instrument.lichInterruption ? '<p>Commission replaces lich work · '+esc(name(instrument.lichInterruption.op))+'</p>' : '')+
   (instrument.lastAttempt ? '<p>Last attempt '+esc(instrument.lastAttempt.type === "failed" ? "failed" : "cancelled")+
    ' · '+esc(instrument.lastAttempt.reason)+' · no receiver settlement: no receiver payment or stock surplus recorded. Current quote is separate.</p>' : '')+
   (feedback.length ? '<ul id="receiver-blockers" tabindex="0">'+feedback.map(x => '<li>'+esc(x)+'</li>').join("")+'</ul>' : instrument.ready&&!receiverInputDrafts.size ? '<p class="state ready">Qualified and admissible at current gross funding.</p>' : '')+
   (editable ? '<details data-disclosure="receiver-participants"><summary>Participants and working charge</summary>'+
    '<label>Requested working charge <input id="receiver-charge" type="number" min="1"'+receiverDraftAttrs("charge",receiverCharge)+'></label>'+
    members+workshopButton("clear-roster","Clear selection")+'</details>'+receiverInputNotice()+
    '<button data-workshop="review:receiver" '+(receiverInputDrafts.size?'aria-describedby="receiver-input-errors" ':feedback.length?'aria-describedby="receiver-blockers" ':"")+(instrument.ready&&!broken&&!receiverInputDrafts.size?"":"disabled")+
     '>Review commission</button>' : '')+
   '<div class="workshop-actions">'+Object.entries(investmentNames).map(([op,label])=>workshopButton("investment:"+op,label)).join("")+'</div>'+
   workshopButton("back-work","Back to Work")+'</section>';
 }
 function workshopInvestment() {
  const p = api.receiverInvestment(v, investmentOpen, receiverTargets.length ? receiverTargets : null, receiverCharge);
  const pair = (before, after, unit) => (before == null ? "No reference capacity" : num(before)+" "+unit)+" → "+num(after)+" "+unit;
  const recurring = entries => entries.map(x => '<li>'+esc(String(x.member).startsWith("Additional") ? x.member : "Member #"+x.member)+
   ' × '+num(x.count)+' · '+esc(money(x.input))+' → '+esc(money(x.output))+' per '+seconds(x.duration)+'</li>').join("");
  return '<section><h3>'+esc(investmentNames[investmentOpen])+'</h3>'+
   (p.after ? '<p>'+esc(p.comparisonKind==="separate"?"Separate current reference comparison; the historical receiver contract is unchanged.":p.comparisonKind==="selected"?"Selected comparison roster.":"Suggested bounded reference roster.")+' Conditional after payment and completion, at the same requested charge.</p><dl class="instrument-data">'+
    measurement("Direct feed",pair(p.before?.internallyRefined,p.after.internallyRefined,"Mat/reaction"))+
    measurement("Energy delivered",pair(p.before?.receiver.delivered,p.after.receiver.delivered,"mana"))+
    measurement("Effective charge",pair(p.before?.reaction.internalCrystal,p.after.reaction.internalCrystal,"charge"))+
    measurement("Paid investment",money(p.cost)+" · "+seconds(p.duration)+" lich occupation · "+p.mode)+
    measurement("Affected investment scope",p.affected.map(x => x.member+" × "+x.count+
      (x.generation != null ? " (generation "+x.generation+")" : "")).join(", "))+
    (p.pressure ? measurement("Pressure charge",num(p.pressure.charge)+" / "+num(p.pressure.capacity)) : "")+
    (p.lichInterruption ? measurement("Lich work replaced",name(p.lichInterruption.op)) : "")+
    (p.interruption ? measurement("Member work interrupted",name(p.interruption.op)) : "")+
    (p.levelBefore!=null?measurement("Shared level",num(p.levelBefore)+" → "+num(p.levelAfter)):"")+
    (p.powerBefore!=null?measurement("Target power",num(p.powerBefore)+" → "+num(p.powerAfter)):"")+
    '</dl><section class="investment-cycles"><h4>Recurring quoted production (comparison roster)</h4><p>Base production terms, not observed rates or pressure-modified scheduled work. Fuel is additional to the purchase.</p>'+
    '<h4>Current cycles</h4><ul>'+recurring(p.recurringBefore)+'</ul><h4>After completion</h4><ul>'+recurring(p.recurringAfter)+'</ul></section>' : '')+
   '<p id="investment-blocker" tabindex="0">'+esc(p.missing.join(" · "))+'</p>'+receiverInputNotice()+
   '<button data-workshop="review:investment" aria-describedby="'+(receiverInputDrafts.size?"receiver-input-errors":"investment-blocker")+'" '+(p.ready&&!broken&&!receiverInputDrafts.size?"":"disabled")+'>Review paid investment</button>'+
   (investmentOpen==="empower" ? '<p>Current target role: '+esc(v.modifyTarget.empower??"Any eligible")+' · policy: '+esc(api.empowermentPlan(v).mode)+' · energy: '+esc(v.compression.empowerMode)+'</p>'+workshopButton("configure:empower","Empowerment targets and modes") :
    investmentOpen==="developTransmutation"?workshopButton("configure:architecture-Thermal","Native / retrofit settings"):workshopButton("configure:forge","Other construction options"))+
   workshopButton("back-preview","Back")+'</section>';
 }
 function workshopReviewQuote(kind) {
  const roster = receiverTargets.length ? receiverTargets : null;
  return kind === "receiver" ? api.receiverInstrument(v,roster,receiverCharge) :
    api.receiverInvestment(v,investmentOpen,roster,receiverCharge);
 }
 function quoteIdentity(q) {
  return JSON.stringify({request:q.request,cost:q.cost,duration:q.duration,mode:q.mode,pressure:q.pressure,
   affected:q.affected,after:q.after,before:q.before,quote:q.quote,interruptions:q.interruptions,
   interruption:q.interruption,lichInterruption:q.lichInterruption,suspended:q.suspended});
 }
 function workshopAction(action) {
  const [verb, value] = action.split(":");
  if (verb === "page") {showWorkshop(value,true);return}
  if (verb === "configure") {
   investmentConfig={op:investmentOpen,page:workshopPage,receiver:receiverOpen,top:window.scrollY,action};
   investmentOpen=null;review=null;go(value);return;
  }
  if (verb === "return-config" && investmentConfig) {
   const previous=investmentConfig;investmentConfig=null;workshopPage=previous.page;receiverOpen=previous.receiver;
   investmentOpen=previous.op;review=null;render();window.scrollTo(0,previous.top);
   document.querySelector('[data-workshop="'+previous.action+'"]')?.focus({preventScroll:true});return;
  }
  if (verb === "prepare" || verb === "prepare-refiners") {investmentConfig=null;workshopReturn={action,top:window.scrollY};workshopPage="Discoveries";receiverOpen=true}
  if (verb === "investment") {returnFocus={action,top:window.scrollY};investmentOpen=value}
  if (verb === "clear-roster") {
   receiverTargets=[];review=null;
   for(const k of receiverInputDrafts.keys())if(k!=="charge")receiverInputDrafts.delete(k);
   for(const x of document.querySelectorAll("#workshop [data-receiver-member]"))x.value="0";
   delete rendered.workshop;workshopNotice="Selection cleared. Select participants and review again.";
  }
  if (verb === "revert-inputs") {
   receiverInputDrafts.clear();review=null;
   for(const x of document.querySelectorAll("#workshop #receiver-charge,#workshop [data-receiver-member]"))x.value=String(receiverFieldValue(x));
   delete rendered.workshop;workshopNotice="Invalid edits reverted to last valid inputs. Review again.";
  }
  if (verb === "back-work") {
   showWorkshop("Work",false);
   if (workshopReturn) window.scrollTo(0,workshopReturn.top);
   const source=document.querySelector('[data-workshop="'+(workshopReturn?.action??"prepare")+'"]');if(source?.closest("details"))source.closest("details").open=true;source?.focus({preventScroll:true});return;
  }
  if (verb === "back-preview") {investmentOpen=null;review=null}
  if (verb === "review") {
   review=null;
   if(!receiverInputsValid()){render();return}
   const q = workshopReviewQuote(value);
   if (q.ready) review={kind:value,identity:quoteIdentity(q),payment:money(q.cost??q.quote?.cost),duration:q.duration??q.quote?.duration};
   else workshopNotice=q.missing.join(" · ");
  }
  if (verb === "confirm" && review) {
   if(!receiverInputsValid()){review=null;render();return}
   const q = workshopReviewQuote(review.kind), identity=review.identity;
   review=null; // send() renders synchronously: do not validate a consumed review against the new contract.
   if (!q.ready || quoteIdentity(q)!==identity) workshopNotice="Quote changed. Review the updated terms before confirming.";
   else if (send(q.request)) {investmentOpen=null;workshopNotice="Action admitted"}
  }
  if (verb === "cancel-review") review=null;
  render();
  if (verb === "prepare" || verb === "prepare-refiners" || verb === "back-preview") persist();
  if (verb === "back-preview" && returnFocus) {
   window.scrollTo(0,returnFocus.top);
   [...document.querySelectorAll("[data-workshop]")].find(el=>el.dataset.workshop===returnFocus.action)?.focus({preventScroll:true});
  } else if (["prepare","prepare-refiners","investment","review","confirm"].includes(verb)) {
   (verb === "review" ? document.querySelector('[data-workshop="confirm"]') : $("workshop-heading"))?.focus();
  }
 }
 function renderWorkshop(intro, cardItem, entries) {
  const tabHtml = workshopDestinations.map(page => '<button data-workshop="page:'+page+'" aria-current="'+
   (workshopPage === page ? 'page' : 'false')+'">'+page+'</button>').join("");
  setHTML("tabs",intro?"":tabHtml);
  $("tabs").hidden=intro;
  $("workshop").hidden=intro;
  $("screen").hidden=true;
  if (intro) return;
  if(review) {
   const current=workshopReviewQuote(review.kind);
   if(!receiverInputsValid()||!current.ready||quoteIdentity(current)!==review.identity){review=null;workshopNotice="Quote changed. Review the updated terms before confirming."}
  }
  const relevant = entries.filter(c => workshopDestination(c) === workshopPage);
  const catalog = relevant.length ? '<details data-disclosure="workshop-catalog-'+workshopPage+'"'+(workshopPage==="Develop"?" open":"")+
   '><summary>'+esc(workshopPage==="Discoveries"?"Known inquiries":"Other "+workshopPage.toLowerCase()+" actions")+'</summary>'+
   '<div class="workshop-actions">'+relevant.map(c=>goLink(c.id,c.title)).join("")+'</div></details>' : '';
  const hasDetail = cardItem && workshopDestination(cardItem)===workshopPage &&
   (workshopPage!=="Work" || !["draw","recover","refine"].includes(choice));
  const body = investmentOpen ? workshopInvestment() : workshopPage==="Work" ? workshopWork() :
   workshopPage==="Discoveries" && (receiverOpen || cardItem?.id===receiverAction) ? receiverPanel() :
   hasDetail ? card(cardItem) : workshopPage==="Develop"?"<p>Choose a development or construction opportunity below.</p>":"<p>Choose an inquiry below to inspect its requirements and rewards.</p>";
  const detail = !investmentOpen && workshopPage==="Work" && hasDetail ? card(cardItem) : "";
  setHTML("workshop",'<h2 id="workshop-heading" tabindex="-1">'+esc(workshopPage)+'</h2>'+
   body+detail+(investmentConfig?(investmentConfig.op==="empower"?openPolicy("equipment","Energy and pressure modes"):"")+workshopButton("return-config","Return to same investment comparison"):"")+(investmentOpen?"":catalog)+
   (review ? '<section class="workshop-confirm"><p>Reviewed payment: '+esc(review.payment)+' · '+esc(seconds(review.duration))+' occupation. Confirm these unchanged terms.</p>'+
    workshopButton("confirm","Confirm paid action")+workshopButton("cancel-review","Cancel")+'</section>' : '')+
   '<p role="status">'+esc(workshopNotice)+'</p>');
 }
 function render(){const intro=!v.discoveries.embody||!sceneContinued&&!v.workers.length;$("game").classList.toggle("intro",intro);$("game").classList.toggle("tutorial-off",!tutorial&&v.phase!=="expansion");$("objective").hidden=!tutorial&&v.phase!=="expansion";$("tutorial-toggle").textContent=tutorial?"Tutorial: On":"Tutorial: Off";$("tutorial-toggle").setAttribute("aria-pressed",String(tutorial));$("awakening").hidden=!intro;$("phylactery-scene").hidden=!!v.discoveries.embody;$("vessel").hidden=!v.discoveries.embody;$("form-name").textContent=v.discoveries.embody?"Embodied lich":"Phylactery";$("form-caption").textContent="Nothing has a final form.";$("narrative").textContent=v.discoveries.embody?"Your vessel is whole. Construct permanent workers.":"Your essence endures. Draw mana and recover remains to restore your body.";$("phase").textContent=v.phase+" · D-R.13";
 const ts=tabs();renderTabs=ts;try{const t=ts.find(x=>x.name===screen&&x.items.some(c=>c.id===choice))??ts.find(x=>x.items.some(c=>c.id===choice))??ts.find(x=>x.name===screen)??ts[0];screen=t.name;if(!t.items.some(c=>c.id===choice))choice=t.items.find(c=>c.actionable)?.id??t.items[0].id;const c=t.items.find(x=>x.id===choice),stock=api.inventoryStatus(v),o=api.objectives(v);
 const flows=resourceFlows(),reservations=api.lichReservation(v);setHTML("resources",workshopResources().map(k=>{
  const x=stock[k],a=flows.actual[k],net=a.output-a.input-a.loss;
  return '<div class="resource" id="resource-'+k+'" data-resource="'+k+'" role="button" aria-haspopup="dialog" tabindex="0" aria-label="'+esc(k)+' · '+quantity(k,x.owned)+' owned · '+num(x.available)+' available"><span>'+esc(k)+'</span><strong>'+quantity(k,x.owned)+'</strong>'+
   (x.available!==x.owned?'<small>'+num(x.available)+' available</small>':"")+
   (k==="mana"?'<small>+'+rate(flows.channeling)+'/s · −'+rate(flows.drain)+'/s committed channels</small>':"")+
   (flows.observed.totals?'<small>Actual '+esc(observedSigned(flows.observed.totals[k].produced-flows.observed.totals[k].spent-flows.observed.totals[k].lost,k,flows.observed.elapsed))+'</small>':"<small>Observation unavailable</small>")+
   ((reservations[k]??0)>0?'<small class="dense-stock">'+num(reservations[k])+' reserved for lich</small>':"")+
   (v.discoveries.lattice?'<small class="dense-stock">'+num(stock[api.dense[k]].owned)+' '+esc(api.dense[k])+'</small>':"")+
   '</div>';
 }).join("")+(v.thermal.combustion.cinderProduced||v.thermal.combustion.cinderSpent?'<div class="resource" id="resource-cinder" data-resource="cinder" role="button" aria-haspopup="dialog" tabindex="0" aria-label="Cinder ledger"><span>Cinder</span><strong>'+num(v.thermal.combustion.cinderProduced-v.thermal.combustion.cinderSpent)+'</strong><small>Separate ledger</small></div>':""));
 const dest=o.id==="expansion"?"direction":find(o.id)?o.id:o.steps?.find(x=>find(x.id))?.id;
 setHTML("objective",o.id==="expansion"?'<div class="objective-head"><small>Playtest endpoint</small>'+goLink("direction","Industrial direction")+'</div><div class="objective-title">'+esc(o.title)+'</div><p class="frontier-note">Further expansion is playable. No later major breakpoint is implemented.</p>':tutorial?'<div class="objective-head"><small>Optional tutorial</small><div class="objective-actions">'+(dest?goLink(dest,"View guidance"):"")+'<button data-tutorial="off" aria-label="Hide tutorial">Hide</button></div></div><div class="objective-title">'+esc(o.title)+'</div><p class="objective-benefit">'+esc(o.benefit)+' · Suggestions, not required tasks.</p>':"");
 renderWorkshop(intro,c,ts.flatMap(t=>t.items));
 setHTML("scene-actions",!intro?"":v.discoveries.embody?'<button class="primary" id="enter-founding">Enter Founding</button>':["draw","recover","embody"].map(op=>api.status(v,op)).filter(x=>x.visible).map(x=>'<div class="scene-mode"><div><b>'+esc(x.title)+'</b><small>'+esc(x.current?"In progress":x.ready?money(x.cost)+" · "+seconds(x.duration):x.missing.join(" · "))+'</small></div><div class="scene-mode-buttons">'+actionButton(x,false)+'</div></div>').join(""));
 const j=api.lichJob(v);$("stop").disabled=broken||!v.selected&&!v.project&&!v.manual&&(!j||j.source==="default");$("suspend-all").textContent=v.suspendAll?"Resume workers":"Suspend workers";$("suspend-all").setAttribute("aria-pressed",String(v.suspendAll));setHTML("current",esc(message||(j?j.flow?name(j.op)+" · "+((j.cost.mana??0)>0?"−"+rate(j.cost.mana*1000/(j.due-j.start)):"+"+rate((j.out.mana??0)*1000/(j.due-j.start)))+" mana/s · channeling":name(j.op)+" · "+seconds(j.due-v.now)+" · "+money(j.cost):v.selected?"Waiting: "+name(v.selected):v.defaultAction?"Idle default: "+name(v.defaultAction):repeatStop?"Lich idle · "+name(repeatStop.op)+" ended: "+repeatStop.reason:"Lich idle")));$("progress").firstElementChild.style.width=j?Math.max(0,Math.min(100,(v.now-j.start)/(j.due-j.start)*100))+"%":"0%";
 if($("tasks").open)setHTML("task-content",'<p>Suspend all workers parks independent workers and relays, remembers earlier settings, and never stops the lich. Resume individual cohorts temporarily or resume all workers to restore saved preferences. Use Stop task to stop the lich.</p>'+request({type:"suspendWorkers",value:!v.suspendAll},v.suspendAll?"Resume all workers":"Suspend all workers")+["lich",...roles].map(k=>'<div class="task-line"><b>'+k+'</b><select data-priority="'+k+'" aria-label="'+k+' priority">'+opt([0,1,2],v.priorities[k]??1)+'</select>'+(k!=="lich"&&api.workerStatus(v,k).total?request({type:"suspend",kind:k,value:!v.suspended[k]},v.suspended[k]?"Enable role":"Suspend role",v.suspendAll):"")+'</div>').join("")+'<h3>Individual cohorts</h3>'+api.cohortStatus(v).filter(w=>!w.titanId).map(w=>'<div class="task-line"><div><b>'+esc(w.kind)+' × '+num(w.count)+'</b><small>Members '+num(w.firstMember)+'–'+num(w.firstMember+w.count-1)+' · power '+w.power+' · lineage '+w.generation+' · '+(v.suspendAll?(w.resumeDuringAll?"temporarily enabled":"globally suspended")+(w.savedSuspended||w.roleSuspended?" · previously suspended":""):w.savedSuspended?"individually suspended":w.roleSuspended?"role suspended":w.active?"working":"enabled")+'</small></div>'+request({type:"suspendCohort",id:w.id,firstMember:w.firstMember,count:w.count,value:v.suspendAll?!w.suspended:!w.savedSuspended},v.suspendAll?(w.suspended?"Resume temporarily":"Suspend again"):(w.savedSuspended?"Enable cohort":"Suspend cohort"))+'</div>').join("")+openPolicy("production","Production policies"))
 }finally{renderTabs=null}
 }
 // The journal and captured state are essential. Optional diagnostics must not prevent their export.
 function playtestRecord(){const record={schema:"D-R.13-industrial-candidate",final:api.save(v),state:v},errors={};
  for(const [key,method] of Object.entries({technical:"technicalStatus",inventory:"inventoryStatus",architecture:"architectureStatus",industrial:"industrialStatus",recovery:"recoveryStatus"})){
   try{record[key]=api[method](v)}catch(e){errors[key]=String(e?.message??e)}
  }
  if(Object.keys(errors).length)record.diagnosticErrors=errors;
  if(broken)record.simulationStopped={reason:message||"Simulation stopped"};
  return record;
 }
 function exportPlaytest(){try{const record=playtestRecord();download("mortifacture-D-R.13-record.json",record);const count=Object.keys(record.diagnosticErrors??{}).length;$("save-status").textContent="Record download requested."+(count?" "+count+" optional diagnostic(s) failed; errors included in the record.":"")}catch(e){$("save-status").textContent="Record export failed: "+String(e?.message??e)}}
 function download(filename,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 document.addEventListener("keydown",e=>{const r=e.target.closest?.("[data-resource]");if(r&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openResourceInfo(r.dataset.resource)}});
 $("allocation-confirm").addEventListener("cancel",e=>{e.preventDefault();closeAllocationConfirmation();render()});
 $("info").addEventListener("close",()=>{if(resourceInfoKey)$("resource-"+resourceInfoKey)?.focus({preventScroll:true});resourceInfoKey=null});
 $("info").addEventListener("click",e=>{if(e.target!==$("info"))return;const b=$("info").getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$("info").close()});
 document.addEventListener("click",e=>{const r=e.target.closest("[data-resource]");if(r){openResourceInfo(r.dataset.resource);return}const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.workshop){workshopAction(d.workshop);return}if(d.resourceView){openResourceInfo(d.resourceView,d.detailed==="true");return}if(d.tutorial||b.id==="tutorial-toggle"){tutorial=d.tutorial?d.tutorial==="on":!tutorial;render();persist();return}if(d.allocationConfirm==="reopen"){confirmRefinerPolicy();return}if(d.allocationConfirm==="cancel"){closeAllocationConfirmation();render();return}if(d.close){$(d.close).close();return}if(d.policyOpen){openPolicies(d.policyOpen);return}if(d.runeOrder){try{const r={type:"runeOrder",...JSON.parse($("rune-target").value),quantity:Number($("rune-quantity").value)};if(d.runeOrder==="master"){r.mode="master";r.quantity=1}else if(d.runeOrder==="copy"){r.mode="embed";r.masterId=api.runeStatus(v).master?.jobId}const q=api.runeQuote(v,r);if(!q.ready)throw Error(q.missing.join(" · "));if(confirm((q.mode==="master"?"Create master from ":q.mode==="embed"?"Embed Temperance in ":"Remove inscription from ")+num(q.count)+" forms. Pay "+money(q.cost)+". "+(q.mode==="erase"?"Recover "+money(q.out)+". ":"")+seconds(q.duration)+". Interrupt selected unpaid work?"))send(r)}catch(e){message=e.message;render()}return}if(d.correction){try{const target=JSON.parse($("correction-cohort").value),quantity=Number($("correction-quantity").value),mode=d.correction,power=Number($("correction-power")?.value??0),to=$("correction-role")?.value,technique=d.technique??"basic",r={type:"workforceOrder",technique,...(target.kind?{targets:api.workforceTargets(v,target.kind,quantity,mode,power,to)}:{...target,quantity}),mode,...(mode==="depower"?{power}:mode==="repurpose"?{to}:{})},q=api.workforceQuote(v,r);const consequence=q.mode==="depower"?"Reduce power of "+num(q.count)+" forms to "+q.power:q.mode==="repurpose"?"Repurpose "+num(q.count)+" "+q.kind+" as "+q.to+"; keep body and power, reset role mastery and incompatible inherited practice; "+(q.parts.some(p=>p.retainedGeneration)?"retain compatible generation "+q.parts.map(p=>p.retainedGeneration).join(", "):"reset lineage")+". Pay "+money(q.cost)+"; reuse "+money(q.reused)+" physical capital."+q.parts.map(p=>p.conversionPreview?"\n"+p.count+" × member #"+p.firstMember+": "+money(p.conversionPreview.before.out)+" / "+rate(p.conversionPreview.before.duration/1000)+"s (inputs "+money(p.conversionPreview.before.cost)+") → "+money(p.conversionPreview.after.out)+" / "+rate(p.conversionPreview.after.duration/1000)+"s (inputs "+money(p.conversionPreview.after.cost)+")"+(p.handlingPractice?"; retain material handling "+p.handlingPractice+" from actual extraction work":""):"").join(""):"Permanently remove "+num(q.count)+" "+q.kind+" forms; lose their mastery, power and lineage. Reclaim "+money(q.output);if(!confirm(consequence+". "+q.technique.name+". Paid inputs: "+money(q.cost)+". "+q.parts.length+" selected cohort interval(s). "+seconds(q.duration)+". Affected unpaid work will be interrupted."+(q.recoveryExposure?" "+q.recoveryExposure.reason+". Explicitly accept exposure?":" Continue?")))return;if(q.recoveryExposure)r.acceptExposure=true;send(r)}catch(e){message=e.message;render()}return}if(d.retireInfrastructure){try{const q=api.infrastructureQuote(v,d.retireInfrastructure,Number(d.receipt));if(confirm(q.effect+". Lose "+money(q.capacityLoss)+" capacity, reclaim "+money(q.output)+". "+seconds(q.duration)+". Workers without a station become dormant. Continue?")){if(send({type:"retireInfrastructure",op:q.op,jobId:q.jobId}))updatePolicies()}}catch(e){message=e.message;render()}return}if(d.request){const r=JSON.parse(d.request);if(send(r))updatePolicies();else if($("policies").open)$("policy-error").textContent=message;return}if(d.experimentDetail){expandedExperiment=expandedExperiment===d.experimentDetail?null:d.experimentDetail;render();return}if(d.participantGo){participantReturn={source:choice,target:d.participantGo};go(d.participantGo);return}if(d.go){if($("policies").open)$("policies").close();if($("info").open)$("info").close();if(d.method&&!send({type:"imprintChoice",op:d.go,method:d.method}))return;go(d.go);return}if(d.tab){const t=tabs().find(x=>x.name===d.tab);if(t)go(t.items.find(c=>c.actionable)?.id??t.items[0].id);return}if(d.choice){go(d.choice);return}if(d.empowerPolicy){send({type:"empowerPolicy",mode:d.empowerPolicy});return}if(d.mute){if(muted.has(d.mute))muted.delete(d.mute);else muted.add(d.mute);persist();render();return}if(d.fragmentStructure){try{const id=Number(d.fragmentStructure),q=api.structureQuote(v,id);if(!q.ready)throw Error(q.missing.join(" · "));if(confirm("Destroy structural integrity. Pay "+money(q.cost)+"; recover "+money(q.out)+" in "+seconds(q.duration)+"?"))send({type:"fragmentStructure",id})}catch(err){message=err.message;render()}return}if(d.titanJoin||d.titanSeparate){try{const r=d.titanJoin?{type:"titanOrder",mode:"join",targets:[...document.querySelectorAll("input[data-titan-target]")].map(x=>{const w=api.titanStatus(v).targets.find(w=>w.id===Number(x.dataset.titanTarget));if(!w)throw Error("Constituents changed; review again");return {id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:Number(x.value)}}).filter(x=>x.count!==0),...($("titan-lot").value?{lotId:Number($("titan-lot").value)}:{})}:{type:"titanOrder",mode:"separate",id:Number(d.titanSeparate)},q=api.titanQuote(v,r);if(!q.ready)throw Error(q.missing.join(" · "));if(confirm((q.mode==="join"?"Bind ":"Separate ")+q.count+" constituent forms. Pay "+money(q.cost)+". "+seconds(q.duration)+". "+(q.reused?"Consume "+q.reused+" intact remains. ":"")+(q.recoveryExposure?q.recoveryExposure.reason+". Accept exposure?":"Interrupt affected unpaid work?"))){if(q.recoveryExposure)r.acceptExposure=true;send(r)}}catch(err){message=err.message;render()}return}if(d.titanPolicy){const id=Number(d.titanPolicy);send({type:"titanPolicy",id,span:Number($("titan-span-"+id).value),enabled:true});return}if(d.pilot){try{if(document.activeElement?.matches("input,select"))document.activeElement.blur();send(pilotRequest(d.pilot==="repeat"))}catch(e){message=e.message;render()}return}if(d.thermalExperiment){try{send(thermalTrialRequest(d.thermalExperiment))}catch(e){message=e.message;render()}return}if(d.customTrial){try{const op=d.customTrial,options=api.trialOptions(v,op),targets=[...document.querySelectorAll("input[data-trial-op]")].filter(x=>x.dataset.trialOp===op).map(x=>{const w=options.find(w=>w.id===Number(x.dataset.trialId));if(!w)throw Error("Allocation changed; review again");return {id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:Number(x.value)}}).filter(x=>x.count!==0),r={type:"invokeTrial",op,targets,...($("trial-birth-goal")?{birthGoal:Number($("trial-birth-goal").value)}:{}),...($("trial-intensity")?{intensity:Number($("trial-intensity").value)}:{}),...($("trial-framework")?.value?{lotId:Number($("trial-framework").value)}:{})},q=api.trialPlan(v,r);if(!q.ready)throw Error(q.missing.join(" · "));if(confirm((q.qualified?"Projected breakthrough. ":"Projected partial result. ")+q.metric+". Pay "+money(q.cost)+". "+(q.structure?"Consume intact structure #"+q.structure.lotId+" ("+q.structure.mass+" remains); save "+q.structure.materialSaved+" setup material and "+rate(q.structure.timeSaved/1000)+"s. ":"")+seconds(q.duration)+". Commit selected forms?"))send(r)}catch(err){message=err.message;render()}return}if(d.admit){admit(d.admit,d.op);return}if(d.demand){const n=Number($("demand-count").value);if(send({type:"demand",kind:d.demand,count:n}))batches[d.demand]=n;return}if(d.retire){const p=api.abandonPreview(v,d.retire);if(confirm("Retire "+p.method+"? Lose "+p.developmentLost+" development levels, "+money(p.principalLost)+" paid principal, "+p.bonusStationsLost+" bonus stations and interrupt "+p.dependentJobs.length+" jobs. "+p.salvageMaterial+" material recoverable only through paid salvage."))send({type:"abandonArchitecture",stage:d.retire,assetId:Number(d.asset)});return}
 if(b.id==="enter-founding"){sceneContinued=true;go("animate")}else if(b.id==="stop")send({type:"stop"});else if(b.id==="suspend-all")send({type:"suspendWorkers",value:!v.suspendAll});else if(b.id==="tasks-open"){$("tasks").showModal();render()}else if(b.id==="menu-open"){$("save-status").textContent="";$("session").showModal()}else if(b.id==="save"){download("mortifacture-D-R.13-save.json",{...JSON.parse(api.save(v)),ui:saveUI()});$("save-status").textContent="Save exported."}else if(b.id==="export"){exportPlaytest()}else if(b.id==="new"&&confirm("Begin a new civilization?"+(autosaveBlocked?" This will replace the unreadable stored save if saving succeeds.":""))){replaceSession(api.start());$("session").close();render()}});
 document.addEventListener("submit",e=>{const f=e.target;if(!f.dataset.policyForm)return;e.preventDefault();try{const r=policyRequest(f);if(r.type==="productionPolicy"&&r.kind==="refiner"){const source=f.dataset.policyForm==="thermalAllocation"?"allocation":"policies";if(f.contains(document.activeElement))document.activeElement.blur();applyRefinerPolicy(r,source);return}if(r.type==="expandRelayWithStructure"){const q=api.relayFrameworkQuote(v,r.id,r.lotId);if(!confirm("Expand relay "+r.id+" for "+money(q.cost)+" and "+q.structure.mass+" intact remains. "+seconds(q.duration)+". Consume framework on completion?"))return}if(send(r))updatePolicies();else $("policy-error").textContent=message}catch(x){if(f.dataset.policyForm==="thermalAllocation"){message=x.message;render()}else $("policy-error").textContent=x.message}});
 document.addEventListener("input",e=>{if(receiverField(e.target))receiverInputEdit(e.target)});
 document.addEventListener("change",e=>{const x=e.target;if(receiverField(x)){receiverInputEdit(x);return;
}if(x.dataset.firing){const r={type:"thermalFiring",...JSON.parse(x.dataset.firing),mode:x.value};if(choice==="thermal-allocation")x.blur();send(r);return}if(x.id==="thermal-forge-batch"){send({type:"thermalForgeBatch",batch:Number(x.value)});return}
 if(x.id==="thermal-forge-fuel"){
  x.blur();
  send({type:"thermalForgeFuel",resource:x.value});
  $("thermal-forge-fuel")?.focus({preventScroll:true});
  return;
 }
 if(x.dataset.titanTarget){const w=v.workers.find(w=>w.id===Number(x.dataset.titanTarget)),n=Number(x.value);if(w&&Number.isSafeInteger(n)&&n>=0&&n<=w.count)titanEdits[w.firstMember]=n;return}if(x.id==="titan-lot"){titanLot=x.value;return}if(x.dataset.titanSpan){const n=Number(x.value);if(Number.isSafeInteger(n)&&n>=2)titanSpans[x.dataset.titanSpan]=n;return}if(x.dataset.trialOp){const w=v.workers.find(w=>w.id===Number(x.dataset.trialId)),n=Number(x.value);if(w&&Number.isSafeInteger(n)&&n>=0)(trialEdits[x.dataset.trialOp]??={})[w.firstMember]=n;return}if(x.dataset.trialFramework){(trialEdits[x.dataset.trialFramework]??={}).lot=x.value;return}if(x.dataset.trialIntensity){const n=Number(x.value);if(Number.isSafeInteger(n)&&n>0)(trialEdits[x.dataset.trialIntensity]??={}).intensity=n;return}if(x.dataset.trialGoal){const n=Number(x.value);if(Number.isSafeInteger(n)&&n>0)(trialEdits[x.dataset.trialGoal]??={}).goal=n;return}if(x.id==="default-select")send({type:"default",op:x.value||null});else if(x.id==="thermal-participant")send({type:"thermalParticipant",id:x.value?Number(x.value):null});else if(x.dataset.modify)send({type:"modifyTarget",op:x.dataset.modify,kind:x.value||null});else if(x.dataset.priority)send({type:"priority",actor:x.dataset.priority,value:Number(x.value)});else if(x.dataset.batch){const n=Number(x.value);if(Number.isSafeInteger(n)&&n>0)batches[x.dataset.batch]=n;persist()}});
 $("load").addEventListener("change",async e=>{try{const file=e.target.files[0];if(!file)return;const raw=await file.text(),d=JSON.parse(raw);const prior=Object.keys(legacyArtifacts).find(version=>d?.schema==="awakening-conversion-"+version);if(prior)throw Error("Schema "+prior+" save. Open the schema "+prior+" standalone below to continue this run.");if(d?.schema&&d.schema!==saveSchema)throw Error("This save requires its original build. This build uses schema "+saveVersion+".");const state=api.load(raw),stored=replaceSession(state,d.ui??{sceneContinued:!!state.discoveries.embody});$("save-status").textContent=stored?"Save restored.":"Save restored in this session; automatic save failed.";render()}catch(x){$("save-status").textContent=x.message}finally{$("load").value=""}});
 showSaveCompatibility();restore();render();setInterval(()=>{const now=performance.now(),dt=Math.floor(now-last);last+=dt;if(document.hidden||broken||dt<=0)return;try{const prior=v.selected,phase=v.phase;v=api.advanceTo(v,v.now+dt,observation);if(prior&&!v.selected&&phase===v.phase){const q=api.status(v,prior);if(!q.complete){repeatStop={op:prior,reason:q.recoveryExposure?"Further work requires explicit acceptance":q.missing?.length?q.missing.join(" · "):"Next cycle is currently available"};persist()}}events();render();if(now-lastSave>3000){persist();lastSave=now}}catch(e){broken=true;message="Simulation stopped: "+e.message;render()}},100);document.addEventListener("visibilitychange",()=>{last=performance.now();persist()});window.addEventListener("pagehide",persist);window.addEventListener("resize",render);
}
