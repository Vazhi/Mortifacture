// Native Chromium DOM/input witness. Deterministic clock and legally earned journal seeds.
// Seed reproduces the exact checkpoint paid path through Stoker construction.
import assert from "node:assert/strict";
import {isDeepStrictEqual,inspect} from "node:util";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-74-engine.mjs";
function paidStokerSeed(charged=false,second=false,prebuild=false){let v=api.start(),trace=[];const ok=(b,m)=>{if(!b)throw Error(m)};function submit(r){v=api.submit(v,r)}function advance(ms){v=api.advanceTo(v,v.now+ms)}function buy(op){const q=api.status(v,op);ok(q.ready,op+" not ready: "+q.missing+" "+JSON.stringify(v.stock));submit({type:"invoke",op});const j=api.lichJob(v);ok(j?.op===op,"bad admission "+op);advance(j.due-v.now);trace.push([op,v.now,v.stock.mana,v.stock.remains,v.stock.material]);}function recur(op,ms){submit({type:"select",op});advance(ms);submit({type:"stop"})}function supply(cost){for(let i=0;i<100;i++){let k=["mana","remains","material"].find(k=>v.stock[k]<(cost[k]??0));if(!k)return;if(k==="mana")recur("draw",20000);else if(k==="remains"){recur("recover",15000)}else{if(v.stock.mana<120)recur("draw",30000);else if(v.stock.remains<80)recur("recover",30000);else recur("refine",12000);}}throw Error("supply exhausted "+JSON.stringify(cost)+" "+JSON.stringify(v.stock))}function acquire(op){supply(api.status(v,op).cost);buy(op)}function proof(C,abort=false){const d=api.conductionDraft(v,C,"auto"),q=d.quote;ok(q.ready,q.missing.join(";"));const before=JSON.stringify(v),request={type:"invokeTrial",op:"trialConductionThermal",targets:d.targets,intensity:C,signature:q.signature};let rejected=false;try{api.submit(v,{...request,signature:q.signature+"stale"})}catch{rejected=true}ok(rejected&&JSON.stringify(v)===before,"stale request atomic");const spent={...v.stats.spent};submit(request);const j=api.lichJob(v);ok(j?.prepaid,"prepayment");for(const [k,x] of Object.entries(q.cost))ok(v.stats.spent[k]-spent[k]===x,"exact admission debit "+k);if(abort){submit({type:"stop"});return q;}advance(j.due-v.now);trace.push(["proof C"+C,v.now,v.stock.mana,v.stock.remains,v.stock.material,q.qualified,q.receiver.delivered]);return q}
submit({type:"protectLichCommitment"});recur("draw",16000);recur("recover",9000);buy("embody");buy("animate");buy("animate");advance(15000);recur("draw",40000);buy("empower");buy("empower");recur("draw",20000);submit({type:"project",op:"trialTransmutationThermal"});advance(16000);ok(v.activeTraits.imprintRefine==="Thermal","transmutation");for(let i=0;i<4;i++)acquire("deepenDraw");for(let i=0;i<3;i++)acquire("animate");acquire("developExcavation");supply({mana:120,remains:80,material:20});proof(0,true);supply({mana:120,remains:80,material:20});proof(0);acquire("developTransmutation");acquire("developTransmutation");for(let i=0;i<7;i++)acquire("forge");acquire("lattice");acquire("installPressureChamber");for(let i=0;i<4;i++)acquire("condenseMana");submit({type:"suspend",kind:"refiner",value:true});supply({mana:400,remains:250,material:300});submit({type:"suspend",kind:"refiner",value:false});const q=proof(4);ok(q.qualified,"pass needed");submit({type:"suspend",kind:"refiner",value:true});if(prebuild){if(prebuild==="funded")supply(api.status(v,"buildManaFurnace").cost);return v;}acquire("buildManaFurnace");acquire("createStoker");
 if(charged){submit({type:"suspend",kind:"stoker",value:true});supply({mana:200,material:96});for(let i=0;i<3;i++)acquire("condenseMana");submit({type:"chamberReserve",quantity:2});submit({type:"setFurnaceFleet",target:16,retention:0,charge:2,fallback:false});submit({type:"suspend",kind:"stoker",value:false});}
 submit({type:"modifyTarget",op:"empower",kind:"stoker"});
 if(second){submit({type:"suspend",kind:"stoker",value:true});acquire("buildManaFurnace");acquire("expandManaFurnace");supply(api.furnaceDevelopment(v,1).cost);if(second===3)acquire("buildManaFurnace");}
 return v;
}

const source=readFileSync(new URL("./mortifacture-thermal-opening-polish-74.html",import.meta.url),"utf8"),out=new URL("./test-output/",import.meta.url);
mkdirSync(out,{recursive:true});
const entry="mountConversionOpening(conversionOpening);";
assert.equal(source.split(entry).length,2);
const html=source.replace(entry,"{const a=conversionOpening,remember=v=>(window.schema74State=v,v);mountConversionOpening({...a,start:()=>remember(a.start()),load:s=>remember(a.load(s)),submit:(v,r)=>remember(a.submit(v,r)),advanceTo:(v,t)=>remember(a.advanceTo(v,t))});}");
const file=new URL("schema74-browser-instrumented.html",out);writeFileSync(file,html);
const clock=({saved,ui})=>{
 let time=0,id=1;const intervals=new Map();
 Object.defineProperty(performance,"now",{value:()=>time});
 window.setInterval=(fn,delay,...args)=>{const k=id++;intervals.set(k,()=>fn(...args));return k};
 window.clearInterval=k=>intervals.delete(k);
 window.schema74Advance=ms=>{time+=ms;for(const fn of intervals.values())fn()};
 localStorage.setItem("mortifacture-conversion-74",JSON.stringify({save:saved,ui}));
};
const state=p=>p.evaluate(()=>window.schema74State),tick=(p,ms)=>p.evaluate(ms=>window.schema74Advance(ms),ms);
const saveEqual=(a,b,label)=>equal(JSON.parse(api.save(a)),JSON.parse(api.save(b)),label);
const batch=v=>v.jobs.find(j=>j.op==="stoke");
const primary=p=>p.locator('#mw-content [data-admit="invoke"][data-op="empower"]');
const card=p=>p.locator('#mw-content [data-card="empower"]');
const go=(p,id)=>p.locator('#mw-content [data-go="'+id+'"]:visible').first();
const shot=(p,name)=>p.screenshot({path:fileURLToPath(new URL("schema74-"+name+".png",out))});
const geometry=async p=>{
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("mw-scroll").scrollWidth<=document.getElementById("mw-scroll").clientWidth+2),"Horizontal overflow");
 assert.equal(await p.locator("#tabs,#subnav,#screen,#mw-catalog").count(),0,"No legacy interface");
 assert((await p.locator("#mw-content [data-card]").count())<=1,"Single detail surface");
};
const seeds={ordinary:paidStokerSeed(),charged:paidStokerSeed(true)};
for(const v of Object.values(seeds)){assert(batch(v)&&!batch(v).prepaid);assert(api.status(v,"empower").ready);const replay=api.load(api.save(v));assert(!Object.hasOwn(batch(v),"quoteBlocker")&&!Object.hasOwn(batch(replay),"quoteBlocker"),"Successful Stoking job omits optional blocker");saveEqual(replay,v,"Legal seed journal replay");equal(replay,v,"Legal seed full-state replay before UI");equal(batch(replay),batch(v),"Frozen admitted batch replay")}
assert.equal(batch(seeds.charged).releaseRoute.assigned,2);
const browser=await chromium.launch({headless:true,timeout:15000}),contexts=[];
async function setup(v,width,height,touch=false,configuration=false){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,reducedMotion:"reduce"});contexts.push(ctx);
 const errors=[],p=await ctx.newPage();p.setDefaultTimeout(12000);p.on("pageerror",e=>errors.push(e.message));await ctx.route(/^https?:/,r=>r.abort());
 await p.addInitScript(clock,{saved:api.save(v),ui:{portraitPage:"work",portraitTool:configuration?"architecture":"workers",portraitFamily:"Thermal",choice:"empower",portraitDetail:!configuration}});
 await p.goto(file.href);if(configuration)await p.locator('[data-mw-key="opening-furnace-summary"]').waitFor({state:"visible"});else await card(p).waitFor({state:"visible"});saveEqual(await state(p),v,"Restored legal journal");equal(await state(p),v,"Restored full state before opening any UI");
 if(!configuration&&!api.lichJob(v)){assert(await primary(p).isEnabled());assert.match(await card(p).innerText(),/assignment|assigned|furnace/i);}
 await geometry(p);return {p,ctx,errors};
}
const summary=p=>p.locator('[data-mw-key="opening-furnace-summary"]'),dialog=p=>p.locator("#furnace-fleet"),opener=p=>summary(p).locator("[data-furnace-open]"),apply=p=>dialog(p).locator("[data-furnace-apply]"),step=(p,field)=>dialog(p).locator('[data-furnace-step="'+field+'"]');
// Strict comparison remains authoritative; only the diagnostic is bounded.
function equal(actual,expected,label){
 if(isDeepStrictEqual(actual,expected))return;
 const differences=[],limit=8;
 const show=x=>inspect(x,{depth:0,maxArrayLength:3,maxStringLength:80,breakLength:Infinity,compact:true,customInspect:false}).slice(0,180);
 function walk(a,b,path){
  if(differences.length>=limit||isDeepStrictEqual(a,b))return;
  if(a!==null&&b!==null&&typeof a==="object"&&typeof b==="object"&&Object.getPrototypeOf(a)===Object.getPrototypeOf(b)){
   const keys=new Set([...Reflect.ownKeys(a),...Reflect.ownKeys(b)]),before=differences.length;
   for(const k of keys){
    if(differences.length>=limit)break;
    const child=path+"["+JSON.stringify(String(k))+"]",hasA=Object.hasOwn(a,k),hasB=Object.hasOwn(b,k);
    if(hasA!==hasB)differences.push(child+": actual "+(hasA?show(a[k]):"<absent>")+"; expected "+(hasB?show(b[k]):"<absent>"));
    else walk(a[k],b[k],child);
   }
   if(differences.length===before)differences.push(path+": strict structural mismatch");
  }else differences.push(path+": actual "+show(a)+"; expected "+show(b));
 }
 walk(actual,expected,"$");
 throw new Error(label+" — full state mismatch (up to "+limit+" differences):\n"+differences.join("\n"));
}
assert.throws(()=>equal({jobs:[{}]},{jobs:[{quoteBlocker:undefined}]},"Diagnostic regression"),/quoteBlocker.*actual <absent>; expected undefined/);
async function open(p){await opener(p).click();await dialog(p).waitFor({state:"visible"});assert.equal(await apply(p).count(),1);assert(await p.evaluate(()=>{const d=document.getElementById("furnace-fleet"),r=d.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&d.scrollWidth<=d.clientWidth+2}),"Dialog viewport fit");}
async function edit(p){await step(p,"target:1").click();await step(p,"retention:16").click();await step(p,"charge:-1").click();await dialog(p).locator('[data-furnace-fallback="ordinary"]').click();}
async function guard(width,height,keyboard){
 const v=seeds.charged,{p,ctx,errors}=await setup(v,width,height,false,true);
 await open(p);await step(p,"target:1").click();await apply(p).scrollIntoViewIfNeeded();assert(await apply(p).isEnabled());
 if(keyboard){await apply(p).focus();await p.keyboard.down("Space")}else{const r=await apply(p).boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down()}
 const j=batch(v);await tick(p,j.due-v.now);const expected=api.advanceTo(v,j.due);equal(await state(p),expected,"Real due boundary");equal(api.load(api.save(expected)),expected,"Due boundary full-state replay");
 if(keyboard)await p.keyboard.up("Space");else await p.mouse.up();
 equal(await state(p),expected,"Stale held Apply sends nothing");assert.equal(await dialog(p).locator('[data-furnace-field="target"]').inputValue(),"17");
 const review=dialog(p).locator("[data-furnace-review]");if(await review.count())await review.click();assert(await apply(p).isEnabled());
 await apply(p).click();const actual=await state(p);equal(actual,api.submit(expected,{type:"setFurnaceFleet",target:17,retention:0,charge:2,fallback:false}),"Fresh physical Apply");assert.equal(actual.journal.length,expected.journal.length+1);assert.deepEqual(errors,[]);await geometry(p);await ctx.close();
}
try{
 const v=seeds.charged,{p,ctx,errors}=await setup(v,390,740,true,true);
 await open(p);equal(await state(p),v,"Opening is read only");await edit(p);equal(await state(p),v,"Draft is read only");await dialog(p).locator('[data-furnace-cancel]').last().tap();assert(!await dialog(p).isVisible());equal(await state(p),v,"Cancel is read only");equal(api.load(api.save(await state(p))),v,"Cancel full-state replay");assert(await opener(p).evaluate(x=>x===document.activeElement));
 await open(p);await p.keyboard.press("Escape");assert(!await dialog(p).isVisible());equal(await state(p),v,"Escape is read only");
 await open(p);await p.mouse.click(1,1);assert(!await dialog(p).isVisible());equal(await state(p),v,"Backdrop is read only");
 await open(p);await edit(p);await shot(p,"fleet-draft");await apply(p).tap();const expected=api.submit(v,{type:"setFurnaceFleet",target:17,retention:16,charge:1,fallback:true});equal(await state(p),expected,"One physical policy apply");equal(batch(await state(p)),batch(v),"Existing paid terms frozen");const replay=api.load(api.save(await state(p)));equal(replay,expected,"Applied policy full-state replay");equal(batch(replay),batch(v),"Frozen actual batch survives policy replay");assert.equal((await state(p)).journal.length,v.journal.length+1);assert(!await dialog(p).isVisible());assert.deepEqual(errors,[]);await ctx.close();
 await guard(320,640,false);await guard(430,800,true);
 const zero=paidStokerSeed(false,false,true),fundedZero=paidStokerSeed(false,false,"funded"),two=paidStokerSeed(false,true),three=paidStokerSeed(false,3),paused=api.submit(seeds.ordinary,{type:"suspend",kind:"stoker",value:true});
 const fleetCases=[["one-working",seeds.ordinary],["one-suspended",paused],["two-vacant",two],["three-vacant",three]];
 assert(api.furnaceStatus(seeds.ordinary).working>0);assert(api.furnaceStatus(paused).suspended>0);assert(api.furnaceStatus(two).vacant>0);assert.equal(api.furnaceStatus(three).installed,3);
 for(const [,seed] of fleetCases)equal(api.load(api.save(seed)),seed,"Geometry seed full-state replay");
 const measure=async p=>{
  await summary(p).scrollIntoViewIfNeeded();
  return summary(p).evaluate(el=>{const r=el.getBoundingClientRect(),rect=n=>{const a=n.getBoundingClientRect();return [a.left-r.left,a.top-r.top,a.width,a.height]};const nodes=[...el.querySelectorAll(".fleet-heading,.fleet-heading h3,.fleet-heading button,.fleet-stats,.fleet-stat,.fleet-stat span,.fleet-stat strong,.fleet-actions,.fleet-actions button")];return {fit:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&[el,...nodes].every(n=>n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1),boxes:[rect(el),...nodes.map(rect)]}});
 };
 const readings=[];
 for(const [width,height] of [[320,640],[390,740],[430,800]]){
  let base=null;
  for(const [name,seed] of fleetCases){
   const {p,ctx,errors}=await setup(seed,width,height,false,true),fs=api.furnaceStatus(seed);
   assert.equal(await opener(p).count(),1);assert.equal(await summary(p).locator(".fleet-stat").count(),3);
   for(const [key,value] of [["installed",fs.installed.toLocaleString("en-US")],["average",fs.average.toLocaleString("en-US",{maximumFractionDigits:3,minimumFractionDigits:0})],["staffed",fs.staffed.toLocaleString("en-US")+"/"+fs.installed.toLocaleString("en-US")]])assert.equal(await summary(p).locator('[data-fleet-stat="'+key+'"] strong').innerText(),value);
   assert.deepEqual(await summary(p).locator(".fleet-actions button").allTextContents(),["Construct","Develop"]);assert.equal(await summary(p).locator("[data-furnace-field],[data-request],.detail").count(),0);
   const m=await measure(p);assert(m.fit,"Fleet summary fits "+width+" "+name);if(base){assert.equal(m.boxes.length,base.length);for(let i=0;i<base.length;i++)for(let j=0;j<4;j++)assert(Math.abs(m.boxes[i][j]-base[i][j])<=1,"Fleet geometry changed "+width+" "+name+" box "+i+" coordinate "+j+": "+m.boxes[i][j]+" vs "+base[i][j]);}else base=m.boxes;
   readings.push({width,name,installed:fs.installed,height:m.boxes[0][3]});if(width===390)await shot(p,"fleet-"+name);
   assert.deepEqual(errors,[]);await geometry(p);await ctx.close();
  }
 }
 async function investment(seed,op,shouldReady){
  const {p,ctx,errors}=await setup(seed,390,740,false,true),q=api.status(seed,op),link=summary(p).locator('[data-go="'+op+'"]');
  assert.equal(q.ready,shouldReady);await link.click();const detail=p.locator('[data-card="'+op+'"]'),action=detail.locator('[data-admit="invoke"][data-op="'+op+'"]');await detail.waitFor({state:"visible"});equal(await state(p),seed,"Viewing exact investment terms is read only");
  const text=await detail.innerText();for(const [k,n] of Object.entries(q.cost))if(n)assert(text.includes(n.toLocaleString("en-US")+" "+k),"Exact cost "+k);for(const reason of q.missing)assert(text.includes(reason),"Exact shortage "+reason);
  assert.equal(await action.isEnabled(),shouldReady);if(shouldReady){await action.click();equal(await state(p),api.submit(seed,{type:"invoke",op}),"Physical guarded default "+op);}
  assert.deepEqual(errors,[]);await geometry(p);await ctx.close();
 }
 {
  const {p,ctx,errors}=await setup(zero,390,740,false,true);
  assert.equal(await opener(p).count(),0);assert.equal(await summary(p).locator('[data-fleet-stat="average"] strong').innerText(),"—");assert.equal(await summary(p).locator('[data-go="expandManaFurnace"]').count(),0);assert.equal(await summary(p).locator('[data-go="buildManaFurnace"]').count(),1);const m=await measure(p);assert(m.fit,"Prebuild fits");readings.push({width:390,name:"zero",height:m.boxes[0][3]});await shot(p,"fleet-zero");assert.deepEqual(errors,[]);await ctx.close();
 }
 await investment(zero,"buildManaFurnace",api.status(zero,"buildManaFurnace").ready);
 await investment(fundedZero,"buildManaFurnace",true);
 await investment(two,"expandManaFurnace",true);
 {
  const seed=two,{p,ctx,errors}=await setup(seed,390,740,false,true),fs=api.furnaceStatus(seed);assert.equal(fs.tiers.length,2);await open(p);await dialog(p).locator('[data-furnace-tier="1"]').click();equal(await state(p),seed,"Tier selection is read only");const q=api.furnaceDevelopment(seed,1);assert(q.supported);const request={type:"invoke",op:"expandManaFurnace",furnaceTier:1,furnaceMember:q.member};const expected=api.submit(seed,request);await dialog(p).locator('button[data-request]').filter({hasText:"Develop"}).click();equal(await state(p),expected,"One-shot selected tier");assert(!await dialog(p).isVisible());assert.deepEqual(errors,[]);await geometry(p);await ctx.close();
 }
 console.log("Schema74 native fleet witnesses passed",JSON.stringify(readings));
}finally{for(const ctx of contexts)await ctx.close().catch(()=>{});await browser.close()}
