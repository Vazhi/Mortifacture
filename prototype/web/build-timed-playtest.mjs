import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const clean=s=>s.replace(/^import[^\n]*\n/gm,'').replace(/^export (function|const) /gm,'$1 ');
const src=(await Promise.all(['../timed-core.mjs','../timed-playtest.mjs','./timed-ui.mjs'].map(read))).map(clean).join('\n')+'\nmountTimedPlaytest(timedPlaytest);';
const css=(await read('./play.css'))+'\n'+(await read('./timed-ui.css'));
const html=(await read('./timed-ui.html')).replace('<!--STYLE-->','<style>'+css+'</style>').replace('<!--SCRIPT-->','<script>'+src.replace(/<\/script/gi,'<\\/script')+'</script>');
const out=new URL('./test-output/',import.meta.url);await mkdir(out,{recursive:true});
const path=new URL('mortifacture-timed-playtest.html',out);await writeFile(path,html);console.log(fileURLToPath(path));
