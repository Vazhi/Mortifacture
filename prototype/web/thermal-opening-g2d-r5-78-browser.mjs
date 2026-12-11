import assert from "node:assert/strict";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-78-g2d-r5-engine.mjs";
import {paidFurnaceFleet} from "../thermal-opening-g2a-78-test.mjs";
import {g2dCurrentFlows,g2dCurrentRate} from "./workshop-resource-view-g2d-r5-78.mjs";
const key="mortifacture-conversion-78",artifact=new URL("./mortifacture-thermal-opening-polish-78-g2d-r5.html",import.meta.url);
const browser=await chromium.launch({headless:true,timeout:15000});
const seed=api.load(api.save(paidFurnaceFleet()));
async function open(){
 const page=await browser.newPage({viewport:{width:390,height:800}});page.setDefaultTimeout(4500);const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(({save,key})=>{let now=0,timer;Object.defineProperty(performance,"now",{value:()=>now});window.setInterval=f=>(timer=f,1);window.g2dTick=ms=>{now+=ms;timer()};if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({save,ui:{}}))},{save:api.save(seed),key});
 await page.goto(artifact.href);await page.locator("#mw .nav").getByRole("button",{name:"Workshop",exact:true}).click();
 const saved=async()=>api.load(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).save,key));
 return {page,saved,async close(){assert.deepEqual(errors,[]);await page.close()}};
}
try{
 const role="collector",quote=api.roleEmpowerQuote(seed,role,"highest",1);assert(quote.ready,quote.missing.join(" · "));
 const a=await open(),p=a.page,card=p.locator('[data-u3-card="'+role+'"]'),primary=card.locator('[data-empower-default]'),help=card.locator(".u3-help button");
 assert(await primary.isEnabled());const before=api.save(await a.saved());
 await help.click();assert(await p.locator("#u3-detail").isVisible());assert.equal(api.save(await a.saved()),before);
 await p.locator("#u3-detail [data-empower-start]").click();assert.equal((await a.saved()).empowerOrders.active?.role,role);await a.close();
 const b=await open(),q=b.page,button=q.locator('[data-u3-card="'+role+'"] [data-empower-default]');
 await button.click();assert(!(await q.locator("#u3-detail").isVisible()));const active=await b.saved();assert.equal(active.empowerOrders.active?.role,role);assert.equal(active.empowerOrders.active.quantity,1);assert.equal(active.empowerOrders.active.mode,"highest");assert.equal(await button.count(),0);
 for(const k of ["mana","remains","material"]){const value=g2dCurrentRate({current:g2dCurrentFlows(api,active)},k);assert.equal(await q.locator("#g2bc-rate-"+k).innerText(),value)}
 await b.close();console.log("PASS G2D R5 Empower primary/default, help read-only, advanced explicit start and current resource strip");
}finally{await browser.close()}
