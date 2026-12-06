import assert from "node:assert/strict";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../conversion-opening.mjs";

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
const action=(p,op)=>p.locator('#mw-content [data-admit][data-op="'+op+'"]:visible'+(op==="draw"?", #mw-quick-draw:visible":""));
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
async function run(browser){
 const failures=[],errors=[];let passed=0,index=0;
 const setup=async({viewport=phone,saved=null,ui={},touch=true,realTime=false}={})=>{
  const ctx=await browser.newContext({viewport,hasTouch:touch,reducedMotion:realTime?"no-preference":"reduce"});
  await ctx.route(/^https?:/,route=>route.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on("pageerror",e=>errors.push(e.message));
  if(!realTime)await p.addInitScript(clock,{saved,ui});else if(saved)await p.addInitScript(({saved,ui})=>localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save:saved,ui})),{saved,ui});
  const entry="mountConversionOpening(conversionOpening);";assert(source.includes(entry));
  // Observe real state, no substituted fixture or command implementation.
  const html=source.replace(entry,()=>"{const original=conversionOpening,remember=v=>(window.w1State=v,v);mountConversionOpening({...original,start:()=>remember(original.start()),load:s=>remember(original.load(s)),submit:(v,r)=>remember(original.submit(v,r)),advanceTo:(v,t)=>remember(original.advanceTo(v,t))});}");
  const url=new URL("w1-browser-"+(++index)+".html",out);writeFileSync(url,html);await p.goto(url.href,{waitUntil:"load"});await visible(p.locator("#mw-scene-svg"),"Persistent workshop");return p;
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
  const quick=p.locator("#mw-quick-draw");await ready(quick,"Immediately reachable Draw on short viewport");
  const recurring=async(op,ms,locator=action(p,op))=>{await ready(locator,op);await locator.tap();await tick(p,ms);await p.locator("#stop").tap()};
  let before=await state(p);await recurring("draw",2000,quick);let after=await state(p);assert.equal(commands(after,"draw").length-commands(before,"draw").length,1);assert.equal(after.stock.mana,2);
  await tool(p,"lich").tap();await recurring("recover",1500);await recurring("draw",4000);
  await ready(action(p,"embody"),"Paid restoration");await action(p,"embody").tap();await tick(p,5000);
  assert((await state(p)).discoveries.embody);assert.equal(await displayed(p,"mw-body"),true);assert.equal(await displayed(p,"mw-collector-0"),false);
  await recurring("draw",4000);await recurring("recover",3000);
  await tool(p,"workers").tap();await recurring("animate",3000);assert.equal(api.workerStatus(await state(p),"collector").total,1);
  assert.equal(await displayed(p,"mw-collector-0"),true);assert.equal(await displayed(p,"mw-collector-1"),false);
  await tool(p,"architecture").tap();await p.locator('#mw-content [data-go="developExcavation"]').tap();
  const flow=p.locator("#mw-content .worker-flow").first();await visible(flow,"Full operation readout");assert.match(await flow.innerText(),/produces [\d,]+\.\d{3} remains\/s/);
  const widths=await flow.evaluate(el=>{const original=el.innerHTML;const measure=text=>{el.innerHTML="<b>Ongoing at full operation:</b> consumes none; produces "+text+" remains/s.";const r=document.createRange();r.selectNodeContents(el);return {height:el.offsetHeight,lines:Array.from(r.getClientRects()).map(x=>x.width)}};try{return {whole:measure("12.000"),fraction:measure("12.333")}}finally{el.innerHTML=original}});assert.equal(widths.whole.height,widths.fraction.height,"Integer/fraction transitions retain height");assert.equal(widths.whole.lines.length,widths.fraction.lines.length,"Integer/fraction transitions retain wrapping");
  await p.locator("[data-portrait-back]").tap();
  const toggle=p.locator("#suspend-all");await toggle.evaluate(el=>el.focus());const originalToggle=await state(p);
  const box=await toggle.boundingBox();assert(box);await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
  await toggle.press("Enter");const changed=await state(p);assert.equal(changed.suspendAll,!originalToggle.suspendAll);
  await p.mouse.up();assert.equal((await state(p)).suspendAll,changed.suspendAll,"Held toggle cannot invert newly changed intent");
  await toggle.click();assert.equal((await state(p)).suspendAll,originalToggle.suspendAll);
  const saved=api.save(await state(p));
  for(const f of ["Thermal","Binding","Runic"]){
   await mode(p,f);await tool(p,"architecture").tap();await visible(p.locator('#mw-content [data-go="developExcavation"]'),f+" shared excavation");
   await tool(p,"workers").tap();await visible(action(p,"animate"),f+" neutral construction");assert.match(await p.locator("#mw-content").innerText(),/collectors · 1/i);assert.match(await p.locator("#mw-content").innerText(),/Configured per member:/);assert.equal(await p.getByText("View collector work",{exact:true}).count(),0);
   await nav(p,"inquiry").tap();await visible(p.locator("#mw-content > [data-go=trialTransmutation"+f+"]"),"Mixed inquiry frontier");assert.equal(await p.locator("#mw-content [data-card]").count(),0);
   assert.equal(api.save(await state(p)),saved,"View changes do not issue commands");
   await oneSurface(p);
   const research=p.locator('#mw-content [data-go="research-'+f+'"]');
   await visible(research,"Research shortcut visible on inquiry frontier");await research.tap();
   await visible(p.locator('#mw-content [data-card="research-'+f+'"]'),"Actual research card");
   assert.equal(api.save(await state(p)),saved,"Research inspection does not purchase or change state");
   await p.locator("[data-portrait-back]").tap();await oneSurface(p);assert.equal(await p.locator("#mw-content [data-card]").count(),0);
   await visible(p.locator('#mw-content > [data-go="research-'+f+'"]'),"Research visible on inquiry overview");
   await tool(p,"architecture").tap();await visible(p.locator('#mw-content > [data-go="research-'+f+'"]'),"Research directly accessible in Architecture");
   await tool(p,"lich").tap();
  }
  await nav(p,"work").tap();await noOverflow(p);await geometry(p);
  assert(await p.evaluate(()=>sceneIdentity===document.getElementById("mw-scene-svg")&&resourceIdentity===document.getElementById("resource-mana")),"Persistent mounted assets");
  await screenshot(p,"collector-phone");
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
  await mode(p,"Thermal");await p.locator("#mw-thermal-spot").click();
  const card=p.locator('#mw-content [data-card="trialTransmutationThermal"]');
  await visible(card,"Existing Thermal inquiry");await oneSurface(p);const begin=card.locator('[data-admit="project"][data-op="trialTransmutationThermal"]');
  await ready(begin,"Existing authoritative burn");await begin.click();const committed=await state(p);assert.equal(committed.project.op,"trialTransmutationThermal");
  await tick(p,12000);const settled=await state(p);assert.equal(settled.activeTraits.imprintRefine,"Thermal","Actual paid breakthrough");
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
  assert.match(await burn.locator("#mw-content .thermal-firing").innerText(),/6 crystals/);
  await burn.locator("#mw-content [data-conduction-step='1']").click();
  assert.match(await burn.locator("#mw-content .thermal-firing").innerText(),/7 crystals/);
  assert.equal(api.save(await state(burn)),beforeBurn,"Adjusting the quote must not issue game commands");
  await burn.locator("#mw-content [data-conduction-step='-1']").click();
  assert.match(await burn.locator("#mw-content .thermal-firing").innerText(),/6 crystals/);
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
  await mode(p,"Thermal");await p.locator("#mw-thermal-spot").click();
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
 await test("focused draft, held allocation and canceled trial",async()=>{
  const p=await setup({viewport:desktop,touch:false,saved:inquirySave(),ui:{portraitPage:"inquiry",portraitFamily:"Binding",choice:"trialTransmutationBinding",portraitDetail:true}});
  const card=p.locator('#mw-content [data-card="trialTransmutationBinding"]');await visible(card,"Binding inquiry");
  const disclosure=card.locator('details[data-disclosure="allocation"] summary');await disclosure.click();
  const fields=card.locator('input[data-trial-op="trialTransmutationBinding"]');assert((await fields.count())>=2);
  const first=fields.first();await first.fill("1");await first.focus();const before=await state(p);
  await tick(p,137);assert.equal(await first.inputValue(),"1","Focused edit survives live refresh");
  const review=card.locator('[data-custom-trial="trialTransmutationBinding"]');await review.scrollIntoViewIfNeeded();const box=await review.boundingBox();assert(box);
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
  p.on("dialog",d=>d.dismiss());await fields.nth(1).fill("0");await p.mouse.up();
  assert.equal((await state(p)).journal.length,before.journal.length,"Changed allocation while held cannot issue a trial");
  const saved=api.save(await state(p));await review.click();assert.equal(api.save(await state(p)),saved,"Dismissed or blocked review cannot debit");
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
  await nav(p,"journal").tap();assert.match(await p.locator("#mw-content").innerText(),/No discoveries recorded yet/);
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
 await test("stable live reading geometry across fractional mana refresh",async()=>{
  for(const viewport of [{width:320,height:568},{width:390,height:740},{width:430,height:900},phone,desktop]){
   const p=await setup({viewport,touch:viewport!==desktop});
   const readBoxes=()=>p.evaluate(()=>Object.fromEntries(["resources","mw-scene","mw-scroll","activity","current","resource-mana","resource-remains","resource-material"].map(id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect();
    return [id,[r.x,r.y,r.width,r.height]];
   })));
   const draw=action(p,"draw");
   assert.equal(await draw.count(),1);assert(await draw.evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),"Opening Draw visible before scrolling");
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
  const p=await setup({viewport:desktop,touch:false});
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
 console.log("W1 Chromium summary: "+JSON.stringify({passed,failed:failures.length,failures,errors}));assert.equal(passed+failures.length,10);assert.equal(failures.length,0);
}
assert.equal(process.argv.length,2);
const browser=await chromium.launch({headless:true,timeout:15000});try{console.log("Chromium "+browser.version());await run(browser)}finally{await browser.close()}
