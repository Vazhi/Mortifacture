import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),port=Number(process.env.PORT??4173);
const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/'){res.writeHead(302,{Location:'/web/index.html'});return res.end();}
  const relative=decodeURIComponent(path.slice(1));
  const full=resolve(root,relative);
  if(!full.startsWith(root.endsWith(sep)?root:root+sep)||!types[extname(full)]){res.writeHead(404);return res.end('Not found');}
  const bytes=await readFile(full);res.writeHead(200,{'Content-Type':types[extname(full)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(bytes);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('Mortifacture: http://127.0.0.1:'+port+'/'));
