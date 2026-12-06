// Development-only. Do not import this into the ordinary runtime.
export function createEngagementRecorder(context,build,env=globalThis){
 const prefix="mortifacture-engagement-dev-v1:",doc=env.document,win=env.window??env;
 const started=env.performance.now(),epoch=env.Date.now(),id=env.crypto?.randomUUID?.()??epoch+"-"+Math.random().toString(36).slice(2);
 const events=[],dirty=new Set(),size=128,warnings=new Set();
 let origin=null,storage=null,blocked=false,recordingErrors=0;
 try{storage=env.localStorage;if(!storage)throw Error("unavailable")}catch{blocked=true;warnings.add("Local storage unavailable; current-page memory only.")}
 function state(){try{return context()??null}catch{return null}}
 function add(kind,details={},source=origin){try{const seq=events.length+1;events.push({seq,ms:Math.max(0,Math.round(env.performance.now()-started)),kind,origin:source,context:state(),...details});dirty.add(Math.floor((seq-1)/size));return seq}catch{recordingErrors++;return null}}
 function target(e){
  const node=e.target?.nodeType===1?e.target:e.target?.parentElement;
  const el=node?.closest?.("button,[role=button],summary,input,select,textarea,a,label,[data-resource]")??node;if(!el)return null;
  const data={};for(const k of ["op","admit","go","tool","nav","select","mode","resource","resourceView","policyOpen","policyForm","portraitBack","experimentDetail","participantGo","trialOp","trialId","trialIntensity","customTrial","thermalExperiment","conductionStep","empowerPolicy","modify","priority","batch","demand","close","disclosure","portraitTasks","tutorial","request"]){const v=el.dataset?.[k];if(typeof v!=="string")continue;if(k==="request"){try{const q=JSON.parse(v);data.request={type:q.type,op:q.op,kind:q.kind,mode:q.mode}}catch{data.request="invalid"}}else data[k]=v.slice(0,120)}
  return {tag:el.tagName?.toLowerCase(),id:el.id||null,role:el.getAttribute?.("role")??null,type:el.getAttribute?.("type")??null,disabled:!!el.disabled||el.getAttribute?.("aria-disabled")==="true",data};
 }
 function gesture(kind,d){const seq=add(kind,d,null);origin=seq;const clear=()=>{if(origin===seq)origin=null};if(env.queueMicrotask)env.queueMicrotask(clear);else Promise.resolve().then(clear)}
 function input(e){if(!e.isTrusted)return;try{
  const d={target:target(e),button:e.button??null,buttons:e.buttons??null,pointerType:e.pointerType||null,pointerId:e.pointerId??null,detail:e.detail??null,x:e.clientX??null,y:e.clientY??null};
  if(e.type==="click"||e.type==="auxclick"){gesture(e.type,{...d,activation:e.detail===0&&!e.pointerType?"non-pointer":"pointer"});return}
  if(e.type==="change"||e.type==="submit"){gesture(e.type,d);return}
  if(e.type==="keydown"){if(["Enter"," ","Escape"].includes(e.key)&&!e.repeat)gesture("activation-key",{target:d.target,key:e.key});return}
  add(e.type,d,null);
 }catch{recordingErrors++}}
 for(const type of ["pointerdown","pointerup","pointercancel","click","auxclick","contextmenu","change","submit","keydown"])doc.addEventListener(type,input,{capture:true,passive:true});
 function lifecycle(kind){add(kind,{visibility:doc.visibilityState,focused:doc.hasFocus?.()??null},null)}
 function chunk(n){return {id,build,epoch,chunk:n,events:events.slice(n*size,(n+1)*size)}}
 function flush(){if(blocked||!storage)return;for(const n of [...dirty]){try{storage.setItem(prefix+id+":"+n,JSON.stringify(chunk(n)));dirty.delete(n)}catch{blocked=true;warnings.add("Storage quota or permission failure; unsaved events remain in page memory. Export before closing.");break}}}
 doc.addEventListener("visibilitychange",()=>{lifecycle("visibility");if(doc.hidden)flush()});
 win.addEventListener("focus",()=>lifecycle("focus"));win.addEventListener("blur",()=>lifecycle("blur"));win.addEventListener("pagehide",()=>{lifecycle("pagehide");flush()});win.setInterval(flush,3000);lifecycle("page-start");
 function snapshot(){
  flush();const chunks=new Map();
  try{if(storage)for(let i=0;i<storage.length;i++){const k=storage.key(i);if(!k?.startsWith(prefix))continue;try{const a=JSON.parse(storage.getItem(k));if(typeof a.id!=="string"||!Number.isSafeInteger(a.chunk)||a.chunk<0||!Array.isArray(a.events))throw Error("invalid chunk");chunks.set(a.id+":"+a.chunk,a)}catch{warnings.add("Unreadable stored chunk; history may be incomplete.")}}}catch{warnings.add("Prior stored history could not be read.")}
  for(let i=0;i<events.length;i+=size){const n=Math.floor(i/size);chunks.set(id+":"+n,chunk(n))}
  const map=new Map();for(const a of chunks.values()){if(!map.has(a.id))map.set(a.id,{id:a.id,build:a.build,epoch:a.epoch,events:[]});map.get(a.id).events.push(...a.events)}
  const segments=[...map.values()].sort((a,b)=>a.epoch-b.epoch);
  for(const s of segments){s.events.sort((a,b)=>a.seq-b.seq);if(s.events.some((e,i)=>e.seq!==i+1))warnings.add("Stored segment sequence gap; history incomplete.")}
  const counts={pointerClicks:0,nonPointerActivations:0,pointerDowns:0,pointerUps:0,pointerCancels:0,acceptedCommands:0,rejectedCommands:0,activationKeys:0,changes:0,submits:0};
  for(const e of events){if(e.kind==="click"||e.kind==="auxclick")counts[e.activation==="pointer"?"pointerClicks":"nonPointerActivations"]++;else if(e.kind==="pointerdown")counts.pointerDowns++;else if(e.kind==="pointerup")counts.pointerUps++;else if(e.kind==="pointercancel")counts.pointerCancels++;else if(e.kind==="command")counts[e.accepted?"acceptedCommands":"rejectedCommands"]++;else if(e.kind==="activation-key")counts.activationKeys++;else if(e.kind==="change")counts.changes++;else if(e.kind==="submit")counts.submits++}
  return {schema:"mortifacture-engagement-dev-v1",currentSegment:id,currentSegmentCounts:counts,segments,storageStatus:blocked?"memory-only-or-partial":"persisted",unpersistedChunks:dirty.size,recordingErrors,warnings:[...warnings],limitations:["Only trusted events delivered to the game document are observable. Native browser/OS/dialog clicks are not.","Pointer attempts, click activations and engine commands are distinct. Do not sum them.","Time between events is not measured thinking time.","Abrupt termination can lose unflushed events. History may contain multiple runs; see boundary markers."]};
 }
 return {note:(kind,details={})=>add(kind,details),command:(r,accepted,before,after)=>{try{add("command",{request:JSON.parse(JSON.stringify(r)),accepted,before,after})}catch{recordingErrors++}},snapshot};
}
