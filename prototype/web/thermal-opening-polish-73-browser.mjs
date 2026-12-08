// Native Chromium DOM/input witness. Deterministic clock and legally earned journal seeds.
// Seed reproduces the exact checkpoint paid path through Stoker construction.
import assert from "node:assert/strict";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-73-engine.mjs";
function paidStokerSeed(charged=false){let v=api.start(),trace=[];const ok=(b,m)=>{if(!b)throw Error(m)};function submit(r){v=api.submit(v,r)}function advance(ms){v=api.advanceTo(v,v.now+ms)}function buy(op){const q=api.status(v,op);ok(q.ready,op+" not ready: "+q.missing+" "+JSON.stringify(v.stock));submit({type:"invoke",op});const j=api.lichJob(v);ok(j?.op===op,"bad admission "+op);advance(j.due-v.now);trace.push([op,v.now,v.stock.mana,v.stock.remains,v.stock.material]);}function recur(op,ms){submit({type:"select",op});advance(ms);submit({type:"stop"})}function supply(cost){for(let i=0;i<100;i++){let k=["mana","remains","material"].find(k=>v.stock[k]<(cost[k]??0));if(!k)return;if(k==="mana")recur("draw",20000);else if(k==="remains"){recur("recover",15000)}else{if(v.stock.mana<120)recur("draw",30000);else if(v.stock.remains<80)recur("recover",30000);else recur("refine",12000);}}throw Error("supply exhausted "+JSON.stringify(cost)+" "+JSON.stringify(v.stock))}function acquire(op){supply(api.status(v,op).cost);buy(op)}function proof(C,abort=false){const d=api.conductionDraft(v,C,"auto"),q=d.quote;ok(q.ready,q.missing.join(";"));const before=JSON.stringify(v),request={type:"invokeTrial",op:"trialConductionThermal",targets:d.targets,intensity:C,signature:q.signature};let rejected=false;try{api.submit(v,{...request,signature:q.signature+"stale"})}catch{rejected=true}ok(rejected&&JSON.stringify(v)===before,"stale request atomic");const spent={...v.stats.spent};submit(request);const j=api.lichJob(v);ok(j?.prepaid,"prepayment");for(const [k,x] of Object.entries(q.cost))ok(v.stats.spent[k]-spent[k]===x,"exact admission debit "+k);if(abort){submit({type:"stop"});return q;}advance(j.due-v.now);trace.push(["proof C"+C,v.now,v.stock.mana,v.stock.remains,v.stock.material,q.qualified,q.receiver.delivered]);return q}
submit({type:"protectLichCommitment"});recur("draw",16000);recur("recover",9000);buy("embody");buy("animate");buy("animate");advance(15000);recur("draw",40000);buy("empower");buy("empower");recur("draw",20000);submit({type:"project",op:"trialTransmutationThermal"});advance(16000);ok(v.activeTraits.imprintRefine==="Thermal","transmutation");for(let i=0;i<4;i++)acquire("deepenDraw");for(let i=0;i<3;i++)acquire("animate");acquire("developExcavation");supply({mana:120,remains:80,material:20});proof(0,true);supply({mana:120,remains:80,material:20});proof(0);acquire("developTransmutation");acquire("developTransmutation");for(let i=0;i<7;i++)acquire("forge");acquire("lattice");acquire("installPressureChamber");for(let i=0;i<4;i++)acquire("condenseMana");submit({type:"suspend",kind:"refiner",value:true});supply({mana:400,remains:250,material:300});submit({type:"suspend",kind:"refiner",value:false});const q=proof(4);ok(q.qualified,"pass needed");submit({type:"suspend",kind:"refiner",value:true});acquire("buildManaFurnace");acquire("createStoker");
 if(charged){submit({type:"suspend",kind:"stoker",value:true});supply({mana:200,material:96});for(let i=0;i<3;i++)acquire("condenseMana");submit({type:"chamberReserve",quantity:2});submit({type:"setFurnace",id:v.furnaces[0].id,target:16,retention:0,charge:2});submit({type:"suspend",kind:"stoker",value:false});}
 submit({type:"modifyTarget",op:"empower",kind:"stoker"});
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
async function setup(v,width,height,touch=false){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,reducedMotion:"reduce"});contexts.push(ctx);
 const errors=[],p=await ctx.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));await ctx.route(/^https?:/,r=>r.abort());
 await p.addInitScript(clock,{saved:api.save(v),ui:{portraitPage:"work",portraitTool:"workers",portraitFamily:"Thermal",choice:"empower",portraitDetail:true}});
 await p.goto(file.href);await card(p).waitFor({state:"visible"});saveEqual(await state(p),v,"Restored legal journal");
 if(!api.lichJob(v)){assert(await primary(p).isEnabled());assert.match(await card(p).innerText(),/assignment|assigned|furnace/i);}
 await geometry(p);return {p,ctx,errors};
}
async function architecture(p,expected,occupied){
 await p.locator('[data-portrait-back]').click();await p.locator('[data-tool="architecture"]').click();
 const summary=p.locator('[data-mw-key="opening-furnace-summary"]');await summary.waitFor({state:"visible"});
 assert.match(await summary.innerText(),/Stokers: 1\/1 assigned/);
 assert.match(await summary.innerText(),occupied?/empowering|empowerment/i:/due on completion/);
 await go(p,"thermal-allocation").click();
 const panel=p.locator('[data-mw-key="furnace-'+furnace(expected).id+'"]');await panel.waitFor({state:"visible"});
 assert.match(await panel.innerText(),occupied?/Empowering; assignment retained/:/due on completion/);
 const details=panel.locator('details[data-disclosure="furnace-settings-'+furnace(expected).id+'"]');assert.equal(await details.evaluate(e=>e.open),false);await details.locator(":scope > summary").click();assert(await details.evaluate(e=>e.open));await geometry(p);
 saveEqual(await state(p),expected,"Navigation and disclosure read-only");return panel;
}
async function lifecycle(v,width,height,charged){
 const {p,ctx,errors}=await setup(v,width,height,true);
 const before=await state(p),expected=api.submit(before,{type:"invoke",op:"empower"});assert(api.lichJob(expected)?.op==="empower");
 await primary(p).tap();let actual=await state(p);saveEqual(actual,expected,"Physical tap admits exactly one empowerment");
 assert.deepEqual(furnace(actual),furnace(before));assert(!batch(actual));assert.deepEqual(actual.stock,before.stock);assert.deepEqual(actual.stats.spent,before.stats.spent);assert.deepEqual(actual.stats.produced,before.stats.produced);assert.equal(member(actual).mastery,member(before).mastery);assert.equal(actual.thermal.combustion.cinderProduced,before.thermal.combustion.cinderProduced);if(charged)assert.equal(api.chamberStatus(actual).locked,0);
 const panel=await architecture(p,expected,true);await shot(p,"empowering-"+width);
 if(charged){await p.locator("#stop").tap();actual=await state(p);saveEqual(actual,api.submit(expected,{type:"stop"}),"Cancel through native stop");assert(batch(actual));assert.equal(batch(actual).releaseRoute.assigned,2);}
 else{const due=api.lichJob(expected).due;await tick(p,due-expected.now);actual=await state(p);saveEqual(actual,api.advanceTo(expected,due),"Native timed empowerment settlement");assert.equal(member(actual).power,member(before).power+1);assert(batch(actual));}
 assert.deepEqual(furnace(actual),furnace(before));assert.match(await panel.innerText(),/due on completion/);assert(await panel.locator("details").evaluate(e=>e.open),"Disclosure retained across timed/action render");await geometry(p);await shot(p,"resumed-"+width);assert.deepEqual(errors,[]);await ctx.close();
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
try{
 await lifecycle(seeds.ordinary,320,640,false);
 await lifecycle(seeds.charged,390,740,true);
 await heldStop(430,800,true);
 await heldStop(1280,800,false);
 console.log("Schema73 native browser PASS: physical tap, ordinary/charged interruption, paid/canceled empowerment, assignment retention, resume, disclosure, stale held stop, portrait/desktop geometry.");
}finally{for(const ctx of contexts)await ctx.close().catch(()=>{});await browser.close()}
