// Shared markup formatting. Button builders emit intent data for the shell to bind.
export const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const num=x=>Number(x).toLocaleString("en-US");
export const money=c=>Object.entries(c??{}).filter(([,n])=>n).map(([k,n])=>num(n)+" "+k).join(" + ")||"No resource cost";
export const seconds=n=>Math.max(0,Math.ceil(n/1000))+"s";
export function rate(n){return Number(n).toLocaleString("en-US",{maximumFractionDigits:3,minimumFractionDigits:0})}

export const request=(r,label,disabled=false)=>'<button data-request="'+esc(JSON.stringify(r))+'" '+(disabled?"disabled":"")+'>'+esc(label)+'</button>';
export const workshopGoLink=(op,label)=>'<button data-go="'+esc(op)+'">'+esc(label)+'</button>';

export const policyOptions=(a,selected)=>a.map(x=>'<option value="'+esc(x)+'" '+(String(x)===String(selected)?"selected":"")+'>'+esc(x)+'</option>').join("");
export const sel=(n,a,x)=>'<label>'+esc(n)+'<select name="'+esc(n)+'">'+policyOptions(a,x)+'</select></label>';
export const field=(n,x,min=0,max=null)=>'<label>'+esc(n)+'<input name="'+esc(n)+'" type="number" step="1" min="'+min+'" '+(max===null?"":'max="'+max+'"')+' value="'+esc(x??"")+'" inputmode="numeric"></label>';
export const form=(type,body,label="Apply",attrs={})=>'<form data-policy-form="'+type+'" '+Object.entries(attrs).map(([k,x])=>'data-'+k+'="'+esc(x)+'"').join(" ")+'>'+body+'<button type="submit">'+esc(label)+'</button></form>';
export const section=(title,body)=>'<section class="policy-section"><h3>'+esc(title)+'</h3>'+body+'</section>';
