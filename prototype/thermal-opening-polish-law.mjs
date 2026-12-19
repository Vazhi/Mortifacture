// Pure Thermal candidate, approved experimental contract 7477806848.
// Integer arithmetic shared by the engine and focused witnesses; no state or UI.
const thermalInteger=n=>{if(typeof n==="bigint"){if(n<0n||n>BigInt(Number.MAX_SAFE_INTEGER))throw Error("Thermal quote exceeds supported integer range");return Number(n)}if(!Number.isSafeInteger(n)||n<0)throw Error("Thermal quote exceeds supported integer range");return n};
const thermalBig=n=>BigInt(thermalInteger(n));
const thermalScale=(n,l)=>{thermalInteger(l);if(l>52)throw Error("Thermal level exceeds supported integer range");return thermalInteger(thermalBig(n)*(1n<<BigInt(l)))};
const thermalCeil=(a,b)=>(a+b-1n)/b;
export function revisedRelease(charge,base=4000){
 const c=thermalBig(charge),b=thermalBig(base);if(b<1n)throw Error("Invalid release duration");let lo=1n,hi=b;
 while(lo<hi){const m=(lo+hi)/2n;if(m*m*c>=(b-m)*(b-m))hi=m;else lo=m+1n}
 return Number(lo);
}
export function revisedReceiver(y,charge){
 const Y=thermalBig(y),T=revisedRelease(charge),E=thermalInteger(4n*Y),den=BigInt(Math.max(T,1000)),numer=1000n*BigInt(E),milli=thermalInteger(numer*1000n/den);
 return {energy:E,release:T,load:384,deliveredMilli:milli,delivered:milli/1000,qualified:BigInt(E)>=384n&&numer>=384n*BigInt(T),minimumY:thermalInteger(thermalCeil(384n*den,4000n))};
}
export function revisedDraw(level){const d=thermalBig(level);return thermalInteger(1n+d+d*d/4n)}
export function revisedRefining(power,generation,mastery,level,handling=0){
 const p=thermalBig(power),g=thermalBig(generation),t=thermalBig(Math.min(2,Math.floor(thermalInteger(mastery)/6))),diff=p>g?p-g:0n;
 return {cost:{mana:thermalScale(thermalInteger(2n-(g>=3n?1n:0n)+diff),level),remains:thermalScale(g>=2n?1:2,level)},out:{material:thermalScale(thermalInteger(3n+3n*p+p*p/2n+t),level)},duration:Math.max(1,thermalInteger(thermalCeil(400000n,100n+10n*thermalBig(handling))))};
}
export function revisedRefinerPrice(template,generation=0,frontier=1){
 const d=Math.min(3,Math.max(thermalInteger(template),thermalInteger(generation)),thermalInteger(frontier)),b=[12,6,8],s=[8,4,5];
 const a=b.map((n,i)=>Math.max(1,n-Math.floor((n+1)*d/4))+s[i]),x=Math.max(0,generation-3);
 return {mana:thermalInteger(a[0]+2*x+x*x),remains:thermalInteger(a[1]+x),material:a[2]};
}
export function revisedFurnace(capacity,power,generation,mastery,dose){
 const B=thermalBig(dose),p=thermalBig(power),g=thermalBig(generation),q=p+BigInt(Math.min(2,Math.floor(thermalInteger(mastery)/6)));
 if(B<1n||B>thermalBig(capacity))throw Error("Invalid furnace dose");
 return {cost:{material:dose,mana:thermalInteger(thermalCeil(B,96n)*(p>g?p-g:0n))},out:{mana:thermalInteger(5n*B+B*q/(q+2n))},duration:4000,dose};
}

// Opening polish: exact approved collector tooling law. Find least integer t with t(1+sqrt(j)) >= 12000.
export function openingToolingDuration(level){const j=thermalBig(level),base=12000n;let lo=1n,hi=base;while(lo<hi){const m=(lo+hi)/2n;if(m*m*j>=(base-m)*(base-m))hi=m;else lo=m+1n}return Number(lo)}
