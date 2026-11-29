export function mountTimedPlaytest(api){
  const $=id=>document.getElementById(id),node=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;},put=(id,txt)=>{$(id).textContent=txt;};
  const copy=x=>JSON.parse(JSON.stringify(x)),KEY="mortifacture-timed-playtest-1",propNames={none:"Animated servants",thermal:"Thermal specialists",binding:"Binding specialists",runic:"Runic specialists"},taskNames={draw:"Draw mana",recover:"Recover remains",embody:"Create your body",animate:"Animate servant",ambient:"Gather mana",reclaim:"Reclaim material",retire:"Retire a form",forge:"Forge specialist",convert:"Convert remains",reconstruct:"Reconstruct form",renew:"Renew a lineage"};
  let v=api.start(),initial=api.save(v),rejections=[],active=!document.hidden,anchor=performance.now(),base=v.core.nowMs,next=api.nextEvent(v),lastSaved=performance.now(),choice=null,groupSignature="",lastNotice="",storage=true,broken=false;
  function feedback(s,error=false){put("feedback",s);$("feedback").classList.toggle("error",error);}
  try{const raw=localStorage.getItem(KEY);if(raw){v=api.load(raw);initial=api.save(v);base=v.core.nowMs;next=api.nextEvent(v);}}catch(e){feedback("Previous timed save could not be restored: "+e.message,true);}
  function now(){return active?Math.max(v.core.nowMs,base+Math.floor(performance.now()-anchor)):v.core.nowMs;}
  function reanchor(){base=v.core.nowMs;anchor=performance.now();next=api.nextEvent(v);}
  function saveLocal(){if(!storage)return;try{localStorage.setItem(KEY,api.save(v));}catch{storage=false;put("save-status","Local saving unavailable; export a save manually.");}}
  function sync(){if(broken)return;const t=now();if(t>v.core.nowMs){v=api.advanceTo(v,t);next=api.nextEvent(v);}}
  function fail(e){broken=true;feedback("Simulation stopped: "+e.message+". Export the playtest record.",true);console.error(e);}
  function submit(r){
    if(broken)return;
    try{sync();v=api.submit(v,r);next=api.nextEvent(v);choice=null;$("chooser").hidden=true;saveLocal();render();if(r.type==="allocate")feedback(r.delta>0?"Repeat assignment set.":"Assignment removed; active work finishes normally.");if(r.type==="target")feedback("Population target updated.");}
    catch(e){rejections.push({at:v.core.nowMs,request:copy(r),reason:e.message});feedback(e.message,true);render(false);}
  }
  const work=c=>submit({type:"work",command:c}),cost=j=>Object.entries(j?.cost??{}).map(([k,n])=>n+" "+k).join(" · ")||"No resources consumed",seconds=ms=>(ms/1000).toFixed(ms%1000?1:0)+"s";
  function button(id,label,detail,fn,disabled=false){const b=node("button");if(id)b.id=id;b.append(node("span",label),node("small",detail));b.disabled=disabled;b.addEventListener("click",fn);return b;}
  function updateButton(b,label,detail,disabled){b.firstElementChild.textContent=label;b.lastElementChild.textContent=detail;b.disabled=disabled;}
  function routine(op){
    const s=v.core,kind=op==="ambient"||op==="convert"?"thermal":op==="animate"||op==="reconstruct"?"binding":null;
    const forms=s.workers.filter(w=>!v.roles[w.id]&&api.taskCapable(w,op)&&!api.busy(s,w.id)).sort((a,b)=>(kind?b[kind]-a[kind]:0)||b.integrity-a.integrity||a.id-b.id);
    let reason="No unassigned, available worker.";
    for(const w of forms){const c={op,actor:w.id},p=api.preview(v,c);if(p.accepted)return {c,p};reason=p.reason;}
    return {reason};
  }
  function personal(op){const c={op,actor:"lich"},p=api.preview(v,c);return p.accepted?{c,p}:{reason:p.reason};}
  function description(key,x){
    const s=v.core,defined={draw:["Draw ambient mana","+2 mana · 2s"],recover:[s.stage==="phylactery"?"Draw nearby remains":"Recover remains",s.stage==="phylactery"?"1 mana → 1 remains · 1.5s":"+1 remains · 1.5s"],embody:["Create your body","1 remains + 3 mana · 5s"],animate:["Animate servant","Lich · 1 remains + 3 mana · 3s"],ambient:["Worker: gather mana","+2 mana · thermal experience · 2s"],"worker-animate":["Worker: animate servant","1 remains + 4 mana · binding experience · 3s"],reclaim:["Reclaim material","1 remains → 2 material · 2s"],convert:["Convert remains","Thermal specialist · 1 remains → 6 mana · 2s"],reconstruct:["Reconstruct form","Binding specialist · 2 material + 3 mana · 3s"],retire:["Retire a form","Trade a worker for material and an eligible imprint"],forge:["Forge specialist","2 material + 4 mana + imprint · qualified binder"],renew:["Renew a lineage","2 material + 3 mana · preserve experience"]};
    const [label,detail]=defined[key];if(key==="embody"&&s.stage!=="phylactery")return [label,"Completed · physical form acquired",true];
    if(["retire","forge","renew"].includes(key))return [label,detail,false];
    return [label,x?.c?detail:(x?.reason??detail),!x?.c];
  }
  function action(key){
    if(broken)return;
    try{sync();if(["retire","forge","renew"].includes(key)){choice=key;renderChooser();$("chooser").scrollIntoView({block:"nearest"});return;}const x=["ambient","worker-animate","convert","reconstruct"].includes(key)?routine(key==="worker-animate"?"animate":key):personal(key);if(x.c)work(x.c);else{rejections.push({at:v.core.nowMs,action:key,reason:x.reason});feedback(x.reason,true);render(false);}}
    catch(e){fail(e);}
  }
  function updateActions(){
    const host=$("actions");
    for(const key of v.discovered){
      let b=$("action-"+key);
      if(!b){b=button("action-"+key,"","",()=>action(key));host.append(b);}
      const x=["retire","forge","renew"].includes(key)?null:["ambient","worker-animate","convert","reconstruct"].includes(key)?routine(key==="worker-animate"?"animate":key):personal(key);
      const [label,detail,disabled]=description(key,x);updateButton(b,label,detail,disabled||broken);
      b.classList.toggle("primary",v.core.stage==="phylactery"&&key===v.discovered.at(-1));
    }
    // Only restart/load may replace a discovery sequence.
    for(const b of [...host.children])if(!v.discovered.includes(b.id.slice(7)))b.remove();
    host.classList.toggle("compact",v.core.stage==="founded");
  }
  function renderResources(){
    const s=v.core,host=$("resources");const ks=s.stage==="founded"?["mana","remains","material",...["thermal","binding","runic"].filter(p=>s.inventory[p]>0||s.mastery.includes("retire:"+p))]:["mana","remains"];
    const labels={mana:"Mana",remains:"Remains",material:"Material",thermal:"Thermal imprint",binding:"Binding imprint",runic:"Runic imprint"};
    for(const k of ks){let el=$("resource-"+k);if(!el){el=node("div",undefined,"resource");el.id="resource-"+k;el.append(node("span",labels[k]),node("strong","0"));host.append(el);}el.lastElementChild.textContent=s.inventory[k];}
    for(const el of [...host.children])if(!ks.includes(el.id.slice(9)))el.remove();
    host.classList.toggle("founded",s.stage==="founded");
  }
  function renderJobs(){
    const s=v.core,map=new Map();
    for(const j of s.jobs){
      const actor=j.command.actor,w=s.workers.find(x=>x.id===actor),key=actor==="lich"?"lich":(w?.property??"none")+":"+j.command.op;
      if(!map.has(key))map.set(key,[]);map.get(key).push(j);
    }
    const host=$("jobs");host.replaceChildren();
    for(const [key,js] of map){
      const earliest=js.slice().sort((a,b)=>a.dueMs-b.dueMs||a.id-b.id)[0],el=node("div",undefined,"job"),label=key==="lich"?"Lich · "+taskNames[earliest.command.op]:(propNames[key.split(":")[0]]+" · "+taskNames[earliest.command.op]);
      const row=node("div",undefined,"job-label");row.append(node("span",label+(js.length>1?" ×"+js.length:"")),node("strong","", "job-time"));
      const meter=node("progress");meter.max=earliest.dueMs-earliest.startMs;meter.dataset.start=earliest.startMs;meter.dataset.due=earliest.dueMs;meter.setAttribute("aria-label",label+" progress");el.append(row,meter);
      if(js.length>1)el.append(node("p","Next of "+js.length+" independent completions","small"));
      if(earliest.risky)el.append(node("p","Success chance at start: "+Math.round(100*earliest.probability)+"%","small"));
      host.append(el);
    }
    if(!map.size)host.append(node("p",s.stage==="founded"?"No active operations.":"Ready for your next action.","small"));
    updateMeters();
  }
  function updateMeters(){const t=now();for(const m of $("jobs").querySelectorAll("progress")){const start=Number(m.dataset.start),due=Number(m.dataset.due);m.value=Math.max(0,Math.min(m.max,t-start));m.previousElementSibling.lastElementChild.textContent=seconds(Math.max(0,due-t));}put("elapsed",seconds(t)+" active");}
  function renderGroups(){
    const s=v.core,models=Object.keys(propNames).map(p=>{const ws=s.workers.filter(w=>w.property===p),rows=["ambient","animate","reclaim","convert","reconstruct"].filter(t=>v.learned.includes(t)&&ws.some(w=>api.taskCapable(w,t))).map(t=>({task:t,count:ws.filter(w=>v.roles[w.id]===t).length,plus:!!api.select(v,p,t,1),minus:!!api.select(v,p,t,-1)}));return {p,n:ws.length,busy:ws.filter(w=>api.busy(s,w.id)).length,assigned:ws.filter(w=>v.roles[w.id]).length,available:ws.filter(w=>!v.roles[w.id]&&!api.busy(s,w.id)).length,rows};}).filter(m=>m.n);
    const sig=JSON.stringify(models);if(sig===groupSignature)return;groupSignature=sig;
    const host=$("workers");host.replaceChildren();
    for(const m of models){
      const el=node("div",undefined,"worker"),row=node("div",undefined,"job-label");row.append(node("h3",propNames[m.p]),node("strong",String(m.n)));el.append(row,node("p",m.assigned+" repeat assigned · "+m.busy+" working · "+(m.available)+" available"));
      if(!m.rows.length)el.append(node("p","Complete a worker task once to unlock repeat assignment."));
      for(const r of m.rows){const row=node("div",undefined,"allocation"),label=node("span",taskNames[r.task]),minus=node("button","−"),plus=node("button","+");minus.id="alloc-"+m.p+"-"+r.task+"-minus";plus.id="alloc-"+m.p+"-"+r.task+"-plus";minus.setAttribute("aria-label","Remove "+propNames[m.p]+" from "+taskNames[r.task]);plus.setAttribute("aria-label","Assign "+propNames[m.p]+" to "+taskNames[r.task]);minus.disabled=!r.minus;plus.disabled=!r.plus;minus.onclick=()=>submit({type:"allocate",property:m.p,task:r.task,delta:-1});plus.onclick=()=>submit({type:"allocate",property:m.p,task:r.task,delta:1});row.append(label,minus,node("strong",String(r.count)),plus);el.append(row);}
      host.append(el);
    }
  }
  function renderPath(){
    const s=v.core,ws=s.workers,therm=Math.max(0,...ws.map(w=>w.thermal)),bind=Math.max(0,...ws.map(w=>w.binding)),hybrid=ws.filter(w=>w.thermal>=3&&w.binding>=2).length;
    put("path-thermal",Math.min(3,therm)+"/3 thermal services → remains-to-mana conversion");
    put("path-binding",Math.min(2,bind)+"/2 binding services → reconstruction from material");
    put("path-runic",hybrid?hybrid+" eligible mixed-history form(s)":"Both histories on one form → lineage renewal");
    put("path-forge","Forging needs 2 material, 4 mana, an imprint, and a living binder with 2 successful binding services.");
    put("path-goal",ws.some(w=>w.property!=="none")?"Your inherited capabilities can change how you sustain the workforce.":therm>=3||bind>=2?"A qualified form can be retained or retired for an imprint. Retirement removes its present production.":"Choose how to cultivate your workers. Gathering and animation build different histories.");
  }
  function renderChooser(){
    if(!choice){$("chooser").hidden=true;return;}
    const s=v.core,host=$("choices");host.replaceChildren();$("chooser").hidden=false;
    const add=(label,detail,c,id)=>{const p=api.preview(v,c);const extra=p.accepted?(p.job.risky?" · "+Math.round(p.job.probability*100)+"% success":""):( " · "+p.reason);host.append(button(id,label,detail+extra,()=>work(c),!p.accepted));};
    if(choice==="cultivate"){
      put("choose-title","Cultivate a specific form");put("choose-help","Select an individual only when its particular history matters. This can develop both affinities on the same form. Release repeat assignments first.");
      for(const w of s.workers.slice().sort((a,b)=>a.id-b.id)){for(const op of ["ambient","animate",...(v.discovered.includes("reclaim")?["reclaim"]:[])])add("#"+w.id+" · "+taskNames[op],"History "+w.thermal+"T/"+w.binding+"B; integrity "+Math.ceil(w.integrity/10000)+"/30. "+(op==="ambient"?"+2 mana; thermal service":op==="animate"?"1 remains + 4 mana; binding service":"1 remains → 2 material"),{op,actor:w.id},"cultivate-"+w.id+"-"+op);}
    }else if(choice==="retire"){
      put("choose-title","Retire a form");put("choose-help","This removes the worker permanently. Choose one eligible imprint. Keep another recovery route and a qualified binder. Release repeat assignments before selecting a donor.");
      for(const w of s.workers.filter(w=>w.thermal>=3||w.binding>=2).sort((a,b)=>a.integrity-b.integrity||a.id-b.id)){
        for(const p of ["thermal","binding","runic"].filter(p=>p==="thermal"?w.thermal>=3:p==="binding"?w.binding>=2:w.thermal>=3&&w.binding>=2))add("#"+w.id+" · extract "+p,"Lose this "+propNames[w.property].toLowerCase().replace(/s$/,"")+"; +1 material +1 "+p+" imprint. Integrity "+Math.ceil(w.integrity/10000)+"/30; history "+w.thermal+"T/"+w.binding+"B. Forge after retirement: "+(s.workers.some(b=>b.id!==w.id&&b.binding>=2)?"another qualified binder exists":"another qualified binder still needed")+", "+Math.max(0,2-(s.inventory.material+1))+" more material, "+Math.max(0,4-s.inventory.mana)+" more mana at current stock.",{op:"retire",actor:"lich",target:w.id,property:p,replacement:null},"retire-"+w.id+"-"+p);
      }
    }else if(choice==="forge"){
      put("choose-title","Forge inherited capability");put("choose-help","Consumes the imprint, 2 material and 4 mana even on failure. A qualified binder performs the work. Reliability reflects current architecture; protection preserves a recovery route.");
      for(const p of ["thermal","binding","runic"].filter(p=>s.mastery.includes("retire:"+p)))for(const w of s.workers.filter(w=>w.binding>=2))add("Forge "+p+" · binder #"+w.id,"2 material + 4 mana + 1 "+p+" imprint. New specialist if successful.",{op:"forge",actor:w.id,property:p},"forge-"+w.id+"-"+p);
    }else{
      put("choose-title","Renew a lineage");put("choose-help","Protected single attempt. Preserve both histories and current property; paid failure applies temporary deterioration. Exposed transitions and retry/abort are not in this opening candidate.");
      for(const w of s.workers.filter(w=>w.property==="runic"))for(const t of s.workers)add("Renew #"+t.id+" · operator #"+w.id,"2 material + 3 mana. Preserve lineage and both histories; replace physical form.",{op:"renew",actor:w.id,target:t.id,property:t.property,retain:"both"},"renew-"+w.id+"-"+t.id);
    }
    if(!host.childElementCount)host.append(node("p","No eligible form or binder yet. Review the service histories and requirements.","small"));
  }
  function render(refreshChooser=true){
    const s=v.core,founded=s.stage==="founded";$("game").classList.toggle("established",founded);
    $("phylactery").toggleAttribute("hidden",s.stage!=="phylactery");$("vessel").toggleAttribute("hidden",s.stage==="phylactery");
    put("form-name",s.stage==="phylactery"?"Phylactery":"The Lich");
    put("form-caption",s.stage==="phylactery"?"Physical capabilities unavailable":founded?"Immortal animator · independent productive capacity":"Physical capabilities restored");
    put("narrative",s.stage==="phylactery"?"Consciousness returns. You have no flesh, no limbs, no voice. Only a fragment of your former essence remains.":founded?"Your first civilization begins in the remains of the old world.":"Your essence inhabits a vessel. Animate another form to begin a workforce.");
    put("lesson",s.stage==="phylactery"?"Gather energy and matter to build a vessel.":founded?"Work with your servants, or delegate a demonstrated task.":"Gather the inputs for your first servant.");
    renderResources();updateActions();renderJobs();$("workers-section").hidden=!founded;$("pathways").hidden=!founded;
    if(founded){put("worker-count",s.workers.length+" animated · 1 lich");put("protection","Protected · "+v.guardStarts+" safeguard starts");put("target-count",v.target);$("target-minus").disabled=v.target<=1;$("target-plus").disabled=v.target>=api.config.technicalCap-1;renderGroups();renderPath();put("production-summary",v.manualStarts+" personal/manual starts · "+v.autoStarts+" delegated starts");}
    if(refreshChooser&&choice)renderChooser();
    if(v.notice&&JSON.stringify(v.notice)!==lastNotice){lastNotice=JSON.stringify(v.notice);feedback(v.notice.text,v.notice.text.includes("failed"));}
    updateMeters();
  }
  function download(filename,data){const u=URL.createObjectURL(new Blob([data],{type:"application/json"})),a=node("a");a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
  $("menu-toggle").onclick=()=>{$("menu").hidden=!$("menu").hidden;$("menu-toggle").setAttribute("aria-expanded",String(!$("menu").hidden));};
  $("save").onclick=()=>{try{sync();saveLocal();download("mortifacture-timed-save.json",api.save(v));render();}catch(e){fail(e);}};
  $("export-log").onclick=()=>{try{if(!broken)sync();download("mortifacture-D2-03-record.json",JSON.stringify({schema:"D2-03-candidate",initial,final:api.save(v),events:v.core.events,rejections,stats:{...v.core.stats,manualStarts:v.manualStarts,autoStarts:v.autoStarts,guardStarts:v.guardStarts},userAgent:navigator.userAgent},null,2));render();}catch(e){fail(e);}};
  $("load").onchange=async e=>{try{const file=e.target.files[0];if(!file)return;const loaded=api.load(await file.text());v=loaded;initial=api.save(v);rejections=[];choice=null;broken=false;groupSignature="";lastNotice="";$("actions").replaceChildren();$("workers").replaceChildren();$("chooser").hidden=true;reanchor();saveLocal();render();feedback("Save restored. Time continues.");}catch(err){feedback("Save rejected: "+err.message,true);}finally{e.target.value="";}};
  $("new").onclick=()=>{if(!confirm("Start a fresh timed Awakening? Export first if you want to preserve this session."))return;v=api.start();initial=api.save(v);rejections=[];broken=false;choice=null;groupSignature="";lastNotice="";$("actions").replaceChildren();$("workers").replaceChildren();$("chooser").hidden=true;reanchor();saveLocal();render();feedback("A new awakening begins.");};
  $("cultivate-specific").onclick=()=>{try{sync();choice="cultivate";renderChooser();$("chooser").scrollIntoView({block:"nearest"});}catch(e){fail(e);}};
  $("target-minus").onclick=()=>submit({type:"target",count:v.target-1});$("target-plus").onclick=()=>submit({type:"target",count:v.target+1});$("close-chooser").onclick=()=>{choice=null;$("chooser").hidden=true;};
  function freeze(){if(!active)return;try{sync();active=false;saveLocal();updateMeters();}catch(e){active=false;fail(e);}}
  function resume(){if(active||document.hidden)return;active=true;reanchor();render();}
  document.addEventListener("visibilitychange",()=>document.hidden?freeze():resume());window.addEventListener("pagehide",freeze);window.addEventListener("pageshow",resume);
  setInterval(()=>{if(!active||broken)return;try{const t=now();if(t>=next){sync();render();saveLocal();}else updateMeters();if(performance.now()-lastSaved>=2000){sync();saveLocal();lastSaved=performance.now();}}catch(e){fail(e);}},100);
  reanchor();render();
}
