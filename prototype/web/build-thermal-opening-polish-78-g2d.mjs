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
 "../thermal-opening-state-77.mjs",
 "../thermal-opening-development.mjs",
 "../thermal-opening-release-77.mjs",
 "../thermal-opening-furnace-78.mjs",
 "../thermal-opening-workforce.mjs",
 "../thermal-opening-conduction-77.mjs",
 "../thermal-opening-extraction-77.mjs",
 "../thermal-opening-empower-workforce-76.mjs",
 "../thermal-opening-g2d-observation-78.mjs",
 "../thermal-opening-polish-78-g2d-engine.mjs",
 "./workshop-presentation.mjs",
 "./portrait-scenes-g2bc-78.mjs",
 "./compact-actions-g2bc-r1-78.mjs",
 "./thermal-opening-furnace-view-78.mjs",
 "./workshop-workforce-view-g2bc-r1-78.mjs",
 "./workshop-resource-view-g2d-78.mjs",
 "./action-card-groups-g2d-78.mjs",
 "./architecture-view-g2bc-r1-78.mjs",
 "./conduction-view-g2bc-r1-78.mjs",
 ["./compact-actions-u1.mjs","./extraction-view-77.mjs"],
 "./lich-view-g2bc-r2-78.mjs",
 "./g2bc-r1-ui-intent-78.mjs",
 "./thermal-opening-polish-78-g2d-ui.mjs",
];
async function embed(source){
 if(typeof source==="string")return clean(await read(source));
 // The unchanged extraction view imports the historical card renderer.
 // Keep its dependency private so native ESM and the standalone use the same view.
 const legacy=(await Promise.all(source.map(read))).map(clean).join("\n");
 return "const {renderExtractionCard,renderExtractionPanel}=(()=>{\n"+legacy+"\nreturn {renderExtractionCard,renderExtractionPanel};\n})();";
}
const src=(await Promise.all(sources.map(embed))).join("\n")+"\nmountConversionOpening(conversionOpening);";
const css=(await Promise.all(["./breakthrough-ui.css","./scheduler-ui.css","./thermal-ui.css","./conversion-ui.css","./thermal-opening-polish-g2bc-r2-78.css"].map(read))).join("\n");
const html=(await read("./conversion-ui.html")).replace("<!--STYLE-->",()=>"<style>"+css+"</style>").replace("<!--SCRIPT-->",()=>"<script>"+src.replace(/<\/script/gi,"<\\/script")+"</script>");
const out=new URL("./test-output/",import.meta.url);await mkdir(out,{recursive:true});await writeFile(new URL("mortifacture-thermal-opening-polish-78-g2d.html",out),html);

if(process.argv.includes("--write"))await writeFile(new URL("./mortifacture-thermal-opening-polish-78-g2d.html",import.meta.url),html);
if(process.argv.includes("--check")){const committed=await read("./mortifacture-thermal-opening-polish-78-g2d.html");if(html!==committed){const digest=s=>createHash("sha256").update(s).digest("hex");throw Error("Standalone candidate stale: generated "+digest(html)+" vs committed "+digest(committed)+". Regenerate from same source revision.")}console.log("Standalone candidate matches deterministic source build.")}
