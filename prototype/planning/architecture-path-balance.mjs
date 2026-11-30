// Planning model only: normalized prepared-state work packages, NOT the gameplay kernel.
export const recipes={
 T:{tiers:[[18,6,4,8,0,0,0],[20,6,7,8,8,0,8],[22,6,10,8,20,0,16]]},
 B:{tiers:[[5,16,5,12,0,0,0],[7,23,10,14,3,2,15],[9,30,15,16,6,4,18]]},
 R:{tiers:[[10,12,3,10,0,0,0],[8,9,4,10,8,6,8],[5,5,5,10,20,15,16]]},
 TB:{tiers:[[18,18,14,9,22,24,47]]},
 TR:{tiers:[[10,6,8,8,32,24,38]]},
 BR:{tiers:[[5,17,12,14,27,26,45]]}
};
// [mana/sec, remains/sec, independent mana generation?]
// Prepared two experienced forms, no stock credit; investment time includes approximate training for Binding.
// One package is 30 matching components + 4 mana + 2 remains + 6s of final construction.
// Six packages are normalized workload, NOT six repeated imprint extractions.
export const scenarios={balanced:[1,.5,false],manaScarce:[.4,1,false],remainsScarce:[1.5,.2,false],bothScarce:[.5,.3,false],matureParallel:[2,2,true],balancedParallel:[1,.5,true],constrainedParallel:[.5,.5,true],manaScarceParallel:[.3,1,true]};
export function estimate(id,tier,packages=1){
 const [m,r,y,t,im,ir,it]=recipes[id].tiers[tier],n=Math.ceil(30*packages/y);
 const mana=im+n*m+4*packages,remains=ir+n*r+2*packages,work=it+n*t+6*packages;
 return {id,tier,packages,batches:n,mana,remains,work,surplus:n*y-30*packages,seconds:Object.fromEntries(Object.entries(scenarios).map(([s,[mr,rr,parallel]])=>[s,Math.ceil(Math.max(parallel?work:work+mana/mr,mana/mr,remains/rr))]))};
}
export function run(){
 const initial=["T","B","R"].flatMap(id=>[0,1,2].map(t=>estimate(id,t)));
 const six=Object.keys(recipes).map(id=>estimate(id,id.length===1?2:0,6));
 const checks=[];
 for(const id of ["T","B","R"]){const a=initial.filter(x=>x.id===id);checks.push({name:id+" incremental investment lowers balanced estimate",pass:a[2].seconds.balanced<a[1].seconds.balanced&&a[1].seconds.balanced<a[0].seconds.balanced});}
 for(const row of six){const best=Object.keys(scenarios).some(s=>row.seconds[s]<=Math.min(...six.map(r=>r.seconds[s]))*1.25);checks.push({name:row.id+" within 25% of best in at least one tested economy",pass:best});}
 checks.push({name:"No configuration wins all economies",pass:!six.some(x=>Object.keys(scenarios).every(s=>x.seconds[s]===Math.min(...six.map(r=>r.seconds[s]))))});
 return {initial,six,checks};
}
console.log(JSON.stringify(run(),null,2));
