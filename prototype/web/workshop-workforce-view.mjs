import {esc,money,num,rate,request,workshopGoLink} from "./workshop-presentation.mjs";
import {furnaceStaffingText} from "./thermal-opening-furnace-view.mjs";
import {renderU1Disclosure,renderU3aCard,u3aRoleQuote,u3aRoleView} from "./compact-actions-u1.mjs";

// Display existing workforce quotes and policy controls. The shell supplies admission buttons.
export const u3Recruit={collector:"animate",refiner:"forge",stoker:"createStoker",channeler:"createChanneler",assembler:"createAssembler"};
export const u3RoleTitle=k=>k[0].toUpperCase()+k.slice(1)+"s";
const u3RoleIcon={collector:"skull",refiner:"hammer",stoker:"furnace",channeler:"mana",assembler:"hammer"};
const u3RoleDescription={collector:"Recover remains independently.",refiner:"Convert remains and mana into material independently.",stoker:"Staff paid furnaces to convert material into mana.",channeler:"Channel mana independently.",assembler:"Complete independent construction orders."};
function u3WorkerStats(api,v,k){
 const state=api.workerStatus(v,k),members=v.workers.filter(w=>w.kind===k),tiers=new Map();
 for(const w of members){const t=w.power+"|"+w.generation;tiers.set(t,(tiers.get(t)??0)+w.count)}
 const maxPower=members.reduce((n,w)=>Math.max(n,w.power),0),maxGeneration=members.reduce((n,w)=>Math.max(n,w.generation),0),paused=api.cohortStatus(v).filter(w=>w.kind===k&&w.suspended).reduce((n,w)=>n+w.count,0);
 return {state,tiers,maxPower,maxGeneration,paused};
}
function u3RoleTransition(v,q,k){
 const w=v.workers.find(w=>w.id===q.target);
 if(!w||w.kind!==k)return q.current?"Other role committed":"No eligible target";
 return q.id==="empower"?"Power "+num(w.power)+" → "+num(w.power+1):"Lineage "+num(w.generation)+" → "+num(w.generation+1);
}
export function renderWorkshopRoleCard(api,v,k,collapsed,investment){
 const op=u3Recruit[k],recruit=api.status(v,op),s=u3WorkerStats(api,v,k);
 if(!api.availableKind(v,k)&&!s.state.total&&!recruit.visible)return "";
 const columns=[],emp=api.status(v,"empower"),adv=api.status(v,"advance");
 if(recruit.visible&&!recruit.complete){
  const mode=api.workerStatus(v,"assembler").total?"invoke":null;
  columns.push(investment(recruit,k==="collector"?"Animate":"Construct",num(s.state.total)+" → "+num(s.state.total+1)+" forms",null,mode));
 }
 if(emp.visible){const q=u3aRoleQuote(api,v,"empower",k);columns.push(investment(q,"Empower",u3RoleTransition(v,q,k),k))}
 if(adv.visible){const q=u3aRoleQuote(api,v,"advance",k);if(k!=="stoker"||q.targetKind===k)columns.push(investment(q,"Advance",u3RoleTransition(v,q,k),k))}
 if(k==="stoker"&&!recruit.visible&&!s.state.total)return renderU3aCard({id:k,title:u3RoleTitle(k),icon:u3RoleIcon[k],summary:"0 forms",benefit:"Construct an available Mana Furnace in Architecture before recruiting a Stoker.",investments:[],collapsed});
 const summary=num(s.state.total)+" forms · Max power "+num(s.maxPower)+" · Highest lineage "+num(s.maxGeneration);
 return renderU3aCard({id:k,title:u3RoleTitle(k),icon:u3RoleIcon[k],summary,benefit:u3RoleDescription[k]+" "+num(s.state.active)+" working · "+num(s.paused)+" paused.",investments:columns,collapsed});
}
export function renderExcavationCard(api,v,op,collapsed,investment){
 const q=api.status(v,op),p=q.productiveInvestment;if(!q.visible||q.complete||!p)return "";
 const tooling=op==="developExcavationTools",transition=tooling?rate(p.current/1000)+" → "+rate(p.next/1000)+"s/cycle":num(p.current)+"× → "+num(p.next)+"× remains";
 return renderU3aCard({id:op,title:tooling?"Develop Tooling":"Develop Excavation",icon:"hammer",summary:"Level "+num(p.level)+" → "+num(p.level+1),benefit:tooling?"Shorter collection cycles; unchanged yield and fuel per cycle.":"Greater collector yield; unchanged fuel per cycle.",investments:[investment(q,"Develop",transition)],collapsed});
}
export function renderExcavationPanel(api,v,collapsed,investment){
 const excavation=api.status(v,"developExcavation").productiveInvestment,tooling=api.status(v,"developExcavationTools").productiveInvestment;
 return '<button class="back mw-back" data-select="workers">‹ Workshop</button><div class="u3-excavation"><svg aria-hidden="true" viewBox="0 0 160 60"><path d="M0 48L25 36 48 46 76 26 107 36 134 24 160 45V60H0Z" fill="#352c26" stroke="#786446"/><path d="M20 48L37 30 58 48M105 48L121 32 142 48" fill="none" stroke="#a3885b"/><path d="M75 8L95 13 107 29 98 25 89 18 63 48 57 43 83 15 70 14Z" fill="#acbec0" stroke="#786446"/><path d="M18 56L56 51M116 55L150 52" stroke="#c5bba5"/></svg><h3>Excavation</h3><p>Collector yield '+(excavation?num(excavation.current)+"×":"—")+' · Base collection '+(tooling?rate(tooling.current/1000)+"s":"—")+' per cycle.</p></div>'+["developExcavation","developExcavationTools"].map(op=>renderExcavationCard(api,v,op,collapsed.has(op),investment)).join("");
}
export function renderWorkshopWorkers(api,v,roles,broken,heading,policies){
 const stats=roles.map(k=>[k,u3WorkerStats(api,v,k)]).filter(([,s])=>s.state.total),sum=fn=>stats.reduce((n,[,s])=>n+fn(s),0);
 return '<button class="back mw-back" data-select="workers">‹ Workshop</button>'+heading+
  '<div class="detail"><b>'+num(sum(s=>s.state.total))+' total · '+num(sum(s=>s.state.active))+' working · '+num(sum(s=>s.paused))+' paused</b>'+(v.suspendAll?'<p class="risk">Global pause is on; individual exceptions remain available in cohort controls.</p>':"")+'</div>'+
  stats.map(([k,s])=>renderU1Disclosure("u3-worker-"+k,u3RoleTitle(k)+" · "+num(s.state.total),rolePauseControl(api,v,k,broken)+s.state.activity.map(a=>'<p>'+num(a.count)+' · '+esc(a.reason)+'</p>').join("")+'<p><b>Power / lineage tiers</b></p>'+[...s.tiers].map(([t,n])=>'<p>'+num(n)+' forms · Power '+esc(t.split("|")[0])+' · Lineage '+esc(t.split("|")[1])+'</p>').join("")+workerRates(api,v,k),true)).join("")+
  policies+'<button class="secondary" data-portrait-tasks="true">Advanced cohort exceptions and priorities</button>';
}
function u3Operating(api,v,q,k){
 const w=v.workers.find(w=>w.id===q.target);
 if(!w||w.kind!==k||q.current)return "";
 const after={...w,...(q.id==="empower"?{power:w.power+1}:{generation:w.generation+1})},before=api.production(w,v),next=api.production(after,v);
 return '<p><b>'+esc(u3RoleTransition(v,q,k))+'</b> · member '+num(w.firstMember)+'</p><p>Configured before: '+esc(money(before.cost)+" → "+money(before.out)+" / "+rate((before.duration??api.durations[api.kinds[k]])/1000)+"s")+'</p><p>Configured after: '+esc(money(next.cost)+" → "+money(next.out)+" / "+rate((next.duration??api.durations[api.kinds[k]])/1000)+"s")+'</p>'+(q.effect?'<p>'+esc(q.effect)+'</p>':"")+(q.recoveryExposure?'<p class="risk">'+esc(q.recoveryExposure.reason)+'</p>':"");
}
export function workshopRecruitmentBenefit(api,v,c){
 const id=c.id;
 if(c.productiveInvestment)return c.effect||c.benefit;
 if(id==="animate"||id==="forge"){
  const kind=id==="animate"?"collector":"refiner",generation=c.inheritedGeneration??c.inheritance?.generation??0,practice=kind==="collector"?(c.inheritance?.practice?.practice??0):0;
  try{const p=api.production({kind,power:0,mastery:0,generation,inheritedPractice:practice},v);
   return "Add one independent "+kind+". New-cycle estimate: "+money(p.cost)+" → "+money(p.out)+" every "+rate((p.duration??api.durations[api.kinds[kind]])/1000)+"s.";
  }catch{return kind==="collector"?"Add a permanent worker that gathers remains independently.":"Add a permanent worker that turns paid remains and mana into material independently."}
 }
 if(id==="createStoker"){const fs=api.furnaceStatus(v),f=fs.tiers.find(t=>t.level===fs.highestVacancy);return "Staff the highest vacant level"+(f?" "+num(f.level)+". Capacity "+num(f.capacity)+" material per batch; at full uncharged base dose "+num(5*f.capacity)+" mana per 4s":". No vacant plant")+"; actual production depends on feed, settings and worker development. "+furnaceStaffingText(api.furnaceStatus(v))+"."}
 return c.effect||c.benefit||"";
}

export function renderWorkshopRoleDetail(api,v,k,{recovery,productionPolicy,energyPolicy,repeatEmpowerment}){
 const s=u3WorkerStats(api,v,k),recruit=api.status(v,u3Recruit[k]),inherit=api.inheritanceStatus(v,k),emp=u3aRoleQuote(api,v,"empower",k),adv=u3aRoleQuote(api,v,"advance",k);
 let h='<p>'+esc(u3RoleDescription[k])+'</p><p>'+num(s.state.total)+' forms · '+num(s.state.active)+' working · '+num(s.paused)+' paused</p>'+s.state.activity.map(a=>'<p>'+num(a.count)+' · '+esc(a.reason)+'</p>').join("")+
  '<h3>Recruitment</h3><p>Known lineage '+num(inherit.known)+' · Selected lineage '+num(inherit.generation)+' · '+(inherit.selected===null?"Default inheritance":"Explicit inheritance")+'</p>';
 if(recruit.visible)h+='<p>'+esc(workshopRecruitmentBenefit(api,v,recruit))+'</p><p>'+esc(money(recruit.cost)+" · "+rate(recruit.duration/1000)+"s")+'</p>'+(api.workerStatus(v,"assembler").total?workshopGoLink(recruit.id,"Construction orders"):"");
 if(k==="collector")h+=recovery();
 h+=productionPolicy;
 if(emp.visible){
  h+='<h3>Empowerment</h3>'+u3Operating(api,v,emp,k)+empowermentControls(api,u3aRoleView(v,"empower",k),emp)+'<p>Saved target: '+esc(v.modifyTarget.empower??"Any eligible")+' · Energy: '+esc(v.compression.empowerMode)+'</p>';
  if(api.availableKind(v,k))h+=request({type:"modifyTarget",op:"empower",kind:k},"Target "+u3RoleTitle(k),v.modifyTarget.empower===k)+request({type:"modifyTarget",op:"empower",kind:null},"Any eligible",v.modifyTarget.empower===null);
  if(k==="stoker"&&emp.targetKind===k&&!emp.recurringSuspended&&!emp.recoveryExposure)h+=repeatEmpowerment(emp,k);
  h+=energyPolicy;
 }
 if(adv.visible&&(k!=="stoker"||adv.targetKind===k)){
  h+='<h3>Lineage advancement</h3>'+u3Operating(api,v,adv,k)+'<p>Saved target: '+esc(v.modifyTarget.advance??"Any eligible")+'</p>';
  if(api.availableKind(v,k))h+=request({type:"modifyTarget",op:"advance",kind:k},"Target "+u3RoleTitle(k),v.modifyTarget.advance===k)+request({type:"modifyTarget",op:"advance",kind:null},"Any eligible",v.modifyTarget.advance===null);
 }
 return h+'<button data-select="worker-detail">Worker activity and pause controls</button><button data-portrait-tasks="true">Advanced cohort exceptions</button>';
}

export function workshopProductionQuote(api,v,w){const p=api.production(w,v),seconds=(p.duration??api.durations[api.kinds[w.kind]])/1000;return {cost:p.cost,out:p.out,seconds}}
export function workerRates(api,v,k){const members=v.workers.filter(w=>w.kind===k),flows={cost:{},out:{}};if(k==="assembler"||!members.length)return "";for(const w of members){const q=workshopProductionQuote(api,v,w),n=api.stationAllowance(v,w);for(const type of ["cost","out"])for(const [r,x] of Object.entries(q[type]))flows[type][r]=(flows[type][r]??0)+n*x/q.seconds}const fmt=x=>Object.entries(x).filter(([,n])=>n>0).map(([r,n])=>Number(n).toLocaleString("en-US",{minimumFractionDigits:3,maximumFractionDigits:3})+" "+r+"/s").join(" + ")||"none";return '<p class="worker-flow" style="font-variant-numeric:tabular-nums"><b>Ongoing at full operation:</b> consumes '+esc(fmt(flows.cost))+'; produces '+esc(fmt(flows.out))+'.</p>'}
export function empowermentControls(api,view,c){if(c.id!=="empower")return "";const q=api.empowermentPlan(view),labels={highest:"Highest",lowest:"Lowest",equalize:"Equalize"},explain={highest:"Improve the highest-power form. Stop if its next upgrade is unaffordable.",lowest:"Improve the lowest-power form first.",equalize:"Raise the closest form below the rounded-down average; then catch up toward the next level.",legacy:"Previously selected behavior prioritizes the highest affordable form. Choose a policy to use strict targeting."};return '<section class="empower-policy"><b>Power targeting</b><div class="controls">'+Object.entries(labels).map(([mode,label])=>'<button data-empower-policy="'+mode+'" aria-pressed="'+(q.mode===mode)+'">'+label+'</button>').join("")+'</div><p>'+esc(explain[q.mode])+'</p>'+(q.mode==="equalize"?'<p>Average floor '+num(q.floor)+' · '+num(q.count)+' forms · current leveling goal '+num(q.goal??q.floor)+'</p>':"")+'</section>'}
export function empowerPreview(api,v,c){if(c.id!=="empower")return "";const w=v.workers.find(w=>w.id===c.target);if(!w)return "";const before=workshopProductionQuote(api,v,w),after=workshopProductionQuote(api,v,{...w,power:w.power+1}),line=q=>w.kind==="channeler"?"Channels "+rate((q.out.mana??0)/q.seconds)+" mana/s; uses "+money(q.cost).replace("No resource cost","no fuel")+" per "+rate(q.seconds)+"s of work":"Consumes "+money(q.cost).replace("No resource cost","nothing")+"; produces "+money(q.out).replace("No resource cost","no resource output")+" every "+rate(q.seconds)+"s";return '<section class="flow-preview"><b>Power '+num(w.power)+' → '+num(w.power+1)+'</b><p>'+(w.kind==="stoker"?"Unfinished furnace batches are unpaid. The assigned Stoker pauses for empowerment and resumes this furnace automatically afterward, if enabled and funded. Use Repeat only if you want successive upgrades to take priority over production.":"Target cannot produce while being empowered. Repeating may keep it out of production.")+' Each successive power level costs more.</p><b>Configured production (per form, new cycles)</b><p>Before: '+esc(line(before))+'.</p><p>After: '+esc(line(after))+'.</p>'+(w.kind==="collector"&&(after.cost.mana??0)>0?'<p class="risk">This collector will consume mana every productive cycle, even while the lich is idle. The empowerment price above is separate.</p>':"")+'</section>'}
export function rolePauseControl(api,v,k,broken){const s=api.workerStatus(v,k);if(!s.total)return "";const label=k[0].toUpperCase()+k.slice(1)+"s",off=!!v.suspended[k],paused=api.cohortStatus(v).filter(w=>w.kind===k&&w.suspended).reduce((n,w)=>n+w.count,0),status=v.suspendAll?"All-worker pause · "+num(paused)+" paused":off?"Automatic work PAUSED":paused?"Automatic work ON · "+num(paused)+" individually paused":"Automatic work ON";return '<div data-mw-key="role-control-'+k+'" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid #61543d55"><div><b>'+label+' · '+num(s.total)+'</b><p class="ui-note" style="margin:2px 0">'+esc(status)+' · '+num(s.active)+' working</p></div>'+request({type:"suspend",kind:k,value:!off},off?"Resume "+label.toLowerCase():"Pause "+label.toLowerCase(),v.suspendAll||broken).replace("<button ",'<button aria-pressed="'+off+'" style="min-height:44px;flex:0 1 auto;border-color:'+(off?"#d8af6b":"#6d7568")+';color:'+(off?"#f6d295":"#d2e1d0")+'" ')+'</div>'}
