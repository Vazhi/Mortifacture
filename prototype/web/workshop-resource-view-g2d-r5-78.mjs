import {g2dOperatingWindow,g2dPersistentJob,g2dResources} from "../thermal-opening-g2d-observation-78.mjs";
import {esc,num,rate,seconds} from "./workshop-presentation.mjs";
import {workshopProductionQuote} from "./workshop-workforce-view-g2bc-r1-78.mjs";

// Read-only projections from engine totals and quotes. The shell owns the sample history.
export function sampleResourceTotals(api,v){
 return {
  at:v.now,operating:api.operatingTotals(v),produced:{...v.stats.produced,cinder:v.thermal.combustion.cinderProduced},spent:{...v.stats.spent,cinder:v.thermal.combustion.cinderSpent},lost:{...v.stats.lost,cinder:0},
  producedFraction:v.manaProducedFraction??0,spentFraction:v.manaSpentFraction??0,
 };
}

export function projectResourceFlows(api,v,first){
 const current=g2dCurrentFlows(api,v);
 const elapsed=(v.now-first.at)/1000,{actual,sources}=g2dOperatingWindow(api.operatingTotals(v),first.operating,elapsed),historical={},possible={},committed={},nonOperating={};
 for(const r of Object.keys(v.stock)){
  const fractionalInput=r==="mana"?((v.manaSpentFraction??0)-first.spentFraction)/1000000:0;
  const fractionalOutput=r==="mana"?((v.manaProducedFraction??0)-first.producedFraction)/1000000:0;
  historical[r]={
   input:elapsed?(v.stats.spent[r]-first.spent[r]+fractionalInput)/elapsed:0,
   output:elapsed?(v.stats.produced[r]-first.produced[r]+fractionalOutput)/elapsed:0,
   loss:elapsed?(v.stats.lost[r]-first.lost[r])/elapsed:0,
  };
  possible[r]={input:0,output:0};
  committed[r]={input:0,output:0};nonOperating[r]={input:0n,output:0n};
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
   if(!g2dPersistentJob(j)){nonOperating[r].input+=BigInt(j.cost[r]??0);nonOperating[r].output+=BigInt(j.out[r]??0)}
  }
 }
 const channels=v.jobs.filter(j=>j.flow);
 const channeling=channels.reduce((n,j)=>{
  const delay=j.integration?.sustain?.warmup??j.outputDelay??0;
  return n+(v.now<j.start+delay?0:(j.out.mana??0)*1000/(j.due-j.start-delay));
 },0);
 const drain=channels.reduce((n,j)=>n+(j.cost.mana??0)*1000/(j.due-j.start),0);
 historical.cinder={input:elapsed?(v.thermal.combustion.cinderSpent-first.spent.cinder)/elapsed:0,output:elapsed?(v.thermal.combustion.cinderProduced-first.produced.cinder)/elapsed:0,loss:0};
 return {current,actual,sources,historical,possible,committed,nonOperating,elapsed,channeling,drain};
}

export function resourceQuantity(v,k,n){const fraction=k==="mana"?v.manaFraction:0;return num(n)+(fraction?"."+String(fraction).padStart(6,"0").replace(/0+$/,""):"")}
export function renderResourceStock(v,k,z){
 const protectedLabel=k==="remains"?"intact remains":"protected";
 return '<p><b>'+resourceQuantity(v,k,z.owned)+' owned</b> · '+num(z.available)+' available for general use</p><p>'+num(z.allocated)+' assigned to local equipment'+(k==="crystal"?' · '+num(z.claimed)+' assigned charge claimed by active lanes':"")+'</p>'+
  (z.protected?'<p>'+num(z.protected)+' '+protectedLabel+' held separately from ordinary stock</p>':"")+
  '<p>'+num(z.reserved)+' reserved by Lich · '+num(z.uncommitted)+' uncommitted</p>';
}
function flowTooltip(api,v,k,f,stock,last,name){
 const a=f.actual[k],h=f.historical[k],p=f.possible[k],c=f.committed[k],next=v.jobs.filter(j=>(j.out[k]??0)>0&&!(k==="mana"&&j.flow)).reduce((a,b)=>!a||b.due<a.due?b:a,null),source=op=>Object.keys(api.kinds).find(r=>api.kinds[r]===op)??name(op),fmt=q=>"Input "+rate(q.input)+"/s · Output "+rate(q.output)+"/s · Loss "+rate(q.loss??0)+"/s";
 const measured=q=>fmt(q)+" · Net "+rate(q.net??(q.output-q.input-q.loss))+"/s";
 const finite=f.nonOperating[k];
 const attribution=f.sources[k].map(x=>"<p>"+esc(source(x.source))+": "+esc(measured(x))+"</p>").join("");
 return '<div class="flow-tooltip" role="tooltip"><b>'+esc(k)+' flows</b>'+renderResourceStock(v,k,stock)+
  (last?'<p>Last recorded job output (all work): +'+num(last.amount)+' '+esc(k)+' · '+esc(source(last.op))+' · '+seconds(v.now-last.at)+' ago</p>':"")+
  (next?'<p>Next scheduled output (any work): +'+num(next.out[k])+' '+esc(k)+' · '+esc(source(next.op))+' in '+seconds(next.due-v.now)+' (if settled)</p>':"")+
  (k==="mana"?'<p>Committed channel quote (not measured output): +'+rate(f.channeling)+' / −'+rate(f.drain)+' mana/s · net '+rate(f.channeling-f.drain)+'/s. Mana flows continuously; purchases use whole units.</p>':"")+
  '<p><b>Current recurring net quote</b> · '+esc(measured(f.current[k]))+'</p><p class="ui-note">Active cycle terms, conditional on continued funding. Includes recurring personal work and active repeating development costs, not past payments or finite commitments. Continuous output excludes warmup.</p><hr>'+
  '<p><b>Actual persistent operation</b> · last '+rate(f.elapsed)+'s</p><p>'+esc(f.elapsed?measured(a):"Collecting samples")+'</p>'+attribution+
  '<p class="ui-note">Only paid autonomous production and funded continuous operation; personal work and finite orders excluded. Transfers are not new output. Recent measurements are not a current activity promise.</p><hr>'+
  '<p><b>All paid transactions</b> · same interval</p><p>'+esc(f.elapsed?measured(h):"Collecting samples")+'</p>'+
  '<p><b>Conditional configured capacity</b> · installed producers at full operation</p><p>'+esc(p?fmt(p):"No configured Cinder rate quoted")+'</p>'+
  '<p>Currently committed job quotes: '+esc(c?fmt(c):"Cinder is separately settled")+'</p>'+(finite?'<p>Personal and finite commitments (full quoted terms, not remaining or paid): input '+finite.input.toLocaleString("en-US")+' · output '+finite.output.toLocaleString("en-US")+'</p>':"")+'<p class="ui-note">Capacity ignores shortages and suspension and excludes construction, personal work and optional relay/pressure effects. Commitments may fail. Neither is measured income.</p></div>';
}

const resourceViewButton=(key,label,detailed=false)=>'<button data-resource-view="'+esc(key)+'" data-detailed="'+detailed+'">'+esc(label)+'</button>';
export const resourceSourceAction={mana:"draw",remains:"recover",material:"refine",crystal:"condenseMana",compact:"compactRemains",matrix:"densifyMaterial"};

export function renderResourceOverview(api,v,k,stock,action,guidance){
 if(k==="cinder")return renderResourceStock(v,k,stock)+'<p>'+esc(stock.source)+'</p>'+guidance+resourceViewButton(k,"Detailed resource flows",true);
 const dense=api.dense[k],raw=api.raw.find(r=>api.dense[r]===k);
 const related=dense&&v.discoveries.lattice?resourceViewButton(dense,num(v.stock[dense])+" "+dense+" owned"):raw?resourceViewButton(raw,"View "+raw):"";
 return '<div class="resource-summary"><div class="resource-summary-stats">'+renderResourceStock(v,k,stock)+'</div><div class="resource-summary-actions"><p>'+esc(stock.source)+'</p><div class="controls">'+action+related+'</div>'+guidance+resourceViewButton(k,"Detailed resource flows",true)+'</div></div>';
}

export function renderResourceFlowDetails(api,v,k,flows,stock,lastGain,name){
 return '<div class="resource-detail">'+flowTooltip(api,v,k,flows,stock,lastGain,name)+resourceViewButton(k,"Resource overview")+'</div>';
}

// Actual paid measurements only. Absence of a sample is not a zero rate.
export function g2dMeasuredRate(flows,key){
 const a=flows.actual[key];if(!a||!flows.elapsed)return "—/s";
 const n=a.net;return (n>0?"+":n<0?"−":"")+rate(Math.abs(n))+"/s";
}

// Active admitted recurring jobs only; no capacity or historical payments.
const g2dPersonalRecurring=new Set(["draw","recover","refine","condenseMana","compactRemains","densifyMaterial","deepenDraw","developTransmutation"]);
export function g2dCurrentFlows(api,v){
 const result=Object.fromEntries(g2dResources.map(k=>[k,{input:0,output:0,net:0}]));
 for(const j of v.jobs){
  if(j.scope!=="recurring"||j.transfer||j.birth||j.stationOrder||!(g2dPersistentJob(j)||j.actor==="lich"&&g2dPersonalRecurring.has(j.op)))continue;
  const ms=j.due-j.start;if(ms<=0||j.due<=v.now)continue;
  const warmup=j.flow?(j.integration?.sustain?.warmup??j.outputDelay??0):0;
  for(const k of g2dResources){
   const x=result[k];x.input+=(j.cost[k]??0)*1000/ms;
   const out=k==="cinder"?api.productiveCinderQuote(v,j):j.out[k]??0;
   if(j.flow&&k==="mana"){if(v.now>=j.start+warmup&&ms>warmup)x.output+=out*1000/(ms-warmup)}else x.output+=out*1000/ms;
  }
 }
 for(const x of Object.values(result))x.net=x.output-x.input;
 return result;
}
export function g2dCurrentRate(flows,key){const n=flows.current[key]?.net??0;return (n>0?"+":n<0?"−":"")+rate(Math.abs(n))+"/s"}
