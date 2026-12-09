// U1: bounded compact action quotes, disclosure and non-submitting tooltips.
import {esc,num,rate} from "./workshop-presentation.mjs";
const u1ResourceIcons={mana:"mana",remains:"remains",material:"material",crystal:"crystal",compact:"remains",matrix:"material",cinder:"cinder"};
const u1Icon=id=>'<svg aria-hidden="true" viewBox="0 0 30 34"><use href="#u1-'+esc(id)+'"/></svg>';
export function renderU1CompactAction({id,title,icon,benefit,button,cost,duration,missing,current,remedies={}}){
 const terms=Object.entries(cost??{}).filter(([,value])=>value>0).map(([resource,value])=>'<button type="button" class="u1-term" data-u1-tip="'+esc(resource+": "+num(value))+'" aria-label="'+esc(resource+" "+num(value))+'">'+(u1ResourceIcons[resource]?u1Icon(u1ResourceIcons[resource]):esc(resource))+' '+num(value)+'</button>');
 if(duration!=null)terms.push('<button type="button" class="u1-term" data-u1-tip="'+esc("Duration: "+rate(duration/1000)+"s")+'" aria-label="'+esc("Duration "+rate(duration/1000)+" seconds")+'">'+u1Icon("clock")+' '+rate(duration/1000)+'s</button>');
 const state=current?"Committed":(missing??[]).map(reason=>remedies[reason]?'<button type="button" class="u1-remedy" data-go="'+esc(remedies[reason])+'">'+esc(reason)+'</button>':esc(reason)).join(" · ");
 return '<article class="u1-action" data-mw-key="action-'+esc(id)+'"><div class="u1-icon">'+u1Icon(icon)+'</div><div class="u1-action-copy"><strong>'+esc(title)+'</strong><small>'+esc(benefit)+'</small></div><div class="u1-commit">'+button+'<div class="u1-terms">'+terms.join("")+'</div></div><div class="u1-action-state">'+state+'</div></article>';
}
export function mountU1Tooltip(){
 const tip=document.createElement("div");tip.id="u1-tooltip";tip.setAttribute("role","tooltip");tip.hidden=true;document.body.append(tip);
 let owner=null;const hide=()=>{owner?.removeAttribute("aria-describedby");owner=null;tip.hidden=true};
 document.addEventListener("keydown",e=>{if(e.key==="Escape")hide()});
 document.addEventListener("click",e=>{if(owner&&!owner.contains(e.target)&&!tip.contains(e.target))hide()},true);
 document.getElementById("mw-scroll").addEventListener("scroll",hide,{passive:true});
 return {toggle(b){if(owner===b&&!tip.hidden){hide();return}hide();owner=b;tip.textContent=b.dataset.u1Tip;tip.hidden=false;b.setAttribute("aria-describedby",tip.id);const r=b.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left))+"px";tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-8,r.bottom+5))+"px"},refresh(){if(owner&&(!owner.isConnected||owner.dataset.u1Tip!==tip.textContent||!owner.getClientRects().length))hide();else if(owner)owner.setAttribute("aria-describedby",tip.id)},hide};
}
export function renderU1Disclosure(key,label,markup,initiallyOpen=false){return markup?'<details data-disclosure="'+esc(key)+'" data-mw-key="'+esc(key)+'" '+(initiallyOpen?"open":"") + '><summary>'+esc(label)+'</summary>'+markup+'</details>':""}

// U3a: reusable compact list cards. Only the shell supplies commands/quotes.
export function renderU3aTerms(cost,duration){
 const terms=Object.entries(cost??{}).filter(([,n])=>n>0).map(([k,n])=>'<button type="button" class="u3-term u3-resource-'+esc(k)+'" data-u1-tip="'+esc(k+": "+num(n))+'" aria-label="'+esc(k+" "+num(n))+'">'+(u1ResourceIcons[k]?u1Icon(u1ResourceIcons[k]):'')+num(n)+(k==="compact"?" compact":k==="matrix"?" matrix":!u1ResourceIcons[k]?" "+esc(k):"")+'</button>');
 if(duration!=null)terms.push('<button type="button" class="u3-term" data-u1-tip="'+esc("Duration: "+rate(duration/1000)+"s")+'" aria-label="'+esc("Duration "+rate(duration/1000)+" seconds")+'">'+u1Icon("clock")+rate(duration/1000)+'s</button>');
 return terms.join("");
}
export function renderU3aInvestment({id,transition,button,cost,duration,missing=[],current=false,exposure=""}){
 return '<div class="u3-investment" data-mw-key="'+esc(id)+'"><div class="u3-transition">'+esc(transition??"")+'</div>'+button+'<div class="u3-terms">'+renderU3aTerms(cost,duration)+'</div><div class="u3-deficits">'+(current?'<span class="u3-committed">Committed</span>':missing.map(esc).join(" · "))+(exposure?'<div>'+esc(exposure)+'</div>':"")+'</div></div>';
}
export function renderU3aCard({id,title,icon,benefit,summary="",investments,collapsed=false,extra="",hideHelp=false}){
 return '<article class="u3-card" data-u3-card="'+esc(id)+'" data-mw-key="u3-'+esc(id)+'"><button type="button" class="u3-title" data-u3-collapse="'+esc(id)+'" aria-expanded="'+!collapsed+'"><span>'+esc(title)+'</span><span aria-hidden="true">'+(collapsed?"▸":"▾")+'</span></button><div class="u3-body" '+(collapsed?"hidden":"")+'><div class="u3-intro"><div class="u3-icon">'+u1Icon(icon)+'</div><div><div class="u3-summary">'+esc(summary)+'</div><p>'+esc(benefit)+'</p></div></div>'+extra+'<div class="u3-investments" style="--u3-columns:'+Math.max(1,investments.length)+'">'+investments.map(renderU3aInvestment).join("")+'</div>'+(hideHelp?"":'<div class="u3-help"><button type="button" data-u3-detail="'+esc(id)+'" aria-label="'+esc(title+" details")+'" aria-haspopup="dialog">?</button></div>')+'</div></article>';
}
// Read-only projection of the existing saved role selector; not a new law.
export function u3aRoleView(v,op,kind){return v.modifyTarget[op]===kind?v:{...v,modifyTarget:{...v.modifyTarget,[op]:kind}}}
export function u3aRoleQuote(api,v,op,kind){return api.status(u3aRoleView(v,op,kind),op)}
