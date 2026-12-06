import assert from "node:assert/strict";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../conversion-opening.mjs";
const source=readFileSync(new URL("./mortifacture-D-R.13-industrial.html",import.meta.url),"utf8");
const out=new URL("./test-output/",import.meta.url);mkdirSync(out,{recursive:true});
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
const clock=({saved,ui})=>{
 let time=0,id=1;const intervals=new Map();
 Object.defineProperty(performance,"now",{value:()=>time});
 window.setInterval=(fn,delay,...args)=>{const k=id++;intervals.set(k,()=>fn(...args));return k};
 window.clearInterval=k=>intervals.delete(k);
 window.w1Advance=ms=>{time+=ms;for(const fn of intervals.values())fn()};
 if(saved)localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save:saved,ui}));
};
const op="trialTransmutationThermal",save=inquirySave(),seed=api.load(save),q=v=>api.status(v,op);
const checkpoint=JSON.parse(save);let blocked=null;
for(let i=1;i<=checkpoint.journal.length;i++){const journal=checkpoint.journal.slice(0,i),at=journal.at(-1).at;try{const v=api.load(JSON.stringify({...checkpoint,at,journal}));if(q(v).visible&&q(v).thermal.participants.length&&!q(v).ready&&q(v).missing.some(x=>/more mana|more remains/.test(x))){blocked=v;break}}catch{}}
assert.ok(blocked,"Actual legal insufficient-input checkpoint");
const needleFn=source.match(/function advanceNeedle\(angle,velocity,target,dt\)\{[\s\S]*?\n\}/)[0],advance=new Function(needleFn+";return advanceNeedle")();
let angle=-135,velocity=0;for(let i=0;i<180;i++){const next=advance(angle,velocity,135,1/60);assert(next.angle>=angle&&next.angle<=135);({angle,velocity}=next)}assert(Math.abs(angle-135)<.001);
let x=advance(-135,0,135,.05),y=advance(x.angle,x.velocity,-135,.001);assert(y.angle>x.angle&&y.velocity<x.velocity,"Velocity continuous across target reversal");
const browser=await chromium.launch({headless:true,timeout:15000});let index=0;
async function setup(v=seed,motion="reduce",extraUI={}){const ctx=await browser.newContext({viewport:{width:360,height:560},hasTouch:true,reducedMotion:motion});const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await ctx.route(/^https?:/,r=>r.abort());await p.addInitScript(clock,{saved:api.save(v),ui:{portraitPage:"inquiry",portraitFamily:"Thermal",choice:op,portraitDetail:true,...extraUI}});const entry="mountConversionOpening(conversionOpening);";assert(source.includes(entry));const html=source.replace(entry,"{const a=conversionOpening,remember=v=>(window.w2State=v,v);mountConversionOpening({...a,start:()=>remember(a.start()),load:s=>remember(a.load(s)),submit:(v,r)=>remember(a.submit(v,r)),advanceTo:(v,t)=>remember(a.advanceTo(v,t))});}");const file=new URL("w2-browser-"+(++index)+".html",out);writeFileSync(file,html);await p.goto(file.href);await p.locator("#mt-gauge").waitFor({state:"visible"});assert.equal(await p.locator("#mw-content [data-card]").count(),1);assert.equal(await p.locator("#mw-scene").isVisible(),false);assert.equal(await p.getByText("Begin burn",{exact:true}).count(),0);return {p,ctx,errors}}
const state=p=>p.evaluate(()=>window.w2State),tick=(p,ms)=>p.evaluate(ms=>window.w1Advance(ms),ms),action=p=>p.locator("#mt-action"),angleOf=p=>p.locator("#mt-needle").evaluate(e=>Number(e.getAttribute("transform").match(/rotate\(([-\d.]+) /)[1])),shot=(p,n)=>p.screenshot({path:fileURLToPath(new URL("w2-"+n+".png",out))});
async function readings(p){const v=await state(p),t=q(v).thermal;assert.equal(await p.locator("#mt-heat-number").textContent(),t.heat.toFixed(2));assert.equal(await p.locator("#mt-pulse-reading").textContent(),(v.activeTraits.imprintRefine==="Thermal"?3:t.streak)+" / 3 productive pulses");assert.equal(await p.locator("#mt .rune.lit").count(),v.activeTraits.imprintRefine==="Thermal"?3:t.streak);assert.equal(await p.locator("#mt-gauge").locator("#mt-bands path").count(),5);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("mw-scroll").scrollWidth<=document.getElementById("mw-scroll").clientWidth+2));}
try{
 {const {p,ctx,errors}=await setup(blocked);assert.equal(await action(p).isEnabled(),false);assert.match(await p.locator("#mt-statusline").innerText(),/Need .*more mana|Need .*more remains/);assert.equal(api.save(await state(p)),api.save(blocked));await readings(p);await shot(p,"blocked");assert.deepEqual(errors,[]);await ctx.close()}
 {const {p,ctx,errors}=await setup();await readings(p);
  // Align the action at the bottom of the scroll viewport: the entire gauge must fit above it.
  assert.equal(await action(p).evaluate(b=>b.previousElementSibling?.classList.contains("dial")&&b.parentElement.classList.contains("instrument-panel")),true);
  await action(p).evaluate(b=>{const sc=document.getElementById("mw-scroll");sc.scrollTop+=b.getBoundingClientRect().bottom-sc.getBoundingClientRect().bottom+4});
  const gaugeAndActionVisible=()=>p.evaluate(()=>{const sc=document.getElementById("mw-scroll").getBoundingClientRect(),g=document.getElementById("mt-gauge").getBoundingClientRect(),b=document.getElementById("mt-action").getBoundingClientRect();return g.top>=sc.top-1&&g.bottom<=b.top+1&&b.bottom<=sc.bottom+1});
  assert(await gaugeAndActionVisible(),"Full gauge visible with Begin at 360 × 560");
  await action(p).tap();assert(await gaugeAndActionVisible(),"Full gauge remains visible when Begin changes to Interrupt");let expected=api.submit(seed,{type:"project",op});assert.equal(api.save(await state(p)),api.save(expected));assert.equal(await p.locator("#thermal-participant").isEnabled(),false);for(let i=0;i<4;i++){await tick(p,2000);expected=api.advanceTo(expected,expected.now+2000);assert.equal(api.save(await state(p)),api.save(expected));await readings(p)}
  assert.equal(q(expected).thermal.streak,1);await shot(p,"active");
  await action(p).focus();await p.keyboard.down("Space");await tick(p,2000);expected=api.advanceTo(expected,expected.now+2000);await p.keyboard.up("Space");assert.equal(api.save(await state(p)),api.save(expected),"Held stop cannot cancel a different pulse");
  await action(p).click();expected=api.submit(expected,{type:"stop"});assert.equal(api.save(await state(p)),api.save(expected));assert.equal(q(expected).thermal.pending,0);assert(expected.thermal.waste>0);await readings(p);
  const participant=p.locator("#thermal-participant"),alternate=q(expected).thermal.participants.find(w=>w.id!==q(expected).target);await participant.focus();await participant.selectOption(String(alternate.id));expected=api.submit(expected,{type:"thermalParticipant",id:alternate.id});assert.equal(api.save(await state(p)),api.save(expected));assert(q(expected).thermal.willVent);await action(p).click();expected=api.submit(expected,{type:"project",op});assert.equal(api.save(await state(p)),api.save(expected));assert.equal(q(expected).thermal.heat,0);await readings(p);assert.deepEqual(errors,[]);await ctx.close()}
 {const {p,ctx,errors}=await setup();await action(p).tap();let expected=api.submit(seed,{type:"project",op});await tick(p,8000);expected=api.advanceTo(expected,expected.now+8000);assert.equal(api.save(await state(p)),api.save(expected));
  const restore=await setup(expected);await readings(restore.p);assert.equal(api.save(await state(restore.p)),api.save(expected));await tick(restore.p,4000);expected=api.advanceTo(expected,expected.now+4000);assert.equal(api.save(await state(restore.p)),api.save(expected));assert.equal(expected.activeTraits.imprintRefine,"Thermal");await readings(restore.p);assert.match(await restore.p.locator("#mt .completion-result").innerText(),/Transmutation retained/);assert.equal(await restore.p.locator('[data-nav="journal"]').getAttribute("aria-current"),"true");await shot(restore.p,"retained");
  const modal=restore.p.locator("#milestone");assert(await modal.isVisible());assert.match(await modal.locator("h2").innerText(),/Transmutation retained/);
  const savedUI=()=>restore.p.evaluate(()=>JSON.parse(localStorage.getItem("mortifacture-conversion-69")).ui);
  const pendingUI=await savedUI();assert(Number.isSafeInteger(pendingUI.thermalNoticeEvent));
  const reopened=await setup(expected,"reduce",pendingUI);assert(await reopened.p.locator("#milestone").isVisible());await reopened.ctx.close();
  await tick(restore.p,6000);expected=api.advanceTo(expected,expected.now+6000);assert(await modal.isVisible(),"No timed dismissal");assert.equal(api.save(await state(restore.p)),api.save(expected));
  await modal.getByRole("button",{name:"Continue",exact:true}).last().click();assert(!(await modal.isVisible()));assert.equal(api.save(await state(restore.p)),api.save(expected),"Dismissal is presentation only");assert.equal((await savedUI()).thermalNoticeEvent,null);
  const acknowledged=await setup(expected,"reduce",await savedUI());assert(!(await acknowledged.p.locator("#milestone").isVisible()),"Acknowledged result does not reopen on restore");await acknowledged.ctx.close();
  await restore.p.locator('[data-nav="inquiry"]').click();assert.equal(await restore.p.locator("#mt").count(),0,"Retained scene leaves Inquiry");assert.equal(await restore.p.locator('#mw-content [data-go="trialTransmutationThermal"]').count(),0);
  await restore.p.locator('[data-nav="journal"]').click();const journalCard=restore.p.locator('#mw-content [data-go="trialTransmutationThermal"]');assert(await journalCard.isVisible());await journalCard.click();assert(await restore.p.locator("#mt-gauge").isVisible());assert.equal(await restore.p.locator("#mt-action").count(),0);assert.equal(api.save(await state(restore.p)),api.save(expected),"Journal navigation is presentation only");
  const lot=expected.thermal.lots.find(l=>l.remaining>0);assert.ok(lot);await restore.p.locator("#mt details").last().locator("summary").click();const reclaim=restore.p.locator('#mt [data-request*="reclaim"]');await reclaim.click();expected=api.submit(expected,{type:"reclaim",lotId:lot.id,quantity:lot.remaining});await tick(restore.p,2000);expected=api.advanceTo(expected,expected.now+2000);assert.equal(api.save(await state(restore.p)),api.save(expected));assert.equal(expected.thermal.lots.find(l=>l.id===lot.id).remaining,0);await restore.p.locator('[data-nav="work"]').click();assert(await restore.p.locator("#mw-scene").isVisible());assert.equal(await restore.p.locator("#mt").count(),0);assert.deepEqual(restore.errors,[]);assert.deepEqual(errors,[]);await restore.ctx.close();await ctx.close()}
 {const {p,ctx,errors}=await setup(seed,"no-preference");await action(p).tap();await tick(p,8000);const target=-135+270*q(await state(p)).thermal.heat/32;await p.waitForFunction(target=>{const a=Number(document.getElementById("mt-needle").getAttribute("transform").match(/rotate\(([-\d.]+) /)[1]);return a>-134&&a<target-1},target);const before=await angleOf(p);await tick(p,4000);const after=await angleOf(p);assert(after>-135&&Math.abs(after-before)<35,"No abrupt reset on heat reversal");await p.waitForFunction(()=>Math.abs(Number(document.getElementById("mt-needle").getAttribute("transform").match(/rotate\(([-\d.]+) /)[1])+135)<.1,{},{timeout:6000});assert.equal((await state(p)).activeTraits.imprintRefine,"Thermal");await p.emulateMedia({reducedMotion:"reduce"});await readings(p);assert.deepEqual(errors,[]);await ctx.close()}
 console.log("W2 native PASS: legal insufficient input, paid pulse/heat/identity, stale Space, interruption/vent, active save restore, retained proof and reclaim, W1 route, narrow geometry, needle reversal and reduced motion.");
}finally{await browser.close()}
