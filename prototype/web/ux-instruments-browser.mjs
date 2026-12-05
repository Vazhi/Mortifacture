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
const locator=(page,action)=>page.locator('[data-workshop="'+action+'"]');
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
  const phone={width:360,height:560}, desktop={width:1280,height:800};
  const setup=async ({checkpoint=null,fixture=null,viewport=phone,baseline=false}={})=>{
    const context=await browser.newContext({viewport,hasTouch:viewport===phone,reducedMotion:"reduce"});
    await context.route(/^https?:/,route=>route.abort());
    const page=await context.newPage();
    page.setDefaultTimeout(2500);
    page.on("pageerror",e=>errors.push(e.message));
    await page.addInitScript(clock,{saved:checkpoint?.save,ui:{sceneContinued:true}});
    let url=artifact;
    if(fixture || baseline){
      const source=baseline?execFileSync("git",["show",pin+":"+playtest],{encoding:"utf8",maxBuffer:4000000}):candidate;
      const entry="mountConversionOpening(conversionOpening);";
      assert(source.includes(entry),"Standalone mount");
      const html=fixture?source.replace(entry,
        "mountConversionOpening({...conversionOpening,start:()=>"+JSON.stringify(fixture)+"});"):source;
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
  const journal=async page=>page.evaluate(storageKey=>JSON.parse(JSON.parse(localStorage.getItem(storageKey)).save).journal,key);
  {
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
  }
  for(const viewport of [phone,desktop]){
    const {page,close}=await setup({checkpoint:checkpoints.embodied,viewport});
    assert.deepEqual(await page.locator("#tabs button").allTextContents(),["Work","Discoveries","Develop"]);
    await visible(page.getByRole("button",{name:"Improve Draw",exact:true}),"Contextual Improve Draw");
    await visible(page.getByText("Collect remains",{exact:true}),"Collector lane");
    assert.equal(await page.locator(".workshop-lanes").getByText("Refine material",{exact:true}).count(),0);
    await noOverflow(page);
    await page.getByRole("button",{name:"Improve Draw",exact:true}).click();
    await visible(page.locator('[data-card="deepenDraw"]'),"Dedicated Draw quote");
    await close();
  }
  {
    const {page,close}=await setup({checkpoint:checkpoints.inquiry});
    await locator(page,"page:Discoveries").tap();
    await page.getByText("Known inquiries",{exact:true}).click();
    await page.locator('[data-go="trialTransmutationThermal"]').click();
    await visible(page.locator('[aria-label="Actual crucible heat against the pulse threshold"]'),"One heat instrument");
    await visible(page.getByRole("button",{name:"Sustain burn"}),"Thermal inquiry action");
    await noOverflow(page);
    await close();
  }
  {
    const {page,close}=await setup({checkpoint:checkpoints.fundedForge});
    const before=await journal(page);
    await locator(page,"prepare").tap();
    await visible(page.getByText("Reference capacity",{exact:true}),"Reference distinct from selection");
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
    await locator(page,"investment:forge").click();
    await locator(page,"review:investment").click();
    await locator(page,"confirm").click();
    const after=await journal(page);
    assert.deepEqual(after.at(-1).request,{type:"invoke",op:"forge"});
    await tick(page,api.durations.forge);
    // Persist actual elapsed simulation before replaying the persisted journal.
    await page.locator("#menu-open").click();
    await page.locator("#save").click();
    const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).save,key);
    const paid=api.load(saved);
    assert(paid.capital.bodies.some(r=>r.op==="forge"),"Actual paid browser construction");
    assert.equal(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches),true);
    console.log("PASS paid post-T path at 360×560; touch Prepare, no-spend comparisons, keyboard Back and actual forge settlement");
    await close();
  }
  {
    const fixture=isolatedReceiver();
    const {page,close}=await setup({fixture,viewport:desktop});
    await locator(page,"prepare").click();
    await page.getByText("Participants and working charge",{exact:true}).click();
    const member=page.locator("[data-receiver-member]").first();
    await member.fill("1");
    await member.press("Tab");
    await visible(page.getByText("Selected quote",{exact:true}),"Selection label");
    assert.match(await page.locator(".receiver-value").innerText(),/1,152 \/ 1,152 mana/);
    await locator(page,"review:receiver").click();
    await locator(page,"confirm").click();
    await visible(page.getByText("Committed contract",{exact:true}),"Admitted receiver");
    assert.match(await page.locator(".receiver-instrument").innerText(),/Payment due at settlement/);
    assert.equal(await page.locator("#receiver-charge").count(),0);
    await tick(page,4985);
    await visible(page.getByText("Settled delivery",{exact:true}),"Receiver result");
    await locator(page,"back-work").click();
    await page.locator('.workshop-lane [data-go="createChanneler"]').click();
    await page.locator('[data-card="createChanneler"] [data-admit]').click();
    await tick(page,api.durations.createChanneler);
    await locator(page,"page:Work").click();
    assert.match(await page.locator(".workshop-lane").filter({hasText:"Generate mana"}).innerText(),/1 installed/);
    await noOverflow(page);
    console.log("PASS isolated c6 render fixture: selected → committed → settled; first paid channeler lane at 1280×800; no pilot");
    await close();
  }
  {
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
    await locator(page,"confirm").click();
    await visible(page.getByText("Quote changed. Review the updated terms before confirming."),"Stale quote feedback");
    assert(!(await journal(page)).some(x=>x.request.op==="trialConductionThermal"),"Stale quote submits no commission");
    await close();
  }
  {
    const fixture=isolatedReceiver({yielded:1});
    const {page,close}=await setup({fixture});
    await locator(page,"page:Develop").click();
    await page.locator('[data-go="architecture-Runic"]').click();
    await visible(page.locator('[data-card="architecture-Runic"]'),"Retained Runic development access");
    await locator(page,"page:Discoveries").click();
    await page.getByText("Known inquiries",{exact:true}).click();
    await page.locator('[data-go="trialConductionBinding"]').click();
    await visible(page.locator('[data-card="trialConductionBinding"] [data-admit]'),"Mixed Runic/Binding legal operation surface");
    await noOverflow(page);
    console.log("PASS stale confirmation and representative mixed Runic/Binding navigation");
    await close();
  }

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
    const timings=await page.evaluate(b=>{
      const refresh=Array.from({length:20},()=>window.uxAdvance(200));
      const preview=Array.from({length:10},(_,i)=>{
        const el=document.getElementById(b?"trial-intensity":"receiver-charge");
        if(!el) throw Error("Missing working charge control");
        const start=window.uxRealNow();
        el.value=String(6+i%2);
        el.dispatchEvent(new Event("change",{bubbles:true}));
        if(b) window.uxAdvance(200);
        document.documentElement.getBoundingClientRect();
        return window.uxRealNow()-start;
      });
      return {refresh,preview};
    },baseline);
    const describe=xs=>{
      const ordered=xs.slice().sort((a,b)=>a-b);
      return {n:xs.length,median:(ordered[(xs.length-1)>>1]+ordered[xs.length>>1])/2,p95:ordered[Math.ceil(.95*xs.length)-1]};
    };
    results[baseline?"baseline":"candidate"]={
      refresh:describe(timings.refresh),preview:describe(timings.preview),
    };
    await close();
  }
  console.log("Chromium 1280×800 isolated 16-cohort DOM performance (ms): "+JSON.stringify(results));
  assert(results.candidate.refresh.p95<100,"Refresh p95 target");
  assert(results.candidate.preview.p95<200,"Preview p95 target");
  assert(results.candidate.refresh.p95<=2*results.baseline.refresh.p95,"Refresh p95 relative baseline");
  assert.deepEqual(errors,[],"Uncaught Chromium page errors");
}

assert.equal(process.argv.length,2,"This finite entry point takes no suite selectors");
const browser=await chromium.launch({headless:true,timeout:15000});
try{
  console.log("Local Chromium "+browser.version()+" · "+process.platform+" "+process.arch+" · "+fileURLToPath(artifact));
  await browserCases(browser);
}finally{
  await browser.close();
}
