import {esc,num,rate,seconds} from "./workshop-presentation.mjs";
import {workshopProductionQuote} from "./workshop-workforce-view-g2bc-r1-78.mjs";

// Read-only projections from engine totals and quotes. The shell owns the sample history.
export function sampleResourceTotals(v){
 return {
  at:v.now,produced:{...v.stats.produced},spent:{...v.stats.spent},lost:{...v.stats.lost},
  producedFraction:v.manaProducedFraction??0,spentFraction:v.manaSpentFraction??0,
 };
}

export function projectResourceFlows(api,v,first){
 const elapsed=(v.now-first.at)/1000,actual={},possible={},committed={};
 for(const r of Object.keys(v.stock)){
  const fractionalInput=r==="mana"?((v.manaSpentFraction??0)-first.spentFraction)/1000000:0;
  const fractionalOutput=r==="mana"?((v.manaProducedFraction??0)-first.producedFraction)/1000000:0;
  actual[r]={
   input:elapsed?(v.stats.spent[r]-first.spent[r]+fractionalInput)/elapsed:0,
   output:elapsed?(v.stats.produced[r]-first.produced[r]+fractionalOutput)/elapsed:0,
   loss:elapsed?(v.stats.lost[r]-first.lost[r])/elapsed:0,
  };
  possible[r]={input:0,output:0};
  committed[r]={input:0,output:0};
 }
 for(const w of v.workers){
  if(w.kind==="assembler")continue;
  const q=workshopProductionQuote(api,v,w),n=api.stationAllowance(v,w);
  for(const r of Object.keys(possible)){
   possible[r].input+=(q.cost[r]??0)*n/q.seconds;
   possible[r].output+=(q.out[r]??0)*n/q.seconds;
  }
 }
 for(const j of v.jobs){
  const dt=(j.due-j.start)/1000;
  if(dt<=0)continue;
  for(const r of Object.keys(committed)){
   committed[r].input+=(j.cost[r]??0)/dt;
   committed[r].output+=(j.out[r]??0)/dt;
  }
 }
 const channels=v.jobs.filter(j=>j.flow);
 const channeling=channels.reduce((n,j)=>{
  const delay=j.integration?.sustain?.warmup??j.outputDelay??0;
  return n+(v.now<j.start+delay?0:(j.out.mana??0)*1000/(j.due-j.start-delay));
 },0);
 const drain=channels.reduce((n,j)=>n+(j.cost.mana??0)*1000/(j.due-j.start),0);
 return {actual,possible,committed,elapsed,channeling,drain};
}

export function resourceQuantity(v,k,n){const fraction=k==="mana"?v.manaFraction:0;return num(n)+(fraction?"."+String(fraction).padStart(6,"0").replace(/0+$/,""):"")}
export function renderResourceStock(v,k,z){
 const protectedLabel=k==="remains"?"intact remains":"protected";
 return '<p><b>'+resourceQuantity(v,k,z.owned)+' owned</b> · '+num(z.available)+' available for general use</p><p>'+num(z.allocated)+' assigned to local equipment'+(k==="crystal"?' · '+num(z.claimed)+' assigned charge claimed by active lanes':"")+'</p>'+
  (z.protected?'<p>'+num(z.protected)+' '+protectedLabel+' held separately from ordinary stock</p>':"")+
  '<p>'+num(z.reserved)+' reserved by Lich · '+num(z.uncommitted)+' uncommitted</p>';
}
function flowTooltip(api,v,k,f,stock,last,name){
 const a=f.actual[k],p=f.possible[k],c=f.committed[k],next=v.jobs.filter(j=>(j.out[k]??0)>0&&!(k==="mana"&&j.flow)).reduce((a,b)=>!a||b.due<a.due?b:a,null),source=op=>Object.keys(api.kinds).find(r=>api.kinds[r]===op)??name(op),fmt=q=>"Input "+rate(q.input)+"/s · Output "+rate(q.output)+"/s";
 return '<div class="flow-tooltip" role="tooltip"><b>'+esc(k)+' flows</b>'+renderResourceStock(v,k,stock)+
  (last?'<p>Last paid output: +'+num(last.amount)+' '+esc(k)+' · '+esc(source(last.op))+' · '+seconds(v.now-last.at)+' ago</p>':"")+
  (next?'<p>Next scheduled output: +'+num(next.out[k])+' '+esc(k)+' · '+esc(source(next.op))+' in '+seconds(next.due-v.now)+' (if settled)</p>':"")+
  (k==="mana"?'<p>Active channels: +'+rate(f.channeling)+' / −'+rate(f.drain)+' mana/s · net '+rate(f.channeling-f.drain)+'/s. Mana flows continuously; purchases use whole units.</p>':"")+
  '<p>Actual paid flows · last '+rate(f.elapsed)+'s</p><p>'+esc(f.elapsed?fmt(a):"Collecting samples")+'</p><p>Net '+rate(a.output-a.input-a.loss)+'/s</p><hr><p><b>Possible flows</b> · installed resource producers at full operation</p><p>'+esc(fmt(p))+'</p><p>Currently committed jobs: '+esc(fmt(c))+'</p><p class="ui-note">Potential ignores resource shortages and suspension, excludes construction, lich work and optional relay/pressure effects. Committed work may fail.</p></div>';
}

const resourceViewButton=(key,label,detailed=false)=>'<button data-resource-view="'+esc(key)+'" data-detailed="'+detailed+'">'+esc(label)+'</button>';
export const resourceSourceAction={mana:"draw",remains:"recover",material:"refine",crystal:"condenseMana",compact:"compactRemains",matrix:"densifyMaterial"};

export function renderResourceOverview(api,v,k,stock,action,guidance){
 if(k==="cinder")return renderResourceStock(v,k,stock)+'<p>'+esc(stock.source)+'</p>'+guidance;
 const dense=api.dense[k],raw=api.raw.find(r=>api.dense[r]===k);
 const related=dense&&v.discoveries.lattice?resourceViewButton(dense,num(v.stock[dense])+" "+dense+" owned"):raw?resourceViewButton(raw,"View "+raw):"";
 return '<div class="resource-summary"><div class="resource-summary-stats">'+renderResourceStock(v,k,stock)+'</div><div class="resource-summary-actions"><p>'+esc(stock.source)+'</p><div class="controls">'+action+related+'</div>'+guidance+resourceViewButton(k,"Detailed resource flows",true)+'</div></div>';
}

export function renderResourceFlowDetails(api,v,k,flows,stock,lastGain,name){
 return '<div class="resource-detail">'+flowTooltip(api,v,k,flows,stock,lastGain,name)+resourceViewButton(k,"Resource overview")+'</div>';
}

// Actual paid measurements only. Absence of a sample is not a zero rate.
export function g2bcMeasuredRate(flows,key){
 const a=flows.actual[key];if(!a||!flows.elapsed)return "—/s";
 const n=a.output-a.input-a.loss;return (n>0?"+":n<0?"−":"")+rate(Math.abs(n))+"/s";
}
