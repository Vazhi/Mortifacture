import assert from "node:assert/strict";
import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-78-engine.mjs";
import {fleetPolicy, paidFurnaceFleet} from "../thermal-opening-g2a-78-test.mjs";

const standalone = new URL("./mortifacture-thermal-opening-polish-78.html", import.meta.url);
const directory = new URL("./test-output/", import.meta.url);
const fixture = new URL("schema78-g2a-instrumented.html", directory);
const source = readFileSync(standalone, "utf8");
const entry = "mountConversionOpening(conversionOpening);";
assert.equal(source.split(entry).length, 2);
mkdirSync(directory, {recursive: true});
writeFileSync(fixture, source.replace(entry, `{
 const a=conversionOpening,observe=v=>(window.g2aState=v,v);
 mountConversionOpening({...a,start:()=>observe(a.start()),load:s=>observe(a.load(s)),
  submit:(v,r)=>observe(a.submit(v,r)),advanceTo:(v,t)=>observe(a.advanceTo(v,t))});
}`));

const prepared = api.submit(paidFurnaceFleet(), fleetPolicy(0));
const seed = api.submit(prepared, {type: "suspend", kind: "stoker", value: false});
const browser = await chromium.launch({headless: true, timeout: 15000});
try {
  const plain = await browser.newPage();
  const startupErrors = [];
  plain.on("pageerror", e => startupErrors.push(e.message));
  await plain.goto(standalone.href);
  await plain.locator('[data-u3-card="draw"] [data-op="draw"]').click({timeout: 6000});
  assert(await plain.locator("#current").getByText(/Draw mana/i).isVisible());
  assert.deepEqual(startupErrors, []);
  await plain.close();

  for (const width of [320, 390, 430]) {
    const page = await browser.newPage({viewport: {width, height: 800}});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(save => {
      let now = 0, timer;
      Object.defineProperty(performance, "now", {value: () => now});
      window.setInterval = f => (timer = f, 1);
      window.g2aTick = ms => { now += ms; timer(); };
      const key = "mortifacture-conversion-78";
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        save, ui: {portraitPage: "work", portraitTool: "architecture", portraitDetail: false},
      }));
      localStorage.setItem("mortifacture-conversion-77", "historical save witness");
    }, api.save(seed));
    await page.goto(fixture.href);
    const state = () => page.evaluate(() => window.g2aState);
    const open = async () => {
      await page.locator("#mw .nav").getByRole("button", {name: "Architecture"}).click();
      await page.locator("#mw-scene [data-furnace-open]").click();
    };
    const dialog = page.locator("#furnace-fleet");
    const toggle = dialog.getByRole("switch", {name: "Charged production"});
    const apply = dialog.getByRole("button", {name: "Apply", exact: true});
    const dose = dialog.getByRole("spinbutton", {name: "Material dose", exact: true});
    const retained = dialog.getByRole("spinbutton", {name: "Keep material", exact: true});
    const crystal = dialog.getByRole("spinbutton", {name: "Crystals per batch", exact: true});
    const before = await state();
    const ongoing = before.jobs.filter(j => j.op === "stoke");
    assert.equal(ongoing.length, 2);

    await open();
    assert(await dialog.getByText(/Fleet preference: Ordinary/).isVisible());
    assert.equal(await toggle.getAttribute("aria-checked"), "false");
    assert(await apply.isDisabled());
    assert(!await dose.isVisible());
    assert.equal(await dialog.getByRole("button", {name: "Wait", exact: true}).count(), 0);
    assert(await dialog.getByText(/Mana per equal-dose batch stays the same/).isVisible());
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-checked"), "true");
    await page.keyboard.press("Escape");
    assert(!await dialog.isVisible());
    assert.deepEqual((await state()).journal, before.journal);

    await open();
    await toggle.click();
    await dialog.getByText("Advanced settings", {exact: true}).click();
    await dose.fill("12");
    await retained.fill("2");
    await crystal.fill("2");
    assert(await dose.isVisible());
    assert.equal((await state()).furnacePolicy.charge, 0);
    assert(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth + 1 &&
      document.documentElement.scrollWidth <= innerWidth + 1));
    await apply.click();
    assert(!await dialog.isVisible());
    const committed = await state();
    assert.deepEqual(committed.furnacePolicy, {target: 12, retention: 2, charge: 2, fallback: true});
    assert.deepEqual(committed.jobs.filter(j => j.op === "stoke"), ongoing);

    await page.reload();
    await open();
    assert.equal(await toggle.getAttribute("aria-checked"), "true");
    assert(await dialog.getByText(/Fleet preference: Charged · 2 crystals/).isVisible());
    assert(await dialog.getByText(/Committed #\d+ · Ordinary$/).first().isVisible());
    await page.evaluate(ms => window.g2aTick(ms), ongoing[0].due - committed.now);
    assert(await dialog.getByText(/Committed #\d+ · Ordinary fallback/).first().isVisible());
    assert(await dialog.getByText(/Batch rates:.*material\/s.*mana\/s out/).first().isVisible());
    assert(await dialog.getByText(/Last paid #/).first().isVisible());
    await dialog.getByText("Furnace help and development", {exact: true}).click();
    assert(await dialog.getByText(/0 unclaimed assigned · 0 general after Lich protection/).isVisible());
    assert(await dialog.getByText("Develop one plant", {exact: true}).isVisible());
    assert.equal(await page.evaluate(() => localStorage.getItem("mortifacture-conversion-77")), "historical save witness");
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log("PASS Chromium " + browser.version() + " standalone startup and furnace controls, frozen/actual modes, rates, reload and fit at 320/390/430px");
} finally {
  await browser.close();
}
