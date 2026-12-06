import assert from "node:assert/strict";
import {createEngagementRecorder} from "./engagement-dev.mjs";
import {conversionOpening as api} from "../conversion-opening.mjs";

export async function runAdapterTests(){
 const metas=new Map(),chunks=new Map(),claims=new Map();let denied=false,serial=0;
 const clone=v=>JSON.parse(JSON.stringify(v));
 const store={ready:Promise.resolve(),async write(m,rows){if(denied)throw Error("quota");metas.set(m.id,clone(m));if(rows.length)chunks.set(m.id+":"+rows[0].seq,clone(rows))},async segments(id){return [...metas.values()].filter(x=>x.runId===id).map(clone)},async chunks(id){return [...chunks].filter(([k])=>k.startsWith(id+":")).map(([k,events])=>({events:clone(events)}))},async claim(p,s){if(!metas.has(p.segmentId)||claims.has(p.segmentId))return false;claims.set(p.segmentId,s);return true},async recentRuns(){return [...new Map([...metas.values()].map(s=>[s.runId,{id:s.runId,updatedAt:s.epoch,build:s.build}])).values()]},async clearClosedRun(id){const rows=await this.segments(id),ids=new Set(rows.map(s=>s.id));if(!rows.length||rows.some(s=>s.endSeq===null||s.endSeq!==s.lastDurableSeq||claims.has(s.id)&&!ids.has(claims.get(s.id))))return false;for(const s of rows){metas.delete(s.id);claims.delete(s.id);for(const k of chunks.keys())if(k.startsWith(s.id+":"))chunks.delete(k)}return true}};
 function page(tab=new Map(),navigation="navigate"){
  let now=0,ctx={view:"opening",inspection:"",settings:"",feedback:""};const listeners=new Map(),windows=new Map(),add=(map,k,fn)=>map.set(k,[...(map.get(k)??[]),fn]),node={nodeType:1,tagName:"BUTTON",id:"draw",dataset:{op:"draw"},closest(){return this},getAttribute(){return null}},document={addEventListener:(k,f)=>add(listeners,k,f),visibilityState:"visible",hasFocus:()=>true},window={addEventListener:(k,f)=>add(windows,k,f),setInterval(){},setTimeout(){}};
  const env={document,window,Date:{now:()=>++serial},performance:{now:()=>now,getEntriesByType:()=>[{type:navigation}]},crypto:{randomUUID:()=>("test-"+(++serial))},sessionStorage:{getItem:k=>tab.get(k)??null,setItem:(k,v)=>tab.set(k,v)},get localStorage(){throw Error("Recorder accessed canonical storage")}};
  const rec=createEngagementRecorder(()=>ctx,{digest:"adapter",w1:"test"},env,{store,observe:()=>ctx,fingerprint:async save=>"mock-"+save});
  function emit(type,props={},fn){now+=10;const e={type,isTrusted:true,target:node,...props};for(const f of listeners.get(type)??[])f(e);if(fn)return rec.handle(e,"test:"+type,fn);return e}
  async function drain(){for(let i=0;i<12;i++)await rec.flush()}
  return {rec,emit,drain,tab,node,setContext:x=>ctx={...ctx,...x},hide:()=>{for(const f of windows.get("pagehide")??[])f({persisted:false})}};
 }
 const a=page();let v=api.start(),next=api.submit(v,{type:"protectLichCommitment"});a.rec.command({type:"protectLichCommitment"},true,v,next,"initialization");v=next;await a.rec.startupReady("fresh-start");
 a.emit("pointerdown",{pointerId:1,pointerType:"mouse",isPrimary:true,button:0});a.emit("pointerup",{pointerId:1,pointerType:"mouse",isPrimary:true,button:0});
 a.emit("click",{pointerId:1,pointerType:"mouse",detail:1},()=>{const r={type:"select",op:"draw"};const n=api.submit(v,r);a.rec.command(r,true,v,n,"player");v=n});
 a.emit("keydown",{key:"Enter"});a.emit("click",{detail:0},()=>{const r={type:"suspendWorkers",value:false},n=api.submit(v,r);a.rec.command(r,true,v,n,"player");v=n});
 a.emit("click",{detail:0},()=>{const r={type:"invoke",op:"not-an-operation"};let rejected=false;try{api.submit(v,r)}catch{rejected=true;a.rec.command(r,false,v,v,"player")}assert.ok(rejected)});
 a.emit("click",{isTrusted:false},()=>a.rec.command({type:"synthetic"},true,v,v,"player"));
 a.emit("click",{detail:0},()=>a.rec.confirm(()=>false));
 a.emit("click",{detail:0},()=>a.setContext({view:"workers"}));
 a.emit("click",{detail:0},()=>a.setContext({inspection:"info"}));
 a.emit("pointerdown",{pointerId:2,pointerType:"touch",isPrimary:true});a.emit("pointercancel",{pointerId:2,pointerType:"touch"});
 a.emit("auxclick",{detail:1,button:1});a.emit("keydown",{key:"sensitive-letter"});
 const label={nodeType:1,tagName:"LABEL",id:"probe-label",dataset:{},control:a.node,closest(s){return s==="label"?this:this},getAttribute(){return null}};
 a.emit("pointerdown",{target:label,pointerId:3,isPrimary:true,pointerType:"mouse"});a.emit("pointerup",{target:label,pointerId:3,pointerType:"mouse"});a.emit("click",{target:label,pointerId:3,detail:1});a.emit("click",{target:a.node,pointerId:3,detail:1});
 for(let i=0;i<350;i++)a.emit("pointermove",{pointerId:1,clientX:i});
 await a.drain();const first=await a.rec.snapshot(),run=first.runId,events=first.segments.flatMap(s=>s.events);
 assert.equal(first.counts.trustedCommands,3);assert.equal(first.counts.acceptedEffective,1);assert.equal(first.counts.acceptedNoStateChange,1);assert.equal(first.counts.rejectedCommands,1);assert.equal(first.counts.automaticOrUnattributedCommands,2);
 assert.equal(first.counts.observedPrimaryPointerStarts,3);assert.equal(first.counts.pointerCancels,1);assert.equal(first.counts.rawAuxClicks,1);assert.equal(first.counts.labelForwardedCandidates,1);
 assert.equal(events.filter(x=>x.kind==="raw-input"&&x.event==="pointermove").length,350);
 assert.ok(!JSON.stringify(first).includes("sensitive-letter"));assert.ok(events.some(e=>e.kind==="native-confirm"&&!e.accepted));assert.ok(events.some(e=>e.outcomes?.includes("navigation")));assert.ok(events.some(e=>e.outcomes?.includes("inspection")));
 assert.ok(events.some(e=>e.kind==="command"&&e.request.type==="select"&&e.journalDelta.length===1&&e.before.journalCursor+1===e.after.journalCursor));assert.equal(first.segments[0].completeness,"live-cut-not-complete");
 a.rec.canonicalSave("exact-save");await a.drain();a.hide();await a.drain();const b=page(a.tab,"reload");await b.rec.startupReady("autosave-continuation","exact-save");await b.drain();const continued=await b.rec.snapshot();assert.equal(continued.runId,run);assert.equal(continued.segments.length,2);assert.ok(continued.segments.some(s=>s.completeness==="delivered-events-complete-through-durable-end"));
 const fork=page(new Map(a.tab),"reload");await fork.rec.startupReady("autosave-continuation","different-save");assert.ok((await fork.rec.snapshot()).runId!==run);
 const other=page(new Map(a.tab),"navigate");await other.rec.startupReady("autosave-continuation");const separate=await other.rec.snapshot();assert.ok(separate.runId!==run);assert.equal(separate.segments.length,1);
 const old=await b.rec.snapshot();const boundary=b.rec.beginBoundary("import");b.rec.endBoundary(boundary,true);await b.drain();const imported=await b.rec.snapshot();assert.ok(imported.runId!==old.runId);assert.equal(imported.segments.length,1);assert.ok(imported.segments[0].events.some(e=>e.kind==="boundary-after"));
 assert.equal(await b.rec.clearPrior(run),false);b.rec.exportedRun(run);assert.equal(await b.rec.clearPrior(run),true);assert.equal((await b.rec.snapshot(run)).segments.length,0);
 const open=page();await open.rec.startupReady("fresh-start");open.rec.canonicalSave("open-save");await open.drain();const crash=page(open.tab,"reload");await crash.rec.startupReady("autosave-continuation","open-save");const unclean=await crash.rec.snapshot();assert.ok(unclean.segments.some(s=>s.completeness==="unknown-open-or-unclean-tail"));
 denied=true;const bad=page();await bad.rec.startupReady("fresh-start");bad.emit("click",{detail:0});await bad.drain();const fallback=await bad.rec.snapshot();assert.equal(fallback.storageStatus,"memory-or-partial");assert.equal(fallback.counts.rawClicks,1);assert.ok(fallback.warnings.length);
 return {adapter:"mock DOM and storage + actual engine Draw",retainedMoves:350,trustedCommands:3,runBoundaries:5,quotaFallback:true,canonicalStorageAccess:false};
}
async function native(){
 const {chromium}=await import("playwright"),{readFile}=await import("node:fs/promises"),{createServer}=await import("node:http");
 const read=p=>readFile(new URL(p,import.meta.url),"utf8"),ordinary=await read("./mortifacture-D-R.13-industrial.html"),dev=await read("./test-output/mortifacture-D-R.13-engagement-dev.html");
 const mount="mountConversionOpening(conversionOpening);";
 function expose(html,diagnostic){if(diagnostic)html=html.replace(" function engagementSubmit(state,r,site)"," window.__rec=engagement;function engagementSubmit(state,r,site)");return html.replace(mount,'{const api=conversionOpening,remember=v=>(window.__last=v,v);mountConversionOpening({...api,start:()=>remember(api.start()),load:s=>remember(api.load(s)),submit:(s,r)=>remember(api.submit(s,r)),advanceTo:(s,t)=>remember(api.advanceTo(s,t))});}')}
 const server=createServer((req,res)=>{res.setHeader("Content-Type","text/html");res.end(expose(req.url==="/dev"?dev:ordinary,req.url==="/dev"))});await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port;
 let browser;try{browser=await chromium.launch({headless:true});const ctx=await browser.newContext({viewport:{width:390,height:740},hasTouch:true}),p=await ctx.newPage();await p.goto(url+"/dev");await p.waitForFunction(()=>!!window.__rec);await p.evaluate(()=>{const div=document.createElement("div");div.style="position:fixed;top:0;left:0;z-index:99999;background:white;color:black";div.innerHTML='<label for="engagement-probe">Probe</label><input id="engagement-probe" type="checkbox"><button id="engagement-disabled" disabled>Disabled</button><span id="engagement-blank">Blank</span>';document.body.append(div)});
 await p.locator('label[for="engagement-probe"]').click();await p.locator("#engagement-probe").press("Space");await p.locator("#engagement-blank").tap();await p.locator("#engagement-blank").click({button:"middle"});const box=await p.locator("#engagement-disabled").boundingBox();await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
 const rec=await p.evaluate(()=>window.__rec.snapshot());assert.ok(rec.counts.rawClicks>=2);assert.ok(rec.counts.rawAuxClicks>=1);assert.ok(rec.counts.observedPrimaryPointerStarts>=1);assert.ok(rec.segments.flatMap(s=>s.events).some(e=>e.kind==="raw-input"&&e.event==="keydown"));
 await p.evaluate(()=>window.__rec.flush());const other=await ctx.newPage();await other.goto(url+"/dev");const second=await other.evaluate(()=>window.__rec.snapshot());assert.notEqual(rec.runId,second.runId);
 const release=await ctx.newPage();await release.goto(url+"/ordinary");assert.equal(await release.evaluate(()=>typeof window.__rec),"undefined");assert.equal(await release.locator("#engagement-indicator").count(),0);
 console.log("Native smoke: pointer, label, keyboard, auxiliary, disabled/blank attempts, isolated tabs and release exclusion.",rec.counts);
 // Paired clocks and identical real paid commands; no mock engine.
 function clock({save}){let now=0,id=0;const callbacks=new Map();Object.defineProperty(performance,"now",{value:()=>now});window.setInterval=(f,ms,...args)=>(callbacks.set(++id,()=>f(...args)),id);window.clearInterval=k=>callbacks.delete(k);window.__tick=ms=>{now+=ms;for(const f of callbacks.values())f()};if(save)localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save,ui:{}}))}
 async function paired(save=null,realTime=false){const pages=[];for(const path of ["/ordinary","/dev"]){const c=await browser.newContext({viewport:{width:390,height:740},hasTouch:true});if(!realTime)await c.addInitScript(clock,{save});else if(save)await c.addInitScript(save=>localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save,ui:{}})),save);const page=await c.newPage();await page.goto(url+path);pages.push(page)}return pages}
 const pair=await paired();for(const page of pair){await page.locator("#mw-quick-draw").tap();await page.evaluate(()=>window.__tick(2000));await page.locator("#stop").click()}
 assert.deepEqual(await pair[0].evaluate(()=>window.__last),await pair[1].evaluate(()=>window.__last));
 const diagnostic=pair[1],before=await diagnostic.evaluate(()=>window.__rec.snapshot());assert.ok(before.counts.acceptedEffective>=2);
 await diagnostic.locator("#menu-open").click();diagnostic.once("dialog",d=>d.dismiss());await diagnostic.locator("#new").click();assert.equal((await diagnostic.evaluate(()=>window.__rec.snapshot())).runId,before.runId);
 diagnostic.once("dialog",d=>d.accept());await diagnostic.locator("#new").click();const restarted=await diagnostic.evaluate(()=>window.__rec.snapshot());assert.notEqual(restarted.runId,before.runId);assert.ok((await diagnostic.evaluate(id=>window.__rec.snapshot(id),before.runId)).segments.flatMap(s=>s.events).some(e=>e.kind==="native-confirm"&&e.accepted===false));
 let v=api.submit(api.start(),{type:"protectLichCommitment"});function paid(op){const q=api.status(v,op);assert.ok(q.ready,op);v=api.advanceTo(api.submit(v,{type:"invoke",op}),v.now+q.duration)}
 for(const op of ["draw","recover","draw","embody"])paid(op);
 for(let i=0;i<800&&api.workerStatus(v,"collector").total<52;i++){if(api.status(v,"animate").ready)paid("animate");else{const a=api.available(v);paid(a.mana<4?"draw":a.remains<3?"recover":"draw")}}
 assert.equal(api.workerStatus(v,"collector").total,52);const save=api.save(v);
 await diagnostic.locator("#menu-open").click();await diagnostic.locator("#load").setInputFiles({name:"private-fixture.json",mimeType:"application/json",buffer:Buffer.from(save)});await diagnostic.getByText("Save restored.",{exact:true}).waitFor();const imported=await diagnostic.evaluate(()=>window.__rec.snapshot());assert.notEqual(imported.runId,restarted.runId);assert.ok(!JSON.stringify(imported).includes("private-fixture.json"));
 const heavy=await paired(save,true),times=[];
 for(const page of heavy){const start=Date.now();for(let i=0;i<60;i++){await page.locator('[data-tool="workers"]').tap();await page.locator('[data-tool="lich"]').tap()}times.push(Date.now()-start)}
 assert.equal(api.workerStatus(await heavy[1].evaluate(()=>window.__last),"collector").total,52);
 console.log("52 paid workers, 120 navigation taps per variant; elapsed milliseconds (ordinary/dev, observational only):",times);
 console.log("Matched canonical state, confirmation and explicit import/new boundaries checked.");
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
}
console.log(await runAdapterTests());if(process.argv.includes("--browser"))await native();
