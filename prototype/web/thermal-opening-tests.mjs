import assert from "node:assert/strict";
import {chromium,firefox} from "playwright";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {fileURLToPath,pathToFileURL} from "node:url";
import {thermalOpening as api} from "../thermal-opening.mjs";
import {schedulerRoute} from "../scheduler-fixtures.mjs";
const out=fileURLToPath(new URL("./test-output/",import.meta.url));await mkdir(out,{recursive:true});
const file=out+"mortifacture-D2-13-thermal.html";assert.equal(await readFile(file,"utf8"),await readFile(new URL("./mortifacture-D2-13-thermal.html",import.meta.url),"utf8"));
const op="trialTransmutationThermal";
let v=schedulerRoute(api,{checkpoint:"collect"});
const cmd=r=>v=api.submit(v,r),once=op=>{cmd({type:"invoke",op});const j=api.lichJob(v);assert.equal(j.op,op);v=api.advanceTo(v,j.due)};
const fill=(m,r)=>{for(let i=0;i<150&&(v.stock.mana<m||v.stock.remains<r);i++)once(v.stock.mana<m?"draw":"recover");assert.ok(v.stock.mana>=m&&v.stock.remains>=r)};
cmd({type:"suspendMask",id:"prep",tag:"mana",value:true});fill(4,0);once("study");for(let p=0;p<3;p++){fill(8+4*p,0);once("empower")}fill(48,15);cmd({type:"suspendMask",id:"prep",value:false});assert.equal(api.status(v,op).thermal.power,3);await writeFile(out+"thermal-prepared.json",api.save(v));
const results=[];
for(const [name,engine] of [["chromium",chromium],["firefox",firefox]]){const browser=await engine.launch({headless:true});for(const [width,height] of [[360,560],[360,640],[412,740],[832,384]]){
 const label=name+"-"+width+"x"+height,ctx=await browser.newContext({viewport:{width,height},hasTouch:true,...(name==="chromium"?{isMobile:true,deviceScaleFactor:2.5}:{}),acceptDownloads:true});const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));const el=id=>page.locator("#"+id),click=async x=>x.click({timeout:5000}),tick=ms=>page.clock.runFor(ms);
 const nav=async(cat,id)=>{await click(page.locator('[data-tab="'+cat+'"]'));const target=page.locator('[data-choice="'+id+'"]');for(let i=0;i<10&&!await target.count();i++){const prev=page.getByRole("button",{name:"Previous options"});if(await prev.count()&&await prev.isEnabled())await click(prev);else break}for(let i=0;i<10&&!await target.count();i++){const next=page.getByRole("button",{name:"Next options"});if(await next.count()&&await next.isEnabled())await click(next);else break}await click(target)};
 const closeMilestone=async()=>{for(let i=0;i<10&&await el("milestone").isVisible();i++)await click(el("milestone").locator("button.primary"))};
 const layout=async()=>assert.deepEqual(await page.evaluate(()=>{const errs=[],game=document.querySelector("#game").getBoundingClientRect(),tabs=document.querySelector("#tabs").getBoundingClientRect();for(const id of ["mana-pause","tasks-open","stop"]){let r=document.getElementById(id).getBoundingClientRect();if(r.width<1||r.height<1||r.left<game.left-1||r.right>game.right+1||r.top<game.top-1||r.bottom>game.bottom+1)errs.push(id+" clipped")}if(!document.querySelector("#game").classList.contains("intro")&&(tabs.bottom>innerHeight+1||innerHeight-tabs.bottom>15))errs.push("bottom tabs");if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)errs.push("document overflow");return errs}),[]);
 try{
 await page.clock.install({time:new Date("2026-01-01T00:00:00Z")});await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));await page.goto(pathToFileURL(file).href);
 await click(el("menu-open"));await el("load").setInputFiles(out+"thermal-prepared.json");await page.waitForFunction(()=>document.querySelector("#save-status").textContent==="Save restored.");await click(el("session").locator('[data-close="session"]'));await closeMilestone();
 await click(el("mana-pause"));assert.equal(await el("mana-pause").getAttribute("aria-pressed"),"true");await nav("Discover",op);await layout();assert.match(await el("detail").innerText(),/Power\s+3/);
 const option=await el("thermal-participant").locator("option").filter({hasText:/power 3/}).first().getAttribute("value");await el("thermal-participant").selectOption(option);await click(el("action-"+op));await tick(6100);assert.match(await el("detail").innerText(),/Burning · 1\/3/);await layout();await page.screenshot({path:out+label+"-burn.png"});
 await tick(4100);await closeMilestone();assert.match(await el("detail").innerText(),/mature 5/);
 await nav("Work","thermalReclaim");await click(el("detail").locator('[data-reclaim="1"][data-quantity="1"]'));await tick(2100);assert.match(await el("detail").innerText(),/4 units/);
 await nav("Discover","imprintRefine");assert.match(await el("detail").innerText(),/Convert collector/);assert.match(await el("detail").innerText(),/3 substrate from lot 1/);await click(el("action-imprintRefine"));await tick(6100);await closeMilestone();assert.equal(await el("mana-pause").getAttribute("aria-pressed"),"true");await layout();await page.screenshot({path:out+label+"-preserved.png"});
 await click(el("menu-open"));let pending=page.waitForEvent("download");await click(el("export"));let d=await pending,path=out+label+"-thermal-record.json";await d.saveAs(path);const record=JSON.parse(await readFile(path,"utf8")),state=api.load(record.final);assert.equal(state.schema,"awakening-thermal-1");assert.equal(state.thermal.preserved,3);assert.equal(state.thermal.reclaimed,1);assert.equal(state.thermal.lots[0].remaining,1);assert.equal(state.thermal.sessions[0].pulses.length,5);assert.ok(state.discoveries.imprintRefine);assert.ok(state.workers.some(w=>w.kind==="refiner"&&w.power===3));assert.equal(api.population(state),3);assert.deepEqual(errors,[]);results.push({label,pass:true});console.log(label+" PASS");
 }catch(e){results.push({label,pass:false,error:String(e),errors});console.error(label,e);process.exitCode=1;await page.screenshot({path:out+label+"-failure.png"}).catch(()=>{})}finally{await ctx.close()}
 }await browser.close()}
await writeFile(out+"D2-13-thermal-browser-results.json",JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
