// Development-only. No import from the canonical runtime. Storage is independent of localStorage.
export const engagementSchema="mortifacture-engagement-dev-v2";
// Pure checks shared by export eligibility and the transactional deletion gate.
// This certifies the recorded durable cut, never the completeness of physical interaction.
export function runCoverage(runId,rows,claims){
 const ids=new Map(rows.map(s=>[s.id,s])),gaps=[];
 for(const c of claims){const from=ids.get(c.id),to=ids.get(c.successor);if(!from||!to)gaps.push({kind:"missing-claimed-successor",predecessor:c.id,successor:c.successor});else if(to.parent?.segmentId!==from.id||to.parent?.runId!==runId||to.parent?.verified!==true)gaps.push({kind:"inconsistent-successor-claim",predecessor:c.id,successor:c.successor})}
 for(const s of rows)if(s.parent?.verified&&s.parent.runId===runId&&!ids.has(s.parent.segmentId))gaps.push({kind:"missing-known-predecessor",segment:s.id,predecessor:s.parent.segmentId});
 return gaps;
}
function completeDurableSegment(s){
 return typeof s.id==="string"&&s.recordingErrors===0&&!s.storageFailure&&Number.isSafeInteger(s.endSeq)&&s.endSeq>0&&s.endSeq===s.lastDurableSeq&&s.endSeq===s.lastObservedSeq&&Array.isArray(s.events)&&s.events.length===s.endSeq&&s.events.every((e,i)=>e.seq===i+1&&e.kind!=="recording-loss")&&s.events[0]?.kind==="segment-start"&&s.events.at(-1)?.kind==="segment-end"&&s.events.at(-1)?.reason===s.endReason;
}
export function closedRunManifest(runId,rows,claims){
 if(!rows.length||new Set(rows.map(s=>s.id)).size!==rows.length||rows.some(s=>s.runId!==runId||!s.build||!completeDurableSegment(s))||runCoverage(runId,rows,claims).length)return null;
 // Stable sort; exclude mutable read/update timestamps. Includes every recorded segment, end and cut.
 const order=(a,b)=>a.id.localeCompare(b.id),build=JSON.stringify(rows[0].build);
 if(rows.some(s=>JSON.stringify(s.build)!==build))return null;
 return {runId,build:rows[0].build,segments:rows.map(s=>({id:s.id,pageId:s.pageId,build:s.build,boundary:s.boundary,parent:s.parent??null,endReason:s.endReason,endSeq:s.endSeq,lastDurableSeq:s.lastDurableSeq,lastObservedSeq:s.lastObservedSeq,cut:s.events.length,completeness:"delivered-events-complete-through-durable-end"})).sort(order),claims:claims.map(c=>({id:c.id,successor:c.successor})).sort(order)};
}
export function matchesClosedRunManifest(runId,rows,claims,expected){
 const actual=closedRunManifest(runId,rows,claims);return !!expected&&!!actual&&JSON.stringify(actual)===JSON.stringify(expected);
}
// Version ordering is explicit, never inferred from a digest or a wall clock.
export function obsoleteBuild(old,build,predecessors=[]){
 return !!old?.digest&&old.digest!==build.digest&&(predecessors.includes(old.digest)||Number.isSafeInteger(old.historyVersion)&&old.historyVersion>0&&Number.isSafeInteger(build.historyVersion)&&old.historyVersion<build.historyVersion);
}
export function discardableObsoleteRun(runId,rows,claims,build,predecessors=[]){
 if(!rows.length||!obsoleteBuild(rows[0].build,build,predecessors)||new Set(rows.map(s=>s.id)).size!==rows.length||rows.some(s=>s.runId!==runId||JSON.stringify(s.build)!==JSON.stringify(rows[0].build)||!Number.isSafeInteger(s.endSeq)||s.endSeq<1||s.endSeq!==s.lastDurableSeq||s.endSeq!==s.lastObservedSeq||s.endReason==="bfcache")||runCoverage(runId,rows,claims).length)return false;
 const parents=rows.filter(s=>s.parent?.verified&&s.parent.runId===runId).map(s=>s.parent.segmentId),successors=new Set(parents),ends=rows.filter(s=>!successors.has(s.id));if(parents.length!==rows.length-1||parents.length!==successors.size)return false;
 // A BFCache terminal can resume without an exclusive claim: retain it.
 if(ends.length!==1||!["pagehide","new-replaced","import-replaced"].includes(ends[0].endReason)||claims.some(c=>c.id===ends[0].id))return false;const byId=new Map(rows.map(s=>[s.id,s])),visited=new Set();let node=ends[0];while(node&&!visited.has(node.id)){visited.add(node.id);node=node.parent?.verified&&node.parent.runId===runId?byId.get(node.parent.segmentId):null}return !node&&visited.size===rows.length;
}
export function createEngagementStorage(env=globalThis){
 const dbName=engagementSchema,open=new Promise((resolve,reject)=>{
  try{const r=env.indexedDB.open(dbName,1);r.onupgradeneeded=()=>{const db=r.result;db.createObjectStore("segments",{keyPath:"id"}).createIndex("runId","runId");db.createObjectStore("chunks",{keyPath:["segmentId","firstSeq"]}).createIndex("segmentId","segmentId");db.createObjectStore("claims",{keyPath:"id"});db.createObjectStore("runs",{keyPath:"id"}).createIndex("updatedAt","updatedAt")};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error("Diagnostic database blocked"))}catch(e){reject(e)}
 });open.catch(()=>{});
 async function transaction(names,mode,body){const db=await open;return new Promise((resolve,reject)=>{let result;const tx=db.transaction(names,mode);tx.oncomplete=()=>resolve(result);tx.onerror=tx.onabort=()=>reject(tx.error??Error("Diagnostic transaction failed"));try{body(tx,x=>result=x)}catch(e){try{tx.abort()}catch{}reject(e)}})}
 const read=(store,index,key)=>transaction([store],"readonly",(tx,done)=>{const r=tx.objectStore(store).index(index).getAll(key);r.onsuccess=()=>done(r.result)});
 // All reads in the same transaction, including claims. Do not await between IDB requests.
 function readRun(tx,runId,done){
  const ss=tx.objectStore("segments"),cs=tx.objectStore("chunks"),claims=tx.objectStore("claims"),r=ss.index("runId").getAll(runId);
  r.onsuccess=()=>{const rows=r.result,links=[];let remaining=rows.length*2;
   const finish=()=>{try{done({rows,claims:links})}catch(e){tx.abort()}};
   if(!remaining){finish();return}
   const next=()=>{if(--remaining===0)finish()};
   for(const s of rows){const q=cs.index("segmentId").getAll(s.id);q.onsuccess=()=>{s.events=q.result.flatMap(c=>c.events).sort((a,b)=>a.seq-b.seq);next()};const link=claims.get(s.id);link.onsuccess=()=>{if(link.result)links.push(link.result);next()}}
  };
 }
 // The unified export is bounded across runs, not just per query. The deletion
 // transaction retains its original unbounded exact validation of the selected run.
 function boundedReadRun(tx,runId,budget,done){
  const ss=tx.objectStore("segments"),cs=tx.objectStore("chunks"),claims=tx.objectStore("claims"),rows=[],links=[];
  const guard=fn=>()=>{try{budget.check();fn()}catch{tx.abort()}};
  const r=ss.index("runId").openCursor(runId);
  r.onsuccess=guard(()=>{const c=r.result;if(!c){done({rows,claims:links});return}
   const s=c.value;budget.take(s,0,1);s.events=[];rows.push(s);
   const link=claims.get(s.id);link.onsuccess=guard(()=>{if(link.result){budget.take(link.result);links.push(link.result)}
    const q=cs.index("segmentId").openCursor(s.id);q.onsuccess=guard(()=>{const chunk=q.result;if(!chunk){s.events.sort((a,b)=>a.seq-b.seq);c.continue();return}
     const value=chunk.value;budget.take(value,value.events.length,0,1);for(const e of value.events)s.events.push(e);chunk.continue()
    })
   })
  });
 }
 return {
  ready:open.then(()=>true),
  write(meta,events){return transaction(["segments","chunks","runs"],"readwrite",tx=>{if(events.length)tx.objectStore("chunks").put({segmentId:meta.id,firstSeq:events[0].seq,events});tx.objectStore("segments").put(meta);tx.objectStore("runs").put({id:meta.runId,build:meta.build,updatedAt:meta.updatedAt})})},
  segments:runId=>read("segments","runId",runId),chunks:id=>read("chunks","segmentId",id),
  claim(previous,successor){return transaction(["segments","claims"],"readwrite",(tx,done)=>{const r=tx.objectStore("segments").get(previous.segmentId);r.onsuccess=()=>{const m=r.result;if(!m||m.runId!==previous.runId||JSON.stringify(m.build)!==JSON.stringify(previous.build)){done(false);return}const c=tx.objectStore("claims").get(m.id);c.onsuccess=()=>{if(c.result){done(false);return}tx.objectStore("claims").add({id:m.id,successor});done(true)}}})},
  recentRuns(limit=20){return transaction(["runs"],"readonly",(tx,done)=>{const rows=[],r=tx.objectStore("runs").index("updatedAt").openCursor(null,"prev");r.onsuccess=()=>{const c=r.result;if(!c||rows.length>=limit){done(rows);return}rows.push(c.value);c.continue()}})},
  versionInventory(limit=1024){return transaction(["runs"],"readonly",(tx,done)=>{const rows=[],r=tx.objectStore("runs").openCursor();r.onsuccess=()=>{const c=r.result;if(!c||rows.length>=limit){done({rows,truncated:!!c});return}rows.push(c.value);c.continue()}})},
  discardObsoleteRun(runId,build,predecessors){return transaction(["segments","chunks","claims","runs"],"readwrite",(tx,done)=>{
   const ss=tx.objectStore("segments"),cs=tx.objectStore("chunks"),links=tx.objectStore("claims"),rows=[],claims=[];let work=0;const deadline=env.Date.now()+2000;
   const guard=fn=>()=>{try{if(++work>16384||env.Date.now()>=deadline)throw Error("Obsolete cleanup bound");fn()}catch{tx.abort()}};
   const req=ss.index("runId").openCursor(runId);
   req.onsuccess=guard(()=>{const c=req.result;if(c){const row=c.value;rows.push(row);const link=links.get(row.id);link.onsuccess=guard(()=>{if(link.result)claims.push(link.result);c.continue()});return}
    if(!discardableObsoleteRun(runId,rows,claims,build,predecessors)){done(false);return}
    for(const row of rows){const keys=cs.index("segmentId").openKeyCursor(row.id);keys.onsuccess=guard(()=>{const k=keys.result;if(k){cs.delete(k.primaryKey);k.continue()}});ss.delete(row.id);links.delete(row.id)}
    tx.objectStore("runs").delete(runId);done(true)
   })
  })},
  readRun(runId,budget=null){return transaction(["segments","chunks","claims"],"readonly",(tx,done)=>budget?boundedReadRun(tx,runId,budget,done):readRun(tx,runId,done))},
  clearClosedRun(runId,expected){return transaction(["segments","chunks","claims","runs"],"readwrite",(tx,done)=>readRun(tx,runId,({rows,claims})=>{
   if(!matchesClosedRunManifest(runId,rows,claims,expected)){done(false);return}
   const ss=tx.objectStore("segments"),cs=tx.objectStore("chunks"),links=tx.objectStore("claims");
   for(const row of rows){const keys=cs.index("segmentId").getAllKeys(row.id);keys.onsuccess=()=>{for(const k of keys.result)cs.delete(k)};ss.delete(row.id);links.delete(row.id)}
   tx.objectStore("runs").delete(runId);done(true);
  }))}
 };
}
const safeToken=x=>typeof x==="string"&&/^[A-Za-z0-9_.-]{1,120}$/.test(x)?x:null;
function gameValue(x,depth=0){if(x===null||typeof x==="boolean"||typeof x==="number"&&Number.isFinite(x))return x;if(typeof x==="string")return safeToken(x)??"[redacted]";if(depth>16)return "[unrepresentable]";if(Array.isArray(x))return x.map(y=>gameValue(y,depth+1));if(x&&typeof x==="object")return Object.fromEntries(Object.entries(x).filter(([k])=>safeToken(k)&&!["__proto__","constructor","prototype"].includes(k)).map(([k,y])=>[k,gameValue(y,depth+1)]));return null}
const descriptorKeys=["mwKey","card","op","admit","go","tool","nav","select","mode","resource","resourceView","policyOpen","policyForm","portraitBack","experimentDetail","participantGo","trialOp","trialId","trialFirst","trialCount","trialIntensity","trialGoal","trialFramework","customTrial","thermalExperiment","conductionStep","conductionParticipantStep","conductionId","conductionFirst","conductionCount","reviewAllocation","empowerPolicy","modify","priority","batch","demand","close","disclosure","portraitTasks","tutorial","request","runeOrder","correction","technique","retire","asset","retireInfrastructure","receipt","fragmentStructure","titanJoin","titanSeparate","titanPolicy","titanTarget","titanSpan","firing","pilot","allocationConfirm","kind","id","detailed","method"];
function describeNode(el){if(!el)return null;const data={};for(const k of descriptorKeys){const v=el.dataset?.[k];if(typeof v!=="string")continue;if(k==="request"||k==="firing"){try{data[k]=gameValue(JSON.parse(v))}catch{data[k]="invalid"}}else data[k]=safeToken(v)??"[redacted]"}return {tag:el.tagName?.toLowerCase()??null,id:safeToken(el.id),type:safeToken(el.getAttribute?.("type")),role:safeToken(el.getAttribute?.("role")),name:safeToken(el.getAttribute?.("name")),disabled:!!el.disabled||el.getAttribute?.("aria-disabled")==="true",data}}
function targetInfo(e){const node=e.target?.nodeType===1?e.target:e.target?.parentElement;if(!node)return {leaf:null,action:null,form:null,label:null};const action=node.closest?.("button,[role=button],summary,input,select,textarea,a,label,[data-resource]")??node,label=node.closest?.("label"),form=node.closest?.("form"),anchor=node.closest?.("[id],[data-mw-key],[data-card]"),path=[];for(let n=node;n&&n!==anchor&&path.length<12;n=n.parentElement){let i=0;for(let p=n.previousElementSibling;p;p=p.previousElementSibling)i++;path.push([n.tagName?.toLowerCase(),i])}return {leaf:describeNode(node),anchor:describeNode(anchor),leafPath:path.reverse(),action:describeNode(action),form:describeNode(form),label:label?{node:describeNode(label),control:describeNode(label.control)}:null}}
const gameFieldIds=new Set(["demand-count","trial-intensity","trial-birth-goal","trial-framework","thermal-participant","modify-target","default-select","thermal-forge-batch","thermal-forge-fuel","rune-target","rune-quantity","correction-cohort","correction-quantity","correction-power","correction-role","titan-lot"]);
function inputValue(el){if(!el||el.type==="file"||!el.matches?.("input,select"))return {known:false};const d=el.dataset??{},allowed=gameFieldIds.has(el.id)||el.closest?.("form[data-policy-form]")||["trialOp","trialIntensity","trialGoal","trialFramework","titanTarget","titanSpan","firing","modify","priority","batch"].some(k=>k in d);if(!allowed)return {known:false};if(el.type==="number"){const n=Number(el.value);return {known:el.value!==""&&Number.isFinite(n),value:el.value!==""&&Number.isFinite(n)?n:null}}if(el.type==="checkbox")return {known:true,value:!!el.checked};if(el.tagName==="SELECT"){const v=el.value;if(![...el.options].some(x=>x.value===v))return {known:false};try{return {known:true,value:gameValue(JSON.parse(v))}}catch{return {known:true,value:safeToken(v)??(v===""?"":"[redacted]")}}}return {known:false}}
// An accepted journal entry is not necessarily a state-changing command.
// Stop at a bounded comparison budget; unknown is explicit, not a claimed no-op.
function commandEffect(before,after){let budget=50000;function eq(a,b){if(--budget<0)throw Error("budget");if(Object.is(a,b))return true;if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;const ak=Object.keys(a),bk=Object.keys(b);return ak.length===bk.length&&ak.every(k=>Object.hasOwn(b,k)&&eq(a[k],b[k]))}try{const keys=new Set([...Object.keys(before),...Object.keys(after)]);for(const k of keys)if(!["journal","events"].includes(k)&&!eq(before[k],after[k]))return "state-changed";return "no-state-change"}catch{return "unknown-comparison-budget"}}
export function createEngagementRecorder(context,build,env=globalThis,options={}){
 const doc=env.document,win=env.window??env,clock=()=>env.performance.now(),wall=()=>env.Date.now(),uuid=()=>env.crypto?.randomUUID?.()??wall()+"-"+Math.random().toString(36).slice(2),pageId=uuid(),marker=engagementSchema+":tab",chunkSize=128;
 const store=options.store??createEngagementStorage(env),observe=options.observe??context;
 const segments=new Map(),knownRuns=new Map(),dirty=new Set(),warnings=new Set(),rawEvents=new WeakMap(),fieldValues=new WeakMap(),pointers=new Map(),exported=new Map(),exportReceipts=new WeakMap();
 let current,frame=null,previous=null,tabStorage=null,pump=null,failed=false,startupResolved=false,lastLabel=null,lastKey=null,boot=null,recordingErrors=0,cleanup={status:"not-started",discarded:[],retained:[],unknownOmissionsPossible:false};
 const navType=(()=>{try{return env.performance.getEntriesByType?.("navigation")?.[0]?.type??"unknown"}catch{return "unknown"}})();
 function warning(text){warnings.add(text);try{const a=doc.getElementById?.("engagement-indicator"),b=doc.getElementById?.("engagement-warning");if(a){a.textContent=failed?"REC: STORAGE ERROR":"DEV REC !";a.title=[...warnings].join(" ");a.setAttribute("aria-label",a.title)}if(b){b.hidden=false;b.textContent=[...warnings].join(" ")}}catch{}}
 try{tabStorage=env.sessionStorage;if(tabStorage){const x=JSON.parse(tabStorage.getItem(marker)??"null");if(x&&safeToken(x.runId)&&safeToken(x.segmentId))previous=x}else warning("Tab continuation unavailable; reload linkage may be unknown.")}catch{tabStorage=null;warning("Tab continuation unavailable; reload linkage may be unknown.")}
 function contextSafe(full=false){try{return (full?observe():context())??null}catch{return null}}
 function remember(seg){knownRuns.set(seg.runId,{id:seg.runId,build,updatedAt:seg.epoch});if(previous&&!knownRuns.has(previous.runId))knownRuns.set(previous.runId,{id:previous.runId,build:previous.build,updatedAt:0})}
 function token(){return frame?.ref??null}
 function meta(seg,durable=seg.lastDurableSeq,observed=seg.seq){return {id:seg.id,runId:seg.runId,pageId,build,epoch:seg.epoch,updatedAt:wall(),boundary:seg.boundary,parent:seg.parent,lastDurableSeq:durable,lastObservedSeq:observed,endSeq:seg.endSeq,endReason:seg.endReason,recordingErrors:seg.errors,storageFailure:seg.storageFailure??null}}
 function markTab(seg){try{tabStorage?.setItem(marker,JSON.stringify({runId:seg.runId,segmentId:seg.id,build,saveWitness:seg.saveWitness??null}))}catch{warning("Could not persist the tab continuation marker.")}}
 async function fingerprint(save){try{if(typeof save!=="string")return null;if(options.fingerprint)return await options.fingerprint(save);const bytes=new env.TextEncoder().encode(save),hash=await env.crypto.subtle.digest("SHA-256",bytes);return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch{return null}}
 function canonicalSave(save){const seg=current,version=(seg.saveVersion??0)+1;seg.saveVersion=version;seg.saveWitness=null;if(seg.resolved&&seg===current)markTab(seg);fingerprint(save).then(witness=>{if(seg.saveVersion!==version)return;seg.saveWitness=witness;if(seg.resolved&&seg===current)markTab(seg)}).catch(()=>{});}
 function makeSegment(runId,boundary,parent=null,resolved=true){const seg={id:uuid(),runId,epoch:wall(),started:clock(),boundary,parent,resolved,seq:0,lastDurableSeq:0,pending:[],endSeq:null,endReason:null,errors:0,pendingLoss:0};segments.set(seg.id,seg);remember(seg);dirty.add(seg);return seg}
 function ref(seg,seq){return {segmentId:seg.id,seq}}
 function rawAppend(seg,kind,details,origin){const seq=seg.seq+1,ms=Math.max(seg.lastMs??0,Math.round(clock()-seg.started));seg.pending.push({seq,ms,kind,origin:origin??null,context:contextSafe(),...details});seg.seq=seq;seg.lastMs=ms;dirty.add(seg);if(seg.pending.length>=chunkSize)flush();if(seg.pending.length>4096)warning("Diagnostic write backlog; export before closing.");return ref(seg,seq)}
 function append(kind,details={},origin=token(),seg=current){try{if(!seg||seg.endSeq!==null)return null;if(seg.pendingLoss){const count=seg.pendingLoss;rawAppend(seg,"recording-loss",{count,reason:"recording-exception"},null);seg.pendingLoss=0}return rawAppend(seg,kind,details,origin)}catch{recordingErrors++;if(seg){seg.errors++;seg.pendingLoss++}warning("Some diagnostic records could not be captured; coverage is incomplete.");return null}}
 function failStorage(){failed=true;for(const s of segments.values())s.storageFailure="write-or-open-failed";warning("Diagnostic persistence unavailable or failed. Unsaved events stay in page memory; export before closing. Canonical save is separate.")}
 Promise.resolve(store.ready).catch(failStorage);
 function flush(){if(pump||failed)return pump??Promise.resolve();pump=Promise.resolve().then(async()=>{await store.ready;let batches=0;for(const seg of dirty){if(!seg.resolved)continue;const rows=seg.pending.slice(0,chunkSize),durable=rows.at(-1)?.seq??seg.lastDurableSeq;await store.write(meta(seg,durable),rows);seg.lastDurableSeq=durable;seg.pending.splice(0,rows.length);if(!seg.pending.length){dirty.delete(seg);if(seg.endSeq===seg.lastDurableSeq&&seg!==current)segments.delete(seg.id)}if(++batches>=4)break}}).catch(failStorage).finally(()=>{pump=null;if(!failed&&[...dirty].some(s=>s.resolved))win.setTimeout(()=>flush(),0)});return pump}
 function start(kind,parent=null,runId=uuid(),resolved=true){current=makeSegment(runId,kind,parent,resolved);pointers.clear();lastLabel=null;lastKey=null;append("segment-start",{boundary:kind,parent,navType},null);if(resolved){markTab(current);flush()}return current}
 boot=start("page-start",previous?{runHint:previous.runId,segmentId:previous.segmentId,verified:false}:null,uuid(),false);
 let bootReady=Promise.resolve();
 function startupReady(kind,restoredSave=null,initialSave=undefined){if(startupResolved)return bootReady;startupResolved=true;const seg=boot;append("startup-ready",{boundary:kind},null,seg);if(initialSave!==undefined)append("attempt-baseline",{boundary:kind,canonicalSave:typeof initialSave==="string"?initialSave:null,coverage:typeof initialSave==="string"?"captured":"unavailable",sourceBuildHint:previous?.build??null,sourceBuildVerified:false},null,seg);bootReady=(async()=>{let claimed=false;if(kind==="autosave-continuation"&&navType==="reload"&&previous?.saveWitness&&JSON.stringify(previous.build)===JSON.stringify(build)&&!failed){const witness=await fingerprint(restoredSave);if(witness&&witness===previous.saveWitness){try{claimed=await store.claim(previous,seg.id)}catch{failStorage()}}}if(claimed){const old=seg.runId;seg.runId=previous.runId;seg.parent={runId:previous.runId,segmentId:previous.segmentId,verified:true};seg.boundary="reload-continuation";seg.saveWitness=previous.saveWitness;knownRuns.delete(old)}else{seg.boundary=kind==="autosave-continuation"?(navType==="reload"?"reload-unverified-fork":"canonical-continuation-new-diagnostic-run"):kind;if(kind==="autosave-continuation"&&navType==="reload"&&previous)warning("Reload save witness or exclusive predecessor link unavailable/mismatched; diagnostics remain a separate run.")}seg.resolved=true;remember(seg);dirty.add(seg);if(current===seg)markTab(seg);append("startup-link",{boundary:seg.boundary,parent:seg.parent},null,seg);flush()})().catch(()=>{seg.resolved=true;failStorage()});return bootReady}
 function finish(reason,detail={},seg=current){if(seg.endSeq!==null)return;append("segment-end",{reason,...detail},null,seg);seg.endSeq=seg.seq;seg.endReason=reason;dirty.add(seg);flush()}
 function beginBoundary(kind,source=token(),finalSave=undefined){const old=current;if(finalSave!==undefined)append("attempt-final",{canonicalSave:typeof finalSave==="string"?finalSave:null,coverage:typeof finalSave==="string"?"captured":"unavailable"},source);append("boundary-before",{boundary:kind,source});finish(kind+"-replaced",{source},old);const next=start(kind,{runHint:old.runId,segmentId:old.id,verified:old.resolved,source});append("boundary-enter",{boundary:kind,source});return {segmentId:next.id,source}}
 function endBoundary(boundary,accepted,detail={},initialSave=undefined){append("boundary-after",{boundary,accepted,...detail},boundary?.source??null);if(accepted&&initialSave!==undefined)append("attempt-baseline",{boundary:current.boundary,canonicalSave:typeof initialSave==="string"?initialSave:null,coverage:typeof initialSave==="string"?"captured":"unavailable"},boundary?.source??null)}
 function field(e){const el=e.target;const value=inputValue(el),before=fieldValues.get(el)??{known:false};if(value.known)fieldValues.set(el,value);return {before,value}}
 function capture(e){if(!e.isTrusted)return;try{const el=e.target?.nodeType===1?e.target:e.target?.parentElement,d=targetInfo(e),base={target:d,button:e.button??null,buttons:e.buttons??null,pointerType:safeToken(e.pointerType),pointerId:Number.isInteger(e.pointerId)?e.pointerId:null,primary:e.isPrimary??null,detail:typeof e.detail==="number"?e.detail:null,x:Number.isFinite(e.clientX)?e.clientX:null,y:Number.isFinite(e.clientY)?e.clientY:null};
  if(e.type==="focusin"||e.type==="pointerdown"||e.type==="keydown"){const val=inputValue(el);if(val.known)fieldValues.set(el,val)}
  let extra={},sequence=null,downKey=base.pointerId??(base.pointerType==="mouse"?"mouse":null);const now=clock();if(["pointerdown","pointerup","pointercancel","click","auxclick"].includes(e.type)){for(const [k,p] of pointers)if(now-p.lastMs>2000)pointers.delete(k);if(lastLabel&&now-lastLabel.time>1000)lastLabel=null;if(lastKey&&now-lastKey.time>1000)lastKey=null}
  if(e.type==="pointerdown"){sequence={target:el,action:d.action,id:null,primary:e.isPrimary??null,button:e.button??null,ended:false,canceled:false,lastMs:now};extra.sequenceStart=true}
  else if(e.type==="pointerup"||e.type==="pointercancel"){sequence=pointers.get(downKey);extra.pointerSequence=sequence?.id??null;extra.orphan=!sequence||sequence.ended;if(sequence){sequence.ended=true;sequence.canceled=e.type==="pointercancel";sequence.lastMs=now;if(sequence.canceled)pointers.delete(downKey)}}
  else if(e.type==="click"||e.type==="auxclick"){
   sequence=e.detail>0&&downKey!==null?pointers.get(downKey):null;
   if(!sequence&&e.detail>0){const candidates=[...pointers.values()].filter(p=>p.ended&&!p.canceled&&!p.activation&&JSON.stringify(p.action)===JSON.stringify(d.action));if(candidates.length===1)sequence=candidates[0]}
   if(lastLabel&&el===lastLabel.control&&!sequence?.fresh){extra.activation="label-forwarded-candidate";extra.parentActivation=lastLabel.ref;extra.pointerSequence=lastLabel.pointerSequence;lastLabel=null}
   else if(sequence&&sequence.ended&&!sequence.canceled&&!sequence.activation){extra.activation="pointer-sequence-associated";extra.pointerSequence=sequence.id;sequence.activation=true;sequence.fresh=false;sequence.lastMs=now}
   else if(e.detail===0){const k=lastKey?.target===el?lastKey:null;extra.activation=k?"nonpointer-key-candidate":"nonpointer-ambiguous";extra.parentActivation=k?.ref??null;if(k)lastKey=null}
   else extra.activation="ambiguous-click";
  }
  if(e.type==="keydown"||e.type==="keyup"){const permitted=["Enter"," ","Escape","Tab","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End","PageUp","PageDown"];extra.key=permitted.includes(e.key)?e.key:"redacted";extra.repeat=!!e.repeat;extra.modifiers={alt:!!e.altKey,ctrl:!!e.ctrlKey,meta:!!e.metaKey,shift:!!e.shiftKey}}
  if(e.type==="input"||e.type==="change")extra.field=field(e);
  if(e.type==="toggle")extra.open=typeof el?.open==="boolean"?el.open:null;
  if(e.type==="submit")extra.submitter=describeNode(e.submitter);
  if(e.type==="wheel")extra.wheel={x:e.deltaX,y:e.deltaY,mode:e.deltaMode};
  if(e.type.startsWith("touch"))extra.touchCount=e.touches?.length??null;
  const eventRef=append("raw-input",{event:e.type,...base,...extra},null);if(eventRef)rawEvents.set(e,eventRef);
  if(e.type==="pointerdown"){lastLabel=null;lastKey=null;sequence.id=eventRef;sequence.fresh=true;if(downKey!==null)pointers.set(downKey,sequence)}
  // Space's native activation follows release; an arbitrarily long hold need not expire a keydown hint.
  // A candidate refers to the delivered activation key event, never to a physical action count.
  if(e.type==="focusout"||e.type==="keydown"&&["Escape"," ","Enter"].includes(e.key)){lastKey=null;lastLabel=null}
  if(e.type==="keydown"&&e.key==="Enter"||e.type==="keyup"&&e.key===" ")lastKey={ref:eventRef,target:el,time:now};
  if(e.type==="click"){const label=el?.closest?.("label");if(label?.control&&el!==label.control)lastLabel={control:label.control,ref:eventRef,pointerSequence:extra.pointerSequence??null,time:now};else if(extra.activation!=="label-forwarded-candidate")lastLabel=null}
 }catch{recordingErrors++;current.errors++;current.pendingLoss++;warning("Diagnostic input capture failed; some delivered events are missing.")}}
 // No text values, key characters, file paths, or browser/OS/native-dialog input.
 for(const type of ["pointerdown","pointermove","pointerup","pointercancel","click","auxclick","dblclick","contextmenu","keydown","keyup","input","change","submit","focusin","focusout","wheel","scroll","touchstart","touchmove","touchend","touchcancel","cancel","close","toggle"])try{doc.addEventListener(type,capture,{capture:true,passive:true})}catch{warning("A diagnostic event listener could not be installed.")}
 function handle(e,label,fn){const parent=frame,before=contextSafe(true),eventRef=rawEvents.get(e)??null,handlerRef=append("handler-start",{handler:label,eventRef,trusted:!!e.isTrusted,parentHandler:parent?.ref??null},null),f={ref:handlerRef,eventRef,trusted:!!e.isTrusted,outcomes:new Set()};frame=f;let result,thrown=false;try{result=fn();return result}catch(err){thrown=true;f.outcomes.add("handler-error");throw err}finally{frame=parent;try{const after=contextSafe(true),asyncPending=!!result&&typeof result.then==="function";if(asyncPending)f.outcomes.add("async-pending");else if(before&&after){if(before.view!==after.view)f.outcomes.add("navigation");if(before.inspection!==after.inspection)f.outcomes.add("inspection");if(before.settings!==after.settings)f.outcomes.add("ui-setting-changed");if(before.feedback!==after.feedback)f.outcomes.add("feedback-changed")}if(!f.outcomes.size)f.outcomes.add("no-observed-effect");append("handler-end",{handlerRef,eventRef,outcomes:[...f.outcomes],beforeJournal:before?.journalCursor??null,afterJournal:after?.journalCursor??null,thrown},handlerRef);if(asyncPending)result.then(()=>append("async-handler-settled",{handlerRef,status:"resolved",attribution:"explicit-handler-token; subsequent effects not inferred"},handlerRef),()=>append("async-handler-settled",{handlerRef,status:"rejected",attribution:"explicit-handler-token"},handlerRef))}catch{recordingErrors++;current.errors++;current.pendingLoss++;warning("Handler outcome recording failed.")}}}
 function note(kind,details={},source=token()){try{if(kind==="keyboard-hold-canceled"||kind==="keyboard-release-suppressed")lastKey=null;if(frame)frame.outcomes.add(kind);return append(kind,gameValue(details),source)}catch{recordingErrors++;if(current){current.errors++;current.pendingLoss++}warning("Diagnostic note could not be captured.");return null}}
 function command(r,accepted,before,after,site){try{const origin=site!=="player"?"automatic-"+site:frame?.trusted&&frame.eventRef?"trusted-sync-handler":frame&&!frame.trusted?"synthetic-handler":"unattributed-or-async",effect=accepted?commandEffect(before,after):"rejected",a=before.journal?.length??null,b=after.journal?.length??null,ea=before.events?.length??0,eb=after.events?.length??ea;const delta=accepted&&a!==null&&b!==null?gameValue(after.journal.slice(a,b)):[];append("command",{site,originKind:origin,eventRef:frame?.eventRef??null,request:gameValue(r),accepted,effect,before:{simMs:before.now,journalCursor:a,eventCursor:ea},after:{simMs:after.now,journalCursor:b,eventCursor:eb},journalDelta:delta,eventDelta:eb-ea},token());if(frame)frame.outcomes.add("command-"+effect)}catch{recordingErrors++;current.errors++;current.pendingLoss++;warning("A command diagnostic could not be captured.")}}
 function confirm(invoke){const accepted=invoke();note("native-confirm",{accepted});if(!accepted&&frame)frame.outcomes.add("confirmation-declined");return accepted}
 function lifecycle(kind){append(kind,{visibility:doc.visibilityState,focused:doc.hasFocus?.()??null},null)}
 doc.addEventListener("visibilitychange",()=>{lifecycle("visibility");if(doc.hidden)flush()});win.addEventListener("focus",()=>lifecycle("window-focus"));win.addEventListener("blur",()=>lifecycle("window-blur"));win.addEventListener("pagehide",e=>{finish(e.persisted?"bfcache":"pagehide");markTab(current);flush()});win.addEventListener("pageshow",e=>{if(e.persisted){const old=current;start("bfcache-continuation",{runId:old.runId,segmentId:old.id,verified:true},old.runId)}});win.setInterval(()=>flush(),3000);
 function counts(events){const c={rawDelivered:0,rawClicks:0,rawAuxClicks:0,observedPrimaryPointerStarts:0,unknownPrimaryPointerStarts:0,pointerEnds:0,pointerCancels:0,orphanPointerEnds:0,associatedActivations:0,labelForwardedCandidates:0,nonpointerOrAmbiguousActivations:0,activationKeys:0,changes:0,inputs:0,submits:0,trustedCommands:0,acceptedEffective:0,acceptedNoStateChange:0,acceptedUnknown:0,rejectedCommands:0,automaticOrUnattributedCommands:0};for(const e of events){if(e.kind==="raw-input"){c.rawDelivered++;if(e.event==="click")c.rawClicks++;if(e.event==="auxclick")c.rawAuxClicks++;if(e.event==="pointerdown"&&e.primary===true)c.observedPrimaryPointerStarts++;if(e.event==="pointerdown"&&e.primary==null)c.unknownPrimaryPointerStarts++;if(e.event==="pointerup")c.pointerEnds++;if(e.event==="pointercancel")c.pointerCancels++;if(e.orphan)c.orphanPointerEnds++;if(e.activation==="pointer-sequence-associated")c.associatedActivations++;else if(e.activation==="label-forwarded-candidate")c.labelForwardedCandidates++;else if(e.activation)c.nonpointerOrAmbiguousActivations++;if(e.event==="keydown"&&["Enter"," ","Escape"].includes(e.key))c.activationKeys++;if(e.event==="change")c.changes++;if(e.event==="input")c.inputs++;if(e.event==="submit")c.submits++}else if(e.kind==="command"){if(e.originKind!=="trusted-sync-handler"){c.automaticOrUnattributedCommands++;continue}c.trustedCommands++;if(!e.accepted)c.rejectedCommands++;else if(e.effect==="state-changed")c.acceptedEffective++;else if(e.effect==="no-state-change")c.acceptedNoStateChange++;else c.acceptedUnknown++}}return c}
 async function snapshot(runId=null,cut=null,read=null){
  // Capture a cut before awaiting I/O, including the memory suffix. Never attach later-run events to an earlier canonical save.
  const {target,locals}=cut??{target:current,locals:[...segments.values()].map(s=>({segment:s,cut:s.seq,pending:s.pending.slice(),metadata:meta(s)}))};
  await bootReady;const selected=runId??target.runId;if(!safeToken(selected))throw Error("Unknown diagnostic run");const map=new Map(),local=locals.filter(x=>x.segment.runId===selected);
  let readable=true,durableRows=[],claims=[],readFailure=null;try{const durable=await (read?read(selected):store.readRun(selected));durableRows=durable.rows;claims=durable.claims;for(const m of durableRows)map.set(m.id,{...m,events:m.events.slice()})}catch(e){readable=false;readFailure=String(e?.message??e);warning("Stored diagnostic prefix could not be read; export may contain gaps.")}
  for(const x of local){const s=x.segment,m={...x.metadata,runId:s.runId,boundary:s.boundary,parent:s.parent,lastDurableSeq:Math.min(x.cut,s.lastDurableSeq)};const old=map.get(s.id),bySeq=new Map([...(old?.events??[]),...x.pending].filter(e=>e.seq<=x.cut).map(e=>[e.seq,e]));map.set(s.id,{...m,events:[...bySeq.values()]})}
  const rows=[...map.values()].sort((a,b)=>a.epoch-b.epoch||a.id.localeCompare(b.id));for(const s of rows){s.events.sort((a,b)=>a.seq-b.seq);const gap=s.events.some((e,i)=>e.seq!==i+1)||s.events.length<s.lastObservedSeq;s.completeness=gap?"missing-observed-events":s.recordingErrors||s.events.some(e=>e.kind==="recording-loss")?"capture-loss":completeDurableSegment(s)?"delivered-events-complete-through-durable-end":s.id===target.id&&s.endSeq===null?"live-cut-not-complete":"unknown-open-or-unclean-tail";s.counts=counts(s.events)}
  const gaps=runCoverage(selected,durableRows,claims),durableManifest=readable&&!failed?closedRunManifest(selected,durableRows,claims):null,cutManifest=closedRunManifest(selected,rows,claims);
  // A run that was current at the export cut is never eligible, even if it closes while I/O is pending.
  const manifest=selected!==target.runId&&durableManifest&&cutManifest&&JSON.stringify(durableManifest)===JSON.stringify(cutManifest)&&rows.every(s=>JSON.stringify(s.events)===JSON.stringify(durableRows.find(d=>d.id===s.id)?.events))?cutManifest:null;
  if(gaps.length)warning("Known diagnostic run coverage gap: a recorded continuation is missing or inconsistent. History cannot be cleared.");
  if(!rows.length)warning("No segments were available for the requested run; coverage is unknown.");const total=counts(rows.flatMap(s=>s.events));const record={schema:engagementSchema,runId:selected,currentRunId:target.runId,currentSegment:target.id,build,scope:"one diagnostic run; counts describe exported delivered events only",exportCut:{segmentId:target.id,seq:locals.find(x=>x.segment===target)?.cut??null},segments:rows,claims,runCoverage:{status:!readable?"read-failed":gaps.length?"known-gap":failed?"memory-or-partial":durableManifest&&cutManifest&&JSON.stringify(durableManifest)===JSON.stringify(cutManifest)?"closed-durable-observed-cut":"partial-or-unknown",gaps},deletionManifest:manifest,counts:total,storageStatus:failed?"memory-or-partial":readable?"indexeddb-plus-memory-cut":"read-failed",recordingErrors:rows.reduce((n,s)=>n+(s.recordingErrors??0),0),pageRecordingErrors:recordingErrors,warnings:[...warnings],limitations:["Only delivered trusted document events are captured; no browser, OS, or native-dialog clicks.","Pointer sequences, raw activations and commands are distinct, non-additive observations; association candidates are not physical click counts.","An open or unclean segment may have a missing tail or whole unknown segments. Contiguous observations do not establish completeness.","File-origin IndexedDB and tab continuity vary by browser; no history uses canonical localStorage.","No timing measure establishes thinking, attention or enjoyment."]};
  if(readFailure)record.readFailure=readFailure;
  if(manifest)exportReceipts.set(record,JSON.stringify(manifest));return record;
 }
 // Reclaim only known older builds, with bounded discovery and atomic
 // closure/claim revalidation. No canonical save access, no same-build clear.
 async function cleanupObsolete(){
  await bootReady;if(cleanup.status!=="not-started")return cleanup;
  cleanup={status:"running",discarded:[],retained:[],unknownOmissionsPossible:false};
  const predecessorDigests=options.predecessorDigests??[];
  try{
   const inv=await store.versionInventory(1024);cleanup.unknownOmissionsPossible=!!inv.truncated;
   const older=inv.rows.filter(r=>obsoleteBuild(r.build,build,predecessorDigests)),other=inv.rows.filter(r=>r.build?.digest!==build.digest&&!obsoleteBuild(r.build,build,predecessorDigests));
   for(const r of other)cleanup.retained.push({runId:r.id,build:r.build,reason:"not-proven-older"});
   for(const r of older.slice(0,32)){try{if(await store.discardObsoleteRun(r.id,build,predecessorDigests)){cleanup.discarded.push(r.id);knownRuns.delete(r.id)}else cleanup.retained.push({runId:r.id,build:r.build,reason:"open-or-unresolved"})}catch{cleanup.retained.push({runId:r.id,build:r.build,reason:"cleanup-failed"})}}
   for(const r of older.slice(32))cleanup.retained.push({runId:r.id,build:r.build,reason:"cleanup-work-limit"});
   cleanup.status="finished";if(cleanup.unknownOmissionsPossible||cleanup.retained.some(r=>r.reason==="cleanup-failed"||r.reason==="cleanup-work-limit"))warning("Obsolete diagnostic cleanup incomplete; details included in playtest export.");
  }catch{cleanup.status="inventory-failed";cleanup.unknownOmissionsPossible=true;warning("Obsolete diagnostic inventory unavailable; old histories retained.")}
  return cleanup;
 }
 // Current-run export only: retain the canonical cut across asynchronous reads.
 const exportLimits=Object.freeze({segments:4096,chunks:8192,events:200000,characters:64000000,readMs:10000});
 async function snapshotForExport(limits=exportLimits,includeVersion=false){
  const target=current,deadline=wall()+limits.readMs,used={segments:0,chunks:0,events:0,characters:0},locals=[],localOmitted=new Set(),knownAtCut=new Set(knownRuns.keys());let reason=null;
  const budget={check(){if(reason)throw Error(reason);if(wall()>=deadline){reason="Diagnostic export read deadline exceeded";throw Error(reason)}},take(value,events=0,segments=0,chunks=0){this.check();const chars=JSON.stringify(value).length;for(const [k,n] of Object.entries({events,segments,chunks,characters:chars})){if(used[k]+n>limits[k]){reason="Diagnostic export "+k+" limit exceeded";throw Error(reason)}}used.events+=events;used.segments+=segments;used.chunks+=chunks;used.characters+=chars}};
  function wait(p){let timer;const remaining=deadline-wall();if(remaining<=0){reason="Diagnostic export read deadline exceeded";return Promise.reject(Error(reason))}return Promise.race([p,new Promise((_,reject)=>{timer=win.setTimeout(()=>{reason="Diagnostic export read deadline exceeded";reject(Error(reason))},remaining)})]).finally(()=>win.clearTimeout?.(timer))}
  const unavailable=e=>({schema:engagementSchema,runId:target.runId,currentRunId:target.runId,currentSegment:target.id,build,scope:"current run only; prior runs intentionally excluded",exportCut:{segmentId:target.id,seq:target.seq},storageStatus:"unavailable",runCoverage:{status:"export-omitted",gaps:[]},deletionManifest:null,segments:[],claims:[],readFailure:reason??String(e?.message??e),warnings:["Current diagnostic history unavailable at export; canonical record is unaffected."],exportLimits:limits,exportBudgetUsed:used});
  const cutSeq=target.seq;
  try{
   // The startup segment can be resolved to a predecessor run while awaiting its witness.
   // Include that target and same-run locals at the synchronous cut; never scan other histories.
   for(const s of segments.values())if(s.runId===target.runId||includeVersion){try{const metadata=meta(s);budget.take(metadata,0,1);for(const e of s.pending)budget.take(e,1);locals.push({segment:s,cut:s.seq,pending:s.pending.slice(),metadata})}catch(e){if(s.runId===target.runId)throw e;localOmitted.add(s)}}
   await wait(bootReady);
   const record=await snapshot(target.runId,{target,locals},async id=>{budget.check();try{return await wait(store.readRun(id,budget))}catch(e){throw Error(reason??String(e?.message??e))}});
   record.scope="current run only; prior runs intentionally excluded; counts describe exported delivered events only";
   record.exportLimits=limits;record.exportBudgetUsed=used;
   if(includeVersion){
    // Current canonical cut is exact; other tabs/attempts are independent read
    // cuts. They do not share the current canonical final state.
    const history={schema:engagementSchema,build,scope:"other attempts of this exact build; independent observed cuts",currentRunId:record.runId,inventoryStatus:"not-read",unknownOmissionsPossible:false,omitted:[],attempts:[],cleanup:JSON.parse(JSON.stringify(cleanup))};
    record.scope="current attempt only; other attempts separately identified in versionHistory; counts describe exported delivered events only";record.versionHistory=history;
    const candidates=new Map();
    function add(x){if(x.build?.digest===build.digest&&x.id!==record.runId){if(!knownAtCut.has(x.id)&&knownRuns.has(x.id)){history.omitted.push({runId:x.id,reason:"local attempt started after export cut"});return}candidates.set(x.id,x)}}
    for(const id of knownAtCut){const x=knownRuns.get(id);if(x)add(x)}
    for(const x of locals)add({id:x.segment.runId,build:x.metadata.build});
    try{budget.check();const inv=await wait(store.versionInventory(1024));history.inventoryStatus="read";history.unknownOmissionsPossible=!!inv.truncated;for(const x of inv.rows)add(x)}catch(e){history.inventoryStatus="read-failed";history.unknownOmissionsPossible=true;history.inventoryFailure=reason??String(e?.message??e)}
    for(const id of candidates.keys()){
     if([...localOmitted].some(s=>s.runId===id)||reason){history.omitted.push({runId:id,reason:reason??"local copy bound"});continue}
     try{const attempt=await snapshot(id,{target,locals},async selected=>{budget.check();try{return await wait(store.readRun(selected,budget))}catch(e){throw Error(reason??String(e?.message??e))}});
      if(attempt.segments.some(s=>s.build?.digest!==build.digest)){history.omitted.push({runId:id,reason:"mixed or mismatched build"});continue}
      if(!attempt.segments.length){history.omitted.push({runId:id,reason:attempt.readFailure??"no available segments"});continue}
      // A diagnostic export is not deletion authorization for this build.
      attempt.deletionManifest=null;attempt.exportCut=null;attempt.scope="one other attempt of current build; independent per-segment read cuts";history.attempts.push(attempt)
     }catch(e){history.omitted.push({runId:id,reason:reason??String(e?.message??e)})}
    }
   }
   return record;
  }catch(e){const record=unavailable(e);record.exportCut.seq=cutSeq;return record}
 }
 async function recentRuns(){await bootReady;try{for(const x of await store.recentRuns(20))knownRuns.set(x.id,x)}catch{}return [...knownRuns.values()].filter(x=>x.id!==current.runId).sort((a,b)=>b.updatedAt-a.updatedAt)}
 function exportedRun(record){
  const id=record?.runId;if(!safeToken(id))return false;
  // Only the exact snapshot object returned by this recorder can authorize a clear.
  const receipt=exportReceipts.get(record);exported.delete(id);
  if(!receipt||id===current.runId||JSON.stringify(record.deletionManifest)!==receipt)return false;
  exported.set(id,JSON.parse(receipt));return true;
 }
 async function clearPrior(id){await bootReady;if(id===current.runId||!exported.has(id)||[...segments.values()].some(s=>s.runId===id&&(s.endSeq===null||s.pending.length)))return false;try{const ok=await store.clearClosedRun(id,exported.get(id));if(!ok)exported.delete(id);if(ok){knownRuns.delete(id);exported.delete(id);for(const [k,s] of segments)if(s.runId===id)segments.delete(k);note("prior-diagnostic-history-cleared",{runId:id})}return ok}catch{warning("Prior diagnostic history could not be cleared.");return false}}
 return {handle,note,command,confirm,token,canonicalSave,startupReady,beginBoundary,endBoundary,snapshot,snapshotForExport,snapshotVersionForExport:(limits=exportLimits)=>snapshotForExport(limits,true),cleanupObsolete,recentRuns,exportedRun,clearPrior,flush};
}
