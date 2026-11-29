import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const modules=[
 ['engine',['createEngine']],['recovery',['createRecoveryEngine']],
 ['lifecycle',['prepareLifecycle','lifecycleRequests']],['objectives',['createObjectiveExperiment']],
 ['scarcity',['createScarcityExperiment']],['session',['createSessionAPI']],
 ['workshop-api',['session','comparison','apiFor','importWorkshop']],['origin',['createOriginGame','origin']]
];
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
let js='"use strict";\n';
for(const [name,exports] of modules){
 const src=(await read('../'+name+'.mjs')).replace(/^import[^\n]*\n/gm,'').replace(/^export (function|const) /gm,'$1 ');
 if(/^\s*(?:import|export)\s/m.test(src))throw Error('Unbundled module syntax: '+name);
 js+='const {'+exports.join(',')+'}=(()=>{\n'+src+'\nreturn {'+exports.join(',')+'};\n})();\n';
}
const app=(await read('./play.mjs')).replace(/^import[^\n]*\n/gm,'');
js+='(()=>{\n'+app+'\n})();';
const css=await read('./play.css'),html=(await read('./play.html')).replace('<link rel="stylesheet" href="./play.css">','<style>'+css+'</style>').replace('<script type="module" src="./play.mjs"></script>','<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>');
const dir=new URL('./test-output/',import.meta.url);await mkdir(dir,{recursive:true});const out=new URL('mortifacture-awakening.html',dir);await writeFile(out,html);console.log(fileURLToPath(out));
