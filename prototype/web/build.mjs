import {readFile,writeFile,readdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
const read=p=>readFile(new URL(p,import.meta.url),"utf8");
const clean=s=>s.replace(/^import[^\n]*\n/gm,"").replace(/^export (function|const) /gm,"$1 ");
// Ordered compartments share the original engine/UI lexical scopes.
async function assembleDirectory(directory){
 const url=new URL(directory,import.meta.url);
 const names=(await readdir(url)).filter(name=>name.endsWith(".mjs.part")).sort();
 return (await Promise.all(names.map(name=>readFile(new URL(name,url),"utf8")))).join("");
}
export async function assembleSources(){
 const [engine,ui]=await Promise.all([assembleDirectory("../engine/"),assembleDirectory("./ui/")]);
 await Promise.all([writeFile(new URL("../engine.mjs",import.meta.url),engine),writeFile(new URL("./ui.mjs",import.meta.url),ui)]);
}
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
 "../engine.mjs",
 "./workshop-presentation.mjs",
 "./portrait-scenes-g2bc-78.mjs",
 "./compact-actions-g2d-r2-78.mjs",
 "./thermal-opening-furnace-view-78.mjs",
 "./workshop-workforce-view-g2d-r5-78.mjs",
 "./workshop-resource-view-g2d-r5-78.mjs",
 "./action-card-groups-g2d-78.mjs",
 "./architecture-view-g2d-r2-78.mjs",
 "./conduction-view-g2bc-r1-78.mjs",
 "./extraction-view-g2d-r2-78.mjs",
 "./lich-view-g2bc-r2-78.mjs",
 "./g2bc-r1-ui-intent-78.mjs",
 "./ui.mjs",
];
async function embed(source){return clean(await read(source))}
async function main(){
 if(process.argv.length!==3||!["--write","--check","--promote"].includes(process.argv[2]))throw Error("Usage: node prototype/web/build.mjs --write|--check|--promote");
 await assembleSources();
 const src=(await Promise.all(sources.map(embed))).join("\n")+"\nmountConversionOpening(conversionOpening);";
 const css=(await Promise.all(["./breakthrough-ui.css","./scheduler-ui.css","./thermal-ui.css","./conversion-ui.css","./thermal-opening-polish-g2d-r4-78.css"].map(read))).join("\n");
 const html=(await read("./conversion-ui.html")).replace("<!--STYLE-->",()=>"<style>"+css+"</style>").replace("<!--SCRIPT-->",()=>"<script>"+src.replace(/<\/script/gi,"<\\/script")+"</script>");
 if(process.argv.includes("--write"))await writeFile(new URL("./development.html",import.meta.url),html);
 if(process.argv.includes("--check")||process.argv.includes("--promote")){const committed=await read("./development.html");if(html!==committed){const digest=s=>createHash("sha256").update(s).digest("hex");throw Error("Standalone candidate stale: generated "+digest(html)+" vs committed "+digest(committed)+". Regenerate from same source revision.")}console.log("Standalone candidate matches deterministic source build.")}
 if(process.argv.includes("--promote"))await writeFile(new URL("./stable.html",import.meta.url),html.replace('data-build-slot="development"','data-build-slot="stable"'));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main();
