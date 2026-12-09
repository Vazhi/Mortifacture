// U1 native Chromium witness. Paid seed path reused from the accepted M1 browser witness.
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
mkdirSync(out,{recursive:true});const entry="mountConversionOpening(conversionOpening);";assert.equal(source.split(entry).length,2);
const html=source.replace(entry,"{const a=conversionOpening,remember=v=>(window.u1State=v,v);mountConversionOpening({...a,start:()=>remember(a.start()),load:s=>remember(a.load(s)),submit:(v,r)=>remember(a.submit(v,r)),advanceTo:(v,t)=>remember(a.advanceTo(v,t))});}");
const file=new URL("schema74-u1-instrumented.html",out);writeFileSync(file,html);
const browser=await chromium.launch({headless:true,timeout:15000});
const seeds=[api.submit(api.start(),{type:"protectLichCommitment"}),paidStokerSeed(false,false,false,"body"),paidStokerSeed(false,false,false,"transmutation"),paidStokerSeed()];
try{
 for(const width of [320,390,430]){
  const ctx=await browser.newContext({viewport:{width,height:800}});try{
   for(const [i,seed] of seeds.entries()){
    const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(({save})=>{Object.defineProperty(performance,"now",{value:()=>0});window.setInterval=()=>1;localStorage.setItem("mortifacture-conversion-74",JSON.stringify({save,ui:{portraitPage:"work",portraitTool:"lich",portraitDetail:false}}))},{save:api.save(seed)});
    await p.goto(file.href);const state=()=>p.evaluate(()=>window.u1State),nav=k=>p.locator('#mw .nav [data-tool="'+k+'"]');
    await p.locator('[data-u1-scene="lich"]').waitFor({state:"visible"});
    const before=await state();
    assert.equal(await p.locator('#mw .nav button').count(),3);
    assert.equal(await p.locator('[data-u1-art="body"]').isVisible(),i>0);
    const fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("mw").scrollWidth<=document.getElementById("mw").clientWidth+1);
    assert(await fit(),"Lich horizontal fit "+width);
    const term=p.locator('#mw-content [data-u1-tip]').first(),tip=p.locator("#u1-tooltip");
    assert.equal(await term.evaluate(b=>b.closest("[data-u3-card]")?.dataset.u3Card),"draw","original first symbol is the canonical Draw Mana compact-card term");
    const frames=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const shown=async()=>{assert(await tip.isVisible(),"compact symbol tooltip remains visible");assert.equal(await tip.getAttribute("role"),"tooltip");assert.equal(await tip.innerText(),await term.getAttribute("data-u1-tip"));assert.equal(await term.getAttribute("aria-describedby"),"u1-tooltip");assert(await tip.evaluate(t=>{const r=t.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&t.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),"tooltip is on-screen and not occluded")};
    await term.click();await shown();await frames();await shown();
    await p.evaluate(()=>{const s=document.getElementById("mw-scroll");s.scrollTop+=s.scrollTop<s.scrollHeight-s.clientHeight-4?4:-4});await frames();await shown();
    await p.evaluate(()=>window.dispatchEvent(new Event("resize")));await frames();await shown();
    await p.keyboard.press("Escape");assert(!await tip.isVisible());assert.equal(await term.getAttribute("aria-describedby"),null);assert(await term.evaluate(b=>b===document.activeElement),"Escape preserves symbol focus");
    await term.press("Enter");await frames();await shown();await term.press("Space");assert(!await tip.isVisible());await term.press("Space");await frames();await shown();await term.click();assert(!await tip.isVisible());assert.deepEqual(await state(),before,"tooltip, scrolling, refresh and keyboard activation are read-only");
    await term.click();await frames();await shown();
    await nav("workers").click();assert(!await tip.isVisible(),"outside navigation dismisses tooltip");await p.locator('[data-u1-scene="workers"]').waitFor({state:"visible"});assert(await fit(),"Workshop fit "+width);
    const inquiry=p.locator('#mw-scene [data-u1-scene="workers"] [data-select="inquiry"]:not([hidden])');assert.equal(await inquiry.count(),i>0?1:0);if(i>0){await inquiry.click();await nav("workers").click();}
    await nav("architecture").click();await p.locator('[data-u1-scene="architecture"]').waitFor({state:"visible"});assert(await fit(),"Architecture fit "+width);
    if(i===3){
     const fleet=p.locator('#mw-content [data-u3-card="mana-furnaces"]');assert.equal(await fleet.count(),1);assert(await fleet.isVisible());
     const opener=p.locator('#mw-scene [data-u1-scene="architecture"] button.hotspot[data-furnace-open]');assert.equal(await opener.count(),1);assert(await opener.isVisible());
     const dialog=p.locator('#furnace-fleet');assert(!await dialog.isVisible());
     await opener.click();assert(await dialog.isVisible());assert(await dialog.evaluate(e=>e.open&&e.matches(":modal")));assert(await dialog.locator('[data-furnace-apply]').isVisible());
     await p.keyboard.press("Escape");assert(!await dialog.isVisible());assert.equal(await dialog.evaluate(e=>e.open),false);assert(await opener.evaluate(e=>e===document.activeElement),"Escape must restore focus to the Architecture fleet hotspot");
     assert.deepEqual(await state(),before,"fleet opening and Escape dismissal must not change economic state");
    }
    await nav("lich").click();await p.locator("#u1-journal").click();assert(await p.getByRole("heading",{name:"Journal",exact:true}).isVisible());await nav("lich").click();assert.deepEqual(await state(),before,"navigation and tooltips must not change economic state");
    if(i===0){const draw=p.locator('#mw-content [data-admit][data-op="draw"]');assert(await draw.isEnabled());await draw.click();assert.equal((await state()).selected,"draw","fresh physical Draw");assert.deepEqual(await state(),api.submit(before,{type:"select",op:"draw"}),"fresh exact admission");}
    assert.deepEqual(errors,[]);await p.close();
   }
  }finally{await ctx.close()}
 }
 console.log("U1 native scene/navigation/compact-action witness passed at 320, 390 and 430px.");
}finally{await browser.close()}
