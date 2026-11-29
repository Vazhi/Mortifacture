import assert from 'node:assert/strict';
import {chromium,firefox} from 'playwright';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {session} from '../workshop-api.mjs';
const out=fileURLToPath(new URL('./test-output/',import.meta.url));await mkdir(out,{recursive:true});
const url=pathToFileURL(out+'mortifacture-android.html').href;
const reports=[];
for(const [name,type] of [['chromium',chromium],['firefox',firefox]]){
 const browser=await type.launch({headless:true});
 for(const width of [360,412]){
  const context=await browser.newContext({viewport:{width,height:850},hasTouch:true,...(name==='chromium'?{isMobile:true,deviceScaleFactor:2.75}:{}),acceptDownloads:true});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  const tap=async id=>{const el=page.locator('#'+id);await el.scrollIntoViewIfNeeded();await el.tap();};
  const select=(id,v)=>page.locator('#'+id).selectOption(String(v));
  try{
   await page.goto(url);
   const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Portrait horizontal overflow');
   await overflow();
   await tap('start');await overflow();
   assert.ok(await page.locator('#foundation-content').isHidden());
   assert.ok(await page.locator('.portrait-nav').isVisible());
   await page.locator('.portrait-nav a[href="#graph-title"]').tap();
   const box=await page.locator('[data-node="thermal"]').boundingBox();assert.ok(box&&box.height>=44&&box.width<=width);
   await page.locator('[data-node="thermal"]').tap();assert.equal(await page.locator('#op').inputValue(),'ambient');
   await select('operator',1);await tap('queue-add');assert.equal(await page.locator('#queue li').count(),1);await tap('execute');
   await page.locator('.portrait-nav a[href="#automation-title"]').tap();
   await select('policy','conservative');await tap('apply-policy');
   await tap('step');await overflow();
   const objective=await page.locator('#objective-text').innerText();assert.match(objective,/Expansion/);
   await page.locator('.portrait-nav a[href="#persistence-title"]').tap();await tap('export');
   const raw=await page.locator('#save-text').inputValue(),actual=session.load(raw);
   let expected=session.start('expansion',123456789,{thermal:.1,binding:.15,runic:.75});
   expected=session.dispatch(expected,{type:'tick',commands:[{op:'ambient',operator:1}]});expected=session.dispatch(expected,{type:'policy',name:'conservative',overrides:{}});expected=session.dispatch(expected,{type:'tick'});assert.deepEqual(actual,expected);
   const dl=page.waitForEvent('download');await tap('download-save');const f=await dl;const savePath=out+name+'-'+width+'-save.json';await f.saveAs(savePath);assert.deepEqual(session.load(await readFile(savePath,'utf8')),expected);
   const log=page.waitForEvent('download');await tap('download-log');const l=await log;await l.saveAs(out+name+'-'+width+'-log.json');
   await page.reload();assert.ok(await page.locator('#workshop').isHidden());await page.locator('#foundation-panel details summary').tap();
   await page.locator('#initial-file').setInputFiles(savePath);await page.locator('#workshop').waitFor({state:'visible'});
   await page.locator('.portrait-nav a[href="#persistence-title"]').tap();await tap('export');assert.deepEqual(session.load(await page.locator('#save-text').inputValue()),expected);
   await page.locator('.portrait-nav a[href="#graph-title"]').tap();await overflow();await page.screenshot({path:out+name+'-'+width+'-portrait.png'});
   assert.equal(errors.length,0,errors.join('\n'));
   reports.push({browser:name,version:browser.version(),width,height:850,pass:true,offlineFile:true,saveResume:true,touch:true});
   console.log(name+' '+width+' portrait PASS');
  }catch(e){reports.push({browser:name,width,pass:false,error:String(e),errors});console.error(e);process.exitCode=1;await page.screenshot({path:out+name+'-'+width+'-portrait-failure.png'}).catch(()=>{});}
  finally{await context.close();}
 }
 await browser.close();
}
await writeFile(out+'portrait-results.json',JSON.stringify(reports,null,2)+'\n');
console.log(JSON.stringify(reports,null,2));
