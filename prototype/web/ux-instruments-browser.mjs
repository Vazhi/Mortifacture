import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../conversion-opening.mjs";
import {isolatedReceiver,receiverTargets} from "../ux-instruments-tests.mjs";

const pin="7bb46d9308a924ec29c4f450f32d9814649e652e";
const playtest="prototype/web/mortifacture-D-R.13-industrial.html";
const artifact=new URL("./mortifacture-D-R.13-industrial.html",import.meta.url);
const candidate=readFileSync(artifact,"utf8");
const output=new URL("./test-output/",import.meta.url);
const checkpoints=JSON.parse(readFileSync(new URL("ux-a-paid-checkpoints.json",output),"utf8"));
const key="mortifacture-conversion-69";
const errors=[];
const emptyOnly=process.argv.length===3&&process.argv[2]==="--empty-receiver-only";
const locator=(page,action)=>page.locator((action.startsWith("page:")?"#tabs ":"")+'[data-workshop="'+action+'"]');
const tick=(page,ms)=>page.evaluate(dt=>window.uxAdvance(dt),ms);

function clock({saved,ui}) {
  const nativeNow=performance.now.bind(performance);
  let time=nativeNow(), nextId=1;
  const intervals=new Map();
  Object.defineProperty(performance,"now",{value:()=>time});
  window.setInterval=(action,delay,...args)=>{
    const id=nextId++;
    intervals.set(id,{action:()=>action(...args),delay});
    return id;
  };
  window.clearInterval=id=>intervals.delete(id);
  window.uxAdvance=ms=>{
    time+=ms;
    const start=nativeNow();
    for(const {action} of intervals.values()) action();
    // Include style and layout for the visible, updated frame.
    document.documentElement.getBoundingClientRect();
    return nativeNow()-start;
  };
  window.uxRealNow=nativeNow;
  if(saved) localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save:saved,ui}));
}

async function browserCases(browser) {
  let fixtureId=0;
  const failures=[];
  let passed=0, skipped=0;
  // Independent scenarios: preserve every assertion, but collect failures
  // across fresh contexts instead of stopping at the first locator error.
  async function runCase(label,fn){
    if(emptyOnly&&label!=="receiver availability empty"){skipped++;return}
    const before=errors.length;
    let failure=null;
    try{
      await fn();
      assert.deepEqual(errors.slice(before),[],"Uncaught Chromium page errors in "+label);
    }catch(e){failure=e;}
    finally{
      for(const context of browser.contexts()){
        try{await context.close()}catch(e){failure??=e}
      }
    }
    if(failure){
      const detail=String(failure?.stack??failure);
      failures.push({label,detail});
      console.error("FAIL CASE "+label+"\n"+detail);
    }else{
      passed++;
      console.log("PASS CASE "+label);
    }
  }
  const phone={width:360,height:560}, desktop={width:1280,height:800};
  const setup=async ({checkpoint=null,fixture=null,viewport=phone,baseline=false,mutateOnAdvance=null,observeState=false}={})=>{
    const context=await browser.newContext({viewport,hasTouch:viewport===phone,reducedMotion:"reduce"});
    await context.route(/^https?:/,route=>route.abort());
    const page=await context.newPage();
    page.setDefaultTimeout(2500);
    page.on("pageerror",e=>errors.push(e.message));
    await page.addInitScript(clock,{saved:checkpoint?.save,ui:{sceneContinued:true}});
    let url=artifact;
    if(fixture || baseline || observeState){
      const source=baseline?execFileSync("git",["show",pin+":"+playtest],{encoding:"utf8",maxBuffer:4000000}):candidate;
      const entry="mountConversionOpening(conversionOpening);";
      assert(source.includes(entry),"Standalone mount");
      // Test-only state observation; explicit isolated mutation is used solely
      // to reach stale/failed rendering, never claimed as a legal progression.
      const html=(fixture||observeState)?source.replace(entry,()=>`{
        const original=conversionOpening, mutation=${mutateOnAdvance?mutateOnAdvance.toString():"null"};
        const remember=state=>(window.uxFixtureState=state,state);
        mountConversionOpening({...original,start:()=>remember(${fixture?JSON.stringify(fixture):"original.start()"}),
          load:raw=>remember(original.load(raw)),
          submit:(state,request)=>remember(original.submit(state,request)),
          advanceTo:(state,t)=>remember(original.advanceTo(mutation?mutation(structuredClone(state),t,original):state,t))});
      }`):source;
      url=new URL("ux-a-isolated-"+(++fixtureId)+".html",output);
      writeFileSync(url,html);
    }
    await page.goto(url.href,{waitUntil:"load"});
    return {page,close:()=>context.close()};
  };
  async function visible(l,label){assert(await l.isVisible(),label);}
  async function noOverflow(page){
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Horizontal viewport clipping");
  }
  const journal=async page=>page.evaluate(storageKey=>window.uxFixtureState?.journal??JSON.parse(JSON.parse(localStorage.getItem(storageKey)).save).journal,key);
  const fixtureState=page=>page.evaluate(()=>window.uxFixtureState);
  const inspectorRow=(page,label)=>page.locator("#info-content .instrument-data > div").filter({has:page.getByText(label,{exact:true})}).locator("dd");
  const assertRow=async(page,label,value)=>assert.equal(await inspectorRow(page,label).innerText(),value,label);
  const openReceiver=async page=>{
    await locator(page,"prepare").click();
    await page.getByText("Participants and working charge",{exact:true}).click();
    const member=page.locator("[data-receiver-member]").first();
    await member.fill("1");await member.press("Tab");
    return member;
  };
  await runCase("opening / historical save rejection",async()=>{
    const {page,close}=await setup();
    await visible(page.locator("#phylactery-scene"),"Awakening phylactery");
    assert.equal(await page.locator("#tabs button:visible").count(),0);
    assert.equal(await page.locator("#resources .resource").count(),2);
    await visible(page.locator('#scene-actions [data-op="draw"]'),"Awakening Draw");
    await noOverflow(page);
    await page.locator("#menu-open").click();
    const old=JSON.parse(checkpoints.initial.save);
    old.schema="awakening-conversion-68";
    await page.locator("#load").setInputFiles({name:"schema68.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(old))});
    await page.getByText(/Schema 68 save/).waitFor();
    assert.match(await page.locator("#save-status").innerText(),/Schema 68/);
    assert.match(await page.locator('#session a[href*="f9f896f7"]').getAttribute("href"),/mortifacture-D-R\.13-industrial\.html/);
    console.log("PASS opening at 360×560; schema68 rejected with pinned historical artifact");
    await close();
  });
  for(const viewport of [phone,desktop]){
    await runCase("embodied viewport"+" "+(viewport.width+'x'+viewport.height),async()=>{
    const {page,close}=await setup({checkpoint:checkpoints.embodied,viewport});
    assert.deepEqual(await page.locator("#tabs button").allTextContents(),["Work","Discoveries","Develop"]);
    await visible(page.getByRole("button",{name:"Improve Draw",exact:true}),"Contextual Improve Draw");
    await visible(page.getByText("Collect remains",{exact:true}),"Collector lane");
    assert.equal(await page.locator(".workshop-lanes").getByText("Refine material",{exact:true}).count(),0);
    await noOverflow(page);
    await page.getByRole("button",{name:"Improve Draw",exact:true}).click();
    await visible(page.locator('[data-card="deepenDraw"]'),"Dedicated Draw quote");
    await close();
  });
  }
  await runCase("Thermal inquiry",async()=>{
    const {page,close}=await setup({checkpoint:checkpoints.inquiry});
    await locator(page,"page:Discoveries").tap();
    await page.getByText("Known inquiries",{exact:true}).click();
    await page.locator('[data-disclosure="workshop-catalog-Discoveries"] [data-go="trialTransmutationThermal"]').click();
    await visible(page.locator('svg[aria-label^="Actual crucible heat against the pulse threshold"] .analog-needle'),"Actual heat needle geometry");
    await visible(page.getByRole("button",{name:"Sustain burn"}),"Thermal inquiry action");
    await noOverflow(page);
    await close();
  });
  await runCase("post-T investment navigation and paid forge",async()=>{
    const {page,close}=await setup({checkpoint:checkpoints.fundedForge});
    const before=await journal(page);
    await locator(page,"prepare").scrollIntoViewIfNeeded();
    const sourceScroll=await page.evaluate(()=>scrollY);
    await locator(page,"prepare").tap();
    await locator(page,"back-work").press("Enter");
    assert(await locator(page,"prepare").evaluate(x=>x===document.activeElement));
    assert(Math.abs(await page.evaluate(()=>scrollY)-sourceScroll)<=2,"Prepare Back restores scroll");
    await locator(page,"prepare").tap();
    await visible(page.getByText("Reference capacity",{exact:true}),"Reference distinct from selection");
    await visible(page.locator(".receiver-instrument .analog-needle"),"Receiver analog needle");
    assert(await locator(page,"review:receiver").isDisabled());
    await page.locator("#receiver-blockers").focus();
    assert.match(await page.locator("#receiver-blockers").innerText(),/Select participants/);
    await locator(page,"investment:forge").click();
    await visible(page.getByText("Energy delivered",{exact:true}),"Paired delivered energy");
    await locator(page,"back-preview").press("Enter");
    assert(await locator(page,"investment:forge").evaluate(el=>el===document.activeElement),"Preview Back restores focus");
    for(const op of ["empower","developTransmutation"]){
      await locator(page,"investment:"+op).click();
      await visible(page.getByText("Direct feed",{exact:true}),op+" paired feed");
      await locator(page,"back-preview").click();
    }
    assert.deepEqual(await journal(page),before,"Routes and previews do not submit commands");
    await locator(page,"investment:empower").click();
    await locator(page,"configure:empower").click();
    await visible(page.locator('[data-card="empower"]'),"Actual empowerment controls");
    await visible(page.locator('[data-card="empower"] [data-policy-open="equipment"]'),"Retained equipment card control");
    await visible(page.getByRole("button",{name:"Energy and pressure modes",exact:true}),"Retained contextual energy control");
    await locator(page,"return-config").click();
    await visible(page.getByText("Direct feed",{exact:true}),"Return to paired empowerment comparison");
    await locator(page,"back-preview").click();
    await locator(page,"investment:developTransmutation").click();
    await locator(page,"configure:architecture-Thermal").click();
    await visible(page.locator('[data-card="architecture-Thermal"]'),"Native and retrofit controls");
    await locator(page,"return-config").click();
    await locator(page,"back-preview").click();
    assert.deepEqual(await journal(page),before,"Context navigation does not spend or silently select");
    await locator(page,"investment:forge").click();
    await locator(page,"review:investment").click();
    await locator(page,"confirm").click();
    const after=await journal(page);
    assert.deepEqual(after.at(-1).request,{type:"invoke",op:"forge"});
    await tick(page,api.durations.forge);
    // The 6-second advance crosses the app’s normal autosave interval.
    const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).save,key);
    const paid=api.load(saved);
    assert(paid.capital.bodies.some(r=>r.op==="forge"),"Actual paid browser construction");
    assert.equal(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches),true);
    console.log("PASS paid post-T path at 360×560; touch Prepare, no-spend comparisons, keyboard Back and actual forge settlement");
    await close();
  });
  // Stable isolated exact-load fixture: real input/change/keyboard events,
  // including attempted confirmation without blur and a direct DOM edit.
  await runCase("invalid receiver edits and lawful renewed admission",async()=>{
    const {page,close}=await setup({fixture:isolatedReceiver(),viewport:desktop});
    const member=await openReceiver(page),charge=page.locator("#receiver-charge");
    const before=await journal(page);
    await charge.focus();await tick(page,100);
    assert(await charge.evaluate(x=>x===document.activeElement),"Focused charge survives live refresh");
    const arm=async()=>{await locator(page,"review:receiver").click();await visible(locator(page,"confirm"),"Fresh review armed")};
    const rejected=async(field,bad,valid,reason,blur)=>{
      await arm();
      await field.fill(bad);
      assert.equal(await locator(page,"confirm").count(),0,"Every input event disarms before blur");
      await visible(page.locator("#receiver-input-errors"),"Actionable invalid input feedback");
      assert.match(await page.locator("#receiver-input-errors").innerText(),reason);
      assert.equal(await field.getAttribute("aria-invalid"),"true");
      if(blur){await field.press("Tab");assert(!(await field.evaluate(x=>x===document.activeElement)),"Tab leaves the edited input")}
      assert(await locator(page,"review:receiver").isDisabled());
      // Exercise the review handler even if the disabled control is invoked by script.
      await locator(page,"review:receiver").dispatchEvent("click");
      assert.equal(await locator(page,"confirm").count(),0);
      assert.deepEqual(await journal(page),before,"Invalid edit cannot submit any command");
      await field.fill(valid);await field.press("Tab");
      assert.equal(await page.locator("#receiver-input-errors").count(),0);
      assert.equal(await locator(page,"confirm").count(),0,"Correction is not renewed review");
      assert(!(await locator(page,"review:receiver").isDisabled()));
    };
    for(const bad of ["","0","6.5","-1"])await rejected(charge,bad,"6",/positive whole number/,bad!=="0");
    for(const bad of ["","0.5","-1","2"])await rejected(member,bad,"1",/whole count from 0 to 1/,true);
    // Zero is a valid participant count, but explicitly deselects the roster.
    await arm();await member.fill("0");await member.press("Tab");
    assert.equal(await locator(page,"confirm").count(),0);assert(await locator(page,"review:receiver").isDisabled());
    assert.deepEqual(await journal(page),before);
    await member.fill("1");await member.press("Tab");
    await arm();
    await charge.evaluate(el=>el.value="0"); // deliberately no event
    await locator(page,"confirm").dispatchEvent("click");
    await visible(page.locator("#receiver-input-errors"),"Final DOM guard catches unreported invalid edit");
    assert.deepEqual(await journal(page),before);
    await locator(page,"revert-inputs").click();
    assert.equal(await charge.inputValue(),"6");
    assert.equal(await locator(page,"confirm").count(),0);
    await arm();await locator(page,"confirm").click();
    const committed=await fixtureState(page);
    assert.equal(committed.journal.at(-1).request.op,"trialConductionThermal");
    assert.equal(committed.journal.at(-1).request.intensity,6);
    assert.deepEqual(committed.journal.at(-1).request.targets,receiverTargets(isolatedReceiver()));
    await visible(page.getByText("Committed contract",{exact:true}),"Lawful admission after explicit renewal");
    assert.equal(await page.locator("#receiver-input-errors").count(),0);
    console.log("PASS isolated invalid/uncommitted charge and count edits, Tab, final DOM guard, revert and fresh lawful admission");
    await close();
  });
  // Stale cohort identity/count while focused; no auto-substitution.
  await runCase("stale cohort identity",async()=>{
    const fixture=isolatedReceiver();fixture.workers[0].count=2;fixture.nextMember++;
    const {page,close}=await setup({fixture,viewport:desktop,mutateOnAdvance:(state,t)=>{
      if(state.now===0&&t>0)state.workers[0].count=1;
      return state;
    }});
    const member=await openReceiver(page);
    await member.fill("2");await member.press("Tab");
    assert.equal(await member.getAttribute("max"),"2");
    await locator(page,"review:receiver").click();
    await member.focus();await tick(page,200);
    assert.equal(await locator(page,"confirm").count(),0);
    assert.match(await page.locator(".receiver-instrument").innerText(),/Stale selected intervals \(not substituted\).*selected 2/s);
    assert.equal(await member.getAttribute("max"),"1");
    assert.equal(await member.getAttribute("data-cohort"),"1");
    assert(await locator(page,"review:receiver").isDisabled());
    assert(!(await journal(page)).some(x=>x.request.op==="trialConductionThermal"));
    await locator(page,"clear-roster").click();
    assert.equal(await member.inputValue(),"0");
    await member.fill("1");await member.press("Tab");
    assert(!(await locator(page,"review:receiver").isDisabled()));
    await close();
  });
  await runCase("receiver settlement, inspector and channeler",async()=>{
    const fixture=isolatedReceiver();
    const {page,close}=await setup({fixture,viewport:desktop});
    await locator(page,"prepare").click();
    await page.getByText("Participants and working charge",{exact:true}).click();
    const member=page.locator("[data-receiver-member]").first();
    await member.fill("1");
    await member.press("Tab");
    await visible(page.getByText("Selected quote",{exact:true}),"Selection label");
    assert.match(await page.locator(".receiver-value").innerText(),/1,152 \/ 1,152 mana/);
    await page.setViewportSize(phone);await noOverflow(page);await page.setViewportSize(desktop);
    await locator(page,"review:receiver").click();
    await locator(page,"confirm").click();
    await visible(page.getByText("Committed contract",{exact:true}),"Admitted receiver");
    await page.setViewportSize(phone);await noOverflow(page);await visible(page.getByText("Committed contract",{exact:true}),"Mobile committed contract");await page.setViewportSize(desktop);
    assert.match(await page.locator(".receiver-instrument").innerText(),/Payment due at settlement/);
    assert.equal(await page.locator("#receiver-charge").count(),0);
    await tick(page,4985);
    await visible(page.getByText("Settled delivery",{exact:true}),"Receiver result");
    await page.setViewportSize(phone);await noOverflow(page);await visible(page.getByText("Settled delivery",{exact:true}),"Mobile settled receiver");await page.setViewportSize(desktop);
    assert.match(await page.locator(".receiver-instrument").innerText(),/actual stock net -198 mana/);
    const settled=await fixtureState(page);
    const receipt=settled.events.find(e=>e.type==="thermalReceiverCommissioned");
    assert.deepEqual(receipt.stockCost,{mana:198,material:130,remains:98});
    assert.equal(receipt.surplus,0);
    for(const k of ["mana","remains","material"]){
      assert.equal(settled.stock[k],fixture.stock[k]-receipt.stockCost[k]);
      await page.locator("#resource-"+k).click();
      await assertRow(page,"Gross spent",String(receipt.stockCost[k])+" "+k);
      await assertRow(page,"Receiver gross payment",String(receipt.stockCost[k])+" "+k);
      await assertRow(page,"Stock change","−"+receipt.stockCost[k]+" "+k);
      await assertRow(page,"Stock reconciliation residual","0 "+k);
      if(k==="mana")await assertRow(page,"Receiver stock surplus","0 mana");
      await page.locator("#info").press("Escape");
    }
    await locator(page,"back-work").click();
    await page.locator('.workshop-lane [data-go="createChanneler"]').click();
    await page.locator('[data-card="createChanneler"] [data-admit]').click();
    await tick(page,api.durations.createChanneler);
    await locator(page,"page:Work").click();
    assert.match(await page.locator(".workshop-lane").filter({hasText:"Generate mana"}).innerText(),/1 installed/);
    await page.setViewportSize(phone);await noOverflow(page);await visible(page.getByText("Generate mana",{exact:true}),"Mobile channeler lane");await page.setViewportSize(desktop);
    await noOverflow(page);
    console.log("PASS isolated c6 render fixture: selected → committed → settled; first paid channeler lane at 1280×800; no pilot");
    await close();
  });
  await runCase("stale confirmation",async()=>{
    const fixture=isolatedReceiver({yielded:393});
    fixture.suspendAll=false;
    fixture.workers[0].mastery=5;
    const {page,close}=await setup({fixture,viewport:desktop});
    await locator(page,"prepare").click();
    await page.getByText("Participants and working charge",{exact:true}).click();
    await page.locator("[data-receiver-member]").fill("1");
    await page.locator("[data-receiver-member]").press("Tab");
    await locator(page,"review:receiver").click();
    await tick(page,4000);
    await visible(page.getByText("Quote changed. Review the updated terms before confirming."),"Proactive stale quote feedback");
    assert.equal(await locator(page,"confirm").count(),0,"Stale review disarmed before click");
    assert(!(await journal(page)).some(x=>x.request.op==="trialConductionThermal"),"Stale quote submits no commission");
    await close();
  });
  await runCase("mixed Runic/Binding navigation",async()=>{
    const fixture=isolatedReceiver({yielded:1});
    const {page,close}=await setup({fixture});
    await locator(page,"page:Develop").click();
    await page.locator('[data-disclosure="workshop-catalog-Develop"] [data-go="architecture-Runic"]').click();
    await visible(page.locator('[data-card="architecture-Runic"]'),"Retained Runic development access");
    await locator(page,"page:Discoveries").click();
    await page.getByText("Known inquiries",{exact:true}).click();
    await page.locator('[data-disclosure="workshop-catalog-Discoveries"] [data-go="trialConductionBinding"]').click();
    await visible(page.locator('[data-card="trialConductionBinding"] [data-admit]'),"Mixed Runic/Binding legal operation surface");
    await noOverflow(page);
    console.log("PASS stale confirmation and representative mixed Runic/Binding navigation");
    await close();
  });

  // Isolated fixtures only: render independent qualification and funding checks.
  for(const [label,fixture,charge,expected] of [
    ["underload",isolatedReceiver({yielded:391}),6,/Delivery below receiver load/],
    ["slow release",isolatedReceiver({yielded:420}),5,/Release exceeds/],
    ["qualified unfunded",isolatedReceiver({funded:false}),6,/mana/i],
    ["clamped",isolatedReceiver({yielded:1}),6,/Delivery below receiver load/],
  ]){
    await runCase("receiver qualification"+" "+(label),async()=>{
    const {page,close}=await setup({fixture,viewport:desktop});
    await locator(page,"prepare").click();
    await page.getByText("Participants and working charge",{exact:true}).click();
    await page.locator("#receiver-charge").fill(String(charge));
    await page.locator("#receiver-charge").press("Tab");
    await page.locator("[data-receiver-member]").first().fill("1");
    await page.locator("[data-receiver-member]").first().press("Tab");
    assert(await locator(page,"review:receiver").isDisabled(),label);
    assert.match(await page.locator("#receiver-blockers").innerText(),expected);
    assert(!(await journal(page)).some(x=>x.request.op==="trialConductionThermal"));
    await close();
  });
  }
  for(const label of ["empty","locked"]){
    await runCase("receiver availability"+" "+(label),async()=>{
    const fixture=isolatedReceiver();
    if(label==="empty")fixture.workers=[];else fixture.workers[0].titanId=1;
    const {page,close}=await setup({fixture,viewport:desktop});
    if(label==="empty"){
      // No workers and no restored sceneContinued UI state: the real UI
      // intentionally opens the embodied scene. Enter Founding normally.
      await visible(page.getByRole("button",{name:"Enter Founding",exact:true}),"Embodied zero-worker entry");
      await page.getByRole("button",{name:"Enter Founding",exact:true}).click();
      // Enter Founding calls go("animate"), whose destination is Develop.
      // Prepare belongs to Work, not to the construction detail.
      const navigationState=()=>page.evaluate(()=>({
        heading:document.querySelector("#workshop-heading")?.textContent,
        active:[...document.querySelectorAll("#tabs [aria-current='page']")].map(x=>x.textContent),
        workshopHidden:document.querySelector("#workshop")?.hidden,
        buttons:[...document.querySelectorAll("#workshop button")].map(x=>x.textContent),
        current:document.querySelector("#current")?.textContent,
      }));
      const entered=await navigationState();
      assert.equal(entered.heading,"Develop","Enter Founding destination: "+JSON.stringify(entered));
      assert.deepEqual(entered.active,["Develop"],"Active destination");
      assert.equal(entered.workshopHidden,false,"Workshop visible");
      await locator(page,"page:Work").click();
      const work=await navigationState();
      assert.equal(work.heading,"Work","Work destination: "+JSON.stringify(work));
      assert.deepEqual(work.active,["Work"]);
      assert(await locator(page,"prepare").isVisible(),"Receiver goal missing in Work: "+JSON.stringify(work));
      console.log("PASS zero-worker navigation: Enter Founding → Develop → Work → receiver Prepare");
    }
    await locator(page,"prepare").click();
    await visible(page.getByText(label==="empty"?"No refiners installed":"No available participants",{exact:true}).first(),label);
    assert(await locator(page,"review:receiver").isDisabled());
    assert.match(await page.locator(".receiver-instrument").innerText(),/Required delivery: 1,152 mana/);
    await close();
  });
  }
  await runCase("cancelled receiver",async()=>{
    const {page,close}=await setup({fixture:isolatedReceiver(),viewport:desktop});
    await locator(page,"prepare").click();
    await page.getByText("Participants and working charge",{exact:true}).click();
    await page.locator("[data-receiver-member]").first().fill("1");
    await page.locator("[data-receiver-member]").first().press("Tab");
    await locator(page,"review:receiver").click();
    await locator(page,"confirm").click();
    await page.locator("#stop").click();
    await visible(page.getByText(/Last attempt cancelled/),"Cancelled receiver, no settlement");
    assert.match(await page.locator(".receiver-instrument").innerText(),/no receiver payment or stock surplus recorded/);
    await close();
  });
  await runCase("paid mixed-family partial inquiry",async()=>{
    const {page,close}=await setup({checkpoint:checkpoints.fundedForge,viewport:desktop});
    await locator(page,"page:Discoveries").click();
    await page.getByText("Known inquiries",{exact:true}).click();
    await page.locator('[data-disclosure="workshop-catalog-Discoveries"] [data-go="trialConductionBinding"]').click();
    const trial=page.locator('[data-card="trialConductionBinding"] [data-admit]');
    assert(!(await trial.isDisabled()),"Legally accessible underprepared mixed inquiry");
    await trial.click();
    await tick(page,9000);
    const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).save,key);
    const paid=api.load(saved);
    assert(paid.events.some(e=>e.type==="completed"&&e.op==="trialConductionBinding"),"Actual paid mixed-family partial action");
    assert(!paid.activeTraits.imprintChannel);
    await close();
  });
  // Actual mode commands on an expressly isolated equipped checkpoint.
  await runCase("empowerment energy mode configuration",async()=>{
    const fixture=isolatedReceiver({yielded:7});
    fixture.discoveries.lattice={at:0};fixture.stock.crystal=1000;
    fixture.modifyTarget.empower=null;
    fixture.compression.installation={jobId:1000,at:0,cost:{mana:0,remains:0,material:0}};
    const {page,close}=await setup({fixture,viewport:desktop});
    const member=await openReceiver(page);
    await page.locator("#receiver-charge").fill("7");await page.locator("#receiver-charge").press("Tab");
    const before=await journal(page),stock=fixture.stock;
    const configuration=async()=>{
      await locator(page,"configure:empower").click();
      await page.locator('[data-card="empower"] [data-modify="empower"]').selectOption("refiner");
      await page.locator('[data-card="empower"] [data-empower-policy="lowest"]').click();
      await page.getByRole("button",{name:"Energy and pressure modes",exact:true}).click();
    };
    await locator(page,"investment:empower").click();
    for(const mode of ["crystal","pressure","raw"]){
      await configuration();
      const form=page.locator('#policies form[data-policy-form="empowerMode"]');
      await form.locator('select[name="mode"]').selectOption(mode);
      await form.getByRole("button",{name:"Set empowerment energy"}).click();
      assert.equal((await fixtureState(page)).compression.empowerMode,mode,"Actual energy mode applied");
      await page.locator("#policies").press("Escape");
      await locator(page,"return-config").click();
      assert(await locator(page,"configure:empower").evaluate(x=>x===document.activeElement),"Focus returns to configuration source");
      assert.match(await page.locator("#workshop").innerText(),new RegExp("energy: "+mode));
      await visible(page.getByText("Direct feed",{exact:true}),"Same comparison survives mode change");
      const state=await fixtureState(page);
      assert.deepEqual(state.stock,stock,"Mode choices spend no stock");
      assert.equal(state.modifyTarget.empower,"refiner");
      assert.equal(state.empowerPolicy,"lowest");
    }
    await locator(page,"back-preview").click();
    assert.equal(await member.inputValue(),"1");
    assert.equal(await page.locator("#receiver-charge").inputValue(),"7");
    assert.deepEqual((await fixtureState(page)).stock,stock);
    const commands=(await journal(page)).slice(before.length).map(x=>x.request.type);
    assert(commands.every(x=>["empowerPolicy","modifyTarget","empowerMode"].includes(x)),"Only configuration commands submitted");
    await close();
  });
  await runCase("native / retrofit development configuration",async()=>{
    const fixture=isolatedReceiver({yielded:7,existing:true});
    fixture.discoveries.imprintChannel={at:0,method:"Thermal"};
    fixture.activeTraits.imprintChannel="Thermal";
    fixture.commissionLedger.push({id:2,stage:"imprintChannel",method:"Thermal",at:0,retiredAt:null,development:[],bonusStations:0});
    fixture.nextCommission=3;
    const {page,close}=await setup({fixture,viewport:desktop});
    const before=await journal(page),stock=fixture.stock;
    await locator(page,"prepare").click();
    await locator(page,"investment:developTransmutation").click();
    for(const mode of ["thermal","native"]){
      await locator(page,"configure:architecture-Thermal").click();
      await page.locator('[data-card="architecture-Thermal"]').getByRole("button",{name:mode==="thermal"?"Select Cinder retrofit":"Select native development",exact:true}).click();
      assert.equal((await fixtureState(page)).developmentModes.imprintRefine,mode);
      await locator(page,"return-config").click();
      assert(await locator(page,"configure:architecture-Thermal").evaluate(x=>x===document.activeElement));
      if(mode==="thermal"){
        assert.match(await page.locator("#investment-blocker").innerText(),/Choose Native development/);
        assert(await locator(page,"review:investment").isDisabled());
      }else await visible(page.getByText("Direct feed",{exact:true}),"Restored native comparison");
    }
    assert.deepEqual((await fixtureState(page)).stock,stock);
    const commands=(await journal(page)).slice(before.length).map(x=>x.request.type);
    assert(commands.every(x=>x==="developmentMode"),"Only explicit architecture configuration commands submitted");
    await close();
  });
  // Failure rendering uses an explicit detached stock-shortage injection at
  // settlement. Engine itself decides failure; no fabricated event.
  await runCase("failed receiver settlement",async()=>{
    const {page,close}=await setup({fixture:isolatedReceiver(),viewport:desktop,mutateOnAdvance:(state,t,engine)=>{
      if(engine.lichJob(state)?.op==="trialConductionThermal")state.stock.mana=0;
      return state;
    }});
    await openReceiver(page);await locator(page,"review:receiver").click();await locator(page,"confirm").click();
    await tick(page,4985);
    await visible(page.getByText(/Last attempt failed/),"Actual failed receiver state");
    assert.match(await page.locator(".receiver-instrument").innerText(),/no receiver payment or stock surplus recorded/);
    const state=await fixtureState(page);
    assert(state.events.some(e=>e.type==="failed"&&e.op==="trialConductionThermal"));
    assert(!state.events.some(e=>e.type==="thermalReceiverCommissioned"));
    assert.equal(state.stats.spent.mana,0);
    await close();
  });
  // Zero-elapsed actual point payment (family research), plus fractional
  // actual Draw on the legal opening. Compare the inspector to actual state,
  // not a projected production rate. No economic route search.
  await runCase("same-time research inspector",async()=>{
    const fixture=isolatedReceiver({yielded:7});
    const {page,close}=await setup({fixture,viewport:desktop});
    const before=await fixtureState(page);
    const research=api.familyResearchStatus(before).find(x=>x.ready);
    assert(research,"Isolated research payment available");
    await locator(page,"page:Develop").click();
    await page.locator('[data-disclosure="workshop-catalog-Develop"] [data-go="research-'+research.family+'"]').click();
    await page.locator('[data-card="research-'+research.family+'"]').getByRole("button",{name:"Purchase",exact:true}).click();
    const after=await fixtureState(page);
    assert.equal(after.now,before.now);
    assert(after.events.some(e=>e.type==="familyResearchPurchased"));
    const resource=Object.keys(research.cost).find(k=>research.cost[k]>0&&["mana","material","remains"].includes(k));
    assert(resource);
    await page.locator("#resource-"+resource).click();
    assert.match(await page.locator("#info-content").innerText(),/Zero elapsed: amounts since baseline, no rate/);
    await assertRow(page,"Gross spent",research.cost[resource]+" "+resource);
    await assertRow(page,"Stock change","−"+research.cost[resource]+" "+resource);
    await assertRow(page,"Unattributed spending",research.cost[resource]+" "+resource);
    await assertRow(page,"Stock reconciliation residual","0 "+resource);
    await close();
  });
  await runCase("fractional Draw inspector",async()=>{
    const {page,close}=await setup({checkpoint:checkpoints.embodied,viewport:desktop,observeState:true});
    const before=await fixtureState(page);
    await page.locator('#workshop .workshop-personal [data-op="draw"]').click();
    await tick(page,137);
    await page.locator("#resource-mana").click();
    const after=await fixtureState(page);
    const micro=(whole,fraction)=>BigInt(whole)*1000000n+BigInt(fraction);
    const produced=micro(after.stats.produced.mana,after.manaProducedFraction)-micro(before.stats.produced.mana,before.manaProducedFraction);
    const stockDelta=micro(after.stock.mana,after.manaFraction)-micro(before.stock.mana,before.manaFraction);
    const amount=n=>(n<0n?"−":"")+((n<0n?-n:n)/1000000n).toLocaleString("en-US")+((n<0n?-n:n)%1000000n?"."+String((n<0n?-n:n)%1000000n).padStart(6,"0").replace(/0+$/,""):"")+" mana";
    assert(produced>0n&&produced%1000000n!==0n,"Actual fractional Draw accrual");
    const displayed=amount(produced);
    await assertRow(page,"Gross produced",displayed);
    await assertRow(page,"Stock change",amount(stockDelta));
    await assertRow(page,"Stock reconciliation residual","0 mana");
    assert.match(await page.locator("#info-content").innerText(),/attribution incomplete/i);
    const refresh=page.getByRole("button",{name:"Refresh readings",exact:true});
    await refresh.click();
    assert(await refresh.evaluate(x=>x===document.activeElement),"Inspector refresh keeps focus");
    assert.equal(await inspectorRow(page,"Gross produced").innerText(),displayed);
    await close();
  });
  await runCase("matched DOM performance",async()=>{
  const results={};
  for(const baseline of [true,false]){
    const fixture=isolatedReceiver({yielded:392,groups:16});
    const {page,close}=await setup({fixture,viewport:desktop,baseline});
    if(baseline){
      await page.locator('[data-tab="Thermal"]').click();
      await page.locator('[data-choice="trialConductionThermal"]').click();
      const participant=page.locator('[data-trial-op="trialConductionThermal"]').first();
      await participant.fill("1");
      await participant.press("Tab");
    }else{
      await locator(page,"prepare").click();
      await page.getByText("Participants and working charge",{exact:true}).click();
      const participant=page.locator("[data-receiver-member]").first();
      await participant.fill("1");
      await participant.press("Tab");
    }
    const initial=await fixtureState(page);
    const workload={cohorts:initial.workers.length,members:initial.workers.reduce((sum,w)=>sum+w.count,0),jobs:initial.jobs.length,now:initial.now};
    assert.equal(workload.cohorts,16);
    const timings=await page.evaluate(b=>{
      document.activeElement?.blur();
      const refresh=Array.from({length:20},()=>window.uxAdvance(200));
      const preview=Array.from({length:10},(_,i)=>{
        const el=document.getElementById(b?"trial-intensity":"receiver-charge");
        if(!el) throw Error("Missing working charge control");
        const panel=b?".thermal-energy":".receiver-instrument .receiver-value";
        const previous=document.querySelector(panel)?.textContent;
        const start=window.uxRealNow();
        el.value=String(7-i%2);
        el.dispatchEvent(new Event("change",{bubbles:true}));
        window.uxAdvance(200);
        document.documentElement.getBoundingClientRect();
        if(document.getElementById(b?"trial-intensity":"receiver-charge")?.value!==String(7-i%2))throw Error("Preview did not retain updated charge");
        if(!previous||document.querySelector(panel)?.textContent===previous)throw Error("Visible preview did not change");
        return window.uxRealNow()-start;
      });
      return {refresh,preview};
    },baseline);
    const describe=xs=>{
      const ordered=xs.slice().sort((a,b)=>a-b);
      return {n:xs.length,median:(ordered[(xs.length-1)>>1]+ordered[xs.length>>1])/2,p95:ordered[Math.ceil(.95*xs.length)-1]};
    };
    const final=await fixtureState(page);
    assert.equal(final.now-initial.now,6000,"Matched simulated refresh and preview interval");
    results[baseline?"baseline":"candidate"]={
      workload,refresh:describe(timings.refresh),preview:describe(timings.preview),
    };
    await close();
  }
  assert.deepEqual(results.candidate.workload,results.baseline.workload,"Matched isolated workload");
  console.log("Chromium 1280×800 isolated 16-cohort DOM performance (ms), simulated 200ms ticks: "+JSON.stringify(results));
  assert(results.candidate.refresh.p95<100,"Refresh p95 target");
  assert(results.candidate.preview.p95<200,"Preview p95 target");
  assert(results.candidate.refresh.p95<=2*results.baseline.refresh.p95,"Refresh p95 relative baseline");
  });
  console.log("UX-A Chromium scenario summary: "+JSON.stringify({scope:emptyOnly?"empty receiver only":"all scenarios",passed,failed:failures.length,skipped,failures:failures.map(x=>x.label),uncaughtPageErrors:errors}));
  assert.equal(passed+failures.length,emptyOnly?1:24,"Expected scenario count");
  assert.equal(failures.length,0,"Failed scenarios: "+failures.map(x=>x.label).join("; "));
  assert.deepEqual(errors,[],"Uncaught Chromium page errors");
}

assert(process.argv.length===2||emptyOnly,"Only the explicit --empty-receiver-only evidence continuation is supported");
const browser=await chromium.launch({headless:true,timeout:15000});
try{
  console.log("Local Chromium "+browser.version()+" · "+process.platform+" "+process.arch+" · "+fileURLToPath(artifact));
  await browserCases(browser);
}finally{
  await browser.close();
}
