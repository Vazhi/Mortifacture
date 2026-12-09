// Native U2 owner witness. Actual paid U1 progression; virtual clock only for deterministic timing.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-74-engine.mjs";
function paidStokerSeed(charged=false,second=false,prebuild=false,stage="fleet"){let v=api.start(),trace=[];const ok=(b,m)=>{if(!b)throw Error(m)};function submit(r){v=api.submit(v,r)}function advance(ms){v=api.advanceTo(v,v.now+ms)}function buy(op){const q=api.status(v,op);ok(q.ready,op+" not ready: "+q.missing+" "+JSON.stringify(v.stock));submit({type:"invoke",op});const j=api.lichJob(v);ok(j?.op===op,"bad admission "+op);advance(j.due-v.now);trace.push([op,v.now,v.stock.mana,v.stock.remains,v.stock.material]);}function recur(op,ms){submit({type:"select",op});advance(ms);submit({type:"stop"})}function supply(cost){for(let i=0;i<100;i++){let k=["mana","remains","material"].find(k=>v.stock[k]<(cost[k]??0));if(!k)return;if(k==="mana")recur("draw",20000);else if(k==="remains"){recur("recover",15000)}else{if(v.stock.mana<120)recur("draw",30000);else if(v.stock.remains<80)recur("recover",30000);else recur("refine",12000);}}throw Error("supply exhausted "+JSON.stringify(cost)+" "+JSON.stringify(v.stock))}function acquire(op){supply(api.status(v,op).cost);buy(op)}function proof(C,abort=false){const d=api.conductionDraft(v,C,"auto"),q=d.quote;ok(q.ready,q.missing.join(";"));const before=JSON.stringify(v),request={type:"invokeTrial",op:"trialConductionThermal",targets:d.targets,intensity:C,signature:q.signature};let rejected=false;try{api.submit(v,{...request,signature:q.signature+"stale"})}catch{rejected=true}ok(rejected&&JSON.stringify(v)===before,"stale request atomic");const spent={...v.stats.spent};submit(request);const j=api.lichJob(v);ok(j?.prepaid,"prepayment");for(const [k,x] of Object.entries(q.cost))ok(v.stats.spent[k]-spent[k]===x,"exact admission debit "+k);if(abort){submit({type:"stop"});return q;}advance(j.due-v.now);trace.push(["proof C"+C,v.now,v.stock.mana,v.stock.remains,v.stock.material,q.qualified,q.receiver.delivered]);return q}
submit({type:"protectLichCommitment"});recur("draw",16000);recur("recover",9000);buy("embody");if(stage==="body")return v;buy("animate");buy("animate");advance(15000);recur("draw",40000);buy("empower");buy("empower");recur("draw",20000);submit({type:"project",op:"trialTransmutationThermal"});advance(16000);ok(v.activeTraits.imprintRefine==="Thermal","transmutation");if(stage==="transmutation")return v;for(let i=0;i<4;i++)acquire("deepenDraw");for(let i=0;i<3;i++)acquire("animate");acquire("developExcavation");supply({mana:120,remains:80,material:20});if(stage==="weak-proof")return v;proof(0,true);supply({mana:120,remains:80,material:20});proof(0);acquire("developTransmutation");acquire("developTransmutation");for(let i=0;i<7;i++)acquire("forge");acquire("lattice");acquire("installPressureChamber");for(let i=0;i<4;i++)acquire("condenseMana");submit({type:"suspend",kind:"refiner",value:true});supply({mana:400,remains:250,material:300});submit({type:"suspend",kind:"refiner",value:false});if(stage==="charged-proof")return v;const q=proof(4);ok(q.qualified,"pass needed");submit({type:"suspend",kind:"refiner",value:true});if(prebuild)return v;acquire("buildManaFurnace");acquire("createStoker");
 if(charged){submit({type:"suspend",kind:"stoker",value:true});supply({mana:200,material:96});for(let i=0;i<3;i++)acquire("condenseMana");submit({type:"chamberReserve",quantity:2});submit({type:"setFurnaceFleet",target:16,retention:0,charge:2,fallback:false});submit({type:"suspend",kind:"stoker",value:false});}
 submit({type:"modifyTarget",op:"empower",kind:"stoker"});
 if(second){submit({type:"suspend",kind:"stoker",value:true});acquire("buildManaFurnace");acquire("expandManaFurnace");supply(api.furnaceDevelopment(v,1).cost);if(second===3)acquire("buildManaFurnace");}
 return v;
}

const source=readFileSync(new URL("./mortifacture-thermal-opening-polish-74.html",import.meta.url),"utf8"),out=new URL("./test-output/",import.meta.url);
mkdirSync(out,{recursive:true});const entry="mountConversionOpening(conversionOpening);";assert.equal(source.split(entry).length,2);
const html=source.replace(entry,"{const a=conversionOpening,remember=v=>(window.u2State=v,v);mountConversionOpening({...a,start:()=>remember(a.start()),load:s=>remember(a.load(s)),submit:(v,r)=>remember(a.submit(v,r)),advanceTo:(v,t)=>remember(a.advanceTo(v,t))});}");
const file=new URL("schema74-u2-instrumented.html",out);writeFileSync(file,html);
const browser=await chromium.launch({headless:true,timeout:15000});
try{
 const weak=paidStokerSeed(false,false,false,"weak-proof"),charged=paidStokerSeed(false,false,false,"charged-proof");
 for(const width of [320,390,430]){
  const ctx=await browser.newContext({viewport:{width,height:900}});try{
   for(const [seed,kind] of [[api.submit(api.start(),{type:"protectLichCommitment"}),"opening"],[weak,"weak"],[charged,"charged"]]){
    const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await p.addInitScript(({save})=>{let clock=0,tick;Object.defineProperty(performance,"now",{value:()=>clock});window.setInterval=f=>(tick=f,1);window.u2Tick=ms=>{clock+=ms;tick()};localStorage.setItem("mortifacture-conversion-74",JSON.stringify({save,ui:{portraitPage:"work",portraitTool:"lich",portraitDetail:false}}))},{save:api.save(seed)});
    await p.goto(file.href);const state=()=>p.evaluate(()=>window.u2State),nav=k=>p.locator('#mw .nav [data-tool="'+k+'"]'),fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("mw").scrollWidth<=document.getElementById("mw").clientWidth+1);
    const before=await state();assert.equal(await p.locator("#mw-mode").evaluate(e=>e.tagName),"SPAN");assert.equal(await p.locator('#mw-scene [data-u1-scene="workers"] button[data-select]').count(),3);await nav("workers").click();
    const inquiry=p.locator('#mw-scene [data-u1-scene="workers"] [data-select="inquiry"]:not([hidden])');assert.equal(await inquiry.count(),kind==="opening"?0:1);assert(await fit());
    if(kind!=="opening"){
     await inquiry.click();await p.locator('#mw-content [data-go="trialConductionThermal"]').click();assert(await p.locator("#w3-conduction").isVisible());assert(await fit());
     const quote=(mode,C,route)=>api.conductionDraft(before,C,mode,route).quote;
     const show=async q=>{assert.equal((await p.locator("#w3-pulse").innerText()).replace(/,/g,""),q.receiver.delivered+" / 384");assert.equal(await p.locator("#w3-commission").innerText(),"Begin experiment");assert.equal(await p.locator("#w3-commission").isEnabled(),q.ready);};
     await show(quote("auto",0));await p.locator('[data-proof-plan="bank"]').click();await show(quote("bank",0));
     await p.locator('[data-proof-plan="manual"]').click();await show(quote("bank",0));await p.locator('[data-proof-plan="clear"]').click();assert(!(await p.locator("#w3-commission").isEnabled()));await p.locator('[data-proof-plan="auto"]').click();await show(quote("auto",0));
     await p.locator('[data-disclosure="w3-preparation"] summary').click();await p.locator('[data-participant-go="forge"]').click();assert.deepEqual(await state(),before);await p.getByRole("button",{name:"Return to experiment",exact:true}).click();await show(quote("auto",0));assert.deepEqual(await state(),before);
     if(kind==="charged"){
      await p.locator('[data-conduction-step="1"]').click();await show(quote("auto",1));await p.locator('[data-proof-route="installed"]').click();await show(quote("auto",1,"installed"));await p.locator('[data-conduction-step="max"]').click();const q=quote("auto",4,"installed");await show(q);assert(q.qualified);await p.locator("#w3-commission").click();const paid=await state(),j=api.lichJob(paid);assert(j?.prepaid);assert.equal(j.integration.signature,q.signature);await p.evaluate(ms=>window.u2Tick(ms),j.due-paid.now);assert((await state()).activeTraits.imprintChannel==="Thermal");
     }else{
      const q=quote("auto",0);assert(q.ready&&!q.qualified);await p.locator("#w3-commission").click();const paid=await state(),j=api.lichJob(paid);assert(j?.prepaid);assert.equal(j.integration.signature,q.signature);await p.locator("#w3-cancel").click();const interrupted=await state();assert(interrupted.events.some(e=>e.type==="experimentAborted"&&e.op==="trialConductionThermal"));assert(await p.locator('[data-mw-key="w3-paid-receipt"]').isVisible());
     }
    }else assert.deepEqual(await state(),before);
    assert.deepEqual(errors,[]);await p.close();
   }
   // Physical stale activation: a real ordinary refiner completion changes the
   // funded-bank quote (verified from the actual charged paid seed). No forged UI command.
   for(const gesture of ["pointer","keyboard"]){
    const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));
    await p.addInitScript(({save})=>{let clock=0,tick;Object.defineProperty(performance,"now",{value:()=>clock});window.setInterval=f=>(tick=f,1);window.u2Tick=ms=>{clock+=ms;tick()};localStorage.setItem("mortifacture-conversion-74",JSON.stringify({save,ui:{portraitPage:"work",portraitTool:"workers",portraitDetail:false}}))},{save:api.save(charged)});
    await p.goto(file.href);await p.locator('#mw-scene [data-u1-scene="workers"] [data-select="inquiry"]:not([hidden])').click();await p.locator('#mw-content [data-go="trialConductionThermal"]').click();await p.locator('[data-proof-plan="bank"]').click();
    const before=await p.evaluate(()=>window.u2State),old=api.conductionDraft(before,0,"bank"),projected=api.advanceTo(before,before.now+4000),fresh=api.conductionDraft(projected,0,"bank");assert(old.quote.ready&&fresh.quote.ready&&old.quote.signature!==fresh.quote.signature,"real quote change");
    const begin=p.locator("#w3-commission");assert(await begin.isEnabled());await begin.scrollIntoViewIfNeeded();
    if(gesture==="pointer"){const b=await begin.boundingBox();assert(b);await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.evaluate(()=>window.u2Tick(4000));await p.mouse.up()}
    else{await begin.focus();await p.keyboard.down(" ");await p.evaluate(()=>window.u2Tick(4000));await p.keyboard.up(" ")}
    assert.deepEqual(await p.evaluate(()=>window.u2State),projected,gesture+" stale activation must not admit");
    assert.equal((await p.locator("#w3-pulse").innerText()).replace(/,/g,""),fresh.quote.receiver.delivered+" / 384");
    await begin.click();const paid=await p.evaluate(()=>window.u2State),j=api.lichJob(paid);assert(j?.prepaid&&j.integration.signature===fresh.quote.signature,gesture+" fresh activation exact");
    await p.evaluate(ms=>window.u2Tick(ms),j.due-paid.now);const done=await p.evaluate(()=>window.u2State);assert(done.events.some(e=>e.type==="experimentUnderprepared"&&e.integration.signature===fresh.quote.signature),"paid weak result");
    assert(await p.locator('[data-mw-key="w3-paid-receipt"]').isVisible());assert.deepEqual(errors,[]);await p.close();
   }
  }finally{await ctx.close()}
 }
 console.log("U2 native navigation/live quote/blocked/manual/bank/route/paid witness passed at 320, 390 and 430px.");
}finally{await browser.close()}
