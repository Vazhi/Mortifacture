import assert from 'node:assert/strict';
import {chromium,firefox} from 'playwright';
import {origin} from '../origin.mjs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const out=fileURLToPath(new URL('./test-output/',import.meta.url));await mkdir(out,{recursive:true});
const url=pathToFileURL(out+'mortifacture-awakening.html').href,reports=[];
for(const [name,type] of [['chromium',chromium],['firefox',firefox]]){
 const browser=await type.launch({headless:true});
 for(const width of [360,412]){
  const ctx=await browser.newContext({viewport:{width,height:850},hasTouch:true,...(name==='chromium'?{isMobile:true,deviceScaleFactor:2.75}:{}),acceptDownloads:true});
  const page=await ctx.newPage(),errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  let expected=origin.start();
  const tap=async id=>{const el=page.locator('#'+id);await el.scrollIntoViewIfNeeded();await el.tap();};
  const tick=async(intent=null)=>{expected=origin.advance(expected,intent);await page.clock.runFor(10000);assert.equal(await page.locator('#cycle').innerText(),'Cycle '+origin.view(expected).tick);};
  const act=async(id,intent)=>{await tap(id);assert.match(await page.locator('#pending').innerText(),/committed/);await tick(intent);};
  const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow');
  const save=async()=>{if(await page.locator('#menu').isHidden())await tap('menu-toggle');const f=page.waitForEvent('download');await tap('save');const dl=await f,p=out+name+'-'+width+'-awakening-save.json';await dl.saveAs(p);const actual=origin.load(await readFile(p,'utf8'));assert.deepEqual(actual,expected);return p;};
  try{
   await page.clock.install();await page.goto(url);await overflow();
   assert.equal(await page.locator('#form-name').innerText(),'Phylactery');assert.ok(await page.locator('#phylactery').isVisible());assert.ok(await page.locator('#vessel').isHidden());assert.equal(await page.locator('#actions button').count(),1);
   assert.equal(await page.locator('#action-draw').innerText(),'Draw ambient mana\nGather 2 mana.');
   assert.ok(await page.locator('#workers-section').isHidden());assert.equal(await page.getByRole('button',{name:/pause|step|speed/i}).count(),0);
   await page.screenshot({path:out+name+'-'+width+'-awakening.png'});
   // Clock keeps running while session menu is open.
   await tap('menu-toggle');await tick();await tap('menu-toggle');checks.push('P2-continuous-menu');
   for(const a of ['draw','recover','draw','embody'])await act('action-'+a,a);
   assert.equal(await page.locator('#form-name').innerText(),'The Lich');assert.ok(await page.locator('#phylactery').isHidden());assert.ok(await page.locator('#vessel').isVisible());assert.ok(await page.locator('#workers-section').isHidden());
   const p=await save();await tap('menu-toggle');
   await page.reload();await page.locator('#form-name').waitFor();assert.equal(await page.locator('#cycle').innerText(),'Cycle '+origin.view(expected).tick);
   await tap('menu-toggle');await page.locator('#load').setInputFiles(p);await page.locator('#feedback').getByText('Save restored. Time continues.').waitFor();
   await tap('menu-toggle');
   for(const a of ['recover','draw','draw','animate'])await act('action-'+a,a);
   assert.equal(await page.locator('#worker-count').innerText(),'1 animated · 1 lich');assert.ok(await page.locator('#advanced').isHidden());
   await tap('action-gather');await act('gather-1',{kind:'gather',operator:1});
   for(let i=0;i<3;i++)await tick();
   await tap('action-birth');await act('birth-1',{kind:'birth',operator:1});
   await act('action-delegate',{kind:'delegate'});for(let i=0;i<4;i++)await tick();
   assert.ok(await page.locator('#advanced').isVisible());assert.equal(await page.locator('#action-retire').count(),0);
   await act('action-reclaim',{kind:'reclaim'});assert.ok(await page.locator('#action-retire').isVisible());assert.equal(await page.locator('#action-forge').count(),0);
   await act('action-toggle-production',{kind:'policy',name:null,overrides:{}});await tick();assert.equal(expected.workshop.policy,null);
   await overflow();await save();checks.push('P1-P3-P6-paid-origin-and-disclosure');
   await tap('menu-toggle');await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:out+name+'-'+width+'-origin-workshop.png'});await tap('menu-toggle');
   const d=page.waitForEvent('download');await tap('export-log');const dl=await d;const path=out+name+'-'+width+'-origin-log.json';await dl.saveAs(path);const record=JSON.parse(await readFile(path,'utf8'));assert.ok(record.log.length>0);assert.equal(record.final,origin.save(expected));
   assert.equal(errors.length,0,errors.join('\n'));checks.push('P4-P7-portrait-file-export');
   reports.push({browser:name,version:browser.version(),width,pass:true,checks});console.log(name+' '+width+' awakening PASS');
  }catch(e){reports.push({browser:name,width,pass:false,checks,error:String(e),errors});console.error(e);process.exitCode=1;await page.screenshot({path:out+name+'-'+width+'-awakening-failure.png'}).catch(()=>{});}
  finally{await ctx.close();}
 }
 await browser.close();
}
await writeFile(out+'awakening-results.json',JSON.stringify(reports,null,2)+'\n');console.log(JSON.stringify(reports,null,2));
