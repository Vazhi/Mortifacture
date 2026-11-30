// Finite production-window planning reference; not native scheduler or final recipes.
export const F=["T","B","R"];
// [remains cost, mana cost, material cost, forms cost, restoration output, cycle capacity]; negative input means production.
const base=[
 [[2,2,-5,0,0,3],[2,0,-2,0,0,6],[1,0,-2,0,0,4]],
 [[2,-8,1,0,0,3],[1,-4,1,0,0,6],[0,-3,1,0,0,4]],
 [[1,3,2,-2,0,3],[1,2,1,-1,0,6],[1,1,1,-1,0,4]],
 [[0,4,2,1,4,3],[0,2,2,1,2,6],[0,1,1,1,2,4]]
];
export const environments={balanced:{remains:26,mana:2},scarce:{remains:15,mana:2},surplus:{remains:38,mana:4}};
export const stages=[{name:"Establish restoration",target:8,spareMana:1,spareMaterial:1,spareForms:0},{name:"Sustain recovery",target:12,spareMana:3,spareMaterial:2,spareForms:1}];
function recipe(slot,method,level){
 const p=base[slot][F.indexOf(method)].slice();
 if(level>1){
 if(method==="T"){const i=[2,1,3,4][slot];p[i]+=slot===3?2:-2;if(slot===1)p[0]++;else p[1]++}
 if(method==="B")p[5]+=3;
 if(method==="R"){const i=[0,2,1,2][slot];p[i]=Math.max(0,p[i]-1);p[5]++}
 }return p
}
export function feasibility(config,levels,env,challenge){
 const [p,q,r,s]=[...config].map((m,i)=>recipe(i,m,levels[i]));
 let best=null,near=null;
 for(let a=0;a<=p[5];a++)for(let b=0;b<=q[5];b++)for(let c=0;c<=r[5];c++){
 const raw=a*p[0]+b*q[0]+c*r[0],mana=a*p[1]+b*q[1]+c*r[1],mat=a*p[2]+b*q[2]+c*r[2],forms=a*p[3]+b*q[3]+c*r[3];
 if(raw>env.remains||mana>env.mana||mat>0||forms>=0)continue;
 for(let d=1;d<=s[5];d++){
 const nm=env.mana-mana-d*s[1],nt=-mat-d*s[2],nf=-forms-d*s[3],nr=env.remains-raw-d*s[0],restored=d*s[4];
 if(Math.min(nm,nt,nf,nr)<0)continue;
 const shortfall=Math.max(0,challenge.target-restored)+Math.max(0,challenge.spareMana-nm)+Math.max(0,challenge.spareMaterial-nt)+Math.max(0,challenge.spareForms-nf),score=raw*3+Math.max(0,env.mana-nm)+a+b+c+d;
 if((!near||shortfall<near.shortfall||shortfall===near.shortfall&&score<near.score)||shortfall===0&&(!best||score<best.score)){
 const row={cycles:[a,b,c,d],net:{mana:nm,material:nt,forms:nf,remains:nr,restored},shortfall,score};
 if(!near||shortfall<near.shortfall||shortfall===near.shortfall&&score<near.score)near=row;
 if(shortfall===0&&(!best||score<best.score))best=row;
 }
 }}
 return {feasible:!!best,witness:best??near};
}
export function configurations(n){let a=[""];for(let i=0;i<n;i++)a=a.flatMap(s=>F.map(f=>s+f));return a}
export function levels(n){let a=[[]];for(let i=0;i<n;i++)a=a.flatMap(s=>[1,2].map(l=>[...s,l]));return a}
export function transition(from,to,before,after,history=[]){
 let build=0,upgrade=0,lost=0,switches=0,downtime=0;
 for(let i=0;i<to.length;i++){
 const newSlot=i>=from.length,changed=!newSlot&&from[i]!==to[i];
 if(newSlot||changed){build+=history.includes(i+":"+to[i])?5:6;downtime+=changed?2:1;if(changed){switches++;lost+=6+4*(before[i]-1)}upgrade+=4*(after[i]-1)}
 else{if(after[i]<before[i])return null;upgrade+=4*(after[i]-before[i])}
 }
 return {effort:build+upgrade+downtime,build,upgrade,lost,switches,downtime};
}
export function screen(name){
 const env=environments[name],configs=configurations(4),lv=levels(4),starts=configurations(3),rows=[];
 const table=stages.map(ch=>configs.flatMap(config=>lv.map(level=>({config,level,...feasibility(config,level,env,ch)}))).filter(x=>x.feasible));
 const rank=(a,b)=>a.effort-b.effort||a.switches-b.switches||a.lost-b.lost;
 const pack=x=>x?{config:x.config,level:x.level,effort:x.effort,switches:x.switches,lost:x.lost,witness:x.witness}:null;
 for(const start of starts)for(const next of F){
 const initial=start+next,history=[...start].map((m,i)=>i+":"+m),baseline=feasibility(initial,[1,1,1,1],env,stages[0]);
 const options=table[0].filter(x=>x.config[3]===next).map(x=>({...x,...transition(start,x.config,[1,1,1],x.level,history)})).sort(rank);
 const fixed=options.find(x=>x.switches===0),best=options[0];
 // Search all first-stage options within eight effort units of local optimum, plus all no-switch options.
 // This gives bounded adaptive comparisons and an exhaustive no-switch comparison.
 const frontier=options.filter(x=>x.switches===0||x.effort<=(best?.effort??0)+8);
 let sustained=null,staticSustained=null;
 for(const o of frontier){
 const h=[...new Set([...history,...[...o.config].map((m,i)=>i+":"+m)])];
 for(const x of table[1]){
 const tr=transition(o.config,x.config,o.level,x.level,h);if(!tr)continue;
 const effort=o.effort+tr.effort,switches=o.switches+tr.switches,lost=o.lost+tr.lost;
 const row={first:o.config,firstLevel:o.level,second:x.config,secondLevel:x.level,effort,switches,lost,firstWitness:o.witness,secondWitness:x.witness};
 if(!sustained||rank(row,sustained)<0)sustained=row;
 if(switches===0&&(!staticSustained||rank(row,staticSustained)<0))staticSustained=row;
 }}
 rows.push({environment:name,start,next,initial,baseline:baseline.feasible,fixed:pack(fixed),best:pack(best),sustained,staticSustained});
 }
 return rows;
}
export function summarize(rows){return Object.keys(environments).filter(name=>rows.some(x=>x.environment===name)).map(environment=>({environment,...Object.fromEntries([1,2,3].map(n=>{const r=rows.filter(x=>x.environment===environment&&new Set(x.start).size===n);return [n,{total:r.length,baseline:r.filter(x=>x.baseline).length,upgradeOnly:r.filter(x=>x.fixed).length,any:r.filter(x=>x.best).length,switchNeeded:r.filter(x=>!x.fixed&&x.best).length,sustained:r.filter(x=>x.sustained).length,staticSustained:r.filter(x=>x.staticSustained).length}]}))}))}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("dynamic-challenge-screen.mjs")){const rows=(process.argv[2]?[process.argv[2]]:Object.keys(environments)).flatMap(screen);console.log(JSON.stringify({summary:summarize(rows),rows},null,2))}
