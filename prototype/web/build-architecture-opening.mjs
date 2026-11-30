import {readFile,writeFile,mkdir} from "node:fs/promises";
const read=p=>readFile(new URL(p,import.meta.url),"utf8");
const clean=s=>s.replace(/^import[^\n]*\n/gm,"").replace(/^export (function|const) /gm,"$1 ");
const src=(await Promise.all(["../task-scheduler.mjs","../architecture-opening.mjs","./architecture-ui.mjs"].map(read))).map(clean).join("\n")+"\nmountArchitectureOpening(architectureOpening);";
const css=(await Promise.all(["./breakthrough-ui.css","./scheduler-ui.css","./thermal-ui.css"].map(read))).join("\n");
const html=(await read("./architecture-ui.html")).replace("<!--STYLE-->","<style>"+css+"</style>").replace("<!--SCRIPT-->","<script>"+src.replace(/<\/script/gi,"<\\/script")+"</script>");
const out=new URL("./test-output/",import.meta.url);await mkdir(out,{recursive:true});await writeFile(new URL("mortifacture-D2-13-architecture.html",out),html);
