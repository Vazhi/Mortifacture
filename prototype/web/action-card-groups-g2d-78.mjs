// Ordering only; the existing canonical card renderers own commands,
// visibility, unlocks, disclosure and persisted choices.
/** Defines display groups and card order for personal actions. Freeze applies to the outer array only; treat nested group data as read-only. */
export const g2dPersonalGroups=Object.freeze([
 {id:"mana",title:"Mana",ids:["draw","deepenDraw","thermalPilot"]},
 {id:"remains",title:"Remains",ids:["recover","deepenRecovery","compactRemains"]},
 {id:"vessel",title:"Vessel",ids:["embody"]},
 {id:"material",title:"Material",ids:["refine","densifyMaterial"]}
]);
/** Derives the flat personal action ID list from the group definitions, avoiding a second manually maintained list. */
export const g2dPersonalIds=Object.freeze(g2dPersonalGroups.flatMap(g=>g.ids));
/** Lists the four workshop role IDs used by this grouping module. */
export const g2dWorkshopRoles=Object.freeze(["collector","refiner","stoker","channeler"]);
/** Renders cards in group order using the supplied renderer. Omits headings for groups whose combined markup is empty; group IDs and titles must be trusted markup inputs. */
export function renderG2dGroups(groups,render){
 return groups.map(g=>{const html=g.ids.map(render).join("");return html?'<h3 data-mw-key="g2d-group-'+g.id+'">'+g.title+'</h3>'+html:""}).join("");
}
/** Groups workshop cards by production purpose. Includes channeler only when available returns truthy; routes excavation upgrades to the excavation renderer and all other IDs to the role renderer. */
export function renderG2dWorkshop(role,excavation,available,other){
 return renderG2dGroups([
  {id:"excavation",title:"Remains · excavation",ids:["collector","developExcavation","developExcavationTools"]},
  {id:"refinement",title:"Material · refinement",ids:["refiner"]},
  {id:"mana-production",title:"Mana · production",ids:["stoker",...(available("channeler")?["channeler"]:[])]},
  {id:"other-production",title:"Other workforce",ids:other}
 ],id=>id==="developExcavation"||id==="developExcavationTools"?excavation(id):role(id));
}
