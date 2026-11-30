import assert from "node:assert/strict";
import {chromium,firefox} from "playwright";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {fileURLToPath,pathToFileURL} from "node:url";
import {schedulerOpening as api} from "../scheduler-opening.mjs";
import {schedulerRoute} from "../scheduler-fixtures.mjs";
const out=fileURLToPath(new URL("./test-output/",import.meta.url));await mkdir(out,{recursive:true});
const file=out+"mortifacture-D2-13-scheduler.html";assert.equal(await readFile(file,"utf8"),await readFile(new URL("./mortifacture-D2-13-scheduler.html",import.meta.url),"utf8"));
const once=(v,op)=>{v=api.submit(v,{type:"invoke",op});const j=api.lichJob(v);assert.equal(j.op,op);return api.advanceTo(v,j.due)};
const fill=(v,req)=>{for(let i=0;i<150;i++){let m=Object.entries(req).find(([k,n])=>v.stock[k]<n);if(!m)return v;const op={mana:"draw",remains:"recover",material:"refine"}[m[0]],q=api.status(v,op);if(!q.ready){let missing=Object.entries(q.cost).find(([k,n])=>v.stock[k]<n);assert.ok(missing,q.missing.join());v=once(v,missing[0]==="mana"?"draw":"recover")}else v=once(v,op)}throw Error("fixture supply")};
let v=schedulerRoute(api,{checkpoint:"collect"});v=api.submit(v,{type:"suspendMask",id:"fixture",tag:"all",value:true});v=fill(v,{mana:16,remains:12});v=api.submit(v,{type:"suspendMask",id:"fixture",value:false});await writeFile(out+"scheduler-collect.json",api.save(v));
let p=schedulerRoute(api,{checkpoint:"refineDiscovered"});p=api.submit(p,{type:"suspendMask",id:"fixture",tag:"all",value:true});p=fill(p,{mana:6,remains:6,material:4});p=once(p,"lattice");p=fill(p,{mana:12,remains:4,material:3});p=api.submit(p,{type:"suspendMask",id:"fixture",value:false});await writeFile(out+"scheduler-lattice.json",api.save(p));
await writeFile(out+"scheduler-old.json",JSON.stringify({schema:"awakening-breakthrough-1",technicalCap:256,at:0,journal:[]}));
const results=[];
for(const [name,engine] of [["chromium",chromium],["firefox",firefox]]){const browser=await engine.launch({headless:true});for(const [width,height] of [[360,560],[360,640],[412,740],[832,384]]){
 const label=name+"-"+width+"x"+height,ctx=await browser.newContext({viewport:{width,height},hasTouch:true,...(name==="chromium"?{isMobile:true,deviceScaleFactor:2.5}:{}),acceptDownloads:true});const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));const el=id=>page.locator("#"+id),click=async x=>x.click({timeout:5000}),tick=ms=>page.clock.fastForward(ms);
 const nav=async(cat,id)=>{await click(page.locator('[data-tab="'+cat+'"]'));const target=page.locator('[data-choice="'+id+'"]');for(let i=0;i<10&&!await target.count();i++){const prev=page.getByRole("button",{name:"Previous options"});if(await prev.count()&&await prev.isEnabled())await click(prev);else break}for(let i=0;i<10&&!await target.count();i++){const next=page.getByRole("button",{name:"Next options"});if(await next.count()&&await next.isEnabled())await click(next);else break}await click(target)};
 const closeMilestone=async()=>{for(let i=0;i<10&&await el("milestone").isVisible();i++)await click(el("milestone").locator("button.primary"))};
 const load=async key=>{await click(el("menu-open"));await el("load").setInputFiles(out+"scheduler-"+key+".json");await page.waitForFunction(()=>document.querySelector("#save-status").textContent==="Save restored.");await click(el("session").locator('[data-close="session"]'));await closeMilestone()};
 const stock=async k=>Number((await el("resource-"+k).locator("strong").innerText()).split("/")[0].replaceAll(",","").trim());
 const layout=async()=>assert.deepEqual(await page.evaluate(()=>{let errors=[];const game=document.querySelector("#game").getBoundingClientRect(),tabs=document.querySelector("#tabs").getBoundingClientRect();for(const id of ["mana-pause","tasks-open","stop"]){let r=document.getElementById(id).getBoundingClientRect();if(r.width<1||r.height<1||r.left<game.left-1||r.right>game.right+1||r.top<game.top-1||r.bottom>game.bottom+1)errors.push(id+" clipped")}if(!document.querySelector("#game").classList.contains("intro")&&(tabs.bottom>innerHeight+1||innerHeight-tabs.bottom>15))errors.push("bottom tabs");if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)errors.push("document overflow");return errors}),[]);
 try{
 await page.clock.install();await page.goto(pathToFileURL(file).href);await layout();await load("collect");await layout();
 await click(el("mana-pause"));assert.equal(await el("mana-pause").getAttribute("aria-pressed"),"true");
 await nav("Strategy","idleDefault");await el("default-select").selectOption("draw");await tick(2100);
 await click(el("tasks-open"));assert.match(await el("task-content").innerText(),/Only recurring work is suspended/);await el("task-content").locator('[data-priority="lich"]').selectOption("2");await click(el("task-content").locator('[data-mask-id="ui-all"]'));await click(el("tasks").locator('[data-close="tasks"]'));
 let before=await stock("mana");await tick(4100);assert.equal(await stock("mana"),before);
 await nav("Work","draw");await click(el("detail").locator('[data-info="draw"]'));await click(el("info-content").locator('[data-invoke="draw"]'));await tick(2100);assert.equal(await stock("mana"),before+2);
 await click(el("mana-pause"));assert.equal(await el("mana-pause").getAttribute("aria-pressed"),"false");before=await stock("mana");await tick(4100);assert.equal(await stock("mana"),before);
 await click(el("tasks-open"));await click(el("task-content").locator('[data-mask-id="ui-all"]'));await click(el("tasks").locator('[data-close="tasks"]'));await tick(2100);assert.ok(await stock("mana")>before);
 await nav("Work","draw");if(await el("action-draw").isEnabled())await click(el("action-draw"));if(await el("stop").isEnabled())await click(el("stop"));assert.match(await el("current").innerText(),/idle default|Default/);await layout();
 await load("lattice");await click(el("tasks-open"));await click(el("task-content").locator('[data-mask-id="ui-all"]'));await click(el("tasks").locator('[data-close="tasks"]'));await nav("Build","network");assert.ok(await el("action-network").isEnabled());await click(el("action-network"));await tick(4100);assert.match(await el("detail").innerText(),/Paid increments\s*1\//);await layout();
 await page.screenshot({path:out+label+"-scheduler.png"});
 await click(el("menu-open"));let pending=page.waitForEvent("download");await click(el("export"));let d=await pending,path=out+label+"-scheduler-record.json";await d.saveAs(path);const record=JSON.parse(await readFile(path,"utf8")),state=api.load(record.final);assert.equal(state.schema,"awakening-scheduler-1");assert.ok(state.masks["ui-all"]);assert.equal(state.storage.project,1);assert.equal(state.stock.mana,state.stats.produced.mana-state.stats.spent.mana);
 await el("load").setInputFiles(out+"scheduler-old.json");await page.waitForFunction(()=>document.querySelector("#save-status").textContent.includes("Incompatible save"));await click(el("session").locator('[data-close="session"]'));assert.deepEqual(errors,[]);results.push({label,pass:true});console.log(label+" PASS");
 }catch(e){results.push({label,pass:false,error:String(e),errors});console.error(label,e);process.exitCode=1;await page.screenshot({path:out+label+"-failure.png"}).catch(()=>{})}finally{await ctx.close()}
 }await browser.close()}
await writeFile(out+"D2-13-scheduler-browser-results.json",JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
