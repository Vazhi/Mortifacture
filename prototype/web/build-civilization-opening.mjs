import {readFile,writeFile,mkdir} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const clean=s=>s.replace(/^import[^\n]*\n/gm,'').replace(/^export (function|const) /gm,'$1 ');
const src=(await Promise.all(['../civilization-opening.mjs','./civilization-ui.mjs'].map(read))).map(clean).join('\n')+'\nmountCivilizationOpening(civilizationOpening);';
const css=(await read('./play.css'))+'\n'+(await read('./civilization-ui.css'));
const html=(await read('./civilization-ui.html')).replace('<!--STYLE-->','<style>'+css+'</style>').replace('<!--SCRIPT-->','<script>'+src.replace(/<\/script/gi,'<\\/script')+'</script>');
const out=new URL('./test-output/',import.meta.url);await mkdir(out,{recursive:true});await writeFile(new URL('mortifacture-D2-07.html',out),html);
