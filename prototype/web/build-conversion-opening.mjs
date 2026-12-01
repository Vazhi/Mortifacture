import {readFile,writeFile,mkdir} from "node:fs/promises";
const read=p=>readFile(new URL(p,import.meta.url),"utf8");
const clean=s=>s.replace(/^import[^\n]*\n/gm,"").replace(/^export (function|const) /gm,"$1 ");
const src=(await Promise.all(["../containment-loss.mjs","../task-scheduler.mjs","../conversion-opening.mjs","./conversion-ui.mjs"].map(read))).map(clean).join("\n")+"\nmountConversionOpening(conversionOpening);";
const css=(await Promise.all(["./breakthrough-ui.css","./scheduler-ui.css","./thermal-ui.css","./conversion-ui.css"].map(read))).join("\n");
const html=(await read("./conversion-ui.html")).replace("<!--STYLE-->","<style>"+css+"</style>").replace("<!--SCRIPT-->","<script>"+src.replace(/<\/script/gi,"<\\/script")+"</script>");
const out=new URL("./test-output/",import.meta.url);await mkdir(out,{recursive:true});await writeFile(new URL("mortifacture-D-R.13-industrial.html",out),html);
