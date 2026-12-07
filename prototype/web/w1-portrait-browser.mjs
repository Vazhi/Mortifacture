import assert from "node:assert/strict";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../conversion-opening.mjs";
import {containmentTrainedRoute} from "../containment-trained-fixtures.mjs";

const source=readFileSync(new URL("./mortifacture-D-R.13-industrial.html",import.meta.url),"utf8");
const out=new URL("./test-output/",import.meta.url);mkdirSync(out,{recursive:true});
const key="mortifacture-conversion-69";
const oneSurface=async p=>{assert.equal(await p.locator("#tabs,#subnav,#screen,#mw-catalog").count(),0,"No old UI mounted");assert((await p.locator("#mw-content [data-card]").count())<=1,"At most one action detail");if(await p.locator("#mw-content [data-card]").count()){assert.equal(await p.locator("#mw-content > .choice,#mw-content > .metrics,#mw-content > details").count(),0,"Detail replaces the contextual list")}};
const phone={width:360,height:560},desktop={width:1280,height:800};
const clock=({saved,ui})=>{
 let time=0,id=1;const intervals=new Map();
 Object.defineProperty(performance,"now",{value:()=>time});
 window.setInterval=(fn,delay,...args)=>{const k=id++;intervals.set(k,()=>fn(...args));return k};
 window.clearInterval=k=>intervals.delete(k);
 window.w1Advance=ms=>{time+=ms;for(const fn of intervals.values())fn()};
 if(saved)localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save:saved,ui}));
};
const tick=(p,ms)=>p.evaluate(ms=>window.w1Advance(ms),ms),state=p=>p.evaluate(()=>window.w1State);
const tool=(p,k)=>p.locator('[data-tool="'+k+'"]'),nav=(p,k)=>p.locator('[data-nav="'+k+'"]');
const action=(p,op)=>p.locator('#mw-content [data-admit][data-op="'+op+'"]:visible');
const displayed=(p,id)=>p.locator("#"+id).evaluate(el=>getComputedStyle(el).display!=="none");
const commands=(v,op)=>v.journal.filter(e=>e.request.op===op&&["select","invoke","project"].includes(e.request.type));
const mode=async(p,f)=>{await p.locator("#mw-mode").click();await p.locator('#mw-mode-menu [data-mode="'+f+'"]').click();assert.equal(await p.locator("#mw-mode-name").innerText(),f.toUpperCase())};
const visible=async(l,why)=>{await l.waitFor({state:"visible"});assert(await l.isVisible(),why)};
const ready=async(l,why)=>{await visible(l,why);assert(await l.isEnabled(),why)};
const noOverflow=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("game").scrollWidth<=document.getElementById("game").clientWidth+2&&document.getElementById("mw-scroll").scrollWidth<=document.getElementById("mw-scroll").clientWidth+2),"Horizontal clipping");
const geometry=async p=>{
 const boxes=await p.locator("#mw-scene .hotspot:visible").evaluateAll(xs=>xs.map(x=>{const r=x.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}));
 for(let i=0;i<boxes.length;i++){const a=boxes[i];assert(a.h>=44,"44px hotspot height");for(let j=i+1;j<boxes.length;j++){const b=boxes[j];assert(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,"Nonoverlapping hotspots")}}
};
const screenshot=(p,name)=>p.screenshot({path:fileURLToPath(new URL("w1-"+name+".png",out))});
function inquirySave(){
 // Existing paid UX-A legal checkpoint journal, preserved engine schema and prices.
 const journal=[],push=(at,request)=>journal.push({at,request}),invoke=(at,op)=>push(at,{type:"invoke",op});
 push(0,{type:"protectLichCommitment"});
 for(const [at,op] of [[0,"draw"],[2000,"recover"],[3500,"draw"],[5500,"embody"],[10500,"draw"],[12500,"draw"],[14500,"recover"],[16000,"recover"],[17500,"animate"],[20500,"draw"],[22500,"recover"],[24000,"recover"],[25500,"animate"],[28500,"draw"],[30500,"draw"],[32500,"recover"],[34000,"animate"],[37000,"draw"],[39000,"recover"],[40500,"animate"]])invoke(at,op);
 push(55500,{type:"modifyTarget",op:"empower",kind:"collector"});push(55500,{type:"empowerPolicy",mode:"highest"});
 for(let at=55500;at<=81500;at+=2000)invoke(at,"draw");
 invoke(83500,"empower");invoke(89500,"empower");
 for(let at=95500;at<=139500;at+=2000)invoke(at,"draw");
 push(141500,{type:"thermalParticipant",id:1});
 return JSON.stringify({schema:"awakening-conversion-69",technicalCap:256,at:141500,journal});
}
function residualFixture(api){
 let v=containmentTrainedRoute(api,{sequence:["Binding","Binding","Runic"]});
 const submit=r=>v=api.submit(v,r);
 submit({type:"protectLichCommitment"});submit({type:"suspendWorkers",value:true});submit({type:"modifyTarget",op:"empower",kind:"collector"});submit({type:"empowerPolicy",mode:"lowest"});submit({type:"select",op:"draw"});v=api.advanceTo(v,v.now+120000);submit({type:"stop"});submit({type:"select",op:"empower"});
 for(let i=0;i<15;i++){const j=api.lichJob(v);if(!j)break;const before=api.titanStatus(v).targets,next=api.advanceTo(v,j.due),after=api.titanStatus(next).targets,w=before.find(x=>x.cohortCount>1&&!after.some(y=>y.id===x.id&&y.firstMember===x.firstMember&&y.cohortCount===x.cohortCount));if(w)return {before:v,after:next,dt:j.due-v.now,member:w};v=next}throw Error("No natural interval drift witness");
}
function residualStation(api,seed){
 let v=api.submit(seed,{type:"stop"});const pay=op=>{const q=api.status(v,op);if(!q.ready)throw Error(op+": "+q.missing.join(" · "));v=api.advanceTo(api.submit(v,{type:"invoke",op}),v.now+q.duration)};
 for(let i=0;i<30&&!api.status(v,"lattice").ready;i++){const q=api.status(v,"lattice"),a=api.available(v);pay((q.cost.mana??0)>a.mana?"draw":(q.cost.remains??0)>a.remains?"recover":"refine")}pay("lattice");
 const q=api.status(v,"expandWorkshop");if(!q.ready)throw Error("Workshop expansion not ready: "+q.missing.join(" · "));v=api.submit(v,{type:"invoke",op:"expandWorkshop"});const j=api.lichJob(v);return {before:v,after:api.advanceTo(v,j.due),dt:j.due-v.now}
}
async function run(browser){
 const failures=[],errors=[];let passed=0,index=0,residual=null;
 const setup=async({viewport=phone,saved=null,ui={},touch=true,realTime=false}={})=>{
  const ctx=await browser.newContext({viewport,hasTouch:touch,reducedMotion:realTime?"no-preference":"reduce"});
  await ctx.route(/^https?:/,route=>route.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on("pageerror",e=>errors.push(e.message));
  if(!realTime)await p.addInitScript(clock,{saved,ui});else if(saved)await p.addInitScript(({saved,ui})=>localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save:saved,ui})),{saved,ui});
  const entry="mountConversionOpening(conversionOpening);";assert(source.includes(entry));
  // Observe real state, no substituted fixture or command implementation.
  const html=source.replace(entry,()=>"{const original=conversionOpening,remember=v=>(window.w1State=v,v);mountConversionOpening({...original,start:()=>remember(original.start()),load:s=>remember(original.load(s)),submit:(v,r)=>remember(original.submit(v,r)),advanceTo:(v,t)=>remember(original.advanceTo(v,t))});}");
  const url=new URL("w1-browser-"+(++index)+".html",out);writeFileSync(url,html);await p.goto(url.href,{waitUntil:"load"});
  const scene=p.locator("#mw-scene-svg");
  if(ui.portraitPage==="inquiry"&&ui.portraitDetail===true){
   // Inquiry detail intentionally replaces the visible Workshop scene, not its mounted assets.
   await visible(p.locator("#mw"),"Mounted workshop shell");await scene.waitFor({state:"attached"});
   await visible(p.locator('#mw-content [data-card="'+ui.choice+'"]'),"Restored inquiry detail");
   assert.equal(await nav(p,"inquiry").getAttribute("aria-current"),"true","Restored Inquiry route");
   assert.equal(await scene.isVisible(),false,"Workshop scene remains hidden on Inquiry");assert.equal(await p.locator("#mw-tools").isVisible(),false,"Workshop controls hidden on restored Inquiry");
  }else await visible(scene,"Persistent workshop");
  return p;
 };
 const test=async(label,fn)=>{
  const before=errors.length;let failure=null;
  try{await fn();assert.deepEqual(errors.slice(before),[],"No uncaught page errors")}catch(e){failure=e}
  finally{for(const ctx of browser.contexts())try{await ctx.close()}catch(e){failure??=e}}
  if(failure){failures.push({label,error:String(failure.stack??failure)});console.error("FAIL "+label+"\n"+failure.stack)}else{passed++;console.log("PASS "+label)}
 };
 await test("360x560 real touch opening, paid body, one collector, shared views",async()=>{
  const p=await setup();
  assert.equal(await displayed(p,"mw-body"),false);assert.equal(await displayed(p,"mw-collector-0"),false);assert.equal(await displayed(p,"mw-apparatus"),false);
  await p.evaluate(()=>{window.sceneIdentity=document.getElementById("mw-scene-svg");window.resourceIdentity=document.getElementById("resource-mana")});
  await noOverflow(p);await geometry(p);await oneSurface(p);await screenshot(p,"awakening-phone");
  const draw=action(p,"draw");await ready(draw,"Opening Draw in scrollable personal work");assert(await draw.evaluate(e=>e.parentElement===document.getElementById("mw-content").firstElementChild),"Draw is the first personal action");assert.equal(await p.locator('[data-disclosure="draw-metrics-info"] .metrics').isVisible(),false,"Optional mana draw details");assert.equal(await p.locator("#mw-quick-draw,#activity [data-op=draw]").count(),0);assert.equal(await draw.count(),1);assert(await draw.evaluate(el=>!!el.closest("#mw-scroll")&&el.parentElement.dataset.mwKey==="action-draw"));const stripHeight=await p.locator("#activity").evaluate(el=>el.offsetHeight);assert(stripHeight<=64,"Compact fixed activity strip");
  const recurring=async(op,ms,locator=action(p,op))=>{await ready(locator,op);await locator.tap();await tick(p,ms);await p.locator("#stop").tap()};
  let before=await state(p);await recurring("draw",2000,draw);let after=await state(p);assert.equal(commands(after,"draw").length-commands(before,"draw").length,1);assert.equal(after.stock.mana,2);
  await tool(p,"lich").tap();await recurring("recover",1500);await recurring("draw",4000);
  await ready(action(p,"embody"),"Paid restoration");await action(p,"embody").tap();await tick(p,5000);
  assert((await state(p)).discoveries.embody);assert.equal(await displayed(p,"mw-body"),true);assert.equal(await displayed(p,"mw-collector-0"),false);
  assert.equal(await draw.count(),1);assert(await draw.evaluate(el=>!!el.closest("#mw-scroll")&&el.parentElement.dataset.mwKey==="action-draw"));assert.equal(await p.locator("#activity").evaluate(el=>el.offsetHeight),stripHeight,"Body restoration does not move Draw into or out of fixed strip");
  await recurring("draw",4000);await recurring("recover",3000);
  await tool(p,"workers").tap();
  // This paid first birth exhausts remains; the engine ends the repeat automatically.
  const animate=action(p,"animate");await ready(animate,"Paid first collector");before=await state(p);
  const quote=api.status(before,"animate");assert(quote.ready);await animate.tap();
  const admitted=await state(p),birth=api.lichJob(admitted);assert(birth);assert.equal(birth.op,"animate");assert.deepEqual(birth.cost,quote.cost);
  assert.equal(admitted.journal.length,before.journal.length+1);assert.equal(admitted.journal.at(-1).request.type,"select");assert.equal(admitted.journal.at(-1).request.op,"animate");
  await tick(p,3000);after=await state(p);
  const receipt=after.events.find(e=>e.type==="completed"&&e.jobId===birth.id);assert(receipt,"Actual paid collector settlement");assert.deepEqual(receipt.cost,quote.cost);
  assert.equal(api.save(after),api.save(api.advanceTo(api.submit(before,{type:"select",op:"animate"}),before.now+3000)),"Browser settlement matches canonical paid replay");
  assert.equal(api.workerStatus(after,"collector").total,1);
  assert.equal(after.selected,null,"Unaffordable repeat legitimately ends");assert.equal(api.lichJob(after)??null,null);
  const next=api.status(after,"animate");assert.equal(next.ready,false);assert(next.missing.some(s=>/remains/i.test(s)),"Next birth is blocked by remains");
  assert.equal(await p.locator("#current").innerText(),"Lich idle");assert.equal(await p.locator("#stop").isEnabled(),false,"Idle Stop is disabled");
  assert.equal(await displayed(p,"mw-collector-0"),true);assert.equal(await displayed(p,"mw-collector-1"),false);
  const remainsRedirect=p.locator('[data-mw-key="action-animate"] [data-go="recover"]');await visible(remainsRedirect,"Clickable remains shortage");assert.equal(await remainsRedirect.innerText(),next.missing.find(s=>/^Need [0-9]+ more remains$/.test(s)));assert.equal(await animate.isEnabled(),false);const redirectSave=api.save(await state(p));await remainsRedirect.tap();await visible(p.locator('#mw-content [data-card="recover"]'),"Redirect to personal recovery");assert.equal(api.save(await state(p)),redirectSave,"Shortage redirect sends no command");await tool(p,"workers").tap();await visible(remainsRedirect,"Unresolved shortage remains linked");
  await tool(p,"architecture").tap();await p.locator('#mw-content [data-go="developExcavation"]').tap();
  const flow=p.locator("#mw-content .worker-flow").first();await visible(flow,"Full operation readout");assert.match(await flow.innerText(),/produces [\d,]+\.\d{3} remains\/s/);
  const widths=await flow.evaluate(el=>{const original=el.innerHTML;const measure=text=>{el.innerHTML="<b>Ongoing at full operation:</b> consumes none; produces "+text+" remains/s.";const r=document.createRange();r.selectNodeContents(el);return {height:el.offsetHeight,lines:Array.from(r.getClientRects()).map(x=>x.width)}};try{return {whole:measure("12.000"),fraction:measure("12.333")}}finally{el.innerHTML=original}});assert.equal(widths.whole.height,widths.fraction.height,"Integer/fraction transitions retain height");assert.equal(widths.whole.lines.length,widths.fraction.lines.length,"Integer/fraction transitions retain wrapping");
  await p.locator("[data-portrait-back]").tap();
  const toggle=p.locator("#suspend-all");await toggle.evaluate(el=>el.focus());const originalToggle=await state(p);
  const box=await toggle.boundingBox();assert(box);await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
  await toggle.press("Enter");const changed=await state(p);assert.equal(changed.suspendAll,!originalToggle.suspendAll);
  assert.equal(changed.journal.length,originalToggle.journal.length+1,"Enter admits one toggle");
  assert.deepEqual(changed.journal.at(-1).request,{type:"suspendWorkers",value:changed.suspendAll});
  await p.mouse.up();const released=await state(p);assert.equal(released.suspendAll,changed.suspendAll,"Held toggle cannot invert newly changed intent");
  assert.equal(api.save(released),api.save(changed),"Stale release sends no command");assert.match(await p.locator("#mw-feedback").innerText(),/No command sent/);
  await toggle.click();const fresh=await state(p);assert.equal(fresh.suspendAll,originalToggle.suspendAll);assert.equal(fresh.journal.length,changed.journal.length+1,"Fresh pointer admits once");assert.deepEqual(fresh.journal.at(-1).request,{type:"suspendWorkers",value:originalToggle.suspendAll});
  const saved=api.save(await state(p));
  for(const f of ["Thermal","Binding","Runic"]){
   await mode(p,f);await tool(p,"architecture").tap();await visible(p.locator('#mw-content [data-go="developExcavation"]'),f+" shared excavation");
   await tool(p,"workers").tap();await visible(action(p,"animate"),f+" neutral construction");const workerInfo=p.locator('#mw-content > details[data-disclosure="worker-info"]');await visible(workerInfo,"Optional worker information");assert.equal(await workerInfo.locator('[data-mw-key="role-collector"]').isVisible(),false,"Worker list is collapsed initially");assert(await action(p,"animate").evaluate(e=>{const d=document.querySelector('#mw-content > details[data-disclosure="worker-info"]');return !!(e.compareDocumentPosition(d)&Node.DOCUMENT_POSITION_FOLLOWING)&&d===document.getElementById("mw-content").lastElementChild}));await workerInfo.locator(":scope > summary").tap();assert.match(await workerInfo.innerText(),/collectors · 1/i);assert.match(await workerInfo.innerText(),/Configured per member:/);await workerInfo.locator(":scope > summary").tap();assert.equal(await p.getByText("View collector work",{exact:true}).count(),0);
   await nav(p,"inquiry").tap();assert.equal(await p.locator("#mw-tools").isVisible(),false,"No Workshop controls in Inquiry");await visible(p.locator("#mw-content > [data-go=trialTransmutation"+f+"]"),"Mixed inquiry frontier");const frontier=await p.locator("#mw-content [data-go]").evaluateAll(xs=>xs.map(x=>x.dataset.go));await nav(p,"work").tap();await p.locator("#mw-thermal-spot").tap();assert.deepEqual(await p.locator("#mw-content [data-go]").evaluateAll(xs=>xs.map(x=>x.dataset.go)),frontier,"Generic hotspot and nav share frontier");assert.equal(await p.locator("#mw-content [data-card]").count(),0);
   assert.equal(api.save(await state(p)),saved,"View changes do not issue commands");
   await oneSurface(p);
   const research=p.locator('#mw-content [data-go="research-'+f+'"]');
   await visible(research,"Research shortcut visible on inquiry frontier");await research.tap();
   await visible(p.locator('#mw-content [data-card="research-'+f+'"]'),"Actual research card");
   assert.equal(api.save(await state(p)),saved,"Research inspection does not purchase or change state");
   assert.equal(await p.locator("#mw-content [data-portrait-back]").count(),0,"No duplicate Inquiry navigation");await nav(p,"inquiry").tap();await oneSurface(p);assert.equal(await p.locator("#mw-content [data-card]").count(),0);assert.equal(await p.locator("#mw-content > [data-mw-key=heading],#mw-content > [data-mw-key=description],#mw-content > [data-mw-key=title]").count(),0,"No redundant Inquiry introduction");
   await visible(p.locator('#mw-content > [data-go="research-'+f+'"]'),"Research visible on inquiry overview");
   await nav(p,"work").tap();await visible(p.locator("#mw-tools"),"Workshop restores its own controls");await tool(p,"architecture").tap();await visible(p.locator('#mw-content > [data-go="research-'+f+'"]'),"Research directly accessible in Architecture");
   await tool(p,"lich").tap();
  }
  await nav(p,"work").tap();await noOverflow(p);await geometry(p);
  assert(await p.evaluate(()=>sceneIdentity===document.getElementById("mw-scene-svg")&&resourceIdentity===document.getElementById("resource-mana")),"Persistent mounted assets");
  await screenshot(p,"collector-phone");
 });
 await test("Conduction automatically includes a newly paid refiner and preserves manual exclusion",async()=>{
  let v=api.load(inquirySave());v=api.advanceTo(api.submit(v,{type:"project",op:"trialTransmutationThermal"}),v.now+12000);
  const op="trialConductionThermal",pay=op=>{const q=api.status(v,op);assert(q.ready,op+": "+q.missing.join(" · "));v=api.advanceTo(api.submit(v,{type:"invoke",op}),v.now+q.duration)};
  for(let i=0;i<40&&!api.status(v,"forge").ready;i++){const q=api.status(v,"forge"),a=api.available(v);pay(q.cost.mana>a.mana?"draw":q.cost.remains>a.remains?"recover":"refine")}
  assert(api.status(v,"forge").ready);v=api.submit(v,{type:"invoke",op:"forge"});const birth=api.lichJob(v),initial=api.trialOptions(v,op);assert.equal(initial.length,1);
  const p=await setup({saved:api.save(v),ui:{portraitPage:"inquiry",portraitFamily:"Thermal",choice:op,portraitDetail:true}});
  const group=p.locator('details[data-disclosure="conduction-participants"]');await group.locator(":scope > summary").tap();
  const oldRow=group.locator('[data-mw-key="conduction-participant-'+initial[0].firstMember+'"]');
  const remove=oldRow.locator('[data-conduction-participant-step="-1"]'),add=oldRow.locator('[data-conduction-participant-step="1"]');
  assert.equal(await oldRow.locator("input").inputValue(),"1");const before=api.save(await state(p));const box=await remove.boundingBox();assert(box.width>=44&&box.height>=44,"Touch-sized adjustment");
  await remove.tap();assert.equal(await oldRow.locator("input").inputValue(),"0");assert.equal(api.save(await state(p)),before,"Allocation is a draft only");
  await tick(p,birth.due-v.now);const after=await state(p),expected=api.advanceTo(v,birth.due);assert.equal(api.save(after),api.save(expected));
  const added=api.trialOptions(after,op).find(w=>w.id!==initial[0].id);assert(added);const newRow=group.locator('[data-mw-key="conduction-participant-'+added.firstMember+'"]');
  assert.equal(await newRow.locator("input").inputValue(),String(added.maximum),"New eligible refiner automatically selected");assert.equal(await oldRow.locator("input").inputValue(),"0","Manual exclusion preserved");
  await add.tap();assert.equal(await oldRow.locator("input").inputValue(),"1");assert.equal(api.save(await state(p)),api.save(expected),"Adjusting quantities never issues a game command");
 });
 await test("Lich idle action is directly accessible and uses existing command",async()=>{
  const seed=api.load(inquirySave()),p=await setup({saved:api.save(seed),ui:{portraitPage:"work",portraitTool:"lich",portraitDetail:false}});
  const fallback=p.locator("#mw-content #default-select");await visible(fallback,"Idle selector in main Lich workspace");assert.equal(await fallback.count(),1);assert(await fallback.evaluate(e=>!e.closest("details,[data-card]")));assert.equal(await fallback.inputValue(),seed.defaultAction??"");
  assert.deepEqual(await fallback.locator("option").evaluateAll(xs=>xs.map(x=>x.value)),["",...api.defaultOptions(seed)]);
  const before=await state(p);await fallback.selectOption("draw");const after=await state(p);assert.equal(api.save(after),api.save(api.submit(before,{type:"default",op:"draw"})),"Existing default command only");
  await tool(p,"workers").tap();assert.equal(await fallback.count(),0);await tool(p,"lich").tap();assert.equal(await fallback.inputValue(),"draw");const current=await state(p);await fallback.selectOption("");assert.equal(api.save(await state(p)),api.save(api.submit(current,{type:"default",op:null})));
 });
 await test("pointer identity across refresh and repeated taps",async()=>{
  const p=await setup({viewport:desktop,touch:false});const draw=action(p,"draw");await ready(draw,"Contextual direct Draw");
  await draw.scrollIntoViewIfNeeded();const box=await draw.boundingBox();assert(box);
  await draw.evaluate(el=>window.drawIdentity=el);
  const before=await state(p);await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await tick(p,137);
  assert(await draw.evaluate(el=>el===window.drawIdentity),"Pressed Draw control retains DOM identity");
  await p.mouse.up();await p.waitForFunction(()=>window.w1State.journal.some(e=>e.request.type==="select"&&e.request.op==="draw"));
  await tick(p,137);const after=await state(p);assert.equal(commands(after,"draw").length-commands(before,"draw").length,1);assert.equal(after.manaFraction,137000);
  await p.mouse.click(box.x+box.width/2,box.y+box.height/2);await tick(p,100);
  assert.equal(commands(await state(p),"draw").length-commands(before,"draw").length,1,"No duplicate active Draw");
  await p.locator("#stop").click();await draw.focus();await tick(p,100);
  assert(await draw.evaluate(el=>el===document.activeElement),"Keyboard focus survives refresh");await draw.press("Enter");assert.equal(commands(await state(p),"draw").length-commands(before,"draw").length,2);
  await p.locator("#stop").click();await p.locator("#resource-mana").press("Enter");await visible(p.locator("#info"),"Real resource inspector");await p.locator("#info").press("Escape");assert(await p.locator("#resource-mana").evaluate(el=>el===document.activeElement));
  await noOverflow(p);await screenshot(p,"desktop");
 });
 await test("old schema69 legal checkpoint, actual existing Thermal inquiry",async()=>{
  const p=await setup({viewport:desktop,touch:false});const save=inquirySave(),expected=api.load(save);
  await p.locator("#menu-open").click();
  await p.locator("#load").setInputFiles({name:"prior-schema69.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({...JSON.parse(save),ui:{screen:"Work",choice:"draw",sceneContinued:true}}))});
  await p.getByText("Save restored.",{exact:true}).waitFor();
  assert.equal(api.save(await state(p)),api.save(expected));await p.locator('[data-close="session"]').click();
  assert.equal(await displayed(p,"mw-collector-3"),true);assert.equal(await displayed(p,"mw-apparatus"),true);
  await mode(p,"Thermal");await p.locator("#mw-thermal-spot").click();await visible(p.locator('#mw-content > [data-go="trialTransmutationThermal"]'),"Mixed hotspot frontier");await p.locator('#mw-content > [data-go="trialTransmutationThermal"]').click();
  const card=p.locator('#mw-content [data-card="trialTransmutationThermal"]');
  await visible(card,"Existing Thermal inquiry");await oneSurface(p);const begin=card.locator('[data-admit="project"][data-op="trialTransmutationThermal"]');
  await ready(begin,"Existing authoritative burn");await begin.click();const committed=await state(p);assert.equal(committed.project.op,"trialTransmutationThermal");
  await tick(p,12000);const settled=await state(p);assert.equal(settled.activeTraits.imprintRefine,"Thermal","Actual paid breakthrough");
  const retainedOverlay=p.locator("#milestone");await visible(retainedOverlay,"Retained result overlay");assert.match(await retainedOverlay.locator("h3").innerText(),/Transmutation retained/);await p.mouse.click(2,2);assert.equal(await retainedOverlay.isVisible(),false,"Click outside dismisses result before navigation");assert.equal(api.save(await state(p)),api.save(settled),"Acknowledging retained result changes no canonical state");
  await nav(p,"work").click();await noOverflow(p);await geometry(p);await screenshot(p,"retained-thermal");
  // Reach the concentration lattice through paid canonical operations.
  let unlocked=settled;
  const paid=op=>{const q=api.status(unlocked,op);assert(q.ready,op+": "+q.missing.join(" · "));unlocked=api.advanceTo(api.submit(unlocked,{type:"invoke",op}),unlocked.now+q.duration)};
  for(let i=0;i<30&&!api.status(unlocked,"lattice").ready;i++){
   const stock=api.available(unlocked);
   paid(stock.mana<8?"draw":stock.remains<8?"recover":stock.material<4?"refine":"draw");
  }
  paid("lattice");
  const burn=await setup({viewport:phone,saved:api.save(settled),ui:{portraitPage:"inquiry",portraitFamily:"Thermal",choice:"trialConductionThermal",portraitDetail:true}});
  const beforeBurn=api.save(await state(burn));
  await visible(burn.locator("#mw-content [data-conduction-step='1']"),"Crystal burn controls visible immediately");
  assert.equal(await burn.locator('#mw-content details[data-disclosure="conduction-participants"]').getAttribute("open"),null);
  assert.match(await burn.locator('#w3-conduction [data-mw-key="w3-burn"]').innerText(),/6 crystals/);
  await burn.locator("#mw-content [data-conduction-step='1']").click();
  assert.match(await burn.locator('#w3-conduction [data-mw-key="w3-burn"]').innerText(),/7 crystals/);
  assert.equal(api.save(await state(burn)),beforeBurn,"Adjusting the quote must not issue game commands");
  await burn.locator("#mw-content [data-conduction-step='-1']").click();
  assert.match(await burn.locator('#w3-conduction [data-mw-key="w3-burn"]').innerText(),/6 crystals/);
  const q=await setup({viewport:desktop,touch:false,saved:api.save(unlocked),ui:{portraitPage:"work",portraitTool:"lich"}});
  const snapshot=api.save(await state(q));
  for(const family of ["Thermal","Binding","Runic"]){
   await mode(q,family);await tool(q,"lich").click();
   for(const [resource,op] of [["mana","condenseMana"],["remains","compactRemains"],["material","densifyMaterial"]]){
    const direct=q.locator('#mw-content > [data-go="'+op+'"]');await visible(direct,"Concentration visible without disclosure");
    await q.locator("#resource-"+resource).click();
    const shortcut=q.locator('#info [data-go="'+op+'"]');await visible(shortcut,"Resource-specific conversion shortcut");await shortcut.click();
    await visible(q.locator('#mw-content [data-card="'+op+'"]'),"Canonical paid conversion details");
    await oneSurface(q);assert.equal(api.save(await state(q)),snapshot,"Navigation must not consume resources");
    await q.locator("[data-portrait-back]").click();await visible(direct,"Return to personal work");
   }
  }

 });
 await test("purchased research disappears from action navigation",async()=>{
  const p=await setup({viewport:desktop,saved:inquirySave(),touch:false});
  await mode(p,"Thermal");await p.locator("#mw-thermal-spot").click();await visible(p.locator('#mw-content > [data-go="trialTransmutationThermal"]'),"Mixed hotspot frontier");await p.locator('#mw-content > [data-go="trialTransmutationThermal"]').click();
  await ready(p.locator('#mw-content [data-admit="project"][data-op="trialTransmutationThermal"]'),"Thermal inquiry");
  await p.locator('#mw-content [data-admit="project"][data-op="trialTransmutationThermal"]').click();await tick(p,12000);
  let v=await state(p);assert.equal(v.activeTraits.imprintRefine,"Thermal");
  const research=()=>api.familyResearchStatus(v).find(x=>x.family==="Thermal");
  for(let i=0;i<30&&!research().ready;i++){
   const op=api.available(v).mana<9?"draw":api.available(v).remains<5?"recover":"draw",q=api.status(v,op);
   assert(q.ready);v=api.advanceTo(api.submit(v,{type:"invoke",op}),v.now+q.duration);
  }
  assert(research().ready);
  const q=await setup({viewport:desktop,saved:api.save(v),ui:{portraitPage:"inquiry",portraitFamily:"Thermal"},touch:false});
  await nav(q,"inquiry").click();await q.locator('#mw-content [data-go="research-Thermal"]').click();
  const purchase=q.locator('#mw-content [data-card="research-Thermal"] button').filter({hasText:/^Purchase$/});
  await ready(purchase,"Unpurchased research remains accessible");await purchase.click();
  assert(api.familyResearchStatus(await state(q)).find(x=>x.family==="Thermal").bought);
  assert.equal(await q.locator('#mw-content [data-go="research-Thermal"],#mw-content [data-card="research-Thermal"]').count(),0);
  await nav(q,"work").click();await tool(q,"architecture").click();
  assert.equal(await q.locator('#mw-content [data-go="research-Thermal"]').count(),0);
  await nav(q,"journal").click();await q.locator('[data-disclosure="purchased-research"] summary').click();
  await visible(q.getByText("Intensive formation",{exact:true}),"Purchased research retained in journal");
  await mode(q,"Binding");await nav(q,"inquiry").click();
  await visible(q.locator('#mw-content [data-go="research-Binding"]'),"Other unpurchased research remains accessible");
 });
 await test("focused draft, held allocation and separate true confirmation outcomes",async()=>{
  const p=await setup({viewport:desktop,touch:false,saved:inquirySave(),ui:{portraitPage:"inquiry",portraitFamily:"Binding",choice:"trialTransmutationBinding",portraitDetail:true}});
  const card=p.locator('#mw-content [data-card="trialTransmutationBinding"]');await visible(card,"Binding inquiry");
  await card.locator('details[data-disclosure="allocation"] summary').click();
  const fields=card.locator('input[data-trial-op="trialTransmutationBinding"]');assert((await fields.count())>=2);
  const first=fields.first();await first.fill("1");await first.focus();await tick(p,137);assert.equal(await first.inputValue(),"1","Focused edit survives live refresh");
  const second=fields.nth(1),old=await second.inputValue(),changed=old==="0"?"1":"0",review=card.locator('[data-custom-trial="trialTransmutationBinding"]');
  await review.scrollIntoViewIfNeeded();const box=await review.boundingBox();assert(box);let dialogs=0,accept=false;p.on("dialog",d=>{dialogs++;return accept?d.accept():d.dismiss()});
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await second.fill(changed);assert.equal(await second.inputValue(),changed);const stale=api.save(await state(p));await p.mouse.up();
  assert.equal(dialogs,0,"Stale held allocation must not open confirmation");assert.equal(api.save(await state(p)),stale,"No command or debit");assert.match(await p.locator("#mw-feedback").innerText(),/No command sent/i);
  const canceled=api.save(await state(p));await review.click();assert.equal(dialogs,1,"Fresh review actually reaches native confirmation");assert.equal(api.save(await state(p)),canceled,"True cancel makes no command or debit");
  accept=true;const before=await state(p);await review.click();const committed=await state(p);assert.equal(dialogs,2);assert.equal(committed.journal.length,before.journal.length+1);assert.equal(committed.journal.at(-1).request.type,"invokeTrial");assert.equal(committed.journal.at(-1).request.op,"trialTransmutationBinding");assert.deepEqual(committed.stock,before.stock,"Pay only at settlement");
 });
 await test("natural interval drift, held Titan allocation, deliberate reselection and span binding",async()=>{
  const witness=residual??=residualFixture(api),p=await setup({viewport:desktop,touch:false,saved:api.save(witness.before),ui:{portraitPage:"work",portraitTool:"workers",choice:"titans",portraitDetail:true}});
  const row=p.locator('[data-titan-first="'+witness.member.firstMember+'"]');await row.fill("2");await row.focus();
  const review=p.locator("[data-titan-join]");await review.scrollIntoViewIfNeeded();const box=await review.boundingBox();assert(box);let dialogs=0,accept=false;p.on("dialog",d=>{dialogs++;return accept?d.accept():d.dismiss()});
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await tick(p,witness.dt);
  const after=await state(p);assert.equal(after.journal.length,witness.before.journal.length,"Natural tick, not another command");assert(!api.titanStatus(after).targets.some(w=>w.id===witness.member.id&&w.firstMember===witness.member.firstMember&&w.cohortCount===witness.member.cohortCount));
  const saved=api.save(after);await p.mouse.up();assert.equal(dialogs,0);assert.equal(api.save(await state(p)),saved);await visible(p.locator('[data-review-allocation="titans"]'),"Persistent member invalidation");
  await review.press("Enter");assert.equal(dialogs,0);assert.equal(api.save(await state(p)),saved,"Enter cannot bypass invalidation");
  await p.locator("#stop").click();const fresh=api.titanStatus(await state(p)).targets.find(w=>w.firstMember===witness.member.firstMember&&w.cohortCount>=2);assert(fresh);
  const changedRow=p.locator('[data-titan-first="'+fresh.firstMember+'"]');assert.equal(await changedRow.inputValue(),"0");await changedRow.fill("2");await p.locator('[data-review-allocation="titans"]').click();
  const cancel=api.save(await state(p));await review.click();assert.equal(dialogs,1,"Actual Titan confirmation");assert.equal(api.save(await state(p)),cancel);
  accept=true;const before=await state(p);await review.click();let v=await state(p);assert.equal(dialogs,2);assert.equal(v.journal.length,before.journal.length+1);assert.deepEqual(v.journal.at(-1).request.targets,[{id:fresh.id,firstMember:fresh.firstMember,cohortCount:fresh.cohortCount,count:2}]);const job=api.lichJob(v);await tick(p,job.due-v.now);
  v=await state(p);const g=api.titanStatus(v).groups.at(-1);assert(g);const span=p.locator("#titan-span-"+g.id),apply=p.locator('[data-titan-policy="'+g.id+'"]');await span.fill("2");await apply.click();v=await state(p);assert.equal(v.journal.at(-1).request.type,"titanPolicy");assert.equal(v.journal.at(-1).request.span,2);
 });
 await test("natural station price drift, implicit form submission and live feedback",async()=>{
  const w=residualStation(api,(residual??=residualFixture(api)).before),p=await setup({viewport:desktop,touch:false,saved:api.save(w.before),ui:{portraitPage:"work",portraitTool:"architecture",choice:"direction",portraitDetail:true}});
  await p.locator('#mw-content [data-policy-open="proofs"]').click();
  const f=p.locator('form[data-policy-form="stationOrder"]'),count=f.locator('[name="count"]');await count.fill("1");await count.focus();
  await tick(p,w.dt);const after=await state(p);assert.equal(after.workshopExtra,w.before.workshopExtra+1);assert.notDeepEqual(api.status(after,"expandWorkshop").cost,api.status(w.before,"expandWorkshop").cost);
  assert.match(await f.locator("[data-station-terms]").innerText(),/12 mana/);const saved=api.save(after);await count.press("Enter");assert.equal(api.save(await state(p)),saved,"Stale implicit submit does not place order");assert.match(await p.locator("#policy-error").innerText(),/No command sent/i);
  await f.evaluate(el=>el.dispatchEvent(new SubmitEvent("submit",{bubbles:true,cancelable:true})));const v=await state(p);assert.equal(v.journal.length,after.journal.length+1);assert.equal(v.journal.at(-1).request.type,"stationOrder");
  await p.locator('[data-close="policies"]').click();await p.locator("#tasks-open").click();const priority=p.locator('#task-content [data-priority="lich"]'),oldPriority=await priority.inputValue(),newPriority=oldPriority==="2"?"0":"2";await priority.selectOption(newPriority);let set=await state(p);assert.equal(set.journal.at(-1).request.type,"priority");assert.equal(set.journal.at(-1).request.value,Number(newPriority));await p.locator('[data-close="tasks"]').click();await tool(p,"lich").click();await action(p,"draw").click();await p.locator("#suspend-all").click();
  assert.match(await p.locator("#current").innerText(),/Draw|channel/i);assert.match(await p.locator("#mw-feedback").innerText(),/Workers resumed|Workers suspended/);
  const strip=await p.locator("#activity").evaluate(el=>el.offsetHeight),scrollHeight=await p.locator("#mw-scroll").evaluate(el=>el.clientHeight);assert(strip<=64,"Feedback consumes no fixed row");
  await tick(p,6500);assert.match(await p.locator("#current").innerText(),/Draw|channel/i);assert.equal(await p.locator("#mw-feedback").getAttribute("hidden"),"");assert.equal(await p.locator("#activity").evaluate(el=>el.offsetHeight),strip);assert.equal(await p.locator("#mw-scroll").evaluate(el=>el.clientHeight),scrollHeight,"Feedback expiry does not shift workspace");
 });
 await test("held native Space uses original Stop binding across natural repeat settlement",async()=>{
  const w=residual??=residualFixture(api),p=await setup({viewport:desktop,touch:false,saved:api.save(w.before)}),stop=p.locator("#stop");
  let dialogs=0;p.on("dialog",d=>{dialogs++;return d.dismiss()});
  await ready(stop,"Active repeat Stop");await stop.focus();await p.keyboard.down("Space");
  const held=await state(p),oldJob=api.lichJob(held);assert(oldJob);assert.equal(held.selected,"empower");
  await tick(p,w.dt);const settled=await state(p),newJob=api.lichJob(settled);assert(newJob);assert.notEqual(newJob.id,oldJob.id);assert.notEqual(newJob.target,oldJob.target);assert.equal(settled.journal.length,held.journal.length);
  const cut=api.save(settled);await p.keyboard.up("Space");
  assert.equal(api.save(await state(p)),cut,"Stale Space release neither stops the new job nor issues a command");assert.equal(dialogs,0);assert.match(await p.locator("#mw-feedback").innerText(),/No command sent/);
  await stop.focus();await p.keyboard.press("Space");let fresh=await state(p);assert.equal(fresh.journal.length,settled.journal.length+1);assert.equal(fresh.journal.at(-1).request.type,"stop");assert.equal(fresh.selected,null);assert.equal(dialogs,0);
  // A canceled hold cannot acquire a different focused control; deliberate nonpointer click remains valid.
  const suspend=p.locator("#suspend-all");await ready(suspend,"Worker toggle");await suspend.focus();await p.keyboard.down("Space");await p.locator("#menu-open").focus();const beforeCancel=api.save(await state(p));await p.keyboard.up("Space");assert.equal(api.save(await state(p)),beforeCancel);assert.equal(await p.locator("#session").evaluate(x=>x.open),false);
  await suspend.focus();await p.keyboard.down("Space");await p.keyboard.press("Escape");const beforeEscape=api.save(await state(p));await p.keyboard.up("Space");assert.equal(api.save(await state(p)),beforeEscape);
  const count=(await state(p)).journal.length;await suspend.evaluate(el=>el.click());assert.equal((await state(p)).journal.length,count+1,"Deliberate nonpointer activation without a hold");await suspend.focus();await p.keyboard.press("Enter");assert.equal((await state(p)).journal.length,count+2,"Immediate Enter remains a single activation");
 });
 await test("native touch cancel cannot leave a held binding",async()=>{
  const w=residual??=residualFixture(api),p=await setup({viewport:{width:390,height:740},touch:true,saved:api.save(w.before)}),stop=p.locator("#stop");await ready(stop,"Active Stop");
  const box=await stop.boundingBox();assert(box);const c=await p.context().newCDPSession(p),points=[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}];
  await stop.evaluate(el=>{window.w1TouchEvents=[];for(const type of ["pointerdown","pointercancel","click"])el.addEventListener(type,e=>{if(e.isTrusted)window.w1TouchEvents.push(e.type)})});
  await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});await tick(p,w.dt);const after=await state(p);assert.notEqual(api.lichJob(after).id,api.lichJob(w.before).id);
  await c.send("Input.dispatchTouchEvent",{type:"touchCancel",touchPoints:[]});assert.equal(api.save(await state(p)),api.save(after),"Canceled touch sends no command");assert.deepEqual(await p.evaluate(()=>window.w1TouchEvents),["pointerdown","pointercancel"],"Browser delivered the actual canceled pointer sequence");
  await stop.tap();const next=await state(p);assert.equal(next.journal.length,after.journal.length+1);assert.equal(next.journal.at(-1).request.type,"stop");assert.equal(next.selected,null);await c.detach();
 });
 await test("real-time first Draw and keyboard stop",async()=>{
  const p=await setup({viewport:{width:390,height:740},touch:true,realTime:true});
  const draw=action(p,"draw");assert.equal(await draw.count(),1);await ready(draw,"Opening action");
  await draw.tap();await p.waitForFunction(()=>window.w1State.manaFraction>0||window.w1State.stock.mana>0);
  assert.equal(commands(await state(p),"draw").length,1);
  await p.locator("#stop").press("Enter");assert.equal((await state(p)).selected,null);
  await noOverflow(p);
 });
 await test("active schema69 work restoration, narrow geometry and journal",async()=>{
  const original=api.advanceTo(api.submit(api.submit(api.start(),{type:"protectLichCommitment"}),{type:"select",op:"draw"}),137);
  const p=await setup({viewport:{width:320,height:568},saved:api.save(original),ui:{screen:"Work",choice:"draw",sceneContinued:false}});
  assert.equal(api.save(await state(p)),api.save(original));assert.equal((await state(p)).selected,"draw");await tick(p,137);assert.equal((await state(p)).manaFraction,274000);
  await nav(p,"journal").tap();assert.equal(await p.locator("#mw-tools").isVisible(),false,"No Workshop controls in Journal");assert.match(await p.locator("#mw-content").innerText(),/No discoveries recorded yet/);
  await nav(p,"work").tap();await noOverflow(p);await geometry(p);
  assert.equal(await p.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches),true);
 });
 await test("one contextual surface, paid development and prior W1 UI migration",async()=>{
  const save=inquirySave(),expected=api.load(save),p=await setup({viewport:desktop,saved:save,ui:{portraitPage:"legacy",screen:"Evolve",choice:"deepenDraw"},touch:false});
  const detail=p.locator('#mw-content [data-card="deepenDraw"]');
  await visible(detail,"Old W1 route migrates to the contextual Lich detail");await oneSurface(p);
  assert.equal(api.save(await state(p)),api.save(expected),"Opening a quote changes no commands");
  const cost=api.status(expected,"deepenDraw").cost,button=detail.locator('[data-admit="invoke"][data-op="deepenDraw"]');
  await ready(button,"Actual development admission");
  await button.click();const committed=await state(p),job=api.lichJob(committed);assert.equal(job.op,"deepenDraw");assert.deepEqual(job.cost,cost);
  assert.equal(committed.stock.mana,expected.stock.mana,"Admission does not prepay");
  await tick(p,job.due-committed.now);const settled=await state(p);
  assert(settled.events.some(e=>e.type==="completed"&&e.jobId===job.id),"Actual paid completion");
  const receipt=settled.events.find(e=>e.type==="completed"&&e.jobId===job.id);assert.deepEqual(receipt.cost,cost);
  const reference=api.advanceTo(api.submit(expected,{type:"invoke",op:"deepenDraw"}),job.due);
  assert.deepEqual(settled,reference,"Actual payment plus independent concurrent collector work");
  await p.locator("[data-portrait-back]").click();await oneSurface(p);assert.equal(await p.locator("#mw-content [data-card]").count(),0);
  await tool(p,"workers").click();const before=api.save(await state(p));
  await p.locator('#mw-content [data-go="empower"]').click();await oneSurface(p);assert.equal(api.save(await state(p)),before,"Inspecting a form quote does not change policy");
  await p.locator("[data-portrait-back]").click();await tool(p,"architecture").click();await p.locator('#mw-content [data-go="developExcavation"]').click();await oneSurface(p);
  await p.locator("[data-portrait-back]").click();await oneSurface(p);await noOverflow(p);await screenshot(p,"single-context");
 });
 await test("Deepen mana channel retains geometry at real affordability thresholds",async()=>{
  const full=JSON.parse(inquirySave());let seed=api.load(JSON.stringify({...full,at:10500,journal:full.journal.filter(e=>e.at<10500)}));
  const pay=op=>{const q=api.status(seed,op);seed=api.advanceTo(api.submit(seed,{type:"invoke",op}),seed.now+q.duration)};
  pay("draw");for(let i=0;i<3;i++)pay("recover");pay("draw");assert.deepEqual(api.status(seed,"deepenDraw").missing,["Need 2 more mana","Need 1 more remains"]);
  for(const viewport of [{width:320,height:568},phone,desktop]){
   const p=await setup({viewport,saved:api.save(seed),ui:{portraitPage:"work",portraitTool:"lich",portraitDetail:true,choice:"deepenDraw"},touch:viewport!==desktop});
   const card=p.locator('[data-card="deepenDraw"]'),mana=card.locator('.deepen-resource[data-go="draw"]'),remains=card.locator('.deepen-resource[data-go="recover"]'),button=card.locator('[data-admit="invoke"][data-op="deepenDraw"]');
   const boxes=()=>card.evaluate(e=>[e,...e.querySelectorAll(".deepen-readiness,.deepen-readiness .state,.deepen-resource,.controls,.prerequisite-heading")].map(x=>[x.offsetLeft,x.offsetTop,x.offsetWidth,x.offsetHeight]));
   assert.equal(await button.isEnabled(),false);assert.equal(await mana.isEnabled(),true);assert.equal(await remains.isEnabled(),true);
   const initial=await boxes();
   // Advance real recovery while returning to the same quote, then let continuous mana draw cross the remaining threshold.
   await remains.click();await action(p,"recover").click();await tick(p,1500);await p.locator("#stop").click();await p.locator("[data-portrait-back]").click();await p.locator('#mw-content [data-go="deepenDraw"]').click();
   assert.equal(await remains.isEnabled(),false);assert.equal(await mana.isEnabled(),true);assert.deepEqual(await boxes(),initial,"One missing resource must not move the controls");
   await mana.click();await action(p,"draw").click();await p.locator("[data-portrait-back]").click();await p.locator('#mw-content [data-go="deepenDraw"]').click();
   const before=await state(p),delta=(api.status(before,"deepenDraw").cost.mana-api.available(before).mana)*1000;
   await tick(p,delta);assert(api.status(await state(p),"deepenDraw").ready);assert.equal(await button.isEnabled(),true);assert.equal(await mana.isEnabled(),false);assert.deepEqual(await boxes(),initial,"Affordable state must not move the controls");
   await p.context().close();
  }
 });
 await test("stable live reading geometry across fractional mana refresh",async()=>{
  for(const viewport of [{width:320,height:568},{width:390,height:740},{width:430,height:900},phone,desktop]){
   const p=await setup({viewport,touch:viewport!==desktop});
   const readBoxes=()=>p.evaluate(()=>Object.fromEntries(["resources","mw-scene","mw-scroll","activity","current","resource-mana","resource-remains","resource-material"].map(id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect();
    return [id,[r.x,r.y,r.width,r.height]];
   })));
   const draw=action(p,"draw");
   assert.equal(await draw.count(),1);assert(await draw.evaluate(el=>!!el.closest("#mw-scroll")),"Opening Draw remains in scrollable workspace");
   await ready(draw,"Draw ready");await draw.click();
   const before=await readBoxes();
   for(const ms of [1,9,87,137,279,387,999,101,2037,6127,15003]){
    await tick(p,ms);assert.deepEqual(await readBoxes(),before,"Live stock and status must not shift shell at "+viewport.width+"px");
   }
   const v=await state(p),owned=api.inventoryStatus(v).mana.owned;
   assert.equal(await p.locator("#resource-mana").getAttribute("aria-label"),"mana · "+owned.toLocaleString("en-US")+(v.manaFraction?"."+String(v.manaFraction).padStart(6,"0").replace(/0+$/,""):"")+" owned");
   assert.equal(await p.locator("#mw-available-mana").isVisible(),false,"No duplicate available stock");
   await p.locator("#stop").click();assert.deepEqual(await readBoxes(),before,"Idle status must not resize shell");
   await noOverflow(p);await p.context().close();
  }
 });
 await test("repeat completion reports idle, not a stale requirement",async()=>{
  const p=await setup({viewport:{width:320,height:568},touch:true});
  await action(p,"draw").click();await tick(p,2000);await p.locator("#stop").click();
  const stockBox=await p.locator("#resources").boundingBox();
  await action(p,"recover").click();
  assert.deepEqual(await p.locator("#resources").boundingBox(),stockBox,"Reservation preserves strip geometry");
  assert.equal(await p.locator("#mw-available-mana").isVisible(),true,"Lich reservation shown while committed");
  assert.match(await p.locator("#resource-mana").getAttribute("aria-label"),/reserved by lich/);
  await tick(p,4500);
  assert.deepEqual(await p.locator("#resources").boundingBox(),stockBox,"Settlement preserves strip geometry");
  assert.equal(await p.locator("#mw-available-mana").isVisible(),false,"Reservation disappears after completion");
  const v=await state(p);assert.equal(v.selected,null);assert.equal(v.stock.mana,0);assert.equal(v.stock.remains,2);
  assert.equal(await p.locator("#current").innerText(),"Lich idle");
  assert.match(await action(p,"recover").locator("..").innerText(),/Need 1 more mana/);
  assert.equal(await p.locator(".repeat-stopped").count(),0);
  const restored=await setup({viewport:desktop,touch:false,saved:api.save(v),ui:{screen:"Work",choice:"recover",portraitPage:"work",portraitDetail:true,repeatStop:{op:"recover",reason:"Need 1 more mana"}}});
  assert.equal(await restored.locator("#current").innerText(),"Lich idle");
  assert.equal(await restored.locator(".repeat-stopped").count(),0);
  assert.equal(api.save(await state(restored)),api.save(v));
 });
 console.log("W1 Chromium summary: "+JSON.stringify({passed,failed:failures.length,failures,errors}));assert.equal(passed+failures.length,17);assert.equal(failures.length,0);
}
assert.equal(process.argv.length,2);
const browser=await chromium.launch({headless:true,timeout:15000});try{console.log("Chromium "+browser.version());await run(browser)}finally{await browser.close()}
