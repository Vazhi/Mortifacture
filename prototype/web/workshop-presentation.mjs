// Shared markup formatting. Button builders emit intent data for the shell to bind.
/** Escapes HTML special characters in text or quoted attribute values. Nullish input becomes empty text; not a general HTML sanitizer. */
export const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/** Formats a value using US English number formatting. */
export const num=x=>Number(x).toLocaleString("en-US");
/** Formats non-falsy resource cost entries as amount and resource name. Does not deduct resources. */
export const money=c=>Object.entries(c??{}).filter(([,n])=>n).map(([k,n])=>num(n)+" "+k).join(" + ")||"No resource cost";
/** Converts milliseconds to displayed seconds, rounding upward and clamping valid negative durations to zero. Does not change simulation time. */
export const seconds=n=>Math.max(0,Math.ceil(n/1000))+"s";
/** Formats a rate with up to three decimal places; does not change the underlying value. */
export function rate(n){return Number(n).toLocaleString("en-US",{maximumFractionDigits:3,minimumFractionDigits:0})}

/** Builds a button carrying JSON request data for the interface shell. Does not execute the request. */
export const request=(r,label,disabled=false)=>'<button data-request="'+esc(JSON.stringify(r))+'" '+(disabled?"disabled":"")+'>'+esc(label)+'</button>';
/** Builds a navigation button carrying the operation identifier in data-go. */
export const workshopGoLink=(op,label)=>'<button data-go="'+esc(op)+'">'+esc(label)+'</button>';

/** Builds dropdown options; selection is determined by string equality. */
export const policyOptions=(a,selected)=>a.map(x=>'<option value="'+esc(x)+'" '+(String(x)===String(selected)?"selected":"")+'>'+esc(x)+'</option>').join("");
/** Builds a labeled dropdown using policyOptions. */
export const sel=(n,a,x)=>'<label>'+esc(n)+'<select name="'+esc(n)+'">'+policyOptions(a,x)+'</select></label>';
/** Builds a whole-step numeric input. Null max omits the upper bound. Bounds must be trusted numbers; HTML constraints do not enforce gameplay rules. */
export const field=(n,x,min=0,max=null)=>'<label>'+esc(n)+'<input name="'+esc(n)+'" type="number" step="1" min="'+min+'" '+(max===null?"":'max="'+max+'"')+' value="'+esc(x??"")+'" inputmode="numeric"></label>';
/** Builds a policy form. Body HTML, type and attribute names must be trusted; attribute values and button label are escaped. */
export const form=(type,body,label="Apply",attrs={})=>'<form data-policy-form="'+type+'" '+Object.entries(attrs).map(([k,x])=>'data-'+k+'="'+esc(x)+'"').join(" ")+'>'+body+'<button type="submit">'+esc(label)+'</button></form>';
/** Builds a titled section. Title is escaped; body must be trusted HTML. */
export const section=(title,body)=>'<section class="policy-section"><h3>'+esc(title)+'</h3>'+body+'</section>';
