import assert from "node:assert/strict";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-78-engine.mjs";
import {paidFurnaceFleet} from "../thermal-opening-g2a-78-test.mjs";

// Focused r2 presentation witness; all unaffected r1 trajectories remain accepted evidence.
const standalone=new URL("./mortifacture-thermal-opening-polish-78-g2bc-r2.html",import.meta.url);
const key="mortifacture-conversion-78";
const protect=v=>v.lichCommitmentProtection?v:api.submit(v,{type:"protectLichCommitment"});
function work(v,op,ms){
 const active=api.submit(v,{type:"select",op});
 return api.submit(api.advanceTo(active,active.now+ms),{type:"stop"});
}
const browser=await chromium.launch({headless:true,timeout:15000});
async function open(seed,ui={}){
 const page=await browser.newPage({viewport:{width:390,height:800}});
 page.setDefaultTimeout(4500);
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(({save,ui,key})=>{
  let now=0,timer;
  Object.defineProperty(performance,"now",{value:()=>now});
  window.setInterval=f=>(timer=f,1);
  window.g2bcTick=ms=>{now+=ms;timer()};
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({save,ui}));
 },{save:api.save(seed),ui,key});
 await page.goto(standalone.href);
 return {page,nav:page.locator("#mw .nav"),panel:page.locator("#u3-detail"),
  tick:ms=>page.evaluate(ms=>window.g2bcTick(ms),ms),
  saved:()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),
  async close(){assert.deepEqual(errors,[]);await page.close()}};
}
const personal=panel=>panel.locator("p").filter({hasText:"Personal recovery potential:"});
const reliquary=page=>page.locator('#mw-scene [data-u3-detail="reliquary"]');
async function reading(page,k,sign,color){
 const loc=page.locator("#g2bc-rate-"+k);
 assert(await loc.isVisible());
 assert.equal(await loc.getAttribute("data-rate-sign"),sign);
 assert.equal(await loc.evaluate(el=>getComputedStyle(el).color),color);
 const content=await loc.innerText();
 if(sign==="neutral")assert.equal(content,"0/s");
 else assert(content.startsWith(sign==="positive"?"+":"−"),content);
}
const drawn=protect(work(api.start(),"draw",4000));
assert(api.status(drawn,"recover").visible&&api.status(drawn,"recover").ready);
try{
 // Actual paid samples, not attribute mutations: idle, then mana-funded personal recovery.
 const a=await open(drawn),{page}=a;
 await a.tick(1000);
 await reading(page,"mana","neutral","rgb(195, 200, 208)");
 await page.locator('[data-u3-card="recover"] [data-op="recover"]').click();
 await a.tick(1500);
 await reading(page,"mana","negative","rgb(243, 170, 155)");
 await reading(page,"remains","positive","rgb(168, 220, 179)");
 if(await page.locator("#stop").isEnabled())await page.locator("#stop").click();
 await reliquary(page).click();
 assert((await personal(a.panel).innerText()).includes("Available"));
 assert.equal(await personal(a.panel).locator(".u1-remedy").count(),0,
  "Negative measured mana does not create a recovery blocker when stock is sufficient");
 await a.close();

 // Reach a real, pre-embodiment mana shortage through the engine, without mutating stock.
 let empty=drawn;
 for(let i=0;i<20&&api.status(empty,"recover").ready;i++)empty=work(empty,"recover",1500);
 const q=api.status(empty,"recover");
 assert(q.visible&&!q.current&&!q.ready);
 const missing=q.missing.find(s=>/^Need [\d,.]+ more mana$/.test(s));
 assert(missing,q.missing.join(" · "));
 const b=await open(empty);
 await reliquary(b.page).click();
 const shortage=personal(b.panel).getByRole("button",{name:missing,exact:true});
 assert(await shortage.isVisible());
 for(const reason of q.missing.filter(s=>s!==missing))assert((await personal(b.panel).innerText()).includes(reason));
 await shortage.click();
 const info=b.page.locator("#info");
 assert(await info.isVisible());
 await info.getByRole("button",{name:api.ops.draw[1],exact:true}).click();
 assert(await b.page.locator('[data-u3-card="draw"] [data-op="draw"]').isVisible());
 await b.page.locator("#mw-content [data-deficit-return]").click();
 assert(await b.panel.isVisible());
 assert(await shortage.evaluate(el=>document.activeElement===el));
 assert.equal((await b.saved()).save,api.save(empty));
 await b.close();
 console.log("PASS r2 actual computed signed colors, authoritative personal recovery shortage, producer and focused return, no inferred deficit");

 // Restore the retired wrapper directly to Architecture on a lawful paid fleet save.
 const fleet=protect(paidFurnaceFleet());
 const c=await open(fleet,{uiVersion:"78-g2bc",screen:"Strategy",choice:"direction",portraitPage:"work",portraitTool:"architecture",portraitDetail:true});
 const p=c.page,arch=c.nav.getByRole("button",{name:"Architecture",exact:true});
 assert.equal(await arch.getAttribute("aria-current"),"page");
 assert(await p.locator('[data-u3-card="mana-furnaces"]').isVisible());
 assert.equal(await p.locator('[data-go="direction"]').count(),0);
 // The retained, closed #policies dialog still has this historical heading; check live navigation, not hidden dialog text.
 assert.equal(await p.getByText("Industrial direction",{exact:true}).filter({visible:true}).count(),0);
 assert.equal(await p.locator('[data-mw-key="detail-direction"]').count(),0);
 await p.locator('#mw-scene [data-furnace-open]').click();
 const fd=p.locator("#furnace-fleet");
 assert(await fd.isVisible());
 await p.keyboard.press("Escape");
 assert(!(await fd.isVisible()));
 const shared=p.locator('details[data-disclosure="shared-equipment"]');
 if(!(await shared.evaluate(el=>el.open)))await shared.locator("summary").click();
 await shared.getByRole("button",{name:"Equipment controls",exact:true}).click();
 const policies=p.locator("#policies");
 assert(await policies.isVisible());
 assert(await policies.getByRole("button",{name:"Mana Furnaces settings",exact:true}).isVisible());
 await policies.locator('[data-close="policies"]').click();
 await c.nav.getByRole("button",{name:"Workshop",exact:true}).click();
 await p.locator('#mw-scene [data-select="worker-detail"]').click();
 await p.getByRole("button",{name:"Production policies",exact:true}).click();
 assert(await policies.locator('form[data-policy-form="productionPolicy"][data-kind="collector"]').isVisible());
 await policies.locator('[data-close="policies"]').click();
 await arch.click();
 assert.equal((await c.saved()).save,api.save(fleet));
 assert.notEqual((await c.saved()).ui.choice,"direction");
 assert.equal((await c.saved()).ui.portraitDetail,false);
 await p.reload();
 assert.equal(await arch.getAttribute("aria-current"),"page");
 assert.equal(await p.locator('[data-go="direction"]').count(),0);
 assert(await p.locator('[data-u3-card="mana-furnaces"]').isVisible());
 await c.close();
 console.log("PASS r2 legacy direction restore, canonical Equipment/Furnaces/Production navigation and unchanged paid save");
}finally{await browser.close()}
