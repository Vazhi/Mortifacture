// Normalized paid-production model, NOT native gameplay or final recipes.
// No test or penalty based on distinct family count inside simulation.
// Each abstract tick supplies mana/remains; fractional batches approximate scheduling.
export const families=["T","B","R"];
export const scenarios={balanced:[8,8],manaScarce:[4,12],remainsScarce:[12,4],bothScarce:[4,4],manaAbundant:[20,8],remainsAbundant:[8,20],parallel:[16,16],asymmetric:[6,10]};
export const policies=[0.15,0.35,0.55].flatMap(reinvest=>[1,2,8].map(focus=>({reinvest,focus})));
export const defaults={goals:[12,36,108,324,972,2916],yieldGain:2,efficiency:0.55,parallelGain:2,horizon:1800,upgradeScale:1.42};
function init(){return {t:0,stage:0,m:0,r:0,capital:0,product:[0,0,0],levels:[0,0,0],slots:[],times:[],spent:{mana:0,remains:0,capital:0},made:0,upgrades:0,retired:[]}}
function quote(s,i,c){
 const l=s.levels[i],f=families[i];let [m,r,y,cap]=[[4,1.5,2,0.65],[1.5,4,2,0.65],[2.2,2.2,1.5,0.65]][i];
 if(i===0){m+=0.7*l;y+=1.2*l}if(i===1)cap+=0.4*l;if(i===2){m/=1+0.22*l;r/=1+0.22*l;y+=0.18*l}
 // Stage-specific functional improvements, not a matching-imprint-count multiplier.
 if(s.slots[0]===f)y*=c.yieldGain;
 if(s.slots[1]===f){m*=c.efficiency;r*=c.efficiency}
 if(s.slots[2]===f)cap*=c.parallelGain;
 return {m,r,y,cap};
}
function upgradeCost(s,i,c){const x=c.upgradeScale**s.levels[i];return {m:[5,2,4][i]*x,r:[2,5,4][i]*x,p:4*x}}
function pay(s,m,r,p=0){if(s.m+1e-8<m||s.r+1e-8<r||s.capital+1e-8<p)return false;s.m-=m;s.r-=r;s.capital-=p;s.spent.mana+=m;s.spent.remains+=r;s.spent.capital+=p;return true}
function value(q,rate){return q.y*Math.min(q.cap,rate[0]/q.m,rate[1]/q.r)}
function tick(s,goalFamily,rate,policy,c,goal=c.goals[s.stage]){
 const g=families.indexOf(goalFamily),fee=goal*.15;s.t++;s.m+=rate[0];s.r+=rate[1];
 // Commission before production; leave a growing share of supplies for capital spending.
 if(s.product[g]+1e-8>=goal&&pay(s,fee,fee)){s.product[g]-=goal;for(let i=0;i<3;i++){s.capital+=s.product[i]*.8;s.product[i]=0}return true}
 const qs=families.map((_,i)=>quote(s,i,c));
 // Upgrades paid before production, using reclaimed output and actual stocks.
 let candidates=[];for(let i=0;i<3;i++){if(s.levels[i]>=30)continue;const cost=upgradeCost(s,i,c);if(s.m<cost.m||s.r<cost.r||s.capital<cost.p)continue;const before=value(qs[i],rate);s.levels[i]++;const after=value(quote(s,i,c),rate);s.levels[i]--;const score=(after-before)/cost.p*(i===g?policy.focus:1);if(score>1e-9)candidates.push({i,cost,score})}
 candidates.sort((a,b)=>b.score-a.score||a.i-b.i);if(candidates.length){const {i,cost}=candidates[0];if(pay(s,cost.m,cost.r,cost.p)){s.levels[i]++;s.upgrades++}}
 // Voluntary throttling: hold back part of each supply and accumulate commissioning fees.
 const order=[0,1,2].sort((a,b)=>{const score=i=>value(quote(s,i,c),rate)*(i===g?20:1);return score(b)-score(a)||a-b});
 let m=Math.max(0,s.m-Math.min(fee,s.t*rate[0]*.2)),r=Math.max(0,s.r-Math.min(fee,s.t*rate[1]*.2));
 m=Math.min(m,rate[0]*.8+Math.max(0,m-rate[0]*4));r=Math.min(r,rate[1]*.8+Math.max(0,r-rate[1]*4));
 for(const i of order){const q=quote(s,i,c),n=Math.max(0,Math.min(q.cap,m/q.m,r/q.r));if(n<=1e-10)continue;if(!pay(s,n*q.m,n*q.r))throw Error("payment");m-=n*q.m;r-=n*q.r;const y=n*q.y;s.made+=y;const reinvest=i===g&&s.product[g]<goal?y*policy.reinvest:y; s.product[i]+=y-reinvest;s.capital+=reinvest*.8}
 return false;
}
export function checkpoint(seq,rate,policy,c=defaults){const s=init();while(s.stage<3&&s.t<c.horizon){if(tick(s,seq[s.stage],rate,policy,c)){s.slots[s.stage]=seq[s.stage];s.times.push(s.t);s.stage++}}return s}
export function runPath(seq,rate,policy,c=defaults,continuation=seq[2],retire=null,starting=null){
 const s=starting?JSON.parse(JSON.stringify(starting)):checkpoint(seq,rate,policy,c);
 if(retire&&s.stage===3){const i=retire.index,old=s.slots[i],g=families.indexOf(old);s.retired.push({stage:i,method:old,at:s.t,principalLost:s.levels[g]});s.levels[g]=0;s.slots[i]=null;
 let restored=false;while(s.t<c.horizon&&!restored)restored=tick(s,retire.method,rate,policy,c,c.goals[i]);if(!restored)return result();s.slots[i]=retire.method;s.retired[0].restoredAt=s.t}
 while(s.stage<c.goals.length&&s.t<c.horizon){const method=s.stage<3?seq[s.stage]:continuation;if(tick(s,method,rate,policy,c)){if(s.stage<3)s.slots[s.stage]=method;s.times.push(s.t);s.stage++}}return result();
 function result(){return {seq:seq.join(""),continuation,policy,retire,times:s.times,finish:s.stage===c.goals.length?s.t:null,stage:s.stage,levels:s.levels,slots:s.slots,upgrades:s.upgrades,spent:s.spent,retired:s.retired}}
}
function rank(a,b,c){return b.stage-a.stage||(a.finish??c.horizon)-(b.finish??c.horizon)||(a.times.at(-1)??c.horizon)-(b.times.at(-1)??c.horizon)}
export function best(seq,rate,c=defaults,retire=null){const runs=[];for(const p of policies)for(const cont of families)runs.push(runPath(seq,rate,p,c,cont,retire));return runs.sort((a,b)=>rank(a,b,c))[0]}
export function screen(c=defaults){const rows=[];for(const [scenario,rate] of Object.entries(scenarios))for(const a of families)for(const b of families)for(const d of families){const seq=[a,b,d];rows.push({scenario,familyCount:new Set(seq).size,...best(seq,rate,c)})}return rows}
export function summarize(rows){const result={};for(const name of Object.keys(scenarios)){const r=rows.filter(x=>x.scenario===name);result[name]=[1,2,3].map(n=>{const a=r.filter(x=>x.familyCount===n),f=a.filter(x=>x.finish!==null).sort((a,b)=>a.finish-b.finish);return {families:n,finished:f.length,total:a.length,best:f[0]?.finish??null,bestSeq:f[0]?.seq??null,median:f[Math.floor(f.length/2)]?.finish??null,thirdReached:a.filter(x=>x.times.length>=3).length}})}return result}
export function recovery(c=defaults,names=Object.keys(scenarios),baseline=null){const rows=[];for(const [scenario,rate] of Object.entries(scenarios).filter(([n])=>names.includes(n)))for(const a of families)for(const b of families.filter(x=>x!==a)){const d=families.find(x=>x!==a&&x!==b),seq=[a,b,d],first=baseline?.find(x=>x.scenario===scenario&&x.seq===seq.join(""))??best(seq,rate,c),start=checkpoint(seq,rate,first.policy,c),keeps=[],options=[];for(const p of policies)for(const cont of families){keeps.push(runPath(seq,rate,p,c,cont,null,start));for(let i=0;i<3;i++)for(const method of families.filter(x=>x!==seq[i]))options.push(runPath(seq,rate,p,c,cont,{index:i,method},start))}keeps.sort((a,b)=>rank(a,b,c));options.sort((a,b)=>rank(a,b,c));rows.push({scenario,seq:seq.join(""),checkpoint:start.t,initialPolicy:first.policy,keep:keeps[0].finish,keepStage:keeps[0].stage,recovery:options[0].finish,recoveryStage:options[0].stage,retirement:options[0].retired[0]??null,remainingKeep:keeps[0].finish===null?null:keeps[0].finish-start.t,remainingRecovery:options[0].finish===null?null:options[0].finish-start.t})}return rows}
export const sensitivityCases=[{name:"weaker functional gains",yieldGain:1.5,efficiency:.75,parallelGain:1.5},{name:"stronger functional gains",yieldGain:3,efficiency:.4,parallelGain:3},{name:"steeper demand",goals:[12,48,192,768,3072,12288]}];
export function sensitivity(cases=sensitivityCases){return cases.map(({name,...p})=>{const c={...defaults,...p},rows=screen(c);return {name,parameters:c,summary:summarize(rows)}})}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("emergent-architecture-screen.mjs")){const rows=screen();console.log(JSON.stringify({parameters:defaults,summary:summarize(rows),rows,recovery:recovery(defaults,Object.keys(scenarios),rows),sensitivity:sensitivity()},null,2))}
