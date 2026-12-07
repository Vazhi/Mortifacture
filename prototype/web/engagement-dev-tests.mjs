import assert from "node:assert/strict";
import {createEngagementRecorder,closedRunManifest,matchesClosedRunManifest,obsoleteBuild,discardableObsoleteRun} from "./engagement-dev.mjs";
import {conversionOpening as api} from "../conversion-opening.mjs";

function adapterHarness(){
 const metas=new Map(),chunks=new Map(),claims=new Map();let denied=false,readDenied=false,cleanupDenied=false,inventoryDenied=false,serial=0;
 const clone=v=>JSON.parse(JSON.stringify(v));
 const store={ready:Promise.resolve(),async write(m,rows){if(denied)throw Error("quota");metas.set(m.id,clone(m));if(rows.length)chunks.set(m.id+":"+rows[0].seq,clone(rows))},async segments(id){return [...metas.values()].filter(x=>x.runId===id).map(clone)},async chunks(id){return [...chunks].filter(([k])=>k.startsWith(id+":")).map(([k,events])=>({events:clone(events)}))},async claim(p,s){if(!metas.has(p.segmentId)||claims.has(p.segmentId))return false;claims.set(p.segmentId,s);return true},async recentRuns(){return [...new Map([...metas.values()].map(s=>[s.runId,{id:s.runId,updatedAt:s.epoch,build:s.build}])).values()]},async readRun(id,budget){if(readDenied)throw Error("read denied");const rows=await this.segments(id),links=[];for(const s of rows){budget?.take(s,0,1);const cs=await this.chunks(s.id);for(const c of cs)budget?.take(c,c.events.length,0,1);s.events=cs.flatMap(c=>c.events).sort((a,b)=>a.seq-b.seq);if(claims.has(s.id)){const link={id:s.id,successor:claims.get(s.id)};budget?.take(link);links.push(link)}}return {rows,claims:links}},async versionInventory(limit=1024){if(inventoryDenied)throw Error("inventory denied");const rows=await this.recentRuns();return {rows:rows.slice(0,limit),truncated:rows.length>limit}},async discardObsoleteRun(id,build,predecessors){if(cleanupDenied)throw Error("cleanup denied");const {rows,claims:links}=await this.readRun(id);if(!discardableObsoleteRun(id,rows,links,build,predecessors))return false;for(const s of rows){metas.delete(s.id);claims.delete(s.id);for(const k of chunks.keys())if(k.startsWith(s.id+":"))chunks.delete(k)}return true},async clearClosedRun(id,expected){const {rows,claims:links}=await this.readRun(id);if(!matchesClosedRunManifest(id,rows,links,expected))return false;for(const s of rows){metas.delete(s.id);claims.delete(s.id);for(const k of chunks.keys())if(k.startsWith(s.id+":"))chunks.delete(k)}return true}};
 function page(tab=new Map(),navigation="navigate",build={digest:"adapter",w1:"test"},predecessorDigests=[]){
  let now=0,ctx={view:"opening",inspection:"",settings:"",feedback:""};const listeners=new Map(),windows=new Map(),add=(map,k,fn)=>map.set(k,[...(map.get(k)??[]),fn]),node={nodeType:1,tagName:"BUTTON",id:"draw",dataset:{op:"draw"},closest(){return this},getAttribute(){return null}},document={addEventListener:(k,f)=>add(listeners,k,f),visibilityState:"visible",hasFocus:()=>true},window={addEventListener:(k,f)=>add(windows,k,f),setInterval(){},setTimeout(){}};
  const env={document,window,Date:{now:()=>++serial},performance:{now:()=>now,getEntriesByType:()=>[{type:navigation}]},crypto:{randomUUID:()=>("test-"+(++serial))},sessionStorage:{getItem:k=>tab.get(k)??null,setItem:(k,v)=>tab.set(k,v)},get localStorage(){throw Error("Recorder accessed canonical storage")}};
  const rec=createEngagementRecorder(()=>ctx,build,env,{store,predecessorDigests,observe:()=>ctx,fingerprint:async save=>"mock-"+save});
  function emit(type,props={},fn){now+=10;const e={type,isTrusted:true,target:node,...props};for(const f of listeners.get(type)??[])f(e);if(fn)return rec.handle(e,"test:"+type,fn);return e}
  async function drain(){for(let i=0;i<12;i++)await rec.flush()}
  return {rec,emit,drain,tab,node,setContext:x=>ctx={...ctx,...x},hide:()=>{for(const f of windows.get("pagehide")??[])f({persisted:false})}};
 }
 return {page,store,metas,chunks,claims,deny:x=>denied=x,denyRead:x=>readDenied=x,denyCleanup:x=>cleanupDenied=x,denyInventory:x=>inventoryDenied=x};
}
export async function runAdapterTests(){
 const {page,deny}=adapterHarness();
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
 assert.equal(await b.rec.clearPrior(run),false);assert.equal(b.rec.exportedRun(await b.rec.snapshot(run)),true);assert.equal(await b.rec.clearPrior(run),true);assert.equal((await b.rec.snapshot(run)).segments.length,0);
 const open=page();await open.rec.startupReady("fresh-start");open.rec.canonicalSave("open-save");await open.drain();const crash=page(open.tab,"reload");await crash.rec.startupReady("autosave-continuation","open-save");const unclean=await crash.rec.snapshot();assert.ok(unclean.segments.some(s=>s.completeness==="unknown-open-or-unclean-tail"));
 deny(true);const bad=page();await bad.rec.startupReady("fresh-start");bad.emit("click",{detail:0});await bad.drain();const fallback=await bad.rec.snapshot();assert.equal(fallback.storageStatus,"memory-or-partial");assert.equal(fallback.counts.rawClicks,1);assert.ok(fallback.warnings.length);
 return {adapter:"mock DOM and storage + actual engine Draw",retainedMoves:350,trustedCommands:3,runBoundaries:5,quotaFallback:true,canonicalStorageAccess:false};
}
export async function runEvidenceTests(){
 const {page,store,metas,chunks,claims,denyRead}=adapterHarness();
 let v=api.submit(api.start(),{type:"protectLichCommitment"});const canonical=api.save(v);
 const a=page();await a.rec.startupReady("fresh-start");a.emit("click",{detail:0});await a.drain();
 const live=await a.rec.snapshot(),id=live.runId;assert.equal(live.deletionManifest,null);assert.equal(a.rec.exportedRun(live),false);
 a.emit("click",{detail:0});a.emit("click",{detail:0});a.rec.beginBoundary("new");await a.drain();
 const closed=await a.rec.snapshot(id);assert.ok(closed.segments[0].endSeq>live.segments[0].events.length);
 assert.equal(a.rec.exportedRun(live),false,"Live export stays ineligible after closure");assert.equal(await a.rec.clearPrior(id),false);assert.deepEqual((await a.rec.snapshot(id)).segments[0].events,closed.segments[0].events);
 const unrelated=page();await unrelated.rec.startupReady("fresh-start");await unrelated.drain();const other=await unrelated.rec.snapshot();
 assert.equal(a.rec.exportedRun(closed),true);const old=closed.segments[0],lateId="late-successor";
 const late={...old,id:lateId,parent:{runId:id,segmentId:old.id,verified:true},boundary:"reload-continuation",endSeq:2,lastDurableSeq:2,lastObservedSeq:2,endReason:"pagehide"};
 assert.equal(await store.claim({segmentId:old.id,runId:id,build:old.build},lateId),true);
 const missing=await a.rec.snapshot(id);assert.equal(missing.runCoverage.status,"known-gap");assert.deepEqual(missing.runCoverage.gaps,[{kind:"missing-claimed-successor",predecessor:old.id,successor:lateId}]);assert.equal(missing.deletionManifest,null);
 assert.equal(await a.rec.clearPrior(id),false);assert.equal((await a.rec.snapshot(id)).segments.length,1);
 const lateEvents=[{seq:1,kind:"segment-start"},{seq:2,kind:"segment-end",reason:"pagehide"}];await store.write(late,lateEvents);
 assert.equal(await store.clearClosedRun(id,closed.deletionManifest),false);
 const expanded=await a.rec.snapshot(id);assert.equal(expanded.segments.length,2);assert.equal(expanded.runCoverage.gaps.length,0);assert.ok(expanded.deletionManifest);
 assert.equal(a.rec.exportedRun(expanded),true);
 const chunkKey=lateId+":1",savedChunk=chunks.get(chunkKey);chunks.delete(chunkKey);
 assert.equal(await a.rec.clearPrior(id),false);const partial=await a.rec.snapshot(id);assert.equal(partial.deletionManifest,null);assert.equal(a.rec.exportedRun(partial),false);
 chunks.set(chunkKey,savedChunk);denyRead(true);const unread=await a.rec.snapshot(id);assert.equal(unread.storageStatus,"read-failed");assert.equal(unread.deletionManifest,null);assert.equal(a.rec.exportedRun(unread),false);denyRead(false);
 const fresh=await a.rec.snapshot(id);assert.equal(a.rec.exportedRun(fresh),true);assert.equal(a.rec.confirm(()=>false),false);assert.equal((await a.rec.snapshot(id)).segments.length,2);
 assert.equal(a.rec.confirm(()=>true),true);assert.equal(await a.rec.clearPrior(id),true);assert.equal((await a.rec.snapshot(id)).segments.length,0);
 assert.equal(await a.rec.clearPrior((await a.rec.snapshot()).runId),false);assert.deepEqual((await unrelated.rec.snapshot()).segments.map(s=>s.events),other.segments.map(s=>s.events));
 assert.equal(api.save(v),canonical);
 return {evidence:"actual recorder with mock persistence and shared manifest gate",liveCut:live.segments[0].events.length,closedCut:closed.segments[0].endSeq,staleLiveRejected:true,missingSuccessorDisclosed:true,staleClosedRejected:true,missingChunkRejected:true,readFailureRejected:true,freshConfirmedClear:true,canonicalAndOtherRunUnchanged:true};
}
// Focused delivered-event attribution; adapter dispatches are not native browser events.
export async function runPortTests(){
 const {page}=adapterHarness(),a=page();let v=api.submit(api.start(),{type:"protectLichCommitment"});await a.rec.startupReady("fresh-start");
 const command=r=>{const n=api.submit(v,r);a.rec.command(r,true,v,n,"player");v=n};
 const click=(detail,fn,pointerId)=>a.emit("click",{detail,pointerId},fn);
 a.emit("pointerdown",{pointerId:1,pointerType:"mouse",isPrimary:true,button:0});
 a.emit("keydown",{key:"Enter"},()=>{});click(0,()=>command({type:"suspendWorkers",value:true}),1);
 a.emit("pointerup",{pointerId:1,pointerType:"mouse"},()=>a.rec.note("blocked",{reason:"stale-terms"}));
 click(1,()=>a.rec.note("blocked",{reason:"stale-terms"}),1);
 a.emit("pointerdown",{pointerId:1,pointerType:"mouse",isPrimary:true,button:0});a.emit("pointerup",{pointerId:1,pointerType:"mouse"});click(1,()=>command({type:"suspendWorkers",value:false}),1);
 a.emit("keydown",{key:" "});for(let i=0;i<150;i++)a.emit("pointermove",{pointerId:1});a.emit("keydown",{key:" ",repeat:true});a.emit("keyup",{key:" "},()=>{});
 click(0,()=>command({type:"select",op:"draw"}),1);
 a.emit("keydown",{key:" "});a.emit("focusout",{},()=>a.rec.note("keyboard-hold-canceled",{reason:"cancelled"}));a.emit("keyup",{key:" "},()=>a.rec.note("keyboard-release-suppressed",{reason:"cancelled"}));
 click(0,()=>{});
 a.emit("pointerdown",{pointerId:2,pointerType:"touch",isPrimary:true});a.emit("pointercancel",{pointerId:2,pointerType:"touch"},()=>{});
 await a.drain();const result=await a.rec.snapshot(),rows=result.segments.flatMap(s=>s.events),raw=rows.filter(e=>e.kind==="raw-input"),commands=rows.filter(e=>e.kind==="command"),lookup=ref=>raw.find(e=>e.seq===ref?.seq);
 assert.equal(result.counts.trustedCommands,3);assert.equal(result.counts.acceptedEffective,3);assert.equal(result.counts.pointerCancels,1);assert.equal(result.counts.rawClicks,5);
 assert.equal(commands.length,3);assert.ok(commands.every(e=>e.originKind==="trusted-sync-handler"&&e.journalDelta.length===1));
 assert.equal(lookup(commands[0].eventRef).activation,"nonpointer-key-candidate");assert.equal(lookup(lookup(commands[0].eventRef).parentActivation).key,"Enter");
 assert.equal(lookup(commands[1].eventRef).activation,"pointer-sequence-associated");
 const space=lookup(commands[2].eventRef);assert.equal(space.activation,"nonpointer-key-candidate");assert.equal(lookup(space.parentActivation).event,"keyup");assert.equal(lookup(space.parentActivation).key," ");
 assert.equal(raw.filter(e=>e.event==="click").at(-1).activation,"nonpointer-ambiguous");assert.equal(rows.filter(e=>e.kind==="blocked").length,2);assert.equal(rows.filter(e=>e.kind==="keyboard-release-suppressed").length,1);
 assert.equal(v.suspendAll,false);assert.equal(v.selected,"draw");
 return {port:"adapted delivered-event attribution, actual engine commands",trustedCommands:3,staleReleaseCommands:0,canceledReleaseCommands:0,pointerCancels:1};
}
export async function runUnifiedTests(){
 const {page,store,metas,chunks,claims,denyRead}=adapterHarness(),a=page();await a.rec.startupReady("fresh-start");a.emit("click",{detail:0});await a.drain();
 const first=await a.rec.snapshotForExport();assert.equal(first.counts.rawClicks,1);assert.equal(first.deletionManifest,null);
 const boundary=a.rec.beginBoundary("new");a.rec.endBoundary(boundary,true);await a.drain();
 const old=await a.rec.snapshot(first.runId);assert.ok(old.deletionManifest);assert.equal(await a.rec.clearPrior(first.runId),false);
 a.emit("click",{detail:0});await a.drain();const current=await a.rec.snapshotForExport();assert.notEqual(current.runId,first.runId);assert.ok(current.segments.every(s=>s.runId===current.runId));assert.equal(current.counts.rawClicks,1);assert.equal(current.deletionManifest,null);
 assert.equal(a.rec.exportedRun(first),false);assert.equal(await a.rec.clearPrior(first.runId),false);
 const saved=store.readRun;let reads=[];store.readRun=async function(id,budget){reads.push(id);return saved.call(this,id,budget)};
 const cut=await a.rec.snapshotForExport();assert.deepEqual(reads,[current.runId]);assert.equal(cut.runId,current.runId);
 denyRead(true);const failed=await a.rec.snapshotForExport();assert.equal(failed.storageStatus,"read-failed");assert.ok(failed.readFailure);assert.equal(failed.deletionManifest,null);denyRead(false);
 const limited=await a.rec.snapshotForExport({segments:4096,chunks:8192,events:0,characters:64000000,readMs:10000});assert.ok(limited.readFailure);assert.equal(limited.deletionManifest,null);
 // Block durable I/O, change session, then deliver the old cut: no later run can enter the file.
 let release;const blocked=new Promise(r=>release=r);store.readRun=async function(id,budget){await blocked;return saved.call(this,id,budget)};
 const pending=a.rec.snapshotForExport();await Promise.resolve();const later=a.rec.beginBoundary("new");a.rec.endBoundary(later,true);await a.drain();release();const atCut=await pending;assert.equal(atCut.runId,current.runId);assert.equal(atCut.deletionManifest,null);assert.ok(atCut.segments.every(s=>s.runId===current.runId));assert.ok(atCut.segments.find(s=>s.id===atCut.exportCut.segmentId).events.every(e=>e.seq<=atCut.exportCut.seq));store.readRun=saved;
 assert.deepEqual((await a.rec.snapshot(first.runId)).segments,old.segments);
 return {unified:"current cut only; prior retained, no receipt, read failure, bound, session race",passed:true};
}
export async function runVersionTests(){
 const {page,store,metas,chunks,claims,denyCleanup,denyInventory}=adapterHarness();
 const older={digest:"old",w1:"test",historyVersion:1},build={digest:"current",w1:"test",historyVersion:2},future={digest:"future",w1:"test",historyVersion:3};
 const old=page(new Map(),"navigate",older),active=page(new Map(),"navigate",older),newer=page(new Map(),"navigate",future);
 for(const p of [old,active,newer]){await p.rec.startupReady("fresh-start");await p.drain()}
 const obsolete=await old.rec.snapshot(),live=await active.rec.snapshot(),later=await newer.rec.snapshot();old.hide();await old.drain();newer.hide();await newer.drain();
 const blocked=page(new Map(),"navigate",older);await blocked.rec.startupReady("fresh-start");await blocked.drain();const b=await blocked.rec.snapshot();blocked.hide();await blocked.drain();claims.set(b.segments[0].id,"missing-successor");
 const a=page(new Map(),"navigate",build);const paid=api.advanceTo(api.submit(api.submit(api.start(),{type:"protectLichCommitment"}),{type:"select",op:"draw"}),2000),inherited=api.save(paid);await a.rec.startupReady("autosave-continuation",inherited,inherited);await a.drain();
 const initial=await a.rec.snapshot();assert.equal(initial.segments.flatMap(s=>s.events).find(e=>e.kind==="attempt-baseline").canonicalSave,inherited);
 const clean=await a.rec.cleanupObsolete();assert.deepEqual(clean.discarded,[obsolete.runId]);assert.ok(clean.retained.some(x=>x.runId===live.runId));assert.ok(clean.retained.some(x=>x.runId===later.runId));assert.ok(clean.retained.some(x=>x.runId===b.runId));assert.equal((await store.readRun(obsolete.runId)).rows.length,0);assert.ok(obsolete.segments.every(s=>!metas.has(s.id)&&!claims.has(s.id)&&![...chunks.keys()].some(k=>k.startsWith(s.id+":"))));
 assert.ok((await store.readRun(live.runId)).rows.length);assert.ok((await store.readRun(later.runId)).rows.length);assert.ok((await store.readRun(b.runId)).rows.length);
 a.emit("click",{detail:0});const boundary=a.rec.beginBoundary("new",null,inherited);a.rec.endBoundary(boundary,true,{canonicalSaved:true},api.save(api.start()));await a.drain();a.emit("click",{detail:0});await a.drain();
 const fresh=await a.rec.snapshotVersionForExport();assert.equal(fresh.counts.rawClicks,1);assert.equal(fresh.versionHistory.attempts.length,1);const prior=fresh.versionHistory.attempts[0];assert.equal(prior.runId,initial.runId);assert.equal(prior.counts.rawClicks,1);assert.equal(prior.deletionManifest,null);assert.equal(prior.segments.flatMap(s=>s.events).find(e=>e.kind==="attempt-final").canonicalSave,inherited);assert.ok(fresh.segments.flatMap(s=>s.events).some(e=>e.kind==="attempt-baseline"));assert.equal(fresh.versionHistory.cleanup.discarded[0],obsolete.runId);
 const imp=a.rec.beginBoundary("import",null,api.save(api.start()));a.rec.endBoundary(imp,true,{canonicalSaved:true},inherited);await a.drain();const third=await a.rec.snapshotVersionForExport();assert.equal(third.versionHistory.attempts.length,2);assert.ok(third.versionHistory.attempts.every(r=>r.segments.every(s=>s.build.digest===build.digest)));
 denyInventory(true);const omitted=await a.rec.snapshotVersionForExport();assert.equal(omitted.versionHistory.inventoryStatus,"read-failed");assert.equal(omitted.versionHistory.unknownOmissionsPossible,true);denyInventory(false);
 const failPage=page(new Map(),"navigate",{digest:"next",w1:"test",historyVersion:4});await failPage.rec.startupReady("fresh-start");denyCleanup(true);const denied=await failPage.rec.cleanupObsolete();denyCleanup(false);assert.ok(denied.retained.some(x=>x.reason==="cleanup-failed"));assert.ok((await store.readRun(later.runId)).rows.length);
 assert.equal(obsoleteBuild(build,older),false);assert.equal(obsoleteBuild({digest:"unknown"},build),false);assert.equal(obsoleteBuild({digest:"legacy"},build,["legacy"]),true);
 const single=(await store.readRun(later.runId)).rows[0];assert.equal(discardableObsoleteRun(later.runId,[{...single,endReason:"bfcache"}],[],{historyVersion:4,digest:"next"}),false);
 return {version:"separate attempt counts/baselines; obsolete closed only; active, unresolved, newer and failed cleanup retained",passed:true};
}
function w2InquirySave(){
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
export async function runW2AdapterTests(){
 const {page}=adapterHarness(),a=page(),seed=api.load(w2InquirySave()),op="trialTransmutationThermal";
 const start=api.submit(seed,{type:"project",op}),settled=api.advanceTo(start,start.now+12000);
 assert.equal(settled.activeTraits.imprintRefine,"Thermal");
 await a.rec.startupReady("autosave-continuation",api.save(seed),api.save(seed));
 const modal={nodeType:1,id:"milestone",tagName:"DIALOG",dataset:{},closest(){return this},getAttribute(){return null}};
 const step={nodeType:1,tagName:"BUTTON",id:"",dataset:{conductionParticipantStep:"-1",conductionFirst:"3",conductionId:"8",conductionCount:"2"},closest(){return this},getAttribute(){return null}};
 const quantity={nodeType:1,tagName:"INPUT",type:"number",value:"1",dataset:{trialOp:"trialConductionThermal",trialFirst:"3",trialId:"8",trialCount:"2"},matches:s=>s==="input,select",closest(){return this},getAttribute(){return null}};
 a.emit("click",{target:modal,detail:1},()=>a.setContext({inspection:"closed"}));
 a.emit("click",{target:modal,detail:1},()=>{});
 a.emit("click",{target:step,detail:1},()=>a.setContext({settings:"quantity0"}));
 a.emit("input",{target:quantity},()=>a.setContext({settings:"quantity1"}));
 a.emit("click",{detail:0},()=>a.rec.command({type:"project",op},true,seed,start,"player"));
 a.emit("keyup",{key:" "},()=>a.rec.note("blocked",{reason:"stale-terms"}));
 await a.drain();
 const record=await a.rec.snapshotVersionForExport(),rows=record.segments.flatMap(s=>s.events),raw=rows.filter(e=>e.kind==="raw-input");
 assert.equal(record.counts.trustedCommands,1);
 assert.ok(raw.some(e=>e.target.action?.data?.conductionParticipantStep==="-1"&&e.target.action.data.conductionId==="8"&&e.target.action.data.conductionFirst==="3"&&e.target.action.data.conductionCount==="2"));
 assert.ok(raw.some(e=>e.event==="input"&&e.field.value.known&&e.field.value.value===1));
 assert.ok(rows.some(e=>e.outcomes?.includes("inspection")));
 assert.ok(rows.some(e=>e.outcomes?.includes("no-observed-effect")));
 assert.ok(rows.some(e=>e.outcomes?.includes("ui-setting-changed")));
 assert.ok(rows.some(e=>e.kind==="blocked"));
 assert.equal(rows.find(e=>e.kind==="attempt-baseline").canonicalSave,api.save(seed));
 assert.equal(record.deletionManifest,null);
 return {w2Adapter:"actual paid Transmutation fixture; delivered-event adapter for modal, allocation descriptors, blocked and no-effect distinction",passed:true};
}
async function native(portOnly=false,unifiedOnly=false,controlsOnly=false){
 const {chromium}=await import("playwright"),{readFile}=await import("node:fs/promises"),{createServer}=await import("node:http");
 const read=p=>readFile(new URL(p,import.meta.url),"utf8"),ordinary=await read("./mortifacture-D-R.13-industrial.html"),dev=await read("./test-output/mortifacture-D-R.13-engagement-dev.html");
 const mount="mountConversionOpening(conversionOpening);";
 function expose(html,diagnostic){if(diagnostic)html=html.replace(" function engagementSubmit(state,r,site)"," window.__rec=engagement;function engagementSubmit(state,r,site)");return html.replace(mount,'{const api=conversionOpening,remember=v=>(window.__last=v,v);mountConversionOpening({...api,start:()=>remember(api.start()),load:s=>remember(api.load(s)),submit:(s,r)=>remember(api.submit(s,r)),advanceTo:(s,t)=>remember(api.advanceTo(s,t))});}')}
 const server=createServer((req,res)=>{res.setHeader("Content-Type","text/html");res.end(expose(req.url==="/dev"?dev:ordinary,req.url==="/dev"))});await new Promise(r=>server.listen(0,"127.0.0.1",r));const url="http://127.0.0.1:"+server.address().port;
 let browser;try{browser=await chromium.launch({headless:true});if(controlsOnly){await w2ConductionGate();return}const ctx=await browser.newContext({viewport:{width:390,height:740},hasTouch:true}),p=await ctx.newPage();await p.goto(url+"/dev");await p.waitForFunction(()=>!!window.__rec);await p.evaluate(()=>{const div=document.createElement("div");div.style="position:fixed;top:0;left:0;z-index:99999;background:white;color:black";div.innerHTML='<label for="engagement-probe">Probe</label><input id="engagement-probe" type="checkbox"><button id="engagement-disabled" disabled>Disabled</button><span id="engagement-blank">Blank</span>';document.body.append(div)});
 await p.locator('label[for="engagement-probe"]').click();await p.locator("#engagement-probe").press("Space");await p.locator("#engagement-blank").tap();await p.locator("#engagement-blank").click({button:"middle"});const box=await p.locator("#engagement-disabled").boundingBox();await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
 const rec=await p.evaluate(()=>window.__rec.snapshot());assert.ok(rec.counts.rawClicks>=2);assert.ok(rec.counts.rawAuxClicks>=1);assert.ok(rec.counts.observedPrimaryPointerStarts>=1);assert.ok(rec.segments.flatMap(s=>s.events).some(e=>e.kind==="raw-input"&&e.event==="keydown"));
 await p.evaluate(()=>window.__rec.flush());const other=await ctx.newPage();await other.goto(url+"/dev");const second=await other.evaluate(()=>window.__rec.snapshot());assert.notEqual(rec.runId,second.runId);
 const release=await ctx.newPage();await release.goto(url+"/ordinary");assert.equal(await release.evaluate(()=>typeof window.__rec),"undefined");assert.equal(await release.locator("#engagement-indicator").count(),0);
 console.log("Native smoke: pointer, label, keyboard, auxiliary, disabled/blank attempts, isolated tabs and release exclusion.",rec.counts);
 // Paired clocks and identical real paid commands; no mock engine.
 function clock({save,ui={}}){let now=0,id=0;const callbacks=new Map();Object.defineProperty(performance,"now",{value:()=>now});window.setInterval=(f,ms,...args)=>(callbacks.set(++id,()=>f(...args)),id);window.clearInterval=k=>callbacks.delete(k);window.__tick=ms=>{now+=ms;for(const f of callbacks.values())f()};if(save)localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save,ui}))}
 async function paired(save=null,realTime=false,ui={}){const pages=[];for(const path of ["/ordinary","/dev"]){const c=await browser.newContext({viewport:{width:390,height:740},hasTouch:true});if(!realTime)await c.addInitScript(clock,{save,ui});else if(save)await c.addInitScript(save=>localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save,ui:{}})),save);const page=await c.newPage();await page.goto(url+path);pages.push(page)}return pages}

 // Use the accepted W2 Workshop's single contextual Draw action, not the removed quick strip button.
 async function paidDrawAndStop(page){
  const draw=page.locator('#mw-content [data-admit][data-op="draw"]:visible'),stop=page.locator("#stop");
  assert.equal(await draw.count(),1,"Expected one visible contextual Draw in W2");
  assert.ok(await draw.isEnabled(),"Contextual Draw must be actionable");
  const before=await page.evaluate(()=>window.__last);
  await draw.tap();
  assert.equal((await page.evaluate(()=>window.__last)).selected,"draw");
  await page.evaluate(()=>window.__tick(2000));
  await stop.tap();
  const after=await page.evaluate(()=>window.__last),expected=api.submit(api.advanceTo(api.submit(before,{type:"select",op:"draw"}),before.now+2000),{type:"stop"});
  assert.equal(api.save(after),api.save(expected),"Real Draw/Stop must match canonical replay");
 }
 if(!unifiedOnly){
 // Exact paid W1 opening, followed by real paired native mixed input and cancellation.
 let seed=api.submit(api.start(),{type:"protectLichCommitment"});
 for(const [op,dt,type,stop] of [["draw",2000,"select",true],["recover",1500,"select",true],["draw",4000,"select",true],["embody",5000,"invoke",false],["draw",4000,"select",true],["recover",3000,"select",true],["animate",3000,"select",false]]){seed=api.advanceTo(api.submit(seed,{type,op}),seed.now+dt);if(stop)seed=api.submit(seed,{type:"stop"})}
 assert.equal(api.workerStatus(seed,"collector").total,1);assert.equal(seed.selected,null);
 const lifecyclePair=await paired(api.save(seed)),readCanonical=page=>page.evaluate(()=>({state:window.__last,save:localStorage.getItem("mortifacture-conversion-69")}));
 for(const page of lifecyclePair){
  const toggle=page.locator("#suspend-all"),stop=page.locator("#stop"),draw=page.locator('#mw-content [data-admit][data-op="draw"]');
  const initial=await readCanonical(page);await toggle.focus();const box=await toggle.boundingBox();assert.ok(box);
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await toggle.press("Enter");const changed=await readCanonical(page);
  assert.equal(changed.state.suspendAll,!initial.state.suspendAll);assert.equal(changed.state.journal.length,initial.state.journal.length+1);
  await page.mouse.up();assert.deepEqual(await readCanonical(page),changed);assert.match(await page.locator("#mw-feedback").innerText(),/No command sent/);
  await toggle.click();assert.equal((await readCanonical(page)).state.suspendAll,initial.state.suspendAll);
  await draw.click();await stop.focus();await page.keyboard.down("Space");await page.locator("#menu-open").focus();const canceled=await readCanonical(page);await page.keyboard.up("Space");assert.deepEqual(await readCanonical(page),canceled);
  await stop.focus();await page.keyboard.down("Space");const held=await readCanonical(page),oldJob=api.lichJob(held.state);assert.ok(oldJob);
  await page.evaluate(()=>window.__tick(2000));const settled=await readCanonical(page);assert.notEqual(api.lichJob(settled.state).id,oldJob.id);assert.equal(settled.state.journal.length,held.state.journal.length);
  await page.keyboard.up("Space");assert.deepEqual(await readCanonical(page),settled);assert.match(await page.locator("#mw-feedback").innerText(),/No command sent/);
  await stop.focus();await page.keyboard.press("Space");assert.equal((await readCanonical(page)).state.selected,null);
  await draw.click();const b=await stop.boundingBox();assert.ok(b);const c=await page.context().newCDPSession(page);
  await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]});const touch=await readCanonical(page);
  await c.send("Input.dispatchTouchEvent",{type:"touchCancel",touchPoints:[]});assert.deepEqual(await readCanonical(page),touch);await c.detach();
  await stop.tap();const done=await readCanonical(page);assert.equal(done.state.selected,null);assert.equal(done.state.journal.length,initial.state.journal.length+6);
 }
 assert.deepEqual(await readCanonical(lifecyclePair[0]),await readCanonical(lifecyclePair[1]),"Paired canonical state and autosave");
 const lifecycle=await lifecyclePair[1].evaluate(()=>window.__rec.snapshot()),rows=lifecycle.segments.flatMap(s=>s.events);
 const byRef=ref=>lifecycle.segments.find(s=>s.id===ref?.segmentId)?.events.find(e=>e.seq===ref?.seq);
 const commands=rows.filter(e=>e.kind==="command"&&e.site==="player");
 assert.equal(commands.length,6);assert.equal(lifecycle.counts.trustedCommands,6);assert.equal(lifecycle.counts.acceptedEffective,6);
 assert.deepEqual(commands.map(e=>e.request.type),["suspendWorkers","suspendWorkers","select","stop","select","stop"]);
 assert.ok(commands.every(e=>e.originKind==="trusted-sync-handler"&&e.journalDelta.length===1&&byRef(e.eventRef)?.event==="click"));
 assert.equal(byRef(commands[0].eventRef).activation,"nonpointer-key-candidate");assert.equal(byRef(byRef(commands[0].eventRef).parentActivation).key,"Enter");
 assert.equal(byRef(commands[1].eventRef).activation,"pointer-sequence-associated");
 const space=byRef(commands[3].eventRef);assert.equal(space.activation,"nonpointer-key-candidate");assert.equal(byRef(space.parentActivation).event,"keyup");assert.equal(byRef(space.parentActivation).key," ");
 assert.ok(rows.some(e=>e.kind==="keyboard-release-suppressed"));assert.ok(rows.some(e=>e.kind==="raw-input"&&e.event==="pointercancel"));assert.equal(lifecycle.counts.pointerCancels,1);
 const blocked=rows.filter(e=>e.kind==="blocked");assert.ok(blocked.some(e=>byRef(byRef(e.origin)?.eventRef)?.event==="click"&&byRef(byRef(e.origin)?.eventRef)?.detail===1));assert.ok(blocked.some(e=>byRef(byRef(e.origin)?.eventRef)?.event==="click"&&byRef(byRef(e.origin)?.eventRef)?.detail===0));
 console.log("Port native gate: six exact trusted commands; stale mixed input and Space, suppressed release and real touch cancel; paired canonical state/save equality.");
 for(const page of lifecyclePair)await page.context().close();

 // Offline file-origin observation-only copy; actual reload/claim, injected write denial.
 const {writeFile}=await import("node:fs/promises"),file=new URL("./test-output/engagement-native-file-probe.html",import.meta.url);await writeFile(file,expose(dev,true));
 const fileContext=await browser.newContext({viewport:{width:390,height:740},hasTouch:true});await fileContext.addInitScript(clock,{save:null});const filePage=await fileContext.newPage();await filePage.goto(file.href);
 await paidDrawAndStop(filePage);
 await filePage.waitForFunction(()=>!!JSON.parse(sessionStorage.getItem("mortifacture-engagement-dev-v2:tab")||"null")?.saveWitness,null,{timeout:5000});
 await filePage.evaluate(async()=>{for(let i=0;i<12;i++)await window.__rec.flush()});
 const priorFile=await filePage.evaluate(()=>window.__rec.snapshot()),priorCanonical=await readCanonical(filePage);assert.ok(priorFile.segments[0].lastDurableSeq>0);assert.equal(priorFile.storageStatus,"indexeddb-plus-memory-cut");
 await filePage.reload();const resumed=await filePage.evaluate(()=>window.__rec.snapshot());assert.equal(resumed.runId,priorFile.runId,"Same-build file-origin reload with matching save witness");
 assert.ok(resumed.segments.some(s=>s.parent?.segmentId===priorFile.currentSegment&&s.parent?.verified===true));assert.ok(resumed.claims.some(x=>x.id===priorFile.currentSegment&&x.successor===resumed.currentSegment));
 assert.deepEqual(await readCanonical(filePage),priorCanonical);await filePage.evaluate(async()=>{for(let i=0;i<12;i++)await window.__rec.flush()});
 await filePage.evaluate(()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){if(this.transaction.db.name==="mortifacture-engagement-dev-v2")throw new DOMException("Injected diagnostic write denial","QuotaExceededError");return put.apply(this,args)}});
 await paidDrawAndStop(filePage);await filePage.evaluate(()=>window.__rec.flush());
 const partialFile=await filePage.evaluate(()=>window.__rec.snapshot());assert.equal(partialFile.storageStatus,"memory-or-partial");assert.ok(partialFile.warnings.length);assert.equal(partialFile.deletionManifest,null);assert.ok(partialFile.segments.some(s=>s.lastDurableSeq>0));assert.ok(partialFile.segments.flatMap(s=>s.events).some(e=>e.kind==="command"&&e.site==="player"));
 const finalFile=await readCanonical(filePage);assert.equal(JSON.parse(finalFile.save).save,api.save(finalFile.state));assert.equal(finalFile.state.stock.mana,priorCanonical.state.stock.mana+2);assert.equal(finalFile.state.selected,null);
 console.log("Port file-origin gate: actual matching-witness reload/claim, durable prefix and injected diagnostic write denial; canonical save remains usable.");
 await fileContext.close();

 }
 const pair=await paired();for(const page of pair){await paidDrawAndStop(page)}
 assert.deepEqual(await pair[0].evaluate(()=>window.__last),await pair[1].evaluate(()=>window.__last));
 const diagnostic=pair[1],before=await diagnostic.evaluate(()=>window.__rec.snapshot());assert.ok(before.counts.acceptedEffective>=2);
 await diagnostic.locator("#menu-open").click();
 assert.equal(await diagnostic.locator("#engagement-export-run").count(),0);assert.equal(await diagnostic.locator("#engagement-clear-prior").count(),0);
 async function exportedPlaytest(){const canonical=await diagnostic.evaluate(()=>({state:window.__last,save:localStorage.getItem("mortifacture-conversion-69")}));const downloads=[];const collect=d=>downloads.push(d);diagnostic.on("download",collect);try{const pending=diagnostic.waitForEvent("download");await diagnostic.locator("#export").click();const d=await pending;const path=await d.path();assert.ok(path);const record=JSON.parse(await readFile(path,"utf8"));assert.equal(downloads.length,1);assert.deepEqual(record.state,canonical.state);assert.equal(record.final,api.save(canonical.state));assert.deepEqual(await diagnostic.evaluate(()=>({state:window.__last,save:localStorage.getItem("mortifacture-conversion-69")})),canonical);assert.ok(record.engagement);assert.ok(record.technical&&record.inventory&&record.architecture);return record}finally{diagnostic.off("download",collect)}}
 const early=await exportedPlaytest();assert.equal(early.engagement.runId,before.runId);assert.equal(early.engagement.deletionManifest,null);
 diagnostic.once("dialog",d=>d.dismiss());await diagnostic.locator("#new").click();assert.equal((await diagnostic.evaluate(()=>window.__rec.snapshot())).runId,before.runId);
 diagnostic.once("dialog",d=>d.accept());await diagnostic.locator("#new").click();const restarted=await diagnostic.evaluate(()=>window.__rec.snapshot());assert.notEqual(restarted.runId,before.runId);
 await diagnostic.evaluate(async()=>{for(let i=0;i<12;i++)await window.__rec.flush()});
 const prior=await diagnostic.evaluate(id=>window.__rec.snapshot(id),before.runId);assert.ok(prior.deletionManifest);assert.ok(prior.segments.flatMap(s=>s.events).some(e=>e.kind==="native-confirm"&&e.accepted===false));
 await diagnostic.locator("#menu-open").click();
 const fresh=await exportedPlaytest();assert.equal(fresh.engagement.runId,restarted.runId);assert.ok(fresh.engagement.segments.every(s=>s.runId===restarted.runId));assert.equal(fresh.engagement.deletionManifest,null);assert.equal(fresh.engagementHistory,undefined);const earlier=fresh.engagement.versionHistory.attempts.find(r=>r.runId===before.runId);assert.ok(earlier);assert.equal(earlier.deletionManifest,null);assert.ok(earlier.segments.flatMap(s=>s.events).some(e=>e.kind==="attempt-final"));assert.ok(fresh.engagement.segments.flatMap(s=>s.events).some(e=>e.kind==="attempt-baseline"));
 assert.equal(await diagnostic.evaluate(id=>window.__rec.clearPrior(id),before.runId),false);
 // Real cursor read failure injection only, not a physical database failure.
 await diagnostic.evaluate(()=>{const original=IDBIndex.prototype.openCursor;window.__restoreCursor=()=>IDBIndex.prototype.openCursor=original;IDBIndex.prototype.openCursor=function(...args){if(this.objectStore.transaction.db.name==="mortifacture-engagement-dev-v2")throw Error("Injected export read denial");return original.apply(this,args)}});
 const failed=await exportedPlaytest();assert.ok(failed.engagement.readFailure);assert.equal(failed.engagement.deletionManifest,null);
 await diagnostic.evaluate(()=>window.__restoreCursor());
 const limited=await diagnostic.evaluate(()=>window.__rec.snapshotForExport({segments:4096,chunks:8192,events:0,characters:64000000,readMs:10000}));assert.ok(limited.readFailure);assert.equal(limited.deletionManifest,null);
 assert.deepEqual((await diagnostic.evaluate(id=>window.__rec.snapshot(id),before.runId)).segments,prior.segments);
 // Existing exact gate still rejects stale closed manifests and known missing successors.
 const priorSeg=prior.segments[0],successor="native-evidence-"+priorSeg.id;
 await diagnostic.evaluate(async({prior,successor})=>{const store=createEngagementStorage();if(!await store.claim({segmentId:prior.id,runId:prior.runId,build:prior.build},successor))throw Error("Claim not created")},{prior:priorSeg,successor});
 assert.equal(await diagnostic.evaluate(async({id,manifest})=>createEngagementStorage().clearClosedRun(id,manifest),{id:before.runId,manifest:prior.deletionManifest}),false);
 const gap=await diagnostic.evaluate(id=>window.__rec.snapshot(id),before.runId);assert.equal(gap.runCoverage.status,"known-gap");assert.equal(gap.deletionManifest,null);
 await diagnostic.locator('[data-close="session"]').click();
 console.log("Version export native gate: one actual download, current canonical cut, separate same-build attempts and baselines, read denial and bound, stale manifest rejected.");
 // Seed actual IndexedDB with distinct build identities and closure witnesses.
 // These are injected histories, not claims of having run historical artifacts.
 const cleanupContext=await browser.newContext({viewport:{width:390,height:740},hasTouch:true});
 await cleanupContext.addInitScript(clock,{save:early.final});const seedPage=await cleanupContext.newPage();await seedPage.goto(url+"/dev");
 const buildScope=await seedPage.evaluate(async()=>{await window.__rec.cleanupObsolete();return (await window.__rec.snapshot()).build});
 const ids=await seedPage.evaluate(async build=>{const store=createEngagementStorage(),old={digest:"8e613bdadce5835cfd26e5032c2d983c3e15bbe657e7d8064e2892f252cbed13",w1:build.w1,historyVersion:1},future={digest:"native-future",w1:build.w1,historyVersion:build.historyVersion+1},out={};
  for(const [name,b,reason] of [["closed",old,"pagehide"],["active",old,null],["bfcache",old,"bfcache"],["unresolved",old,"pagehide"],["future",future,"pagehide"]]){const id="native-version-"+name,meta={id,runId:id,pageId:id,build:b,epoch:Date.now(),updatedAt:Date.now(),boundary:"fresh-start",parent:null,lastDurableSeq:reason?2:1,lastObservedSeq:reason?2:1,endSeq:reason?2:null,endReason:reason,recordingErrors:0,storageFailure:null};await store.write(meta,reason?[{seq:1,kind:"segment-start"},{seq:2,kind:"segment-end",reason}]:[{seq:1,kind:"segment-start"}]);if(name==="unresolved")await store.claim({segmentId:id,runId:id,build:b},"not-yet-written");out[name]=id}return out},buildScope);
 await seedPage.close();const upgrade=await cleanupContext.newPage();await upgrade.goto(url+"/dev");await upgrade.waitForFunction(()=>!!window.__rec);
 await upgrade.waitForFunction(async()=>{const r=await window.__rec.cleanupObsolete();return r.status==="finished"});
 const versionCheck=await upgrade.evaluate(async ids=>{const store=createEngagementStorage(),record=await window.__rec.snapshotVersionForExport(),remaining={};for(const [name,id] of Object.entries(ids))remaining[name]=(await store.readRun(id)).rows.length;return {record,remaining,canonical:window.__last,save:localStorage.getItem("mortifacture-conversion-69")}},ids);
 assert.deepEqual(versionCheck.remaining,{closed:0,active:1,bfcache:1,unresolved:1,future:1});
 assert.equal(versionCheck.canonical.stock.mana,early.state.stock.mana);assert.equal(versionCheck.canonical.now,early.state.now);assert.equal(JSON.parse(versionCheck.save).save,early.final);
 const baseline=versionCheck.record.segments.flatMap(s=>s.events).find(e=>e.kind==="attempt-baseline");assert.equal(baseline.boundary,"autosave-continuation");assert.equal(baseline.canonicalSave,api.save(versionCheck.canonical));assert.ok(versionCheck.record.versionHistory.attempts.every(a=>a.segments.every(s=>s.build.digest===buildScope.digest)));
 assert.ok(versionCheck.record.versionHistory.cleanup.discarded.includes(ids.closed));assert.ok(versionCheck.record.versionHistory.cleanup.retained.some(r=>r.runId===ids.active));
 console.log("Version cleanup native gate: inherited canonical save, closed known predecessor reclaimed, active/BFCache/unresolved/newer retained.");
 await cleanupContext.close();

 // Isolate ordinary-interface behavior from recorder attribution; this also runs independently
 // after previously completed native gates. No ordinary code or game law is modified.
 async function w2ConductionGate(){
  const op="trialConductionThermal",seed=api.load(w2InquirySave()),retained=api.advanceTo(api.submit(seed,{type:"project",op:"trialTransmutationThermal"}),seed.now+12000);
  const ui={portraitPage:"inquiry",portraitFamily:"Thermal",choice:op,portraitDetail:true,thermalNoticeEvent:null};
  const canonical=p=>p.evaluate(()=>({state:window.__last,save:localStorage.getItem("mortifacture-conversion-69")}));
  const rows=r=>r.segments.flatMap(s=>s.events),lookup=(r,ref)=>r.segments.find(s=>s.id===ref?.segmentId)?.events.find(e=>e.seq===ref?.seq);
  const outcomes=(r,handler,outcome)=>rows(r).some(e=>e.kind==="handler-end"&&e.outcomes.includes(outcome)&&lookup(r,e.handlerRef)?.handler===handler);
  const inspect=(p,member)=>p.evaluate(member=>{
   const g=document.querySelector('details[data-disclosure="conduction-participants"]'),row=g?.querySelector('[data-mw-key="conduction-participant-'+member+'"]'),input=row?.querySelector("input");
   return {group:!!g,open:!!g?.open,row:!!row,input:!!input,trialOp:input?.dataset.trialOp??null,value:input?.value??null,card:document.querySelector("#mw-content [data-card]")?.dataset.card??null,html:row?.outerHTML??null,workspace:document.getElementById("mw-content")?.innerText?.slice(0,700)??null}
  },member);
  const run=async(v,withGrowth)=>{
   const initial=api.trialOptions(v,op);assert.equal(initial.length,1);const member=initial[0].firstMember,ps=await paired(api.save(v),false,ui),reports=[];
   try{
    for(const [i,p] of ps.entries()){
     const variant=i?"diagnostic":"ordinary",errors=[];p.on("pageerror",e=>errors.push(e.message));
     const group=p.locator('details[data-disclosure="conduction-participants"]'),row=group.locator('[data-mw-key="conduction-participant-'+member+'"]'),input=row.locator("input");
     console.log("Conduction probe:",variant,withGrowth?"paid growth fixture":"sole-refiner boundary");
     await group.locator(":scope > summary").tap({timeout:5000});
     assert.equal(await input.inputValue({timeout:5000}),"1");
     const before=await canonical(p);await row.locator('[data-conduction-participant-step="-1"]').tap({timeout:5000});
     assert.equal(await input.inputValue({timeout:5000}),"0");
     assert.deepEqual((await canonical(p)).state,before.state,"Decrement is draft only");
     if(withGrowth){
      const birth=api.lichJob(v);assert.ok(birth);await p.evaluate(ms=>window.__tick(ms),birth.due-v.now);
      const expected=api.advanceTo(v,birth.due),newRefiner=api.trialOptions(expected,op).find(w=>w.id!==initial[0].id);assert.ok(newRefiner);
      assert.equal(api.save((await canonical(p)).state),api.save(expected));
      assert.equal(await group.locator('[data-mw-key="conduction-participant-'+newRefiner.firstMember+'"] input').inputValue({timeout:5000}),String(newRefiner.maximum));
      assert.equal(await input.inputValue({timeout:5000}),"0","Explicit exclusion survives paid growth");
     }
     const pre=await canonical(p),preDOM=await inspect(p,member);let fillError=null;
     try{await input.fill("1",{timeout:5000})}catch(e){fillError=e.name+": "+String(e.message).split("\n")[0]}
     // Inspect the current DOM without another 30-second wait for an element that may have disappeared.
     const postDOM=await inspect(p,member),post=await canonical(p);
     assert.deepEqual(post.state,pre.state,"Numeric draft edit sends no canonical command");
     const report={variant,preDOM,postDOM,fillError,errors,canonical:post};
     reports.push(report);
     console.log("Conduction direct-edit observation:",JSON.stringify({...report,canonical:undefined}));
    }
    const [a,b]=reports;
    assert.deepEqual(a.canonical,b.canonical,"Ordinary/dev canonical state and autosave parity");
    assert.deepEqual({dom:a.postDOM,fillError:a.fillError,errors:a.errors},{dom:b.postDOM,fillError:b.fillError,errors:b.errors},"Recorder must not change ordinary control behavior");
    const r=await ps[1].evaluate(()=>window.__rec.snapshotVersionForExport()),events=rows(r);
    assert.equal(r.counts.trustedCommands,0);
    assert.ok(events.some(e=>e.kind==="raw-input"&&e.target.action?.data?.conductionParticipantStep==="-1"&&e.target.action.data.conductionFirst===String(member)),"Native decrement descriptor");
    assert.ok(events.some(e=>e.kind==="raw-input"&&e.event==="input"&&e.field.value.known&&e.field.value.value===1&&e.target.action?.data?.trialOp===op),"Native numeric input captured");
    assert.ok(outcomes(r,"document:click","ui-setting-changed"),"Decrement observed as setting change");
    assert.ok(outcomes(r,"document:input","ui-setting-changed"),"Numeric draft observed as setting change");
    const ok=!a.fillError&&!a.errors.length&&a.postDOM.input&&a.postDOM.trialOp===op&&a.postDOM.value==="1";
    if(!ok)console.log("BASELINE ORDINARY UI LIMITATION: direct numeric edit did not retain expected input; both ordinary and diagnostic behaved identically. This is not a successful UI edit witness.");
    return ok;
   }finally{for(const p of ps)await p.context().close()}
  };
  const soleOK=await run(retained,false);
  // Reuse the exact paid growth scenario from the accepted ordinary W1/W2 browser test.
  let v=retained;const pay=op=>{const q=api.status(v,op);assert(q.ready,op+": "+q.missing.join(" · "));v=api.advanceTo(api.submit(v,{type:"invoke",op}),v.now+q.duration)};
  for(let i=0;i<40&&!api.status(v,"forge").ready;i++){const q=api.status(v,"forge"),a=api.available(v);pay(q.cost.mana>a.mana?"draw":q.cost.remains>a.remains?"recover":"refine")}
  assert(api.status(v,"forge").ready);v=api.submit(v,{type:"invoke",op:"forge"});
  const growthOK=await run(v,true);
  assert.ok(growthOK,"A successful direct numeric edit on a real paid multi-refiner fixture is required");
  if(!soleOK)console.log("W2 recorder Conduction gate: recorder parity and paid-growth input PASS; sole-refiner direct edit ordinary baseline defect remains for Lead disposition.");
  else console.log("W2 recorder Conduction gate PASS: sole-refiner and paid-growth direct numeric edits, draft capture, automatic inclusion and ordinary/dev parity.");
 }

 // Focused W2 native evidence, paired ordinary/dev with legal paid checkpoints.
 async function w2Gate(){
  const op="trialTransmutationThermal",seed=api.load(w2InquirySave()),ui={portraitPage:"inquiry",portraitFamily:"Thermal",choice:op,portraitDetail:true};
  const canonical=p=>p.evaluate(()=>({state:window.__last,save:localStorage.getItem("mortifacture-conversion-69")}));
  const tick=(p,ms)=>p.evaluate(ms=>window.__tick(ms),ms);
  const snapshot=p=>p.evaluate(()=>window.__rec.snapshotVersionForExport());
  const rows=r=>r.segments.flatMap(s=>s.events);
  const lookup=(r,ref)=>r.segments.find(s=>s.id===ref?.segmentId)?.events.find(e=>e.seq===ref?.seq);
  const outcomes=(r,handler,outcome)=>rows(r).some(e=>e.kind==="handler-end"&&e.outcomes.includes(outcome)&&lookup(r,e.handlerRef)?.handler===handler);
  const equalPair=async ps=>assert.deepEqual(await canonical(ps[0]),await canonical(ps[1]));
  const closePair=async ps=>{for(const p of ps)await p.context().close()};
  const interrupted=await paired(api.save(seed),false,ui);
  for(const p of interrupted){
   const action=p.locator("#mt-action");await action.tap();await tick(p,8000);
   await action.focus();await p.keyboard.down("Space");await tick(p,2000);
   const held=await canonical(p);await p.keyboard.up("Space");assert.deepEqual(await canonical(p),held,"Stale held Stop cannot submit");
   await action.click();assert.equal((await canonical(p)).state.project,null);
   const v=(await canonical(p)).state,q=api.status(v,op),alt=q.thermal.participants.at(-1);
   assert.ok(alt&&alt.id!==q.target);const select=p.locator("#thermal-participant");await select.focus();await select.press("End");assert.equal(await select.inputValue(),String(alt.id));assert.equal(api.status((await canonical(p)).state,op).thermal.chosen,alt.id);
   await action.tap();assert.equal(api.status((await canonical(p)).state,op).thermal.heat,0);
  }
  await equalPair(interrupted);
  const cut=await snapshot(interrupted[1]),cmds=rows(cut).filter(e=>e.kind==="command"&&e.site==="player");
  assert.deepEqual(cmds.map(e=>e.request.type),["project","stop","thermalParticipant","project"]);
  assert.ok(cmds.every(e=>e.originKind==="trusted-sync-handler"&&e.accepted&&e.journalDelta.length===1));
  assert.ok(rows(cut).some(e=>e.kind==="blocked"));
  assert.ok(rows(cut).some(e=>e.kind==="raw-input"&&e.target.action?.id==="mt-action"));
  assert.ok(rows(cut).some(e=>e.kind==="raw-input"&&e.event==="change"&&e.target.action?.id==="thermal-participant"&&e.field.value.known));
  await closePair(interrupted);
  const completed=await paired(api.save(seed),false,ui);
  let retainedUI;
  for(const p of completed){
   await p.locator("#mt-action").tap();await tick(p,12000);
   const modal=p.locator("#milestone");assert.ok(await modal.isVisible());
   assert.equal((await canonical(p)).state.activeTraits.imprintRefine,"Thermal");
   retainedUI=JSON.parse((await canonical(p)).save).ui;
   const before=api.save((await canonical(p)).state);
   await modal.locator("h3").click();assert.ok(await modal.isVisible());
   await p.mouse.click(2,2);assert.equal(await modal.isVisible(),false);
   assert.equal(api.save((await canonical(p)).state),before);
   assert.equal(JSON.parse((await canonical(p)).save).ui.thermalNoticeEvent,null);
   await p.locator('[data-nav="journal"]').click();
   await p.locator('#mw-content [data-go="trialTransmutationThermal"]').click();
   const lot=(await canonical(p)).state.thermal.lots.find(l=>l.remaining>0);assert.ok(lot);
   await p.locator("#mt details").last().locator("summary").click();
   await p.locator('#mt [data-request*="reclaim"]').click();await tick(p,2000);
   assert.equal((await canonical(p)).state.thermal.lots.find(l=>l.id===lot.id).remaining,0);
  }
  await equalPair(completed);
  const p=completed[1],end=await canonical(p);
  await p.locator("#menu-open").click();
  const pending=p.waitForEvent("download");await p.locator("#export").click();const download=await pending;
  const exported=JSON.parse(await readFile(await download.path(),"utf8")),r=exported.engagement;
  assert.deepEqual(exported.state,end.state);assert.equal(exported.final,api.save(end.state));
  assert.equal(r.build.historyVersion,2);assert.equal(r.build.w2,"918fb81d08eacf49f53bb9b0ca1763524d9f27f9");
  assert.equal(r.deletionManifest,null);assert.deepEqual(rows(r).filter(e=>e.kind==="command"&&e.site==="player").map(e=>e.request.type),["project","reclaim"]);
  assert.ok(outcomes(r,"milestone:click","inspection"));assert.ok(outcomes(r,"milestone:click","no-observed-effect"));
  assert.ok(rows(r).some(e=>e.kind==="handler-start"&&e.handler==="milestone:pointerdown"));
  assert.ok(rows(r).some(e=>e.kind==="attempt-baseline"&&e.canonicalSave===api.save(seed)));
  await closePair(completed);
  const retained=api.advanceTo(api.submit(seed,{type:"project",op}),seed.now+12000);
  for(const via of ["escape","link"]){
   const ps=await paired(api.save(retained),false,retainedUI);
   for(const p of ps){const modal=p.locator("#milestone");assert.ok(await modal.isVisible());
    if(via==="escape")await p.keyboard.press("Escape");else await modal.locator('[data-go="refine"]').click();
    assert.equal(await modal.isVisible(),false);assert.equal(api.save((await canonical(p)).state),api.save(retained));
   }
   await equalPair(ps);const r=await snapshot(ps[1]);
   assert.equal(r.counts.trustedCommands,0);
   assert.ok(outcomes(r,via==="escape"?"milestone:cancel":"document:click","inspection"));
   if(via==="link")assert.ok(outcomes(r,"document:click","navigation"));
   await closePair(ps);
  }
  await w2ConductionGate();
  console.log("W2 recorder native gate: paid Begin/Interrupt/participant/vent/reclaim, stale Space, actual export, modal inside/backdrop/Escape/link and Conduction quantity drafts; paired canonical parity.");
 }
 await w2Gate();
 if(unifiedOnly)return;
 let v=api.submit(api.start(),{type:"protectLichCommitment"});function paid(op){const q=api.status(v,op);assert.ok(q.ready,op);v=api.advanceTo(api.submit(v,{type:"invoke",op}),v.now+q.duration)}
 for(const op of ["draw","recover","draw","embody"])paid(op);
 for(let i=0;i<800&&api.workerStatus(v,"collector").total<52;i++){if(api.status(v,"animate").ready)paid("animate");else{const a=api.available(v);paid(a.mana<4?"draw":a.remains<3?"recover":"draw")}}
 assert.equal(api.workerStatus(v,"collector").total,52);const save=api.save(v);
 await diagnostic.locator("#menu-open").click();await diagnostic.locator("#load").setInputFiles({name:"private-fixture.json",mimeType:"application/json",buffer:Buffer.from(save)});await diagnostic.getByText("Save restored.",{exact:true}).waitFor();const imported=await diagnostic.evaluate(()=>window.__rec.snapshot());assert.notEqual(imported.runId,restarted.runId);assert.ok(!JSON.stringify(imported).includes("private-fixture.json"));
 if(!portOnly){
 const heavy=await paired(save,true),times=[];
 for(const page of heavy){const start=Date.now();for(let i=0;i<60;i++){await page.locator('[data-tool="workers"]').tap();await page.locator('[data-tool="lich"]').tap()}times.push(Date.now()-start)}
 assert.equal(api.workerStatus(await heavy[1].evaluate(()=>window.__last),"collector").total,52);
 console.log("52 paid workers, 120 navigation taps per variant; elapsed milliseconds (ordinary/dev, observational only):",times);
 }
 console.log("Matched canonical state, confirmation and explicit import/new boundaries checked.");
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
}
if(process.argv.includes("--w2-controls-browser"))await native(false,false,true);
else {
if(!process.argv.includes("--evidence-only"))console.log(await runAdapterTests());
console.log(await runEvidenceTests());if(!process.argv.includes("--evidence-only"))console.log(await runPortTests());console.log(await runUnifiedTests());console.log(await runVersionTests());console.log(await runW2AdapterTests());if(process.argv.includes("--browser")||process.argv.includes("--port-browser")||process.argv.includes("--unified-browser"))await native(process.argv.includes("--port-browser"),process.argv.includes("--unified-browser"));
}
