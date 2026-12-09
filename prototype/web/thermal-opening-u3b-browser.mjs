// U3b native Chromium witness; paid seed path reused from U3a.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-74-engine.mjs";
function paidStokerSeed(charged=false,second=false,prebuild=false,stage="fleet"){let v=api.start(),trace=[];const ok=(b,m)=>{if(!b)throw Error(m)};function submit(r){v=api.submit(v,r)}function advance(ms){v=api.advanceTo(v,v.now+ms)}function buy(op){const q=api.status(v,op);ok(q.ready,op+" not ready: "+q.missing+" "+JSON.stringify(v.stock));submit({type:"invoke",op});const j=api.lichJob(v);ok(j?.op===op,"bad admission "+op);advance(j.due-v.now);trace.push([op,v.now,v.stock.mana,v.stock.remains,v.stock.material]);}function recur(op,ms){submit({type:"select",op});advance(ms);submit({type:"stop"})}function supply(cost){for(let i=0;i<100;i++){let k=["mana","remains","material"].find(k=>v.stock[k]<(cost[k]??0));if(!k)return;if(k==="mana")recur("draw",20000);else if(k==="remains"){recur("recover",15000)}else{if(v.stock.mana<120)recur("draw",30000);else if(v.stock.remains<80)recur("recover",30000);else recur("refine",12000);}}throw Error("supply exhausted "+JSON.stringify(cost)+" "+JSON.stringify(v.stock))}function acquire(op){supply(api.status(v,op).cost);buy(op)}function proof(C,abort=false){const d=api.conductionDraft(v,C,"auto"),q=d.quote;ok(q.ready,q.missing.join(";"));const before=JSON.stringify(v),request={type:"invokeTrial",op:"trialConductionThermal",targets:d.targets,intensity:C,signature:q.signature};let rejected=false;try{api.submit(v,{...request,signature:q.signature+"stale"})}catch{rejected=true}ok(rejected&&JSON.stringify(v)===before,"stale request atomic");const spent={...v.stats.spent};submit(request);const j=api.lichJob(v);ok(j?.prepaid,"prepayment");for(const [k,x] of Object.entries(q.cost))ok(v.stats.spent[k]-spent[k]===x,"exact admission debit "+k);if(abort){submit({type:"stop"});return q;}advance(j.due-v.now);trace.push(["proof C"+C,v.now,v.stock.mana,v.stock.remains,v.stock.material,q.qualified,q.receiver.delivered]);return q}
submit({type:"protectLichCommitment"});recur("draw",16000);recur("recover",9000);buy("embody");if(stage==="body")return v;buy("animate");buy("animate");advance(15000);recur("draw",40000);buy("empower");buy("empower");recur("draw",20000);submit({type:"project",op:"trialTransmutationThermal"});advance(16000);ok(v.activeTraits.imprintRefine==="Thermal","transmutation");if(stage==="transmutation")return v;for(let i=0;i<4;i++)acquire("deepenDraw");for(let i=0;i<3;i++)acquire("animate");acquire("developExcavation");supply({mana:120,remains:80,material:20});proof(0,true);supply({mana:120,remains:80,material:20});proof(0);acquire("developTransmutation");acquire("developTransmutation");for(let i=0;i<7;i++)acquire("forge");acquire("lattice");if(stage==="lattice")return v;acquire("installPressureChamber");if(stage==="pressure"){acquire("installCompression");return v;}for(let i=0;i<4;i++)acquire("condenseMana");submit({type:"suspend",kind:"refiner",value:true});supply({mana:400,remains:250,material:300});submit({type:"suspend",kind:"refiner",value:false});const q=proof(4);ok(q.qualified,"pass needed");submit({type:"suspend",kind:"refiner",value:true});if(prebuild)return v;acquire("buildManaFurnace");acquire("createStoker");
 if(charged){submit({type:"suspend",kind:"stoker",value:true});supply({mana:200,material:96});for(let i=0;i<3;i++)acquire("condenseMana");submit({type:"chamberReserve",quantity:2});submit({type:"setFurnaceFleet",target:16,retention:0,charge:2,fallback:false});submit({type:"suspend",kind:"stoker",value:false});}
 submit({type:"modifyTarget",op:"empower",kind:"stoker"});
 if(second){submit({type:"suspend",kind:"stoker",value:true});acquire("buildManaFurnace");acquire("expandManaFurnace");supply(api.furnaceDevelopment(v,1).cost);if(second===3)acquire("buildManaFurnace");}
 return v;
}

const source=readFileSync(new URL("./mortifacture-thermal-opening-polish-74.html",import.meta.url),"utf8"),out=new URL("./test-output/",import.meta.url);
mkdirSync(out,{recursive:true});
function instrument(source,name){
 const entry="mountConversionOpening(conversionOpening);";
 assert.equal(source.split(entry).length,2);
 const html=source.replace(entry,"{const a=conversionOpening,remember=v=>(window.u3bState=v,v);mountConversionOpening({...a,start:()=>remember(a.start()),load:s=>remember(a.load(s)),submit:(v,r)=>remember(a.submit(v,r)),advanceTo:(v,t)=>remember(a.advanceTo(v,t))});}");
 const file=new URL(name,out);writeFileSync(file,html);return file;
}
const file=instrument(source,"schema74-u3b-instrumented.html");
const baseline=process.argv[2]?instrument(readFileSync(process.argv[2],"utf8"),"schema74-m2-baseline.html"):null;

// M2: compare affected rendered surfaces from the same earned save and clock.
async function projectionMarkup(ctx,artifact,seed){
 const p=await ctx.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 try{
  await p.addInitScript(save=>{
   let now=0,timer;
   Object.defineProperty(performance,"now",{value:()=>now});
   window.setInterval=fn=>(timer=fn,1);
   window.m2Advance=ms=>{now+=ms;timer()};
   localStorage.setItem("mortifacture-conversion-74",JSON.stringify({save,ui:{portraitPage:"work",portraitTool:"workers",portraitDetail:false}}));
  },api.save(seed));
  await p.goto(artifact.href);
  await p.evaluate(()=>window.m2Advance(1501));
  const nav=k=>p.locator('#mw .nav [data-tool="'+k+'"]'),content=p.locator("#mw-content");
  const snap={roles:await content.innerHTML()};
  await content.locator('[data-u3-detail="collector"]').click();
  snap.roleDetail=await p.locator("#u3-detail").innerHTML();
  await p.keyboard.press("Escape");
  for(const key of ["worker-detail","excavation"]){
   await p.locator('#mw-scene [data-u1-scene="workers"] [data-select="'+key+'"]').click();
   snap[key]=await content.innerHTML();
   await nav("workers").click();
  }
  await nav("architecture").click();
  snap.architecture=await content.innerHTML();
  for(const key of ["pressure","compression"]){
   await p.locator('#mw-scene [data-u1-scene="architecture"] [data-u3-detail="'+key+'"]').click();
   snap[key]=await p.locator("#u3-detail").innerHTML();
   await p.keyboard.press("Escape");
  }
  await p.locator("#resource-mana").press("Enter");
  snap.overview=await p.locator("#info-content").innerHTML();
  await p.locator('#info [data-resource-view="mana"][data-detailed="true"]').click();
  snap.flows=await p.locator("#info-content").innerHTML();
  assert(snap.flows.includes("Actual paid flows · last 1.501s"));
  snap.state=await p.evaluate(()=>window.u3bState);
  assert.deepEqual(snap.state,api.advanceTo(seed,seed.now+1501),"projection checks are read-only");
  assert.deepEqual(errors,[]);
  return snap;
 }finally{await p.close()}
}
const browser=await chromium.launch({headless:true,timeout:15000});
const seeds=[["lattice",paidStokerSeed(false,false,false,"lattice")],["installed",paidStokerSeed(false,false,false,"pressure")],["fleet",paidStokerSeed(true,2)]];
try{
 for(const width of [320,390,430])for(const [stage,seed] of seeds){
  const ctx=await browser.newContext({viewport:{width,height:900}});
  try{
   const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
   await p.addInitScript(({save})=>{Object.defineProperty(performance,"now",{value:()=>0});window.setInterval=()=>1;localStorage.setItem("mortifacture-conversion-74",JSON.stringify({save,ui:{portraitPage:"work",portraitTool:"architecture",portraitDetail:false}}))},{save:api.save(seed)});
   await p.goto(file.href);
   const state=()=>p.evaluate(()=>window.u3bState),nav=k=>p.locator('#mw .nav [data-tool="'+k+'"]'),scene=p.locator('#mw-scene [data-u1-scene="architecture"]'),card=k=>p.locator('#mw-content [data-u3-card="'+k+'"]'),fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("mw").scrollWidth<=document.getElementById("mw").clientWidth+1);
   const before=await state();assert.equal(await scene.locator("button.hotspot").count(),3);
   for(const k of ["compression","pressure","condenseMana"])assert.equal(await card(k).count(),1);
   assert(await fit(),stage+" Architecture "+width);
   await nav("lich").click();assert.equal(await p.locator('#mw-content [data-op="condenseMana"],#mw-content [data-go="condenseMana"]').count(),0);
   await nav("architecture").click();
   const toggle=card("compression").locator("[data-u3-collapse]");
   await toggle.click();assert.equal(await toggle.getAttribute("aria-expanded"),"false");await nav("workers").click();await nav("architecture").click();assert.equal(await toggle.getAttribute("aria-expanded"),"false");await toggle.click();
   const compression=scene.locator('[data-u3-detail="compression"]');assert(await compression.isVisible());await compression.click();assert(await p.locator("#u3-detail").isVisible());assert(await p.locator('#u3-detail [data-op="condenseMana"]').isVisible());assert(await fit());
   await p.keyboard.press("Escape");assert(!await p.locator("#u3-detail").isVisible());
   const pressure=scene.locator('[data-u3-detail="pressure"]');await pressure.click();assert(await p.locator("#u3-detail").isVisible());assert(await p.locator("#u3-detail").getByText("General crystals",{exact:true}).isVisible());assert(await fit());await p.keyboard.press("Escape");
   if(stage==="fleet"){
    const fleet=card("mana-furnaces");assert.equal(await fleet.count(),1);
    assert.equal(await fleet.locator('[data-op="buildManaFurnace"],[data-op="expandManaFurnace"]').count(),2);
    await scene.locator("[data-furnace-open]").click();assert(await p.locator('[data-furnace-apply]').isVisible());assert(await fit());
    await p.locator('[data-furnace-tier="1"]').click();await p.locator('[data-furnace-cancel]').first().click();
    assert(await fleet.locator('[data-request]').count()>=1);
    assert.equal(await card("lining").count(),1);
   }
   assert.deepEqual(await state(),before,"view/tier changes must be read-only");
   const action=card("condenseMana").locator('[data-op="condenseMana"]'),mode=await action.getAttribute("data-admit");assert(await action.isEnabled());await action.click();
   assert.deepEqual(await state(),api.submit(before,{type:mode,op:"condenseMana"}),"exact condensation admission");
   assert.deepEqual(errors,[]);
  }finally{await ctx.close()}
 }
 if(baseline){
  const ctx=await browser.newContext({viewport:{width:390,height:900}});
  try{
   for(const [stage,seed] of seeds){
    assert.deepEqual(await projectionMarkup(ctx,file,seed),await projectionMarkup(ctx,baseline,seed),stage+" M2 markup and state");
   }
  }finally{await ctx.close()}
  console.log("M2 exact parent parity passed for rendered Workshop, Architecture and resource projections plus state in three earned saves.");
 }
 console.log("U3b native Architecture witness passed at 320, 390 and 430px, across lattice-only, installed and fleet states.");
}finally{await browser.close()}
