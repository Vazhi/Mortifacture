import {esc,money,num,rate,request,seconds,workshopGoLink} from "./workshop-presentation.mjs";

// Pure furnace markup from read projections and the shell's draft. The markup
// exposes intent attributes. The shell owns all event handling and submission.
export function furnaceStaffingText(fs){
 return num(fs.installed)+" furnaces · "+(fs.average===null?"—":rate(fs.average))+" avg. development · "+num(fs.staffed)+"/"+num(fs.installed)+" staffed";
}
function fleetStatusText(fs){
 return num(fs.working)+" working · "+num(fs.workers.filter(w=>!w.job&&!w.occupation&&!w.suspended).length)+" waiting · "+num(fs.vacant)+" vacant · "+num(fs.occupied)+" occupied · "+num(fs.suspended)+" suspended"}
export function renderFurnaceStaffing(fs){
 return '<div class="detail" data-mw-key="furnace-staffing"><b>'+esc(furnaceStaffingText(fs))+'</b><div class="controls">'+(fs.installed?furnaceLink():"")+'</div></div>';
}
export function furnaceInteger(s){
 return typeof s==="string"&&/^\d+$/.test(s)&&Number.isSafeInteger(Number(s))?Number(s):null}
function furnaceLink(){
 return '<button data-furnace-open="1" aria-label="Mana Furnace fleet details" aria-haspopup="dialog">?</button>'}
function furnaceRoute(r){
 return r?esc(r.route+(r.lane?" · lane "+r.lane:"")+" · "+num(r.assigned)+" assigned / "+num(r.general)+" general"):"Route unavailable"}

export function furnaceDevelopmentText(q){
 return q?.supported?'Level '+num(q.level)+' → '+num(q.level+1)+' · '+num(q.capacity)+' → '+num(q.nextCapacity)+' capacity · '+q.consequence+(q.member!==null?' Stoker #'+num(q.member):' slot'):'Development quote unavailable or unsupported'}
export function renderFurnaceInvestment(id,c,broken){
 if(!c.visible)return "";
 const extra=id==="expandManaFurnace"?furnaceDevelopmentText(c.furnaceDevelopment):"Adds one vacant level 0 plant";
 return '<div class="detail" data-mw-key="furnace-investment-'+id+'" style="display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px"><div><b>'+esc(id==="buildManaFurnace"?"Construct":"Develop")+'</b><p>'+esc(money(c.cost))+' · '+seconds(c.duration??0)+
  '</p><p>'+esc(extra)+
  '</p><p class="state" style="min-height:1.3em">'+esc(c.current?"Committed":c.ready?"":c.missing?.join(" · ")||"Unavailable")+'</p></div>'+request({type:"invoke",op:id},id==="buildManaFurnace"?"Construct":"Develop",!c.ready||c.current||broken)+'</div>';
}
export function renderFurnaceSummary(fs,construct,develop,canonicalEditor){
 const stat=(key,label,value)=>'<div class="fleet-stat" data-fleet-stat="'+key+'"><span>'+label+'</span><strong>'+esc(value)+'</strong></div>';
 const actions=(construct.visible&&(canonicalEditor||!fs.installed)?workshopGoLink("buildManaFurnace","Construct"):"")+(canonicalEditor&&fs.installed&&develop.visible?workshopGoLink("expandManaFurnace","Develop"):"");
 return '<section class="allocation-panel compact-fleet" data-mw-key="opening-furnace-summary"><div class="fleet-heading"><h3>Mana Furnaces</h3>'+(fs.installed?furnaceLink():"")+
  '</div><div class="fleet-stats">'+
  stat("installed","Installed",num(fs.installed))+
  stat("average","Avg. development",fs.average===null?"—":rate(fs.average))+
  stat("staffed","Staffed",num(fs.staffed)+"/"+num(fs.installed))+'</div>'+
  (actions?'<div class="fleet-actions">'+actions+'</div>':"")+'</section>'}

function furnaceQuantity(d,field,label,max){
 const value=d[field],n=furnaceInteger(value),step=field==="charge"?1:16;
 const button=(delta,txt)=>{
  const next=n===null?null:n+delta,disabled=next===null||!Number.isSafeInteger(next)||next<0||(field==="charge"&&next>max&&delta>0);
  return '<button type="button" data-furnace-step="'+field+':'+delta+'" aria-label="'+esc(label+' '+txt)+'" '+(disabled?"disabled":"")+'>'+esc(txt)+'</button>'};
 return '<div class="policy-section" data-mw-key="furnace-field-'+field+'"><label>'+esc(label)+'<input data-furnace-field="'+field+'" aria-label="'+esc(label)+'" type="number" inputmode="numeric" min="0" step="1" max="'+max+'" value="'+esc(value??"")+'" '+(value===null?"disabled":"")+'></label><div class="controls">'+(field==="charge"?"":button(-step,"−"+step))+button(-1,"−1")+button(1,"+1")+(field==="charge"?"":button(step,"+"+step))+(field==="target"?'<button data-furnace-step="target:capacity" aria-pressed="'+(value!==null)+'">Fixed dose</button><button data-furnace-step="target:max" aria-pressed="'+(value===null)+'">Max</button>':field==="charge"?'<button data-furnace-step="charge:max">Lane Max</button>':"")+'</div></div>';
}
export function renderFurnaceEditor(fs,d,stale,cap,r,broken){
 const same=r&&r.target===fs.policy.target&&r.retention===fs.policy.retention&&r.charge===fs.policy.charge;
 return '<div class="policy-section" id="furnace-editor" data-mw-key="furnace-editor"><h3>Fleet policy</h3>'+
  '<button type="button" role="switch" data-furnace-charged="1" aria-checked="'+d.charged+'" '+(!d.charged&&cap<1?'disabled':'')+'>Charged production</button>'+
  '<p>Uses crystals in an installed pressure chamber for faster batches and one Cinder per crystal paid. Mana per equal-dose batch stays the same. If only crystal funding runs short, a lawful ordinary batch can run. Apply sets the preference for future batches.</p>'+
  '<details data-mw-key="furnace-advanced"><summary>Advanced settings</summary><p>Max dose follows each plant’s capacity. Actual dose depends on feed and upkeep.</p>'+
  furnaceQuantity(d,"target","Material dose",Number.MAX_SAFE_INTEGER)+
  furnaceQuantity(d,"retention","Keep material",Number.MAX_SAFE_INTEGER)+
  (d.charged?furnaceQuantity(d,"charge","Crystals per batch",cap):"")+'</details>'+
  '<div class="controls" data-mw-key="furnace-editor-actions"><button class="primary" data-furnace-apply="1" '+(!r||same||broken?"disabled":"")+'>Apply</button><button data-furnace-cancel="1">Cancel</button></div>'+
  (stale?'<p class="risk" role="status">Fleet terms changed. Draft retained; review before applying.</p><button data-furnace-review="1">Review changed terms</button>':!r?'<p class="risk">Enter supported exact quantities in Advanced settings.</p>':"")+'</div>';
}

function furnaceModeText(mode,requestedCharge,reason,shortfall){
 if(mode==="charged")return "Charged · "+num(requestedCharge)+" crystals requested";
 if(reason==="crystal-shortage")return "Ordinary fallback · "+num(requestedCharge)+" crystals requested, "+num(shortfall)+" short at quote";
 return "Ordinary";
}

function furnaceBatchRates(cost,out,duration){
 const rates=c=>Object.entries(c).filter(([,n])=>n>0).map(([k,n])=>rate(1000*n/duration)+" "+k+"/s").join(" + ");
 const outputs={...out,...(cost.crystal?{Cinder:cost.crystal}:{})};
 return esc("Batch rates: "+rates(cost)+" in · "+rates(outputs)+" out");
}

export function renderFurnaceTerms(fs,now,events,name){
 const receipts=fs.workers.map(w=>{
  const j=w.job,q=w.quote,m=j?.furnaceMode;
  const last=events.findLast(e=>e.op==="stoke"&&e.type==="completed"&&e.firstMember===w.member);
  const paid=last&&events.find(e=>e.type==="productiveCinder"&&e.jobId===last.jobId);
  const outcome=events.findLast(e=>e.op==="stoke"&&e.firstMember===w.member&&["completed","failed","interrupted"].includes(e.type));
  const exception=outcome?.type==="failed"?'<p>Batch #'+num(outcome.jobId)+' failed at completion. '+esc(outcome.reason)+'</p>':
   outcome?.type==="interrupted"?'<p>Batch #'+num(outcome.jobId)+' interrupted before payment.</p>':"";
  return '<div class="detail" data-mw-key="stoker-receipt-'+w.member+'"><b>Stoker #'+num(w.member)+' · level '+num(w.level)+'</b><p>Power '+num(w.power)+' · generation '+num(w.generation)+' · practice '+num(w.mastery)+' · '+num(w.capacity)+' capacity</p>'+
  (j?'<p>Committed #'+num(j.id)+' · '+esc(furnaceModeText(m.actual,m.requestedCharge,m.reason,m.shortfall))+'</p><p>'+
      esc(money(j.cost))+' due on completion → '+esc(money(j.out))+(j.cost.crystal?' + '+num(j.cost.crystal)+' Cinder':'')+
      ' · '+seconds(j.due-now)+' left · '+furnaceRoute(j.releaseRoute)+'</p><p>'+furnaceBatchRates(j.cost,j.out,j.due-j.start)+'</p>':
   w.occupation?'<p>Occupied: '+esc(name(w.occupation))+'; entitlement retained.</p>':w.suspended?'<p>Suspended. Resume this Stoker to admit another batch.</p>':'<p>Waiting</p>')+
  (!w.occupation&&!w.suspended?'<p>Projection with current stock and claims: '+(q.missing?esc(q.missing):
    esc(furnaceModeText(q.mode,q.desiredCharge,q.reason,q.shortfall))+' · '+esc(money(q.cost))+' → '+esc(money(q.out))+
    (q.cost.crystal?' + '+num(q.cost.crystal)+' Cinder':'')+' · '+rate(q.duration/1000)+'s · '+furnaceRoute(q.route)+'</p><p>'+furnaceBatchRates(q.cost,q.out,q.duration))+'</p>':"")+
  exception+(last?'<p>Last paid #'+num(last.jobId)+': '+esc(money(last.cost))+' → '+esc(money(last.out))+(paid?' · '+num(paid.quantity)+' Cinder earned':"")+'</p>':'<p>No paid Stoking receipt.</p>')+'</div>';
 }).join("");
 return '<div class="policy-section"><h3>Stoker activity and paid receipts</h3>'+
  (fs.workers.length?'<p>Projections apply per Stoker. They share stock and lanes, and admission follows service order.</p>'+receipts:'<p>No staffed furnaces.</p>')+'</div>';
}

export function renderFurnaceTier(fs,furnaceTier,q){
 const choices=fs.tiers.length>1||furnaceTier!==null?'<div class="controls"><button data-furnace-tier="default" aria-pressed="'+(furnaceTier===null)+'">Lowest</button>'+fs.tiers.map(t=>'<button data-furnace-tier="'+t.level+'" aria-pressed="'+(furnaceTier===t.level)+'">L'+t.level+'</button>').join("")+'</div>':"";
 return '<div class="policy-section"><h3>Develop one plant</h3><p>'+esc(furnaceDevelopmentText(q))+'</p>'+choices+
  '<p>Choose the development tier here, then use Develop on the Architecture card for the live cost and admission.</p>'+
  '<p>Staffed first within the chosen tier, then lowest member number. Capacity is not guaranteed output.</p></div>';
}

export function renderFurnaceDialog(fs,{investment,staffLink,editor,tier,terms,guidance,message}){
 const p=fs.policy;
 return '<div class="completion-result"><div class="dialog-title"><h3>Mana Furnaces</h3><button data-furnace-cancel="1" aria-label="Close fleet details">×</button></div><p>'+esc(furnaceStaffingText(fs))+' · '+esc(fleetStatusText(fs))+
  '</p><p>Total capacity '+num(fs.capacity)+' material per batch across installed capital</p><p>'+fs.tiers.map(t=>'L'+t.level+': '+num(t.installed)+' ('+num(t.staffed)+' staffed), '+num(t.capacity)+' capacity each').join(' · ')+
  '</p><p>Fleet preference: '+(p.charge?'Charged · '+num(p.charge)+' crystals per batch':'Ordinary')+' · '+(p.target===null?"Max":num(p.target))+' dose · keep '+num(p.retention)+'</p>'+
  investment+
  (staffLink?'<div class="controls">'+staffLink+'</div>':"")+editor+
  '<details data-mw-key="furnace-help"><summary>Furnace help and development</summary><p>Crystals available to Stokers: '+num(fs.funding.assigned)+' unclaimed assigned · '+num(fs.funding.general)+' general after Lich protection.</p>'+guidance+tier+'</details>'+terms+
  '<p class="ui-note">Qualifying paid charged Stoking earns one Cinder per crystal. No reward on failed, interrupted or ordinary batches.</p><p id="fleet-feedback" role="status">'+esc(message)+'</p><button data-furnace-cancel="1">Close</button></div>'}
