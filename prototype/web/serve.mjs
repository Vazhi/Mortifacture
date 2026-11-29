import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
import {networkInterfaces} from 'node:os';
const root=fileURLToPath(new URL('../',import.meta.url)),port=Number(process.env.PORT??4173);
const host=process.env.HOST??'127.0.0.1';
if(!['127.0.0.1','0.0.0.0'].includes(host))throw Error('HOST must be 127.0.0.1 or 0.0.0.0');
const allowed=new Set(['web/play.html','web/play.css','web/play.mjs','origin.mjs','web/index.html','web/style.css','web/app.mjs','engine.mjs','recovery.mjs','lifecycle.mjs','objectives.mjs','scarcity.mjs','session.mjs','workshop-api.mjs']);
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/'){res.writeHead(302,{Location:'/web/play.html'});return res.end();}
  const relative=decodeURIComponent(path.slice(1));
  const full=resolve(root,relative);
  if(!allowed.has(relative)||!full.startsWith(root.endsWith(sep)?root:root+sep)||!types[extname(full)]){res.writeHead(404);return res.end('Not found');}
  const bytes=await readFile(full);res.writeHead(200,{'Content-Type':types[extname(full)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(bytes);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,host,()=>{
 console.log('Mortifacture: http://127.0.0.1:'+port+'/');
 if(host==='0.0.0.0')for(const [name,interfaces] of Object.entries(networkInterfaces()))for(const i of interfaces??[])if(i.family==='IPv4'&&!i.internal)console.log(name+': http://'+i.address+':'+port+'/');
});
