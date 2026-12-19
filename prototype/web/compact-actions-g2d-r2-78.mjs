// U1: bounded compact action quotes, disclosure and non-submitting tooltips.
import {esc,num,rate} from "./workshop-presentation.mjs";
const u1ResourceIcons={mana:"mana",remains:"remains",material:"material",crystal:"crystal",compact:"remains",matrix:"material",cinder:"cinder"};
const u1Icon=id=>'<svg aria-hidden="true" viewBox="0 0 30 34"><use href="#u1-'+esc(id)+'"/></svg>';
export function renderU1CompactAction({id,title,icon,benefit,button,cost,duration,missing,current,remedies={}}){
 const terms=Object.entries(cost??{}).filter(([,value])=>value>0).map(([resource,value])=>'<button type="button" class="u1-term" data-u1-tip="'+esc(resource+": "+num(value))+'" aria-label="'+esc(resource+" "+num(value))+'">'+(u1ResourceIcons[resource]?u1Icon(u1ResourceIcons[resource]):esc(resource))+' '+num(value)+'</button>');
 if(duration!=null)terms.push('<button type="button" class="u1-term" data-u1-tip="'+esc("Duration: "+rate(duration/1000)+"s")+'" aria-label="'+esc("Duration "+rate(duration/1000)+" seconds")+'">'+u1Icon("clock")+' '+rate(duration/1000)+'s</button>');
 const state=current?"Committed":(missing??[]).map(reason=>remedies[reason]?'<button type="button" class="u1-remedy" data-go="'+esc(remedies[reason])+'">'+esc(reason)+'</button>':g2bcDeficitLink(reason)).join(" · ");
 return '<article class="u1-action" data-mw-key="action-'+esc(id)+'"><div class="u1-icon">'+u1Icon(icon)+'</div><div class="u1-action-copy"><strong>'+esc(title)+'</strong><small>'+esc(benefit)+'</small></div><div class="u1-commit">'+button+'<div class="u1-terms">'+terms.join("")+'</div></div><div class="u1-action-state">'+state+'</div></article>';
}
export function mountU1Tooltip(){
 const tip=document.createElement("div");tip.id="u1-tooltip";tip.setAttribute("role","tooltip");tip.hidden=true;document.body.append(tip);
 const scroll=document.getElementById("mw-scroll");
 let owner=null;const hide=()=>{owner?.removeAttribute("aria-describedby");owner=null;tip.hidden=true};
 // A physical click/focus may scroll the owner into view before its queued scroll event fires.
 // Keep the open tooltip anchored while the owner remains visible; do not dismiss on that event.
 const refresh=()=>{
  if(!owner)return;
  if(!owner.isConnected||owner.dataset.u1Tip!==tip.textContent||!owner.getClientRects().length){hide();return}
  const r=owner.getBoundingClientRect(),s=scroll.getBoundingClientRect(),inScroll=scroll.contains(owner);
  if(r.right<=Math.max(0,inScroll?s.left:0)||r.left>=Math.min(innerWidth,inScroll?s.right:innerWidth)||r.bottom<=Math.max(0,inScroll?s.top:0)||r.top>=Math.min(innerHeight,inScroll?s.bottom:innerHeight)){hide();return}
  owner.setAttribute("aria-describedby",tip.id);
  const w=tip.offsetWidth,h=tip.offsetHeight,below=r.bottom+5,above=r.top-h-5;
  tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px";
  tip.style.top=Math.max(8,Math.min(innerHeight-h-8,below+h<=innerHeight-8?below:above))+"px";
 };
 document.addEventListener("keydown",e=>{if(e.key==="Escape")hide()});
 document.addEventListener("click",e=>{if(owner&&!owner.contains(e.target)&&!tip.contains(e.target))hide()},true);
 scroll.addEventListener("scroll",refresh,{passive:true});
 return {toggle(b){if(owner===b&&!tip.hidden){hide();return}hide();owner=b;tip.textContent=b.dataset.u1Tip;tip.hidden=false;refresh()},refresh,hide};
}
export function renderU1Disclosure(key,label,markup,initiallyOpen=false){return markup?'<details data-disclosure="'+esc(key)+'" data-mw-key="'+esc(key)+'" '+(initiallyOpen?"open":"") + '><summary>'+esc(label)+'</summary>'+markup+'</details>':""}

// U3a: reusable compact list cards. Only the shell supplies commands/quotes.
export function renderU3aTerms(cost,duration){
 const terms=Object.entries(cost??{}).filter(([,n])=>n>0).map(([k,n])=>'<button type="button" class="u3-term u3-resource-'+esc(k)+'" data-u1-tip="'+esc(k+": "+num(n))+'" aria-label="'+esc(k+" "+num(n))+'">'+(u1ResourceIcons[k]?u1Icon(u1ResourceIcons[k]):'')+num(n)+(k==="compact"?" compact":k==="matrix"?" matrix":!u1ResourceIcons[k]?" "+esc(k):"")+'</button>');
 if(duration!=null)terms.push('<button type="button" class="u3-term" data-u1-tip="'+esc("Duration: "+rate(duration/1000)+"s")+'" aria-label="'+esc("Duration "+rate(duration/1000)+" seconds")+'">'+u1Icon("clock")+rate(duration/1000)+'s</button>');
 return terms.join("");
}
export function g2bcDeficitLink(reason){const match=/^Need\s+[\d,.]+\s+more\s+(mana|remains|material|crystal|compact|matrix|cinder)$/i.exec(reason);return match?'<button type="button" class="u1-remedy" data-resource-view="'+esc(match[1].toLowerCase())+'">'+esc(reason)+'</button>':esc(reason)}
// Card-level help belongs to the final investment cell, never a separate row.
// Compact list: each investment has one content-sized row; help shares the card heading.
function g2dCardHelp(id,title){return '<div class="u3-help"><button type="button" data-u3-detail="'+esc(id)+'" aria-label="'+esc(title+" details")+'" aria-haspopup="dialog">?</button></div>'}
export function renderU3aInvestment({id,transition,button,cost,duration,missing=[],current=false,exposure=""},plainDeficits=false){
 const deficits=(current?"":plainDeficits?missing.map(esc).join(" · "):g2bcDeficitLinks(missing))+(exposure?'<div>'+esc(exposure)+'</div>':"");
 const terms=renderU3aTerms(cost,duration);
 return '<div class="u3-investment" data-mw-key="'+esc(id)+'" data-u3-active="'+!!current+'"><div class="u3-investment-copy">'+(transition?'<div class="u3-transition">'+esc(transition)+'</div>':"")+(terms?'<div class="u3-terms">'+terms+'</div>':"")+'</div><div class="u3-action-buttons"'+(current?' role="group" aria-label="Active action"':"")+'>'+button+'</div>'+(deficits?'<div class="u3-deficits">'+deficits+'</div>':"")+'</div>';
}
export function renderU3aCard({id,title,icon,benefit,summary="",investments,collapsed=false,extra="",hideHelp=false,legacyExtraction=false}){
 const help=hideHelp?"":g2dCardHelp(id,title);
 const intro=(summary||benefit)?'<div class="u3-intro" '+(!legacyExtraction&&collapsed?'data-g2bc-collapsed="true"':"")+'><div class="u3-summary">'+esc(summary)+'</div><p '+(!legacyExtraction&&collapsed?"hidden":"")+'>'+esc(benefit)+'</p></div>':"";
 const cells=investments.length?'<div class="u3-investments" style="--u3-columns:'+investments.length+'">'+investments.map(x=>renderU3aInvestment(x,legacyExtraction)).join("")+'</div>':"";
 return '<article class="u3-card" data-u3-card="'+esc(id)+'" data-mw-key="u3-'+esc(id)+'"><div class="u3-heading"><button type="button" class="u3-title" data-u3-collapse="'+esc(id)+'" aria-expanded="'+!collapsed+'"><span class="u3-title-copy"><span class="u3-icon" aria-hidden="true">'+u1Icon(icon)+'</span><span>'+esc(title)+'</span></span><span aria-hidden="true">'+(collapsed?"▸":"▾")+'</span></button>'+help+'</div><div class="u3-body" '+(legacyExtraction&&collapsed?"hidden":"")+'>'+intro+extra+cells+'</div></article>';
}
// Read-only projection of the existing saved role selector; not a new law.
export function u3aRoleView(v,op,kind){return v.modifyTarget[op]===kind?v:{...v,modifyTarget:{...v.modifyTarget,[op]:kind}}}
export function u3aRoleQuote(api,v,op,kind){return api.status(u3aRoleView(v,op,kind),op)}

// Only explicit authoritative shortfalls; no projected or measured net inference.
export function g2bcDeficitLinks(reasons){return (reasons??[]).map(g2bcDeficitLink).join(" · ")}
export function g2bcStructuredDeficits(deficit){return g2bcDeficitLinks(Object.entries(deficit??{}).filter(([,n])=>Number.isFinite(n)&&n>0).map(([k,n])=>"Need "+n+" more "+k))}
