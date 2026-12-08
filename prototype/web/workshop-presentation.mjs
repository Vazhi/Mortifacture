// Shared markup formatting. Button builders emit intent data for the shell to bind.
export const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const num=x=>Number(x).toLocaleString("en-US");
export const money=c=>Object.entries(c??{}).filter(([,n])=>n).map(([k,n])=>num(n)+" "+k).join(" + ")||"No resource cost";
export const seconds=n=>Math.max(0,Math.ceil(n/1000))+"s";
export function rate(n){return Number(n).toLocaleString("en-US",{maximumFractionDigits:3,minimumFractionDigits:0})}

export const request=(r,label,disabled=false)=>'<button data-request="'+esc(JSON.stringify(r))+'" '+(disabled?"disabled":"")+'>'+esc(label)+'</button>';
export const workshopGoLink=(op,label)=>'<button data-go="'+esc(op)+'">'+esc(label)+'</button>';
