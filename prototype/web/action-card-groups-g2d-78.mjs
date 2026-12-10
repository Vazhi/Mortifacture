// Ordering only; the existing canonical card renderers own commands,
// visibility, unlocks, disclosure and persisted choices.
export const g2dPersonalGroups=Object.freeze([
 {id:"mana",title:"Mana",ids:["draw","deepenDraw","thermalPilot"]},
 {id:"remains",title:"Remains",ids:["recover","deepenRecovery","compactRemains"]},
 {id:"vessel",title:"Vessel",ids:["embody"]},
 {id:"material",title:"Material",ids:["refine","densifyMaterial"]}
]);
export const g2dPersonalIds=Object.freeze(g2dPersonalGroups.flatMap(g=>g.ids));
export const g2dWorkshopRoles=Object.freeze(["collector","refiner","stoker","channeler"]);
export function renderG2dGroups(groups,render){
 return groups.map(g=>{const html=g.ids.map(render).join("");return html?'<h3 data-mw-key="g2d-group-'+g.id+'">'+g.title+'</h3>'+html:""}).join("");
}
export function renderG2dWorkshop(role,excavation,available,other){
 return renderG2dGroups([
  {id:"excavation",title:"Remains · excavation",ids:["collector","developExcavation","developExcavationTools"]},
  {id:"refinement",title:"Material · refinement",ids:["refiner"]},
  {id:"mana-production",title:"Mana · production",ids:["stoker",...(available("channeler")?["channeler"]:[])]},
  {id:"other-production",title:"Other workforce",ids:other}
 ],id=>id==="developExcavation"||id==="developExcavationTools"?excavation(id):role(id));
}
