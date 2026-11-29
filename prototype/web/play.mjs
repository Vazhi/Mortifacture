import {origin} from '../origin.mjs';
const $=id=>document.getElementById(id),text=(id,t)=>{$(id).textContent=t??""},copy=v=>JSON.parse(JSON.stringify(v)),KEY="mortifacture-awakening-1",CYCLE=10000;
let game=origin.start(),pending=null,deadline=0,timer=null,meter=null,log=[],started=Date.now(),initial=origin.save(game),choice=null,storage=true;
try{const saved=localStorage.getItem(KEY);if(saved){game=origin.load(saved);initial=origin.save(game);}}catch{storage=false;}
function node(tag,t,cls){const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;}
function button(label,detail,fn,{primary=false,disabled=false,danger=false,id=null}={}){
 const b=node("button",label,primary?"primary":danger?"danger":"");if(detail)b.append(node("small",detail));b.disabled=disabled;if(id)b.id=id;b.addEventListener("click",fn);return b;
}
function cost(v){return Object.entries(v??{}).filter(([,n])=>n>0).map(([k,n])=>n+" "+k).join(" · ")||"No resource cost";}
function report(t,error=false){text("feedback",t);$("feedback").classList.toggle("error",error);}
function autoSave(){if(!storage)return;try{localStorage.setItem(KEY,origin.save(game));}catch{storage=false;}}
function schedule(){if(document.hidden||timer!==null)return;deadline=performance.now()+CYCLE;timer=setTimeout(cycle,CYCLE);if(meter===null)meter=setInterval(()=>{$("cycle-fill").style.width=Math.max(0,Math.min(100,100*(1-(deadline-performance.now())/CYCLE)))+"%";},200);}
function suspend(){if(timer!==null)clearTimeout(timer);timer=null;if(meter!==null)clearInterval(meter);meter=null;}
function cycle(){timer=null;if(document.hidden)return;const intent=pending;pending=null;
 try{const before=origin.view(game),next=origin.advance(game,intent);game=next;const after=origin.view(game);log.push({cycle:after.tick,intent:copy(intent),last:copy(game.last),events:after.events??game.opening.events,stock:after.inventory,forms:after.workers.length,wallMs:Date.now()-started});
 if(intent!==null){const last=game.last;report(last?.message??(last?.accepted?"Work completed.":"Request did not succeed."),!last?.accepted);}
 else if(after.events?.some(e=>e.type==="expired"))report("A physical form has worn out. Your essence endures.");
 else if(after.events?.some(e=>e.type==="operation-failed"))report("A transformation failed. Its cost and stress remain.",true);
 if(before.stage!==after.stage)report(after.stage==="workshop"?"Your first worker awakens.":"Your essence inhabits its vessel.");
 autoSave();render();
 }catch(e){report("Simulation error: "+e.message,true);console.error(e);}
 schedule();
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)suspend();else schedule();});
window.addEventListener("pagehide",()=>{suspend();autoSave();});
window.addEventListener("pageshow",schedule);
function queue(intent){
 if(pending!==null)return report("One action is already committed to the next cycle.",true);
 const preview=origin.preview(game,intent);if(!preview.accepted)return report(preview.reason??"That action is not currently possible.",true);
 pending=copy(intent);choice=null;$("chooser").hidden=true;report("Action committed for the next cycle.");render();
}
function makeAction(label,detail,intent,primary=false,id=null){
 const p=origin.preview(game,intent);
 return button(label,p.accepted?detail:p.reason,()=>queue(intent),{primary,disabled:pending!==null||!p.accepted,id});
}
function choose(title,help,items){choice={title,help,items};text("choose-title",title);text("choose-help",help);$("choices").replaceChildren(...items);$("chooser").hidden=false;$("chooser").scrollIntoView({block:"nearest"});}
$("close-chooser").addEventListener("click",()=>{choice=null;$("chooser").hidden=true;});
function formsFor(kind,v){
 const label=kind==="gather"?"Gather mana":"Animate a worker";
 const detail=kind==="gather"?"Each successful service adds thermal experience.":"Dependable animation costs "+v.config.bindMana+" + 1 mana and 1 remains.";
 choose(label,detail,v.workers.map(w=>makeAction("Form "+w.id,"Integrity "+w.integrity,{kind,operator:w.id},false,kind+"-"+w.id)));
}
function retireChoices(v){
 const pairs=[];
 for(const w of v.workers)for(const p of v.qualification.find(q=>q.id===w.id)?.eligible??[]){
   if(p==="none")continue;
   const replacement=v.workers.find(r=>r.id!==w.id&&r.role==="idle"&&(!["convert","reconstruct"].includes(w.role)||r.property===w.property));
   if(replacement)pairs.push(makeAction("Retire form "+w.id+" · "+p,"Consumes this form; reserves form "+replacement.id+"; gains 1 material and one imprint.",{kind:"retire",id:w.id,property:p,replacement:replacement.id}));
 }
 choose("Selective retirement","A form's successful work can leave a single imprint. Prepare a compatible replacement before retiring it.",pairs.length?pairs:[node("p","No qualified donor and compatible idle replacement yet. Gather mana or animate with the same form to build its history.")]);
}
function forgeChoices(v){
 const items=[];for(const p of ["thermal","binding","runic"])if(v.mastery.includes("retire:"+p))for(const w of v.workers.filter(w=>w.binding>=v.config.bindingNeed)){
   const intent={kind:"forge",operator:w.id,property:p},preview=origin.preview(game,intent);
   items.push(makeAction("Forge "+p+" · form "+w.id,"Cost: "+v.config.forgeMaterial+" material · "+v.config.forgeMana+" mana · 1 "+p+" imprint"+(preview.probability!==undefined?" · "+Math.round(preview.probability*100)+"% modeled success":""),intent));
 }
 choose("Successor construction","A qualified binder can incorporate an imprint into a new body.",items.length?items:[node("p","A binder needs "+v.config.bindingNeed+" successful binding services. Demonstrate animation with a worker to qualify it.")]);
}
function renewChoices(v){
 const items=[];for(const w of v.workers.filter(w=>w.property==="runic"))for(const t of v.workers){
   const intent={kind:"renew",operator:w.id,target:t.id,property:t.property,retain:"both",expose:false},p=origin.preview(game,intent);
   if(!p.accepted){items.push(button("Renew form "+t.id,p.reason,()=>{}, {disabled:true}));continue;}
   const independent=p.recovery!==null&&p.recovery!==undefined;
   items.push(button("Renew form "+t.id+" · operator "+w.id,cost(p.cost??p.paid)+" · "+Math.round((p.probability??1)*100)+"% · "+(independent?"Recovery certified":"Check commitment and remaining recovery"),()=>{
      const fresh=origin.preview(game,intent);if(!fresh.accepted)return report(fresh.reason,true);
      if(fresh.ids&&!fresh.recovery){if(confirm("Commit these forms even though no independent dependable recovery path remains? Failure may cause collapse."))queue({...intent,expose:true});}
      else queue(intent);
   },{disabled:pending!==null,danger:!!p.ids&&!p.recovery}));
 }
 choose("Reincarnation","Replace a physical form while retaining its lineage and selected service history. This is not retirement.",items.length?items:[node("p","A runic operator is required.")]);
}
function render(){
 const v=origin.view(game),has=k=>v.discovered.includes(k),founded=v.stage==="workshop",embodied=v.stage!=="phylactery";
 $("awakening").hidden=false;$("phylactery").toggleAttribute("hidden",embodied);$("vessel").toggleAttribute("hidden",!embodied);
 text("form-name",embodied?"The Lich":"Phylactery");text("form-caption",embodied?"Essence anchored · Physical vessel":"Physical capabilities unavailable");
 text("narrative",founded?"The dead can work again. Their forms are finite; what they learn may outlast them.":embodied?"A body responds to your will. You can now work directly upon the ruins.":"Consciousness returns. You have no flesh, no limbs, no voice. Only a fragment of your former essence remains.");
 const keys=founded?(has("retirement")?["mana","remains","material",...["thermal","binding","runic"].filter(k=>v.inventory[k]>0||v.mastery.includes("retire:"+k))]:has("repeated")?["mana","remains","material"]:["mana","remains"]):game.opening.drawn?["mana","remains"]:[];
 $("resources").hidden=!keys.length;$("resources").replaceChildren(...keys.map(k=>{const d=node("div",undefined,"resource");d.append(node("span",k[0].toUpperCase()+k.slice(1)),node("strong",String(v.inventory[k]??0)));return d;}));
 const a=$("actions");a.replaceChildren();$("workers-section").hidden=!founded;$("advanced").hidden=!founded||!has("repeated");$("transition-panel").hidden=!v.transition;
 if(!founded){
   const s=game.opening;
   text("lesson",!s.drawn?"":!s.embodied?s.remains?"A vessel needs remains and mana.":"Mana lets your essence influence nearby matter.":s.remains?"Another vessel could hold an animated servant.":"Recover remains and draw mana to animate another form.");
   const available=v.actions.filter(x=>x.enabled!==false);
   const preferred=!s.drawn?"draw":!s.embodied?(s.remains===0?"recover":s.mana>=3?"embody":"draw"):(s.remains===0?"recover":s.mana>=3?"animate":"draw");
   for(const x of [...available,...v.actions.filter(x=>x.enabled===false)].sort((x,y)=>(y.id===preferred)-(x.id===preferred)))a.append(button(x.label,x.detail,()=>queue(x.id),{primary:x.id===preferred,disabled:pending!==null||!origin.preview(game,x.id).accepted,id:"action-"+x.id}));
 }else{
   const ready=v.recovery==="protected"&&!v.transition;
   text("lesson",v.transition?"A committed transformation is underway. Other forms continue to age and work.":!ready?"The dependable recovery path was lost. Your immortal essence can still act.":!has("gather")?"Your worker can gather mana. Try directing its first productive action.":!has("birth")?"Work wears a physical form down. Teach a worker to animate another before it expires.":!has("delegate")?"You have demonstrated gathering and animation. Delegate recurring production when ready.":!has("repeated")?"Your demonstrated work can now repeat. Observe the next production cycle.":!has("material")?"Production is recurring. Recover structural material from unused remains.":!has("retirement")?"A form remembers its work. Explore what can be recovered before it expires.":!has("forging")?"An extracted imprint can shape a new physical form.":"Choose how to cultivate, preserve or replace productive forms.");
   if(!ready&&!v.transition){
     a.append(makeAction("Recover through the lich","Normal-cost animation using available sources.",{kind:"recover"},true,"action-recover-lich"));
     for(const [i,r] of v.alternatives.entries())a.append(button("Attempt "+r.command.op,cost(r.cost)+" · "+Math.round(r.probability*100)+"% success",()=>{if(confirm("Risk the listed recovery attempt?"))queue({kind:"conditional",command:r.command});},{disabled:pending!==null,id:"conditional-"+i}));
   }else if(ready){
     if(!has("gather")){
       a.append(button("Direct worker: gather mana","Choose a form to gather ambient mana.",()=>formsFor("gather",v),{primary:true,disabled:pending!==null,id:"action-gather"}));
     }else if(!has("birth")){
       a.append(button("Teach animation","Choose a worker to create a replacement.",()=>formsFor("birth",v),{primary:true,disabled:pending!==null,id:"action-birth"}));
       a.append(button("Gather mana","Continue gathering.",()=>formsFor("gather",v),{disabled:pending!==null,id:"action-gather"}));
     }else if(!has("delegate")){a.append(makeAction("Delegate production","Repeat the demonstrated work: gather mana and animate dependably.",{kind:"delegate"},true,"action-delegate"));a.append(button("Gather mana","Choose a form.",()=>formsFor("gather",v),{disabled:pending!==null,id:"action-gather"}));a.append(button("Animate with a worker","Choose a form.",()=>formsFor("birth",v),{disabled:pending!==null,id:"action-birth"}));}
     else if(!has("repeated"))a.append(node("p","Production is running."));
     else{
       a.append(button("Gather mana","Choose a form.",()=>formsFor("gather",v),{disabled:pending!==null,id:"action-gather"}));
       a.append(button("Animate with a worker","Choose a form.",()=>formsFor("birth",v),{disabled:pending!==null,id:"action-birth"}));
     }
     if(has("gather"))a.append(makeAction("Animate personally","Use the lich · "+v.config.bindMana+" mana · 1 remains",{kind:"lich"},false,"action-lich"));
   }
   text("worker-count",v.workers.length+" animated · 1 lich");$("workers").replaceChildren(...v.workers.map(w=>{
     const d=node("article",undefined,"worker"+(v.transition?.ids.includes(w.id)?" committed":""));d.append(node("h3","Form "+w.id+(w.property==="none"?"":" · "+w.property)));
     if(has("gather")){d.append(node("p","Integrity "+w.integrity+" / "+v.config.integrity+(w.stress?" · stress "+w.stress:"")));const bar=node("div",undefined,"integrity");const i=node("i");i.style.width=100*w.integrity/v.config.integrity+"%";bar.append(i);d.append(bar);}
     if(has("gather"))d.append(node("p","Thermal work "+w.thermal+" · binding work "+w.binding));
     if(has("repeated"))d.append(node("p","Lineage "+w.lineage+" · "+w.role+(w.predecessor?" · predecessor "+w.predecessor:"")));
     return d;
   }));
   if(has("repeated")){
     text("protection",v.recovery==="protected"?"Recovery protected":v.recovery);
     const wa=$("workshop-actions");wa.replaceChildren();
     if(ready){
       wa.append(makeAction("Reclaim material","1 remains → "+v.config.reclaimYield+" material",{kind:"reclaim"},false,"action-reclaim"));
       if(has("material"))wa.append(button("Explore selective retirement","Preserve a qualified form's imprint.",()=>retireChoices(v),{disabled:pending!==null,id:"action-retire"}));
       if(has("retirement"))wa.append(button("Forge a successor","Use an extracted imprint.",()=>forgeChoices(v),{disabled:pending!==null,id:"action-forge"}));
       if(has("forging")){
         for(const w of v.workers.filter(w=>["thermal","binding"].includes(w.property)))wa.append(makeAction(w.property==="thermal"?"Convert remains · form "+w.id:"Reconstruct · form "+w.id,"Use inherited capability",{kind:"service",operator:w.id,op:w.property==="thermal"?"convert":"reconstruct"}));
         if(v.canRenew)wa.append(button("Reincarnate a form","Preserve a lineage.",()=>renewChoices(v),{disabled:pending!==null,id:"action-renew"}));
       }
       wa.append(makeAction(v.policy?"Stop recurring requests":"Resume basic production","The world clock continues.",{kind:"policy",name:v.policy?null:"conservative",overrides:{}},false,"action-toggle-production"));
       if(has("forging"))wa.append(button("Adjust recurring work","Change the active policy or a worker's route.",()=>choose("Recurring work","Policies request real guarded work.",[
         makeAction("Basic production","Gather and reproduce dependably.",{kind:"policy",name:"conservative",overrides:{}}),
         makeAction("Stop recurring requests","Time and dependable recovery continue.",{kind:"policy",name:null,overrides:{}}),
         ...v.workers.flatMap(w=>["ambient","animate","idle"].map(role=>makeAction("Form "+w.id+" → "+role,"Set role, then enable assigned routes.",{kind:"route",id:w.id,role}))),
         makeAction("Use assigned routes","Execute assigned service roles.",{kind:"policy",name:"routes",overrides:{target:9,property:"thermal",harvestAt:20,renewAt:13,retire:false,forge:false,renew:false,cultivate:false,reclaim:false,specialists:1}})
       ]),{disabled:pending!==null}));
     }
     text("knowledge",v.mastery.length?v.mastery.join(" · "):"No advanced pathways mastered.");text("sources","Established source: "+v.source.remains.amount+" remains / "+v.source.remains.period+" cycle; "+v.source.mana.amount+" mana / "+v.source.mana.period+" cycle. Recovery may reserve basic reproduction when necessary.");
   }
   if(v.transition)text("transition-info","Committed forms: "+v.transition.ids.join(", ")+". "+(v.transition.expose?"Explicit exposure.":"Independent recovery remains certified.")+" Time continues.");
 }
 text("cycle","Cycle "+v.tick);text("pending",pending===null?"":"Action committed");
 $("abort").disabled=pending!==null;
}
$("abort").addEventListener("click",()=>queue({kind:"abort"}));
$("menu-toggle").addEventListener("click",()=>{const open=$("menu").hidden;$("menu").hidden=!open;$("menu-toggle").setAttribute("aria-expanded",String(open));});
function download(name,t){const url=URL.createObjectURL(new Blob([t],{type:"application/json"})),a=node("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("save").addEventListener("click",()=>{download("mortifacture-awakening-save.json",origin.save(game));text("save-status",pending!==null?"Saved current completed cycle; pending action is not included.":"Saved current completed cycle.");});
$("export-log").addEventListener("click",()=>download("mortifacture-awakening-playtest.json",JSON.stringify({schema:1,initial,final:origin.save(game),log,wallMs:Date.now()-started},null,2)));
$("load").addEventListener("change",async()=>{const file=$("load").files[0];if(!file)return;try{const next=origin.load(await file.text());if(confirm("Replace this session? Any pending action will be discarded.")){game=next;pending=null;choice=null;$("chooser").hidden=true;initial=origin.save(game);log=[];started=Date.now();autoSave();report("Save restored. Time continues.");render();}}catch(e){text("save-status","Import rejected: "+e.message);}finally{$("load").value="";}});
$("new").addEventListener("click",()=>{if(confirm("Begin again from the phylactery? The current game and pending action will be replaced.")){game=origin.start();pending=null;choice=null;$("chooser").hidden=true;initial=origin.save(game);log=[];started=Date.now();autoSave();report("");render();}});
render();schedule();
