import assert from 'node:assert/strict';
import {chromium,firefox} from 'playwright';
import {session,comparison,apiFor} from '../workshop-api.mjs';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';

const output=fileURLToPath(new URL('./test-output/',import.meta.url));
await mkdir(output,{recursive:true});
const server=spawn(process.execPath,[fileURLToPath(new URL('./serve.mjs',import.meta.url))],{env:{...process.env,PORT:"4173"},stdio:["ignore","pipe","pipe"]});
let serverLog="";server.stdout.on("data",b=>serverLog+=b);server.stderr.on("data",b=>serverLog+=b);
const url="http://127.0.0.1:4173/web/index.html";
const weights={thermal:.1,binding:.15,runic:.75},seed=123456789;
const amb=operator=>({op:"ambient",operator}),birth=operator=>({op:"animate",operator,mode:"conservative"}),retire=(id,property,replacement)=>({op:"retire",id,property,replacement}),forge=(operator,property)=>({op:"forge",operator,property}),renew=(operator,target,property="runic")=>({op:"reincarnate",operator,target,property,retain:"both"});
const reports=[];
try{
 for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===99)throw Error("Server did not launch: "+serverLog);await new Promise(r=>setTimeout(r,100));}
 for(const [name,type] of [["chromium",chromium],["firefox",firefox]]){
  const browser=await type.launch({headless:true});const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});const page=await context.newPage();const errors=[],checks=[];let expected=null,acceptDialog=true;
  page.on("pageerror",e=>errors.push(e.message));page.on("dialog",d=>acceptDialog?d.accept():d.dismiss());
  const click=id=>page.locator("#"+id).click(),select=(id,v)=>page.locator("#"+id).selectOption(String(v)),fill=(id,v)=>page.locator("#"+id).fill(String(v));
  const read=async()=>{await click("export");const value=await page.locator("#save-text").inputValue();return apiFor(expected).load(value);};
  const parity=async(label)=>{const actual=await read();assert.deepEqual(actual,expected,label);return actual;};
  const action=async(id,a)=>{await click(id);expected=apiFor(expected).dispatch(expected,a);};
  const mark=(id,detail)=>{checks.push({id,pass:true,detail});console.log(name+" "+id+" PASS");};
  async function begin(scenario,fixture="baseline",mode="deterministic",opts={}){
    await select("variant",opts.variant??"normal");await select("scenario",scenario);await fill("seed",opts.seed??seed);
    if(opts.variant){await select("comparison-property",opts.property??"thermal");expected=comparison.start(scenario,opts.variant,opts.seed??seed,opts.property??"thermal");}
    else{
      await select("fixture",fixture);await select("mode",mode);for(const k of Object.keys(weights))await fill("weight-"+k,(opts.weights??weights)[k]*100);
      if(scenario==="continuity")await select("initial-lineage",opts.lineage??1);
      expected=session.start(scenario,opts.seed??seed,opts.weights??weights,{fixture,mode,lineage:scenario==="continuity"?opts.lineage??1:null});
    }
    await click("start");await parity("foundation");
  }
  async function fields(c){
    await select("op",c.op);
    if(c.operator!==undefined||c.id!==undefined)await select("operator",c.operator??c.id);
    for(const [k,id] of [["target","target"],["replacement","replacement"],["property","property"],["retain","retain"],["mode","animation"],["role","role"]])if(c[k]!==undefined){if(id==="animation"&&expected.schema==="comparison-1"){assert.equal(c[k],"conservative");assert.equal(await page.locator("#animation").inputValue(),"conservative");}else await select(id,c[k]);}
  }
  async function batch(commands){
    for(const c of commands){await fields(c);await click("queue-add");}
    if(commands.length)await action("execute",{type:"tick",commands});
    else if(expected.schema==="comparison-1")await action("step",{type:"tick"});
    else await action("step",{type:"tick"});
  }
  async function demo(c){await fields(c);await click("demo-preview");await action("demonstrate",{type:"demonstrate",command:c});}
  async function auth(c,expose=false){await fields(c);await click("transition-preview");await action(expose?"expose":"authorize",{type:"authorize",command:c,expose});}
  async function policy(p,overrides={}){
    await select("policy",p);
    for(const [k,v] of Object.entries(overrides)){const el=page.locator("#policy-"+k);if(typeof v==="boolean")await el.setChecked(v);else if(k==="property")await el.selectOption(v);else await el.fill(String(v));}
    const actual=await page.locator("#policy-options [data-option]").evaluateAll(els=>Object.fromEntries(els.map(el=>[el.dataset.option,el.type==="checkbox"?el.checked:el.type==="number"?Number(el.value):el.value])));
    await action("apply-policy",{type:"policy",name:p,overrides:actual});
  }
  async function steps(n,until=null){
    // Exercise actual button listeners, not a test-only dispatch hook. Stop
    // precisely at the number of reference actions computed below.
    let count=0;while(count<n&&(!until||!until(expected))){expected=apiFor(expected).dispatch(expected,expected.state.recovery.transition?{type:"resolve"}:{type:"tick"});count++;}
    await page.locator("#step").evaluate((b,n)=>{for(let i=0;i<n;i++){if(b.disabled)throw Error("Step disabled at "+i);b.click();}},count);
    await parity("autonomous "+count+" steps");return count;
  }
  async function importState(s){
    const raw=apiFor(s).save(s);
    await fill("save-text",raw);await click("import");expected=apiFor(s).load(raw);await parity("import");
  }
  async function prepContinuity(){
    for(let i=0;i<3;i++)await batch([amb(2),amb(1)]);
    await batch([birth(1),amb(2)]);await batch([birth(1),amb(3)]);
    await demo(retire(2,"thermal",3));await demo(forge(1,"thermal"));await auth(renew(1,1));await action("resolve",{type:"resolve"});
  }
  async function prepConservation(fixture){
    if(fixture==="baseline"){
      await batch([birth(2),amb(1)]);await batch([birth(2),amb(1)]);await demo(retire(2,"binding",3));
      await batch([birth(1),{op:"reclaim"},amb(3)]);await batch([birth(1),amb(3)]);await demo(forge(1,"binding"));
    }else{
      await batch([birth(2)]);await batch([birth(2)]);await demo(retire(2,"binding",3));
      await batch([{op:"reconstruct",operator:1}]);await batch([{op:"reconstruct",operator:1}]);await demo(forge(1,"binding"));await demo(retire(3,"none",4));
    }
  }
  try{
   await page.goto(url);await page.locator("#start").waitFor();
   for(const scenario of ["expansion","conservation","continuity"])for(const fixture of ["baseline","constrained"]){
    await begin(scenario,fixture);
    if(scenario==="expansion")await policy(fixture==="baseline"?"conservative":"thermal");
    if(scenario==="conservation"){await prepConservation(fixture);await policy(fixture==="baseline"?"reconstruction":"materialFirst");}
    if(scenario==="continuity"){await prepContinuity();await policy("renew",fixture==="baseline"?{renewAt:23}:{renewAt:15,materialReserve:4,reclaimMinimum:1});}
    await steps(180,v=>v.objective.completed);
    assert.ok(expected.objective.completed,"Unreachable objective "+scenario+" "+fixture);
    mark("C1-C4-"+scenario+"-"+fixture,{tick:expected.objective.completed.tick,mastery:expected.state.mastery,evidence:expected.objective.completed.evidence});
   }
   for(const fixture of ["baseline","constrained"]){
    await begin("continuity",fixture,"deterministic",{lineage:2});
    for(let i=0;i<2;i++)await batch([birth(2),amb(1)]);
    for(let i=0;i<3;i++)await batch([amb(3),amb(4)]);
    for(let i=0;i<2;i++)await batch([birth(3),amb(2)]);
    await demo(retire(3,"runic",5));await auth(renew(1,2));await action("resolve",{type:"resolve"});
    const id=expected.state.workers.find(w=>w.lineage===2).id;
    await demo(retire(4,"thermal",6));await demo(forge(id,"thermal"));await auth(renew(id,id));await action("resolve",{type:"resolve"});
    await policy("renew",{renewAt:fixture==="baseline"?23:15,materialReserve:4,reclaimMinimum:1,allowSelfSupport:true});
    await steps(180,v=>v.objective.completed);
    assert.ok(expected.objective.completed);assert.equal(expected.objective.completed.evidence.lineage,2);
    mark("C1-C4-selected-lineage-2-"+fixture,{tick:expected.objective.completed.tick,evidence:expected.objective.completed.evidence});
   }
   await begin("expansion");
   await select("investigation","retire:thermal");await action("investigate",{type:"investigate",path:"retire:thermal"});assert.equal(expected.state.mastery.length,0);
   assert.match(await page.locator("#known").innerText(),/thermal/);
   await fields({op:"convert",operator:2});await click("preview");assert.match(await page.locator("#preview-result").innerText(),/conversion inputs\/operator/);
   const before=expected.state.stats.ambient;
   await batch([{op:"assign",id:1,role:"animate"},{op:"assign",id:2,role:"ambient"}]);
   await policy("routes");await steps(5);assert.ok(expected.state.stats.ambient>before&&expected.state.stats.births>0);
   await action("stop-policy",{type:"policy",name:null});await parity("stop routes");
   mark("C2-C3-route", {ambient:expected.state.stats.ambient,births:expected.state.stats.births});
   // Show autonomous succession after actual player demonstrations; named
   // and editable route policy controls use the same guarded planner.
   await begin("conservation","baseline");await prepConservation("baseline");await policy("reconstruction");const f0=expected.state.stats.forged,r0=expected.state.stats.retired;
   await steps(180);assert.ok(expected.state.stats.forged-f0>=2&&expected.state.stats.retired-r0>=2);
   mark("C3-repeatable-retire-forge",{forged:expected.state.stats.forged-f0,retired:expected.state.stats.retired-r0});
   await begin("conservation","baseline");await prepConservation("baseline");
   await policy("routes",{property:"binding",retire:true,forge:true,cultivate:true,reclaim:true,target:10,specialists:2});
   await batch([{op:"assign",id:1,role:"reconstruct"},{op:"assign",id:4,role:"animate"},{op:"assign",id:5,role:"ambient"}]);const customStart=expected.state.stats;
   await steps(180);assert.ok(expected.state.stats.forged-customStart.forged>=2&&expected.state.stats.retired-customStart.retired>=2&&expected.state.stats.manual===customStart.manual);
   mark("C3-custom-succession",{forged:expected.state.stats.forged-customStart.forged,retired:expected.state.stats.retired-customStart.retired});
   await begin("continuity","baseline");await prepContinuity();await policy("renew",{renewAt:15});const n0=expected.state.stats.renewed;await steps(100);assert.ok(expected.state.stats.renewed-n0>=2);
   mark("C3-repeatable-renewal",{renewed:expected.state.stats.renewed-n0});
   // Every mode, actual risky operation, active-transition persistence.
   for(const mode of ["seeded","architecture"]){
    await begin("continuity","baseline",mode);await auth(renew(1,1));
    const saved=expected;await importState(saved);await action("resolve",{type:"resolve"});await parity("risk replay "+mode);
    if(expected.state.recovery.transition)await action("abort",{type:"abort"});
    mark("C5-"+mode,{status:session.inspect(expected).recoveryStatus,history:expected.state.recovery.history});
   }
   await begin("continuity");await auth(renew(1,1));await action("abort",{type:"abort"});assert.equal(expected.state.recovery.history.at(-1).outcome,"stagnation");
   await auth(renew(1,1));await action("resolve",{type:"resolve"});assert.equal(expected.state.recovery.history.at(-1).outcome,"advancement");
   mark("C5-protected-outcomes",{history:expected.state.recovery.history});
   await begin("continuity","baseline","seeded",{weights:{thermal:.8,binding:.1,runic:.1}});
   await action("lich",{type:"manualAnimate"});await demo(retire(2,"none",3));await batch([amb(3)]);await steps(22);
   await action("lich",{type:"manualAnimate"});await steps(1);assert.equal(expected.state.tick,27);
   await auth(renew(1,3,"none"),false);
   while(expected.state.recovery.transition)await action("resolve",{type:"resolve"});
   assert.equal(expected.state.recovery.history.at(-1).outcome,"stagnation");assert.ok(expected.state.recovery.history.at(-1).attempts>0);await parity("protected failure");
   mark("C5-protected-stochastic-stagnation",{history:expected.state.recovery.history});
   await begin("continuity","baseline","seeded",{weights:{thermal:.8,binding:.1,runic:.1}});
   await action("lich",{type:"manualAnimate"});await demo(retire(2,"none",3));await batch([amb(3)]);await steps(24);
   assert.equal(expected.state.tick,27);
   await fields(renew(1,3,"none"));await click("transition-preview");assert.match(await page.locator("#preview-result").innerText(),/"recovery": null/);
   const pre=expected;acceptDialog=false;await click("expose");acceptDialog=true;await parity("declined exposure");assert.deepEqual(expected,pre);
   await auth(renew(1,3,"none"),true);
   while(expected.state.recovery.transition)await action("resolve",{type:"resolve"});
   assert.equal(session.inspect(expected).recoveryStatus,"collapsed");await action("founder",{type:"founder"});await parity("founder");assert.equal(session.inspect(expected).recoveryStatus,"protected");
   mark("C5-exposed-collapse-founder",{history:expected.state.recovery.history});
   // Labeled constructed post-exposure boundary for the conditional control.
   let u=session.start("conservation",1,{thermal:.9,binding:0,runic:.1},{fixture:"constrained",mode:"seeded"});u.state.inventory.remains=0;u.state.inventory.mana=3;u.state.inventory.material=2;u.state.workers.forEach(w=>w.integrity=3);u.objective.trace[0].material=2;u.state.recovery.authorizations=1;u.state.recovery.history=[{path:"renew:none:none:both",started:0,ended:0,outcome:"unverified",reason:"constructed browser boundary",attempts:0,expose:true}];u.exposure={authorization:1};
   await importState(u);assert.match(await page.locator("#recovery-status").innerText(),/^uncertified/);
   const alternatives=session.inspect(expected).recoveryAssessment.alternatives,idx=alternatives.findIndex(r=>r.command.op==="reconstruct");assert.ok(idx>=0);await action("alternative-"+idx,{type:"attemptRecovery",command:alternatives[idx].command});await parity("conditional");assert.equal(session.inspect(expected).recoveryStatus,"protected");
   mark("C5-conditional-boundary",{constructed:true,alternatives});
   const failing=JSON.parse(session.save(u));failing.state.reliability.rng=123456789;await importState(failing);
   await action("alternative-"+idx,{type:"attemptRecovery",command:alternatives[idx].command});assert.equal(session.inspect(expected).recoveryStatus,"uncertified");
   for(let i=0;i<30&&session.inspect(expected).recoveryStatus==="uncertified";i++)await action("recover",{type:"recover"});
   for(let i=0;i<30&&session.inspect(expected).recoveryStatus==="collapsed";i++)await action("founder",{type:"founder"});
   assert.equal(session.inspect(expected).recoveryStatus,"protected");await parity("conditional failure recovery");
   mark("C5-conditional-failure-recovery",{constructed:true,failures:expected.state.reliability.failures});
   // Invalid save cannot replace a session; saved active state replays.
   await begin("expansion");const original=expected;await fill("save-text",'{"schema":99}');await click("import");assert.match(await page.locator("#notice").innerText(),/Import rejected/);await parity("invalid save leaves state");
   await fields(amb(1));await click("queue-add");await fill("save-text",session.save(original));await click("import");expected=original;await parity("valid import clears queue");assert.equal(await page.locator("#queue li").count(),0);
   await select("speed",250);await click("run");await page.waitForTimeout(620);await click("pause");
   const raw=await page.locator("#clock").innerText(),ticks=Number(raw.match(/Cycle (\d+)/)[1]);assert.ok(ticks>=1&&ticks<=4,"Unexpected timer ticks "+ticks);
   for(let i=0;i<ticks;i++)expected=session.dispatch(expected,{type:"tick"});
   await parity("timer parity");await page.waitForTimeout(400);await parity("pause stable");
   await page.locator("#step").focus();await page.keyboard.press("Enter");expected=session.dispatch(expected,{type:"tick"});await parity("keyboard step");
   mark("C6-timing-persistence",{ticks,keyboard:true});
   await begin("expansion");const foundation=expected;await steps(3);
   acceptDialog=false;await click("restart");acceptDialog=true;await parity("declined restart");
   await click("restart");expected=foundation;await parity("confirmed restart");
   await select("speed",250);await page.evaluate(()=>{document.getElementById("run").click();const s=document.getElementById("speed");s.value="2000";s.dispatchEvent(new Event("change"));});await page.waitForTimeout(400);
   await click("pause");await parity("speed change cancels prior timer");
   await select("speed",250);await page.evaluate(()=>{document.getElementById("run").click();window.dispatchEvent(new PageTransitionEvent("pagehide"));});await page.waitForTimeout(400);await parity("pagehide cancels timer");
   mark("C1-C6-restart-and-race",{confirmedRestart:true,declinedRestart:true,oldTimerCancelled:true,pagehide:true});
   // Deterministic matched tasks. Explicit commands use identical resources,
   // and all variants must actually forge the chosen property.
   for(const variant of ["A","B","C"]){
    await begin("expansion","baseline","deterministic",{variant,property:"thermal"});
    const ensure=async cost=>{for(let i=0;Object.entries(cost).some(([k,v])=>expected.state.inventory[k]<v);i++){assert.ok(i<20);await batch(expected.state.inventory.material<(cost.material??0)?[{op:"reclaim"}]:[amb(1)]);}};
    for(let i=0;i<2;i++){await ensure({remains:1,mana:4});await batch([birth(1),...(variant==="A"?[]:[amb(2)])]);}
    if(variant==="A"){await ensure({material:2,mana:4});await batch([{op:"craft",property:"thermal"}]);}
    else{await batch([amb(2)]);await batch([retire(2,"thermal",3)]);}
    await ensure({material:2,mana:4,thermal:1});await batch([forge(1,"thermal")]);
    assert.ok(expected.completed);await parity("comparison "+variant);const newForm=expected.state.workers.find(w=>w.id===expected.completed.form);
    assert.equal(newForm.property,variant==="C"?"thermal":"none");
    if(variant==="C"){await batch([{op:"convert",operator:newForm.id}]);assert.ok(expected.state.stats.converted>0);}
    await policy("repeat");const beforeRepeat=expected.state.stats;await steps(90);
    assert.ok(expected.state.stats.forged-beforeRepeat.forged>=2);assert.equal(expected.state.stats.manual,beforeRepeat.manual);
    const repeatForges=expected.state.stats.forged-beforeRepeat.forged;
    const logDownload=page.waitForEvent("download");await click("download-log");const file=await logDownload;await file.saveAs(output+name+"-variant-"+variant+".json");
    const saved=expected;await importState(saved);await parity("comparison journal replay");
    mark("C7-variant-"+variant,{task:expected.completed,property:newForm.property,repeatForges});
   }
   const {readFile}=await import("node:fs/promises"),record=JSON.parse(await readFile(output+name+"-variant-C.json","utf8"));assert.ok(record.initialSave&&record.finalSave&&record.actions.length>0&&record.activeMs>=record.runningMs);mark("C7-local-experiment-export",{activeMs:record.activeMs,actions:record.actions.length});
   await begin("continuity","baseline");await prepContinuity();await policy("renew");await steps(12);await page.screenshot({path:output+name+"-workshop.png",fullPage:true});
   assert.equal(errors.length,0,errors.join("\n"));mark("C8-C9-browser",{version:browser.version(),errors});
   reports.push({browser:name,version:browser.version(),checks,passed:checks.length});
  }catch(err){await page.screenshot({path:output+name+"-failure.png",fullPage:true}).catch(()=>{});console.error(name,err,errors,await page.locator("#notice").innerText().catch(()=>""));reports.push({browser:name,version:browser.version(),checks,error:String(err),errors});process.exitCode=1;}
  finally{await context.close();await browser.close();}
 }
}finally{server.kill();await writeFile(output+"browser-results.json",JSON.stringify(reports,null,2)+"\n");console.log(JSON.stringify(reports,null,2));}
