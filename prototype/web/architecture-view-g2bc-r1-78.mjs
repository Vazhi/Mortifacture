import {esc,num,rate,money,request,seconds,field,form,section,sel} from "./workshop-presentation.mjs";
import {renderU3aCard,g2bcDeficitLinks} from "./compact-actions-g2bc-r1-78.mjs";
import {furnaceStaffingText} from "./thermal-opening-furnace-view-78.mjs";
import {cinderAvailable} from "../thermal-opening-development.mjs";

// Presentation only; all admission remains within the existing schema74 command boundary.
export const u3bCanonical={buildManaFurnace:"mana-furnaces",expandManaFurnace:"mana-furnaces",developTransmutation:"reaction",lattice:"lattice",installCompression:"compression",expandCompression:"compression",installPressureChamber:"pressure",expandPressureChamber:"pressure",condenseMana:"condenseMana",lining:"lining"};
export const u3bKeys=["mana-furnaces","reaction","lattice","compression","pressure","condenseMana","lining"];
export function u3bPressureBounds(api,v){
 const c=api.chamberStatus(v);
 return {min:c.locked,max:Math.min(c.capacity,v.stock.crystal,c.stored+api.uncommitted(v).crystal),manual:!!c.installation&&!["sustain","linked"].includes(c.mode)};
}
export function u3bLiningQuote(api,v){
 const q=api.status(v,"lining"),l=v.liningLevel,j=q.current?api.lichJob(v):null;
 if(!q.visible)return q;
 // The descriptor checks Cinder before populating raw terms. Reproduce its
 // existing blocked quote for display only; never use it to admit a command.
 const c=j?.liningCost??2*(l+1),cost={...(Object.keys(q.cost).length?q.cost:{mana:4+4*l,material:2+2*l}),cinder:c};
 const missing=q.current?q.missing:q.missing.filter(x=>x!=="Insufficient Cinder");
 if(!q.current&&cinderAvailable(v)<c){
  missing.push("Need "+(c-cinderAvailable(v))+" more Cinder");
  const a=api.available(v);for(const k of ["mana","material"])if(cost[k]>a[k]&&!missing.some(x=>x.endsWith(" more "+k)))missing.push("Need "+(cost[k]-a[k])+" more "+k);
 }
 return {...q,cost,duration:q.duration??8000+4000*l,missing};
}
export function u3bCardModel(api,v,key,tier=null){
 const chamber=api.chamberStatus(v),cond=api.status(v,"condenseMana"),max=cond.compression.maximum,cols=[];
 const add=(q,label,transition,command=null)=>{if(q.visible&&!q.complete)cols.push({q,label,transition,command})};
 let title="",icon="architectureIcon",summary="",benefit="";
 if(key==="mana-furnaces"){
  const fs=api.furnaceStatus(v),build=api.status(v,"buildManaFurnace"),dev=api.status(v,"expandManaFurnace",tier),f=dev.furnaceDevelopment;
  title="Mana Furnaces";icon="furnace";summary=furnaceStaffingText(fs);benefit="Independent material-to-mana production. Staffing is in Workshop.";
  add(build,"Construct",num(fs.installed)+" → "+num(fs.installed+1)+" plants · +1 vacant slot");
  add(dev,"Develop",f?.supported?"L"+num(f.level)+" → "+num(f.level+1)+" · "+num(f.capacity)+" → "+num(f.nextCapacity)+" material/batch":"Choose an eligible level",tier!==null&&f?.supported?{type:"invoke",op:"expandManaFurnace",furnaceTier:f.level,furnaceMember:f.member}:null);
 }else if(key==="reaction"){
  const q=api.status(v,"developTransmutation");
  if(!q.visible)return null;
  const l=api.developmentLevel(v,"imprintRefine"),p=api.production({kind:"refiner",power:0,generation:0,mastery:0},v);
  title="Reaction Chamber";icon="furnace";summary="Level "+num(l)+" → "+num(l+1);benefit="Doubles base refinement inputs and output per cycle; also increases furnace dose capacity.";
  add(q,"Develop",num(p.cost.mana??0)+"M + "+num(p.cost.remains??0)+"R → "+num(p.out.material??0)+" material; next "+num(2*(p.cost.mana??0))+"M + "+num(2*(p.cost.remains??0))+"R → "+num(2*(p.out.material??0))+" material");
 }else if(key==="lattice"){
  title="Crystal Lattice";icon="crystal";summary="4 mana → 1 crystal / 4s";benefit="Unlock manual condensation and pressure/compression equipment.";
  add(api.status(v,"lattice"),"Inscribe","Unlock crystal condensation");
 }else if(key==="compression"){
  const installed=!!v.compression.installation,level=installed?1+v.compression.expansions.length:0,next=installed?max*2:3;
  title="Compression";icon="crystal";summary="Level "+num(level)+" · "+num(max)+" crystals/batch";benefit="Increase condensation capacity, not independent production. Pressure lanes remain separate.";
  add(api.status(v,installed?"expandCompression":"installCompression"),installed?"Develop":"Install",num(max)+" → "+num(next)+" crystals/batch · "+num(4*max)+" → "+num(4*next)+" mana at full batch");
 }else if(key==="pressure"){
  const installed=!!chamber.installation,nextCap=installed?chamber.perLaneMaximum:4*2**v.compression.expansions.length;
  title="Pressure Chamber";icon="architectureIcon";summary=num(chamber.lanes)+" lanes · "+num(chamber.stored)+"/"+num(chamber.capacity)+" assigned";benefit="Release paid crystal charge into useful work.";
  add(api.status(v,installed?"expandPressureChamber":"installPressureChamber"),installed?"Develop":"Install",num(chamber.lanes)+" → "+num(chamber.lanes+1)+" lanes · "+num(chamber.capacity)+" → "+num(chamber.capacity+nextCap)+" dedicated capacity");
 }else if(key==="condenseMana"){
  const j=cond.current?api.lichJob(v):null,n=j?.out.crystal??cond.compression.batch;
  title="Condense Crystals";icon="crystal";summary=num(cond.compression.batch)+" / "+num(max)+" crystals selected";benefit="Manual Lich conversion. Installed compression increases batch capacity, not autonomy.";
  add(cond,"Condense",num(j?.cost.mana??4*n)+" mana → "+num(n)+" crystals");
 }else if(key==="lining"){
  const q=u3bLiningQuote(api,v),l=v.liningLevel,C=1,base=4000;
  const ms=x=>Math.ceil(base/(1+(1+.25*Math.sqrt(x))*Math.sqrt(C)));
  title="Cinder Lining";icon="cinder";summary="Level "+num(l)+" → "+num(l+1)+" · "+num(chamber.combustion.cinder)+" Cinder owned";benefit="Faster charged refinement with retained combustion source; no uncharged or furnace benefit.";
  add(q,"Develop",rate(ms(l)/1000)+" → "+rate(ms(l+1)/1000)+"s · base 4s, charge 1");
 }
 return cols.length?{id:key,title,icon,summary,benefit,cols}:null;
}
export function u3bPanelArt(key){
 const icon=key==="fleet"?"furnace":key==="compression"?"crystal":"architectureIcon";
 return '<div class="u3b-panel-art"><svg aria-hidden="true" viewBox="0 0 180 78"><path d="M6 67H174M20 67V27L38 13H142L160 27V67M20 35H160" fill="none" stroke="#786446" stroke-width="2"/><rect x="57" y="5" width="66" height="65" rx="5" fill="#222d36" stroke="#a98b5d"/><svg x="65" y="10" width="50" height="54" viewBox="0 0 30 34"><use href="#u1-'+icon+'"/></svg><path d="M25 48H52M128 48H155" stroke="#8bdce7" stroke-width="2"/></svg></div>';
}
export function u3bPressureReadings(c){
 const occupied=c.activeLanes.length;
 return '<div class="u3b-readings"><div><small>Release lanes</small><b>'+num(c.lanes)+'</b></div><div><small>Per lane</small><b>'+num(c.perLaneMaximum)+'</b></div><div><small>Occupied</small><b>'+num(occupied)+'</b></div><div><small>Available</small><b>'+num(Math.max(0,c.lanes-occupied))+'</b></div><div><small>General crystals</small><b>'+num(c.generalCrystals)+'</b></div><div><small>Assigned</small><b>'+num(c.stored)+' / '+num(c.capacity)+'</b></div><div><small>Free assigned</small><b>'+num(c.free)+'</b></div><div><small>Locked</small><b>'+num(c.locked)+'</b></div></div>'+
 (occupied?'<div class="detail"><b>Committed release lanes</b>'+c.activeLanes.map(x=>'<p>Lane '+num(x.lane)+' · '+num(x.charge??((x.assigned??0)+(x.general??0)))+' crystals · '+esc(x.actor)+'</p>').join("")+'</div>':'<p>No occupied release lanes.</p>');
}
export function u3bCompressionQuantity(q,broken=false){
 const b=q.compression.batch,m=q.compression.maximum;
 if(!q.visible||m<=1)return "";
 const button=(n,label)=>request({type:"compressionBatch",batch:n},label,broken||n===b||n<1||n>m);
 return '<div class="u3b-quantity"><span>Batch '+num(b)+' / '+num(m)+'</span>'+button(Math.max(1,b-1),"−")+button(Math.min(m,b+1),"+")+button(m,"Max")+'</div>';
}

export function renderArchitectureCard(api,v,key,investment,{tier,broken,collapsed,insidePanel=false}){
 const m=u3bCardModel(api,v,key,tier);if(!m)return "";
 const investments=m.cols.map(({q,label,transition,command})=>{
  const inv=investment(q,label,transition);
  if(command)inv.button='<button class="u3-primary" data-request="'+esc(JSON.stringify(command))+'" '+(!q.ready||q.current||broken?"disabled":"")+'>'+esc(label)+'</button>';
  return inv;
 });
 const extra=key==="condenseMana"?u3bCompressionQuantity(api.status(v,"condenseMana"),broken):"";
 return renderU3aCard({...m,investments,extra,collapsed:!insidePanel&&collapsed,hideHelp:insidePanel});
}
function g2bcPressureStepper(name,value,min,max,auto=false){
 const button=(step,label)=>'<button type="button" data-pressure-step="'+step+'" data-pressure-field="'+name+'" aria-label="'+label+'">'+(step==="minus"?"−":step==="plus"?"+":step==="max"?"Max":"Auto")+'</button>';
 return field(name,value,min,max)+'<div class="controls g2bc-pressure-steps">'+button("minus","Decrease "+name)+button("plus","Increase "+name)+button("max","Maximum "+name)+(auto?button("auto","Automatic lane charge"):"")+'</div>';
}
export function renderPressurePanel(api,v,guidance){
 const c=api.chamberStatus(v),b=u3bPressureBounds(api,v);
 let h=u3bPanelArt("pressure")+u3bPressureReadings(c);
 if(!c.installation)return h+'<p>Install a pressure chamber from its Architecture card. Manual lattice condensation is separate.</p>';
 h+='<p>Allocation moves existing crystals between general and assigned stock; it does not spend fuel or start a Lich action. Occupied claims remain protected.</p>';
 h+=b.manual?section("Crystal allocation",'<p>Assignable range '+num(b.min)+' – '+num(b.max)+'</p>'+form("chamberReserve",g2bcPressureStepper("quantity",c.stored,b.min,b.max),"Apply allocation")):'<p class="risk">Switch refill policy to off or burst before manual allocation.</p>';
 h+='<details data-mw-key="g2bc-advanced-pressure"><summary>Advanced Pressure policy</summary>'+section("Pressure policy",form("chamberPolicy",sel("mode",c.legacyEligible?["off","burst","sustain"]:["off"],c.mode)+field("target",c.target,0,c.capacity),"Apply policy")+form("chamberLaneCharge",g2bcPressureStepper("charge",c.laneCharge,1,c.perLaneMaximum,true),"Apply exact lane charge (blank = auto)")+form("chamberRoute",field("materialTarget",c.materialTarget,0)+'<input type="hidden" name="operation" value="refine">',"Apply refinement target (blank = none)"))+"</details>";
 return h+'<p>Settings apply to future admissions; paid active lanes retain their committed terms.</p>'+guidance();
}
export function renderCompressionPanel(api,v,investment,cardOptions){
 const q=api.status(v,"condenseMana"),c=api.chamberStatus(v),installed=!!v.compression.installation;
 let h=u3bPanelArt("compression")+'<p>Development '+num(installed?1+v.compression.expansions.length:0)+' · maximum '+num(q.compression.maximum)+' crystals per batch · 4s per manual cycle.</p><p>Manual condensation occupies the Lich. Pressure release: '+num(c.perLaneMaximum)+' crystals per installed lane; not condensation capacity.</p>';
 if(q.visible)h+=renderArchitectureCard(api,v,"condenseMana",investment,{...cardOptions,insidePanel:true});
 else h+='<p>Inscribe the crystal lattice when available to unlock manual condensation.</p>';
 if(installed)h+=section("Empowerment energy",form("empowerMode",sel("mode",c.legacyEligible?["raw","crystal","pressure"]:["raw"],v.compression.empowerMode),"Apply energy mode")+(c.installation?form("pressureCharge",field("charge",v.compression.charge,1,c.perLaneMaximum),"Apply working charge"):""));
 return h;
}
export function renderArchitectureDetail(api,v,k,tier,extra){
 const m=u3bCardModel(api,v,k,tier);
 if(!m)return {title:"Architecture",html:"<p>This opportunity is not currently available.</p>"};
 const q=m.cols[0].q;
 return {title:m.title,html:'<p>'+esc(m.benefit)+'</p><p>'+esc(m.cols[0].transition)+'</p><p>'+esc(money(q.cost)+" · "+seconds(q.duration??0))+'</p>'+((q.missing??[]).length?'<p class="risk">'+g2bcDeficitLinks(q.missing)+'</p>':"")+(k==="lattice"?'<p>Manual lattice condensation is available before installing compression equipment.</p>':extra(k))};
}
