// Native Chromium DOM/input witness. Deterministic clock and legally earned journal seeds.
// Seed reproduces the exact checkpoint paid path through Stoker construction.
import assert from "node:assert/strict";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-73-engine.mjs";
function paidStokerSeed(charged=false,second=false,prebuild=false){let v=api.start(),trace=[];const ok=(b,m)=>{if(!b)throw Error(m)};function submit(r){v=api.submit(v,r)}function advance(ms){v=api.advanceTo(v,v.now+ms)}function buy(op){const q=api.status(v,op);ok(q.ready,op+" not ready: "+q.missing+" "+JSON.stringify(v.stock));submit({type:"invoke",op});const j=api.lichJob(v);ok(j?.op===op,"bad admission "+op);advance(j.due-v.now);trace.push([op,v.now,v.stock.mana,v.stock.remains,v.stock.material]);}function recur(op,ms){submit({type:"select",op});advance(ms);submit({type:"stop"})}function supply(cost){for(let i=0;i<100;i++){let k=["mana","remains","material"].find(k=>v.stock[k]<(cost[k]??0));if(!k)return;if(k==="mana")recur("draw",20000);else if(k==="remains"){recur("recover",15000)}else{if(v.stock.mana<120)recur("draw",30000);else if(v.stock.remains<80)recur("recover",30000);else recur("refine",12000);}}throw Error("supply exhausted "+JSON.stringify(cost)+" "+JSON.stringify(v.stock))}function acquire(op){supply(api.status(v,op).cost);buy(op)}function proof(C,abort=false){const d=api.conductionDraft(v,C,"auto"),q=d.quote;ok(q.ready,q.missing.join(";"));const before=JSON.stringify(v),request={type:"invokeTrial",op:"trialConductionThermal",targets:d.targets,intensity:C,signature:q.signature};let rejected=false;try{api.submit(v,{...request,signature:q.signature+"stale"})}catch{rejected=true}ok(rejected&&JSON.stringify(v)===before,"stale request atomic");const spent={...v.stats.spent};submit(request);const j=api.lichJob(v);ok(j?.prepaid,"prepayment");for(const [k,x] of Object.entries(q.cost))ok(v.stats.spent[k]-spent[k]===x,"exact admission debit "+k);if(abort){submit({type:"stop"});return q;}advance(j.due-v.now);trace.push(["proof C"+C,v.now,v.stock.mana,v.stock.remains,v.stock.material,q.qualified,q.receiver.delivered]);return q}
submit({type:"protectLichCommitment"});recur("draw",16000);recur("recover",9000);buy("embody");buy("animate");buy("animate");advance(15000);recur("draw",40000);buy("empower");buy("empower");recur("draw",20000);submit({type:"project",op:"trialTransmutationThermal"});advance(16000);ok(v.activeTraits.imprintRefine==="Thermal","transmutation");for(let i=0;i<4;i++)acquire("deepenDraw");for(let i=0;i<3;i++)acquire("animate");acquire("developExcavation");supply({mana:120,remains:80,material:20});proof(0,true);supply({mana:120,remains:80,material:20});proof(0);acquire("developTransmutation");acquire("developTransmutation");for(let i=0;i<7;i++)acquire("forge");acquire("lattice");acquire("installPressureChamber");for(let i=0;i<4;i++)acquire("condenseMana");submit({type:"suspend",kind:"refiner",value:true});supply({mana:400,remains:250,material:300});submit({type:"suspend",kind:"refiner",value:false});const q=proof(4);ok(q.qualified,"pass needed");submit({type:"suspend",kind:"refiner",value:true});if(prebuild)return v;acquire("buildManaFurnace");acquire("createStoker");
 if(charged){submit({type:"suspend",kind:"stoker",value:true});supply({mana:200,material:96});for(let i=0;i<3;i++)acquire("condenseMana");submit({type:"chamberReserve",quantity:2});submit({type:"setFurnace",id:v.furnaces[0].id,target:16,retention:0,charge:2});submit({type:"suspend",kind:"stoker",value:false});}
 submit({type:"modifyTarget",op:"empower",kind:"stoker"});
 if(second)acquire("buildManaFurnace");
 return v;
}

const source=readFileSync(new URL("./mortifacture-thermal-opening-polish-73.html",import.meta.url),"utf8"),out=new URL("./test-output/",import.meta.url);
mkdirSync(out,{recursive:true});
const entry="mountConversionOpening(conversionOpening);";
assert.equal(source.split(entry).length,2);
const html=source.replace(entry,"{const a=conversionOpening,remember=v=>(window.schema73State=v,v);mountConversionOpening({...a,start:()=>remember(a.start()),load:s=>remember(a.load(s)),submit:(v,r)=>remember(a.submit(v,r)),advanceTo:(v,t)=>remember(a.advanceTo(v,t))});}");
const file=new URL("schema73-browser-instrumented.html",out);writeFileSync(file,html);
const clock=({saved,ui})=>{
 let time=0,id=1;const intervals=new Map();
 Object.defineProperty(performance,"now",{value:()=>time});
 window.setInterval=(fn,delay,...args)=>{const k=id++;intervals.set(k,()=>fn(...args));return k};
 window.clearInterval=k=>intervals.delete(k);
 window.schema73Advance=ms=>{time+=ms;for(const fn of intervals.values())fn()};
 localStorage.setItem("mortifacture-conversion-73",JSON.stringify({save:saved,ui}));
};
const state=p=>p.evaluate(()=>window.schema73State),tick=(p,ms)=>p.evaluate(ms=>window.schema73Advance(ms),ms);
const saveEqual=(a,b,label)=>assert.deepEqual(JSON.parse(api.save(a)),JSON.parse(api.save(b)),label);
const batch=v=>v.jobs.find(j=>j.op==="stoke"),furnace=v=>v.furnaces[0],member=v=>v.workers.find(w=>w.firstMember===furnace(v).member);
const primary=p=>p.locator('#mw-content [data-admit="invoke"][data-op="empower"]');
const card=p=>p.locator('#mw-content [data-card="empower"]');
const go=(p,id)=>p.locator('#mw-content [data-go="'+id+'"]:visible').first();
const shot=(p,name)=>p.screenshot({path:fileURLToPath(new URL("schema73-"+name+".png",out))});
const geometry=async p=>{
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("mw-scroll").scrollWidth<=document.getElementById("mw-scroll").clientWidth+2),"Horizontal overflow");
 assert.equal(await p.locator("#tabs,#subnav,#screen,#mw-catalog").count(),0,"No legacy interface");
 assert((await p.locator("#mw-content [data-card]").count())<=1,"Single detail surface");
};
const seeds={ordinary:paidStokerSeed(),charged:paidStokerSeed(true)};
for(const v of Object.values(seeds)){assert(batch(v)&&!batch(v).prepaid);assert(api.status(v,"empower").ready);saveEqual(api.load(api.save(v)),v,"Legal seed replay")}
assert.equal(batch(seeds.charged).releaseRoute.assigned,2);
const browser=await chromium.launch({headless:true,timeout:15000}),contexts=[];
async function setup(v,width,height,touch=false,configuration=false){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,reducedMotion:"reduce"});contexts.push(ctx);
 const errors=[],p=await ctx.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));await ctx.route(/^https?:/,r=>r.abort());
 await p.addInitScript(clock,{saved:api.save(v),ui:{portraitPage:"work",portraitTool:configuration?"architecture":"workers",portraitFamily:"Thermal",choice:"empower",portraitDetail:!configuration}});
 await p.goto(file.href);if(configuration)await p.locator('[data-mw-key="opening-furnace-summary"]').waitFor({state:"visible"});else await card(p).waitFor({state:"visible"});saveEqual(await state(p),v,"Restored legal journal");
 if(!configuration&&!api.lichJob(v)){assert(await primary(p).isEnabled());assert.match(await card(p).innerText(),/assignment|assigned|furnace/i);}
 await geometry(p);return {p,ctx,errors};
}
async function architecture(p,expected,occupied){
 await p.locator('[data-portrait-back]').click();await p.locator('[data-tool="architecture"]').click();
 const summary=p.locator('[data-mw-key="opening-furnace-summary"]');await summary.waitFor({state:"visible"});
 assert.match(await summary.innerText(),/Stokers: 1\/1 assigned/);
 assert.match(await summary.innerText(),occupied?/empower/i:/due on completion/);
 await go(p,"thermal-allocation").click();
 const panel=p.locator('[data-mw-key="furnace-'+furnace(expected).id+'"]');await panel.waitFor({state:"visible"});
 assert.match(await panel.innerText(),occupied?/Assignment retained during Empower/i:/due on completion/);
 assert.equal(await p.locator("[data-furnace-apply]").count(),0,"Allocation is read only");
 await panel.locator("[data-furnace-open]").click();const editor=panel.locator("[data-furnace-apply]");await editor.waitFor({state:"visible"});assert.equal(await p.locator("[data-furnace-apply]").count(),1,"Canonical editor only");await geometry(p);
 saveEqual(await state(p),expected,"Navigation and editor opening read-only");return panel;
}
async function lifecycle(v,width,height,charged){
 const {p,ctx,errors}=await setup(v,width,height,true);
 const before=await state(p),expected=api.submit(before,{type:"invoke",op:"empower"});assert(api.lichJob(expected)?.op==="empower");
 await primary(p).tap();let actual=await state(p);saveEqual(actual,expected,"Physical tap admits exactly one empowerment");
 assert.deepEqual(furnace(actual),furnace(before));assert(!batch(actual));assert.deepEqual(actual.stock,before.stock);assert.deepEqual(actual.stats.spent,before.stats.spent);assert.deepEqual(actual.stats.produced,before.stats.produced);assert.equal(member(actual).mastery,member(before).mastery);assert.equal(actual.thermal.combustion.cinderProduced,before.thermal.combustion.cinderProduced);if(charged)assert.equal(api.chamberStatus(actual).locked,0);
 const panel=await architecture(p,expected,true);await shot(p,"empowering-"+width);
 if(charged){await p.locator("#stop").tap();actual=await state(p);saveEqual(actual,api.submit(expected,{type:"stop"}),"Cancel through native stop");assert(batch(actual));assert.equal(batch(actual).releaseRoute.assigned,2);}
 else{const due=api.lichJob(expected).due;await tick(p,due-expected.now);actual=await state(p);saveEqual(actual,api.advanceTo(expected,due),"Native timed empowerment settlement");assert.equal(member(actual).power,member(before).power+1);assert(batch(actual));}
 assert.deepEqual(furnace(actual),furnace(before));assert.match(await panel.innerText(),/due on completion/);assert(await panel.locator("[data-furnace-apply]").isVisible(),"Exact editor retained across timed/action render");await geometry(p);await shot(p,"resumed-"+width);assert.deepEqual(errors,[]);await ctx.close();
 console.log("Schema73 native lifecycle PASS",width,charged?"charged cancellation and claim return":"uncharged settlement and automatic return");
}
async function heldStop(width,height,keyboard){
 const v=api.submit(seeds.ordinary,{type:"invoke",op:"empower"}),j=api.lichJob(v),{p,ctx,errors}=await setup(v,width,height,false);
 const stop=p.locator("#stop");assert(await stop.isEnabled());await stop.scrollIntoViewIfNeeded();
 if(keyboard){await stop.focus();await p.keyboard.down("Space")}else{const b=await stop.boundingBox();assert(b);await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();}
 await tick(p,j.due-v.now);const expected=api.advanceTo(v,j.due);saveEqual(await state(p),expected,"Due boundary while held");
 if(keyboard)await p.keyboard.up("Space");else await p.mouse.up();
 saveEqual(await state(p),expected,"Stale held stop cannot submit after settlement");assert(batch(await state(p)));assert.deepEqual(errors,[]);await geometry(p);await ctx.close();
 console.log("Schema73 native held "+(keyboard?"Space":"pointer")+" PASS",width);
}
const configEditor=(p,id)=>p.locator("#furnace-editor-"+id),configOpen=(p,id)=>p.locator('[data-furnace-open="'+id+'"]:visible').first(),configApply=(p,id)=>configEditor(p,id).locator("[data-furnace-apply]"),configStep=(p,id,key)=>configEditor(p,id).locator('[data-furnace-step="'+key+'"]');
async function editExact(p,id){await configStep(p,id,"target:1").tap();await configStep(p,id,"retention:16").tap();await configStep(p,id,"charge:-1").tap();for(const [k,val] of Object.entries({target:"17",retention:"16",charge:"1"}))assert.equal(await configEditor(p,id).locator('[data-furnace-field="'+k+'"]').inputValue(),val)}
async function configuration(){
 const v=seeds.charged,id=furnace(v).id,{p,ctx,errors}=await setup(v,390,740,true,true);
 const summary=p.locator('[data-mw-key="opening-furnace-summary"]');assert.match(await summary.innerText(),/Working · unpaid until settlement/);
 await go(p,"thermal-allocation").tap();assert.equal(await p.locator("[data-furnace-apply]").count(),0);await configOpen(p,id).tap();assert.equal(await p.locator("[data-furnace-apply]").count(),1);
 await editExact(p,id);const input=configEditor(p,id).locator('[data-furnace-field="retention"]');await input.fill("17");await input.blur();assert.equal(await input.inputValue(),"17");await input.fill("16");await input.blur();saveEqual(await state(p),v,"Draft steps, exact optional typing and blur read-only");
 await configEditor(p,id).locator("[data-furnace-cancel]").tap();assert.equal(await p.locator("[data-furnace-apply]").count(),0);assert(await configOpen(p,id).evaluate(b=>document.activeElement===b),"Return focus to exact furnace");saveEqual(await state(p),v,"Cancel read-only");
 await configOpen(p,id).tap();await editExact(p,id);await p.locator('[data-tool="workers"]').tap();await p.locator('[data-tool="architecture"]').tap();assert.equal(await configEditor(p,id).locator('[data-furnace-field="target"]').inputValue(),"17");saveEqual(await state(p),v,"Navigation retains draft without commands");
 await geometry(p);await shot(p,"s1-editor-390");
 const request={type:"setFurnace",id,target:17,retention:16,charge:1},expected=api.submit(v,request),oldBatch=batch(v);assert(oldBatch);
 await configApply(p,id).tap();const actual=await state(p);saveEqual(actual,expected,"Physical Apply exactly one complete request");assert.equal(actual.journal.length,v.journal.length+1);assert.equal(actual.furnaceTarget,id);assert.deepEqual(actual.jobs.find(j=>j.id===oldBatch.id),oldBatch,"Committed batch frozen");assert.equal(await p.locator("[data-furnace-apply]").count(),0);
 await tick(p,oldBatch.due-v.now);const settled=api.advanceTo(expected,oldBatch.due);saveEqual(await state(p),settled,"Actual subsequent settlement");assert.doesNotMatch(await summary.innerText(),/Last actual settlement · member #/,"Closed summary stays compact");await configOpen(p,id).tap();assert.match(await summary.innerText(),/Last actual settlement · member #/);assert.match(await summary.innerText(),/2 Cinder earned/);assert.match(await summary.innerText(),/assigned \/ .* general/);await configEditor(p,id).locator("[data-furnace-cancel]").tap();assert.deepEqual(errors,[]);await ctx.close();
 console.log("S1 native configuration PASS: 390, direct route, exact touch steps, cancel/focus, navigation, one complete Apply, frozen batch and settlement");
}
async function heldApply(width,height,keyboard){
 const v=seeds.charged,id=furnace(v).id,j=batch(v),{p,ctx,errors}=await setup(v,width,height,false,true);
 await configOpen(p,id).click();await configStep(p,id,"target:1").click();const apply=configApply(p,id);assert(await apply.isEnabled());await apply.scrollIntoViewIfNeeded();await geometry(p);
 if(keyboard){await apply.focus();await p.keyboard.down("Space")}else{const b=await apply.boundingBox();assert(b);await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down()}
 await tick(p,j.due-v.now);const expected=api.advanceTo(v,j.due);saveEqual(await state(p),expected,"Real settlement while Apply held");if(keyboard)await p.keyboard.up("Space");else await p.mouse.up();
 saveEqual(await state(p),expected,"Stale held Apply cannot submit");assert.equal(await configEditor(p,id).locator('[data-furnace-field="target"]').inputValue(),"17");
 const review=configEditor(p,id).locator("[data-furnace-review]");if(await review.count())await review.click();assert(await apply.isEnabled());await apply.click();const actual=await state(p);saveEqual(actual,api.submit(expected,{type:"setFurnace",id,target:17,retention:0,charge:2}),"Fresh physical Apply after stale release");assert.equal(actual.journal.length,expected.journal.length+1);assert.deepEqual(errors,[]);await geometry(p);await ctx.close();
 console.log("S1 native stale and fresh "+(keyboard?"Space":"pointer")+" PASS",width);
}
async function expansion(){
 const v=paidStokerSeed(true,true),f=v.furnaces[1],id=f.id,{p,ctx,errors}=await setup(v,1280,800,false,true);assert.equal(f.member,null);assert.notEqual(v.furnaceTarget,id);
 const panel=p.locator('[data-mw-key="furnace-'+id+'"]');assert.match(await panel.innerText(),/Unstaffed · no production/);assert.doesNotMatch(await panel.innerText(),/Last actual settlement/);const staff=p.locator('#mw-content [data-go="createStoker"]:visible');assert.equal(await staff.count(),1,"One direct staffing link");await staff.click();assert(await p.locator('#mw-content [data-card="createStoker"]').isVisible());await p.locator('[data-portrait-back]').click();await p.locator('[data-tool="architecture"]').click();saveEqual(await state(p),v,"Staffing link and return read-only");
 const first=furnace(v).id;await configOpen(p,first).click();await configStep(p,first,"retention:1").click();assert.match(await p.locator("[data-mw-key=furnace-pending]").innerText(),new RegExp("Furnace #"+first));await configOpen(p,id).click();assert.equal(await configEditor(p,first).count(),1,"Other-plant link retains exact draft");assert.equal(await configEditor(p,id).count(),0);saveEqual(await state(p),v,"Cross-plant draft stays local");await configEditor(p,first).locator("[data-furnace-cancel]").click();await configOpen(p,id).click();assert.match(await configEditor(p,id).innerText(),/Persistent Max/);await configStep(p,id,"target:capacity").click();assert.equal(await configEditor(p,id).locator('[data-furnace-field="target"]').inputValue(),String(api.furnaceStatus(v)[1].capacity));await configStep(p,id,"target:max").click();assert(await configEditor(p,id).locator('[data-furnace-field="target"]').isDisabled());
 saveEqual(await state(p),v,"Persistent Max and fixed capacity are draft-only");await geometry(p);await shot(p,"s1-expansion-1280");
 await configApply(p,id).click();const actual=await state(p),expected=api.submit(v,{type:"setFurnace",id,target:null,retention:0,charge:0});saveEqual(actual,expected,"Equal settings on other exact furnace changes expansion target");assert.equal(actual.furnaceTarget,id);assert.equal(actual.furnaces[1].member,null);assert.deepEqual(errors,[]);await ctx.close();console.log("S1 native expansion target PASS: equal settings, distinct Max, vacancy unchanged");
}
async function compactPrebuild(){
 const v=paidStokerSeed(false,false,true),{p,ctx,errors}=await setup(v,320,640,false,true);
 const summary=p.locator('[data-mw-key="opening-furnace-summary"]');assert.equal(v.furnaces.length,0);assert.equal(await summary.locator('[data-go="buildManaFurnace"]').count(),1);
 assert.equal(await summary.locator('[data-furnace-open]').count(),0);assert.doesNotMatch(await summary.innerText(),/Committed batch|Current configured quote/);
 const investments=p.locator('#mw-content .choice');assert(await investments.count()>0);
 assert(await summary.evaluate(el=>!Array.from(el.querySelectorAll(".choice")).length),"Dedicated management, not an investment list");
 await geometry(p);assert.deepEqual(errors,[]);await ctx.close();
}
try{
 if(process.argv.includes("--s1c")){await compactPrebuild();await configuration();await heldApply(320,640,false);await expansion();console.log("S1c focused native witness PASS");}
 else if(process.argv.includes("--s1")){await configuration();await heldApply(320,640,false);await heldApply(430,800,true);await expansion();console.log("S1 native witness PASS");}
 else{
 await lifecycle(seeds.ordinary,320,640,false);
 await lifecycle(seeds.charged,390,740,true);
 await heldStop(430,800,true);
 await heldStop(1280,800,false);
 console.log("Schema73 native browser PASS: physical tap, ordinary/charged interruption, paid/canceled empowerment, assignment retention, resume, canonical editor, stale held stop, portrait/desktop geometry.");
 }
}finally{for(const ctx of contexts)await ctx.close().catch(()=>{});await browser.close()}
