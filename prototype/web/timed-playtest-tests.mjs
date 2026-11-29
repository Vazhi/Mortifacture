import assert from 'node:assert/strict';
import {chromium,firefox} from 'playwright';
import {timedPlaytest as api} from '../timed-playtest.mjs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const out=fileURLToPath(new URL('./test-output/',import.meta.url));await mkdir(out,{recursive:true});
const artifact=out+'mortifacture-timed-playtest.html',url=pathToFileURL(artifact).href;
assert.equal(await readFile(artifact,'utf8'),await readFile(new URL('./mortifacture-timed-playtest.html',import.meta.url),'utf8'),'Checked-in standalone differs from generated build');
const results=[];
for(const [name,type] of [['chromium',chromium],['firefox',firefox]]){
 const browser=await type.launch({headless:true});
 for(const width of [360,412]){
  const ctx=await browser.newContext({viewport:{width,height:850},hasTouch:true,...(name==='chromium'?{isMobile:true,deviceScaleFactor:2.75}:{}),acceptDownloads:true});
  const page=await ctx.newPage(),errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  const el=id=>page.locator('#'+id);
  const tap=async id=>{await el(id).scrollIntoViewIfNeeded();await el(id).tap();};
  const tick=async ms=>page.clock.runFor(ms);
  const act=async(id,ms)=>{await tap('action-'+id);await tick(ms+250);};
  const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow');
  const stock=async k=>Number(await el('resource-'+k).locator('strong').innerText());
  const download=async(id,filename)=>{const f=page.waitForEvent('download');await tap(id);const d=await f,path=out+name+'-'+width+'-'+filename;await d.saveAs(path);return path;};
  try{
   await page.clock.install();await page.goto(url);
   assert.equal(await el('form-name').innerText(),'Phylactery');assert.ok(await el('phylactery').isVisible());assert.ok(await el('vessel').isHidden());assert.equal(await page.locator('#actions button').count(),1);await overflow();await page.screenshot({path:out+name+'-'+width+'-timed-opening.png'});
   await tap('action-draw');assert.equal(await stock('mana'),0);assert.equal(await page.locator('#jobs progress').count(),1);await tick(2100);assert.equal(await stock('mana'),2);
   await act('recover',1500);await act('draw',2000);await act('embody',5000);assert.equal(await el('form-name').innerText(),'The Lich');assert.ok(await el('vessel').isVisible());assert.ok(await el('phylactery').isHidden());checks.push('immediate-timers-paid-embodiment');
   await act('recover',1500);await act('draw',2000);await act('draw',2000);await act('animate',3000);assert.ok(await el('workers-section').isVisible());assert.match(await el('worker-count').innerText(),/^1 animated/);
   const before=await page.locator('#actions button').evaluateAll(bs=>bs.map(b=>b.id));await tap('action-ambient');await tap('action-recover');assert.equal(await page.locator('#jobs progress').count(),2);await tick(2200);
   assert.ok(await el('alloc-none-ambient-plus').isVisible());await tap('alloc-none-ambient-plus');await tap('action-draw');await tick(2300);assert.ok((await el('production-summary').innerText()).includes('delegated starts'));checks.push('parallel-operations-and-delegation');
   await tap('alloc-none-ambient-minus');await tick(2200);assert.ok(await el('action-retire').isVisible());
   const after=await page.locator('#actions button').evaluateAll(bs=>bs.map(b=>b.id));assert.deepEqual(after.slice(0,before.length),before);await tap('action-retire');assert.ok(await el('chooser').isVisible());assert.ok(await el('retire-1-thermal').isDisabled());await tap('close-chooser');checks.push('stable-unlocks-and-protected-retirement-preview');
   await tap('action-draw');await tick(500);await tap('menu-toggle');const savePath=await download('save','timed-save.json');const saved=api.load(await readFile(savePath,'utf8'));assert.ok(saved.core.jobs.some(j=>j.command.op==='draw'),'Save should include in-flight action');await tick(2100);
   await el('load').setInputFiles(savePath);await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('Save restored'));assert.ok(await page.locator('#jobs progress').count()>=1);await tick(2200);await overflow();checks.push('in-flight-export-import');
   await tap('menu-toggle');await page.clock.fastForward(300000);assert.match(await el('worker-count').innerText(),/^[1-9][0-9]* animated/);assert.ok(!(await el('feedback').innerText()).includes('Simulation stopped'));await overflow();
   await tap('menu-toggle');const logPath=await download('export-log','timed-log.json');const record=JSON.parse(await readFile(logPath,'utf8'));const final=api.load(record.final);assert.ok(api.certificate(final.core));assert.ok(final.core.nowMs>=300000);assert.ok(record.events.some(e=>e.origin==='auto'));assert.ok(final.guardStarts>0);assert.equal(errors.length,0,errors.join('\n'));checks.push('five-minute-protected-play-and-export');
   await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:out+name+'-'+width+'-timed-workforce.png'});results.push({name,width,version:browser.version(),pass:true,checks});console.log(name+' '+width+' timed PASS');
  }catch(e){results.push({name,width,pass:false,checks,error:String(e),errors});console.error(e);process.exitCode=1;await page.screenshot({path:out+name+'-'+width+'-timed-failure.png'}).catch(()=>{});}
  finally{await ctx.close();}
 }
 await browser.close();
}
await writeFile(out+'timed-results.json',JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));
