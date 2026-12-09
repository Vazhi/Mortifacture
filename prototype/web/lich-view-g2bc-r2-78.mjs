import {g2bcStructuredDeficits,g2bcDeficitLinks} from "./compact-actions-g2bc-r1-78.mjs";
// U3c: read-only projections and persistent chrome. No engine submissions.
import {esc,money,num,rate,seconds} from "./workshop-presentation.mjs";
export const u3cPersonalOps=new Set(["draw","recover","embody","deepenDraw","deepenRecovery","refine","compactRemains","densifyMaterial","thermalPilot"]);
const u3cNames={draw:["Draw Mana","mana","Draw"],recover:["Recover Remains","skull","Recover"],embody:["Restore Body","skull","Restore"],deepenDraw:["Deepen Mana Channel","mana","Develop"],deepenRecovery:["Deepen Remains Recovery","skull","Develop"],refine:["Refine Remains","hammer","Refine"],compactRemains:["Compact Remains","remains","Compact"],densifyMaterial:["Densify Material","material","Densify"]};
const u3cResources={mana:"Draw mana or operate retained mana-producing architecture. Used for construction, development and productive fuel.",remains:"Personal recovery and collectors supply remains. Used for bodies, construction, experiments and refinement.",material:"Paid refinement supplies material. Used for equipment, construction and stock-fed extraction.",crystal:"Condense mana in Architecture. Assigned charge serves pressure refinement and furnace releases; general stock can fund eligible upgrades.",compact:"Concentrated remains from the lawful compaction recipe. Used by eligible dense-payment and fuel recipes.",matrix:"Concentrated material from the lawful densification recipe. Used by eligible dense-payment and fuel recipes.",cinder:"After retained Thermal Conduction: successful charged productive refinement or Stoking. Used by Cinder Lining and eligible retrofits; not earned by ordinary uncharged work or experiments."};
export function u3cPersonalModel(api,v,op){
 const q=api.status(v,op),labels=u3cNames[op];if(!labels||!q.visible||q.complete)return null;
 let [title,icon,label]=labels,summary="",transition="",benefit=q.benefit??"",p=q.productiveInvestment;
 if(op==="draw"){const z=api.status(v,"deepenDraw").productiveInvestment,j=api.lichJob(v),amount=j?.op===op?j.out.mana:z.current,dt=j?.op===op?j.due-j.start:q.duration;summary="+"+num(amount)+" mana / "+rate(dt/1000)+"s";transition=rate(amount*1000/dt)+" mana/s";benefit="Personal channeling; potential while continuously working."}
 else if(op==="recover"){const z=api.status(v,"deepenRecovery").productiveInvestment,j=api.lichJob(v),amount=j?.op===op?j.out.remains:z.current,dt=j?.op===op?j.due-j.start:q.duration;summary="+"+num(amount)+" remains / "+rate(dt/1000)+"s";benefit=v.discoveries.embody?"Personal recovery is fuel-independent.":"Personal recovery before embodiment uses mana."}
 else if(op==="embody"){transition="Physical construction unlocked";benefit="Restore the vessel; unlock permanent workers and free personal recovery."}
 else if(p){summary="Level "+num(p.level)+" → "+num(p.nextLevel);transition=op==="deepenDraw"?rate(p.current/2)+" → "+rate(p.next/2)+" mana/s":num(p.current)+" → "+num(p.next)+" remains / 1.5s";benefit="Personal development; worker production unchanged."}
 else if(q.workQuote){transition="→ "+money(q.workQuote.out);benefit="Personal production occupies the Lich."}
 else transition=q.effect??q.benefit??"";
 return {q,title,icon,label,summary,transition,benefit};
}
export function u3cCapabilities(api,v){
 const draw=api.status(v,"deepenDraw").productiveInvestment,recover=api.status(v,"deepenRecovery").productiveInvestment,job=api.lichJob(v),research=api.familyResearchStatus(v).filter(q=>q.bought);
 return {embodied:!!v.discoveries.embody,drawLevel:draw.level,drawPerCycle:draw.current,drawRate:draw.current/2,recoveryLevel:recover.level,recoveryPerCycle:recover.current,recoverySeconds:1.5,retained:Object.entries(v.activeTraits).filter(([,m])=>!!m),research:research.length,activeResearch:research.filter(q=>q.active).length,job,discoveries:Object.keys(v.discoveries).length};
}
export function u3cPhylactery(api,v,name,family){
 const c=u3cCapabilities(api,v),j=c.job,actual=j?.op==="draw"&&j.flow?rate((j.out.mana??0)*1000/(j.due-j.start))+" mana/s while channeling":j?.op==="recover"?num(j.out.remains)+" remains scheduled at settlement":"No current personal mana/recovery cycle";
 return '<svg class="u3c-panel-art" viewBox="0 0 170 100" aria-hidden="true"><g transform="translate(-22 -72) scale(.8)"><use href="#u1-phylactery-art"/></g></svg><p><b>'+esc(c.embodied?"Embodied Lich":"Disembodied Lich")+'</b> · '+esc(family)+'</p><p>Mana channel level '+num(c.drawLevel)+' · '+rate(c.drawRate)+' mana/s potential ('+num(c.drawPerCycle)+' per 2s).</p><p>Personal recovery level '+num(c.recoveryLevel)+' · '+num(c.recoveryPerCycle)+' remains per '+rate(c.recoverySeconds)+'s · '+(c.embodied?"free after embodiment":"mana-funded before embodiment")+'.</p><p><b>Current work:</b> '+esc(actual)+'</p><p>Retained architecture: '+esc(c.retained.map(([op,m])=>name(op)+" · "+m).join("; ")||"None")+'.</p><p>'+num(c.discoveries)+' discoveries · '+num(c.activeResearch)+' active / '+num(c.research)+' purchased research.</p><p>Full historical receipts are recorded in the Journal.</p>';
}
export function u3cRecovery(api,v){
 const q=api.recoveryStatus(v),s=api.workerStatus(v,"collector"),j=api.lichJob(v),anchors=v.workers.filter(w=>w.kind==="collector"&&!w.titanId&&w.power<=w.generation),ids=new Set(anchors.map(w=>w.id)),working=v.jobs.filter(x=>ids.has(x.actor)&&x.op==="collect").reduce((n,x)=>n+x.n,0),occupied=anchors.filter(w=>j?.actors.includes(w.id)).reduce((n,w)=>n+w.count,0),paused=api.cohortStatus(v).filter(w=>ids.has(w.id)&&w.suspended).reduce((n,w)=>n+w.count,0);
 return {q,working,occupied,paused,collectorActivity:s.activity??[],personal:api.status(v,"recover"),capability:u3cCapabilities(api,v)};
}
function collectorRecoveryQuote(api,v,available){
 let quote;
 try{quote=api.recipe(v,"collector",0)}catch(e){
  if(e.message!=="Unsupported collector formation price")throw e;
  return '<p>Generation-zero collector price exceeds the supported range.</p>';
 }
 const shortages=Object.fromEntries(Object.entries(quote).filter(([k,n])=>n>available[k]).map(([k,n])=>[k,n-available[k]]));
 const current=api.status(v,"animate");
 return '<p>Conditional one-collector formation price at current template with zero inheritance: '+esc(money(quote))+'. '+
  (Object.keys(shortages).length?g2bcStructuredDeficits(shortages):"Current stock covers this price.")+'</p>'+
  '<p>Current inheritance generation '+num(api.inheritanceStatus(v,"collector").generation)+' · '+
  (current.ready?"Current construction available":g2bcDeficitLinks(current.missing))+'</p>';
}
export function u3cReliquary(api,v,link,technical){
 const x=u3cRecovery(api,v),q=x.q,labels={awakening:"Not embodied",protected:"Independent recovery certified",awaitingWitness:"Anchor present · independent cycle not yet witnessed",exposed:"Certified recovery exposed",unproven:"Independent recovery not established"};
 return '<svg class="u3c-panel-art" viewBox="0 0 160 76" aria-hidden="true"><g transform="translate(80 39) scale(1.65)"><use href="#u1-crate-art"/></g><use href="#u1-mwbone" x="80" y="26"/></svg><p class="'+(q.state==="protected"?"state":"risk")+'"><b>'+esc(labels[q.state]??q.state)+'</b></p><p>'+num(q.anchors)+' fuel-independent collectors · '+num(x.working)+' working · '+num(x.paused)+' paused · '+num(x.occupied)+' occupied by the Lich.</p>'+x.collectorActivity.map(a=>'<p>'+num(a.count)+' collectors · '+esc(a.reason)+'</p>').join("")+(q.last?'<p>Last witnessed independent collection: '+num(q.last.remains)+' remains at '+rate(q.last.at/1000)+'s.</p>':"")+q.pending.map(p=>'<p class="risk">'+esc(p.reason)+' · pending commitment.</p>').join("")+(q.anchors===1&&q.state==="protected"?'<p class="risk">Only one certified fuel-independent anchor remains. Existing guarded changes may expose it.</p>':"")+'<p>'+esc(q.scope)+'</p><p>Personal recovery potential: '+num(x.capability.recoveryPerCycle)+' remains / 1.5s · '+(x.capability.embodied?"no fuel":"mana-funded after discovery")+'. '+(x.personal.current?"In progress":x.personal.visible?x.personal.ready?"Available":g2bcDeficitLinks(x.personal.missing):"Not yet discovered")+'.</p>'+'<p>'+num(q.refound.room)+' unreserved body slots · '+num(q.refound.queued)+' queued · '+num(q.refound.committed)+' committed. Review current admission in Workshop.</p>' +(x.capability.embodied?collectorRecoveryQuote(api,v,q.refound.available):"")+'<p>'+esc(q.refound.steps.join(" → "))+'</p><div class="controls">'+link("draw","Draw Mana")+link("recover","Recover Remains")+link("embody","Restore Body")+(x.capability.embodied?'<button data-tool="workers">Workshop · collector actions</button><button data-select="worker-detail">Worker activity and policies</button>':"")+technical+'</div>';
}
export function u3cStock(api,v,k){
 if(k==="cinder"){const c=api.chamberStatus(v).combustion;return {owned:c.cinder,available:c.cinder,allocated:0,claimed:0,protected:0,uncommitted:c.cinder,reserved:0,visible:c.eligible||c.cinder>0,source:u3cResources[k]}}
 const x=api.inventoryStatus(v)[k],reserved=api.lichReservation(v)[k]??0,claimed=k==="crystal"?api.chamberStatus(v).locked:0;
 return {...x,reserved,claimed,visible:api.raw.includes(k)||!!v.discoveries.lattice||x.owned>0,source:u3cResources[k]};
}
export function mountU3cPersistent(){
 const resources=document.getElementById("resources"),activity=document.getElementById("activity"),sc=document.getElementById("mw-scroll");
 sc.before(activity);
 for(const k of ["crystal","compact","matrix","cinder"]){const b=document.createElement("div");b.id="resource-"+k;b.dataset.resource=k;b.className="stock resource u3c-dense";b.setAttribute("role","button");b.setAttribute("tabindex","0");b.setAttribute("aria-haspopup","dialog");b.hidden=true;b.innerHTML='<svg aria-hidden="true" viewBox="0 0 30 34"><use href="#u1-'+({compact:"remains",matrix:"material"}[k]??k)+'"/></svg><div><span>'+k.charAt(0).toUpperCase()+k.slice(1)+'</span><strong id="mw-stock-'+k+'">0</strong></div>';resources.append(b)}
 for(const el of resources.querySelectorAll("[data-resource]")){const k=el.dataset.resource,stock=el.querySelector("strong");if(stock){const reading=document.createElement("small");reading.className="g2bc-measured";reading.id="g2bc-rate-"+k;reading.textContent="—/s";stock.after(reading)}}
 const current=document.getElementById("current");current.innerHTML='<svg class="u3c-activity-icon" viewBox="0 0 30 34" aria-hidden="true"><use id="u3c-job-icon" href="#u1-clock"/></svg><span id="u3c-current-text"></span>';
 const progress=document.getElementById("progress");progress.setAttribute("role","progressbar");progress.setAttribute("aria-valuemin","0");progress.setAttribute("aria-valuemax","100");progress.setAttribute("aria-valuenow","0");
}
export function u3cActivity(api,v,name){
 const j=api.lichJob(v),stop=!!(v.selected||v.project||v.manual||j&&j.source!=="default"),progress=j?Math.max(0,Math.min(100,(v.now-j.start)/(j.due-j.start)*100)):0;
 const source=j?.source==="default"?" · fallback":j?.source==="project"?" · inquiry":"";
 let text=j?name(j.op)+source+" · "+seconds(Math.max(0,j.due-v.now))+" left":v.selected?"Waiting: "+name(v.selected):v.defaultAction?"Idle fallback: "+name(v.defaultAction):"Lich idle";
 if(j?.flow){const delay=j.integration?.sustain?.warmup??j.outputDelay??0; if(v.now<j.start+delay)text+=" · warming up";else if((j.cost.mana??0)>0)text+=" · "+rate(j.cost.mana*1000/(j.due-j.start))+" mana/s quoted drain";else text+=" · +"+rate((j.out.mana??0)*1000/(j.due-j.start-delay))+" mana/s"}
 else if(j?.extraction||j?.op==="trialConductionThermal")text+=" · inputs due at completion";
 if(j?.source==="default"&&v.selected)text+=" · selected "+name(v.selected)+" waiting";
 return {text,progress,stop,job:j,icon:({draw:"mana",recover:"remains",refine:"hammer",thermalPilot:"mana",embody:"skull",condenseMana:"crystal"}[j?.op]??"clock")};
}
export function u3cJournalReceipts(v){
 const experiments=v.events.filter(e=>["experimentUnderprepared","experimentAborted","experimentInterrupted","thermalPilotSettled","thermalPilotStopped"].includes(e.type)
  ||e.type==="failed"&&["thermalPilot","trialConductionThermal"].includes(e.op));
 const recovery=v.events.filter(e=>["recoveryCertified","recoveryExposed"].includes(e.type));
 const milestones=v.events.filter(e=>["phaseChanged","titanCapacityUnlocked","architectureAbandoned"].includes(e.type));
 const thermalSessions=v.thermal.sessions.map(s=>({id:s.id,started:s.started,ended:s.ended,reason:s.reason,contributor:s.contributor,paidPulses:s.pulses.length,paidReactionMass:s.pulses.reduce((n,p)=>n+p.remains,0),cost:{mana:s.pulses.reduce((n,p)=>n+p.mana+(p.completionCost?.mana??0),0),remains:s.pulses.reduce((n,p)=>n+p.remains+(p.completionCost?.remains??0),0)},finalStreak:s.completion?.finalPulseIds.length??0,completedMass:s.completion?.completedMass??0,completed:!!s.completion})).filter(s=>s.paidPulses||s.ended!==undefined);
 return {experiments,recovery,milestones,thermalSessions};
}
