// Focused schema70 shutdown presentation regression, not a browser/DOM test.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const html=await readFile(new URL("./mortifacture-thermal-reconciled-70.html",import.meta.url),"utf8");
const script=html.split("<script>")[1].split("</script>")[0];
const seam=' document.addEventListener("keydown",e=>{if(e.key==="Escape"';
assert(script.includes(seam));
const src=script.slice(0,script.indexOf(seam))+` return {set:(state)=>{v=state},displayStatus,sealPanelMarkup,commandBinding}; }`;
const stub={addEventListener(){}};
const {api,ui}=new Function("performance","document","window",src+"return {api:conversionOpening,ui:mountConversionOpening(conversionOpening)}")({now:()=>0},stub,stub);
let v=api.start();
const send=r=>{v=api.submit(v,r)},advance=ms=>{v=api.advanceTo(v,v.now+ms)},recur=(op,ms)=>{send({type:"select",op});advance(ms);send({type:"stop"})},buy=op=>{send({type:"invoke",op});advance(api.lichJob(v).due-v.now)};
send({type:"protectLichCommitment"});recur("draw",16000);recur("recover",9000);buy("embody");buy("animate");buy("animate");advance(15000);recur("draw",40000);buy("empower");buy("empower");recur("draw",20000);send({type:"project",op:"trialTransmutationThermal"});advance(16000);
ui.set(v);assert(!v.thermalSeal&&!ui.sealPanelMarkup());
buy("deepenDraw");ui.set(v);assert(v.thermalSeal&&api.fundedProgress(v).trip);
assert.match(ui.sealPanelMarkup(),/PRODUCTION STOPPED/);assert.match(ui.sealPanelMarkup(),/disabled>Restart production/);assert.match(ui.sealPanelMarkup(),/data-go="draw"/);
recur("draw",20000);ui.set(v);assert(v.thermalSeal&&!api.fundedProgress(v).trip);
assert.match(ui.sealPanelMarkup(),/Funding available/);assert.doesNotMatch(ui.sealPanelMarkup(),/disabled>Restart production/);
for(const op of ["refine","animate","advance","forge"]){const q=ui.displayStatus(api.status(v,op));assert(q.sealBlocked&&!q.ready,op);}
for(const op of ["draw","recover"]){const q=api.status(v,op);assert.equal(ui.displayStatus(q).ready,q.ready);}
const b=ui.commandBinding({dataset:{request:JSON.stringify({type:"restoreThermalSeal"})},id:"",type:"button",matches:()=>false});
assert.equal(b.kind,"sensitive");send(b.request);ui.set(v);assert(!v.thermalSeal&&!ui.sealPanelMarkup());assert(!ui.displayStatus(api.status(v,"refine")).sealBlocked);assert.deepEqual(api.load(api.save(v)),v);
console.log("Shutdown presentation: actual trip, funding, deliberate restart and replay PASS (markup/command binding; not native DOM).");
