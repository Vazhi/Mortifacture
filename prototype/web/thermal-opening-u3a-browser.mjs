// U3a native Chromium witness; paid seed path reused from U1.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-74-engine.mjs";
function paidStokerSeed(charged=false,second=false,prebuild=false,stage="fleet"){let v=api.start(),trace=[];const ok=(b,m)=>{if(!b)throw Error(m)};function submit(r){v=api.submit(v,r)}function advance(ms){v=api.advanceTo(v,v.now+ms)}function buy(op){const q=api.status(v,op);ok(q.ready,op+" not ready: "+q.missing+" "+JSON.stringify(v.stock));submit({type:"invoke",op});const j=api.lichJob(v);ok(j?.op===op,"bad admission "+op);advance(j.due-v.now);trace.push([op,v.now,v.stock.mana,v.stock.remains,v.stock.material]);}function recur(op,ms){submit({type:"select",op});advance(ms);submit({type:"stop"})}function supply(cost){for(let i=0;i<100;i++){let k=["mana","remains","material"].find(k=>v.stock[k]<(cost[k]??0));if(!k)return;if(k==="mana")recur("draw",20000);else if(k==="remains"){recur("recover",15000)}else{if(v.stock.mana<120)recur("draw",30000);else if(v.stock.remains<80)recur("recover",30000);else recur("refine",12000);}}throw Error("supply exhausted "+JSON.stringify(cost)+" "+JSON.stringify(v.stock))}function acquire(op){supply(api.status(v,op).cost);buy(op)}function proof(C,abort=false){const d=api.conductionDraft(v,C,"auto"),q=d.quote;ok(q.ready,q.missing.join(";"));const before=JSON.stringify(v),request={type:"invokeTrial",op:"trialConductionThermal",targets:d.targets,intensity:C,signature:q.signature};let rejected=false;try{api.submit(v,{...request,signature:q.signature+"stale"})}catch{rejected=true}ok(rejected&&JSON.stringify(v)===before,"stale request atomic");const spent={...v.stats.spent};submit(request);const j=api.lichJob(v);ok(j?.prepaid,"prepayment");for(const [k,x] of Object.entries(q.cost))ok(v.stats.spent[k]-spent[k]===x,"exact admission debit "+k);if(abort){submit({type:"stop"});return q;}advance(j.due-v.now);trace.push(["proof C"+C,v.now,v.stock.mana,v.stock.remains,v.stock.material,q.qualified,q.receiver.delivered]);return q}
submit({type:"protectLichCommitment"});recur("draw",16000);recur("recover",9000);buy("embody");if(stage==="body")return v;buy("animate");buy("animate");advance(15000);recur("draw",40000);buy("empower");buy("empower");recur("draw",20000);submit({type:"project",op:"trialTransmutationThermal"});advance(16000);ok(v.activeTraits.imprintRefine==="Thermal","transmutation");if(stage==="transmutation")return v;for(let i=0;i<4;i++)acquire("deepenDraw");for(let i=0;i<3;i++)acquire("animate");acquire("developExcavation");supply({mana:120,remains:80,material:20});proof(0,true);supply({mana:120,remains:80,material:20});proof(0);acquire("developTransmutation");acquire("developTransmutation");for(let i=0;i<7;i++)acquire("forge");acquire("lattice");acquire("installPressureChamber");for(let i=0;i<4;i++)acquire("condenseMana");submit({type:"suspend",kind:"refiner",value:true});supply({mana:400,remains:250,material:300});submit({type:"suspend",kind:"refiner",value:false});const q=proof(4);ok(q.qualified,"pass needed");submit({type:"suspend",kind:"refiner",value:true});if(prebuild)return v;acquire("buildManaFurnace");acquire("createStoker");
 if(charged){submit({type:"suspend",kind:"stoker",value:true});supply({mana:200,material:96});for(let i=0;i<3;i++)acquire("condenseMana");submit({type:"chamberReserve",quantity:2});submit({type:"setFurnaceFleet",target:16,retention:0,charge:2,fallback:false});submit({type:"suspend",kind:"stoker",value:false});}
 submit({type:"modifyTarget",op:"empower",kind:"stoker"});
 if(second){submit({type:"suspend",kind:"stoker",value:true});acquire("buildManaFurnace");acquire("expandManaFurnace");supply(api.furnaceDevelopment(v,1).cost);if(second===3)acquire("buildManaFurnace");}
 return v;
}

const source=readFileSync(new URL("./mortifacture-thermal-opening-polish-74.html",import.meta.url),"utf8"),out=new URL("./test-output/",import.meta.url);
mkdirSync(out,{recursive:true});
const entry="mountConversionOpening(conversionOpening);";assert.equal(source.split(entry).length,2);
const html=source.replace(entry,"{const a=conversionOpening,remember=v=>(window.u3aState=v,v);mountConversionOpening({...a,start:()=>remember(a.start()),load:s=>remember(a.load(s)),submit:(v,r)=>remember(a.submit(v,r)),advanceTo:(v,t)=>remember(a.advanceTo(v,t))});}");
const file=new URL("schema74-u3a-instrumented.html",out);writeFileSync(file,html);
const browser=await chromium.launch({headless:true,timeout:15000}),seed=paidStokerSeed();
try{
 for(const width of [320,390,430]){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
   await p.addInitScript(({save})=>{Object.defineProperty(performance,"now",{value:()=>0});window.setInterval=()=>1;localStorage.setItem("mortifacture-conversion-74",JSON.stringify({save,ui:{portraitPage:"work",portraitTool:"workers",portraitDetail:false}}))},{save:api.save(seed)});
   await p.goto(file.href);
   const state=()=>p.evaluate(()=>window.u3aState),nav=k=>p.locator('#mw .nav [data-tool="'+k+'"]'),spot=k=>p.locator('#mw-scene [data-u1-scene="workers"] [data-select="'+k+'"]'),card=k=>p.locator('#mw-content [data-u3-card="'+k+'"]'),fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("mw").scrollWidth<=document.getElementById("mw").clientWidth+1);
   const before=await state();
   assert.equal(await p.locator('#mw-scene [data-u1-scene="workers"] button[data-select]').count(),3);
   for(const k of ["worker-detail","excavation","inquiry"])assert(await spot(k).isVisible(),k);
   for(const k of ["collector","refiner","stoker"])assert.equal(await card(k).count(),1);
   assert(await fit(),"Workshop fit "+width);
   const collector=card("collector"),toggle=collector.locator('[data-u3-collapse]'),help=collector.locator('[data-u3-detail]');
   await toggle.click();assert.equal(await toggle.getAttribute("aria-expanded"),"false");assert(!await help.isVisible());
   await nav("lich").click();await nav("workers").click();assert.equal(await toggle.getAttribute("aria-expanded"),"false");
   await toggle.click();await help.click();assert(await p.locator("#u3-detail").isVisible());assert(await fit());
   await p.keyboard.press("Escape");assert(!await p.locator("#u3-detail").isVisible());assert(await help.evaluate(e=>e===document.activeElement));
   await spot("worker-detail").click();assert(await p.getByRole("heading",{name:"Workers",exact:true}).isVisible());assert(await fit());assert.equal(await p.locator('#mw-content [data-u3-card]').count(),0);
   await nav("workers").click();await spot("excavation").click();assert(await card("developExcavation").isVisible());assert(await card("developExcavationTools").isVisible());assert(await fit());
   await nav("architecture").click();assert.equal(await p.locator('#mw-content [data-go="developExcavation"],#mw-content [data-go="developExcavationTools"],#mw-content [data-u3-card="developExcavation"]').count(),0);
   await nav("workers").click();assert.deepEqual(await state(),before,"navigation, collapse and details are non-mechanical");
   const q=api.status({...before,modifyTarget:{...before.modifyTarget,empower:"collector"}},"empower");
   const action=card("collector").locator('[data-op="empower"]'),mode=await action.getAttribute("data-admit");assert(q.ready&&await action.isEnabled());
   await action.click();const actual=await state(),expected=api.submit(api.submit(before,{type:"modifyTarget",op:"empower",kind:"collector"}),{type:mode,op:"empower"});assert.deepEqual(actual,expected,"exact role admission");
   assert.deepEqual(errors,[]);
  }finally{await ctx.close()}
 }
 console.log("U3a native Workshop/card/navigation witness passed at 320, 390 and 430px.");
}finally{await browser.close()}
