import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
const read=p=>readFile(new URL(p,import.meta.url),"utf8");
const clean=s=>s.replace(/^import[^\n]*\n/gm,"").replace(/^export (function|const) /gm,"$1 ");
// Dependencies precede callers. Embedded top-level names share classic script scope.
const sources=[
 "../task-scheduler.mjs",
 "../mana-flow.mjs",
 "../thermal-opening-polish-law.mjs",
 "../thermal-opening-state.mjs",
 "../thermal-opening-development.mjs",
 "../thermal-opening-furnace.mjs",
 "../thermal-opening-workforce.mjs",
 "../thermal-opening-conduction.mjs",
 "../thermal-opening-empower-workforce-76.mjs",
 "../thermal-opening-polish-76-engine.mjs",
 "./workshop-presentation.mjs",
 "./portrait-scenes-u1.mjs",
 "./compact-actions-u1.mjs",
 "./thermal-opening-furnace-view.mjs",
 "./workshop-workforce-view-76.mjs",
 "./workshop-resource-view-75.mjs",
 "./architecture-view-u3b.mjs",
 "./conduction-view-u2.mjs",
 "./lich-view-s2a-75.mjs",
 "./thermal-opening-polish-76-ui.mjs",
];
const src=(await Promise.all(sources.map(read))).map(clean).join("\n")+"\nmountConversionOpening(conversionOpening);";
const css=(await Promise.all(["./breakthrough-ui.css","./scheduler-ui.css","./thermal-ui.css","./conversion-ui.css","./thermal-opening-polish.css"].map(read))).join("\n");
const html=(await read("./conversion-ui.html")).replace("<!--STYLE-->","<style>"+css+"</style>").replace("<!--SCRIPT-->","<script>"+src.replace(/<\/script/gi,"<\\/script")+"</script>");
const out=new URL("./test-output/",import.meta.url);await mkdir(out,{recursive:true});await writeFile(new URL("mortifacture-thermal-opening-polish-76.html",out),html);

if(process.argv.includes("--check")){const committed=await read("./mortifacture-thermal-opening-polish-76.html");if(html!==committed){const digest=s=>createHash("sha256").update(s).digest("hex");throw Error("Standalone candidate stale: generated "+digest(html)+" vs committed "+digest(committed)+". Regenerate from same source revision.")}console.log("Standalone candidate matches deterministic source build.")}
