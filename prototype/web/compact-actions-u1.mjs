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
