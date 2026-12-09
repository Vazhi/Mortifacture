import assert from "node:assert/strict";
import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-77-engine.mjs";
import {paidS3Seed} from "../thermal-opening-s3-77-test.mjs";

const standalone = new URL("./mortifacture-thermal-opening-polish-77.html", import.meta.url);
const directory = new URL("./test-output/", import.meta.url);
const fixture = new URL("schema77-s3-instrumented.html", directory);
const entry = "mountConversionOpening(conversionOpening);";
const source = readFileSync(standalone, "utf8");
assert.equal(source.split(entry).length, 2);
mkdirSync(directory, {recursive: true});
writeFileSync(fixture, source.replace(entry, `{
 const a=conversionOpening,observe=v=>(window.s3State=v,v);
 mountConversionOpening({...a,start:()=>observe(a.start()),load:s=>observe(a.load(s)),
  submit:(v,r)=>observe(a.submit(v,r)),advanceTo:(v,t)=>observe(a.advanceTo(v,t))});
}`));

const browser = await chromium.launch({headless: true, timeout: 15000});
const key = "mortifacture-conversion-77";
async function open(seed, ui) {
  const page = await browser.newPage({viewport: {width: 390, height: 800}});
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(({key, save, ui}) => {
    let clock = 0, loop;
    Object.defineProperty(performance, "now", {value: () => clock});
    window.setInterval = f => (loop = f, 1);
    window.s3Tick = ms => { clock += ms; loop(); };
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({save, ui}));
    localStorage.setItem("mortifacture-conversion-76", "historical save witness");
  }, {key, save: api.save(seed), ui});
  await page.goto(fixture.href);
  return {
    page, errors,
    state: () => page.evaluate(() => window.s3State),
    tick: ms => page.evaluate(interval => window.s3Tick(interval), ms),
  };
}

try {
  const plain = await browser.newPage();
  const startupErrors = [];
  plain.on("pageerror", error => startupErrors.push(error.message));
  await plain.goto(standalone.href);
  await plain.locator('[data-u3-card="draw"] [data-op="draw"]').click({timeout: 6000});
  assert(await plain.locator("#current").getByText(/Draw mana/i).isVisible());
  assert.deepEqual(startupErrors, []);
  await plain.close();

  const seed = paidS3Seed("transmutation", true);
  const {page, errors, state, tick} = await open(seed, {portraitPage: "work", portraitTool: "lich"});
  const card = page.locator('[data-u3-card="thermalPilot"]');
  const dialog = page.locator("#u3-detail");
  await card.getByRole("button", {name: "Extract Mana details"}).click();
  await dialog.getByRole("button", {name: "Increase dose"}).click();
  const retention = dialog.getByRole("spinbutton", {name: "Material retention"});
  await retention.fill("2");
  const manual = dialog.getByRole("button", {name: "Manual lattice"});
  await manual.click();
  assert(await dialog.getByText(/Crystal charge or release lane unavailable/).isVisible());
  assert(await dialog.getByRole("button", {name: "Extract once"}).isDisabled());
  await dialog.getByRole("button", {name: "No charge"}).click();
  const r = {type: "thermalPilot", dose: 2, retention: 2, intensity: 0, route: "none", repeat: true};
  const q = api.pilotPlan(seed, r);
  assert(await dialog.getByText(/2 \/ 6 material.*due.*12 mana.*8s/).isVisible());
  assert(await dialog.getByText(/2 material retained/).isVisible());
  assert.deepEqual(await state(), seed);
  await dialog.getByRole("button", {name: "Repeat", exact: true}).click();
  const active = await state(), job = api.lichJob(active);
  assert.deepEqual(active, api.submit(seed, {...r, signature: q.signature}));
  assert(await dialog.getByText(/Reserved for the Lich/).isVisible());
  assert(await dialog.getByRole("button", {name: "Finish current"}).isVisible());

  const abort = dialog.getByRole("button", {name: "Abort now"});
  await abort.focus();
  await page.keyboard.down(" ");
  await tick(job.due - active.now);
  await page.keyboard.up(" ");
  const afterBoundary = await state();
  assert.deepEqual(afterBoundary, api.advanceTo(active, job.due));
  assert.equal(api.lichJob(afterBoundary).intentId, job.intentId);
  assert(await dialog.getByText(/Last cycle paid.*produced/).isVisible());
  await abort.click();
  const aborted = await state();
  assert.deepEqual(aborted, api.submit(afterBoundary, api.pilotStatus(afterBoundary).abort));
  assert(await dialog.getByText(/Aborted before payment/).isVisible());

  await dialog.getByRole("button", {name: "Extract once"}).click();
  const once = await state(), onceJob = api.lichJob(once);
  assert.equal(once.journal.at(-1).request.repeat, false);
  await tick(onceJob.due - once.now);
  assert.equal(api.lichJob(await state()), undefined);
  await dialog.getByRole("button", {name: "Repeat", exact: true}).click();
  const repeated = await state();
  const finish = dialog.getByRole("button", {name: "Finish current"});
  await finish.focus();
  await page.keyboard.down(" ");
  await tick(api.lichJob(repeated).due - repeated.now);
  await page.keyboard.up(" ");
  const finishing = await state();
  assert.deepEqual(finishing, api.submit(api.advanceTo(repeated, api.lichJob(repeated).due), api.pilotStatus(repeated).finish));
  assert.equal(finishing.extractionIntent, null);
  await tick(api.lichJob(finishing).due - finishing.now);
  assert.equal(api.lichJob(await state()), undefined);
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => localStorage.getItem("mortifacture-conversion-76")), "historical save witness");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  assert.deepEqual(errors, []);
  await page.close();

  const conduction = await open(seed, {choice: "trialConductionThermal", portraitPage: "inquiry", portraitDetail: true});
  const lab = conduction.page.locator("#w3-conduction");
  await lab.getByRole("button", {name: "Begin experiment"}).click();
  const proof = await conduction.state(), trial = api.lichJob(proof);
  assert.deepEqual(proof.stock, seed.stock);
  assert(await lab.getByText("Stock due at completion").isVisible());
  assert(await lab.getByText("Reserved for the Lich").isVisible());
  await lab.getByRole("button", {name: "Abort experiment"}).click();
  const canceled = await conduction.state();
  assert.deepEqual(canceled, api.submit(proof, {type: "stop"}));
  assert(await lab.getByText("Aborted before payment", {exact: true}).isVisible());
  await lab.getByRole("button", {name: "Begin experiment"}).click();
  const nextTrial = await conduction.state();
  assert.notEqual(api.lichJob(nextTrial).id, trial.id);
  await conduction.tick(api.lichJob(nextTrial).due - nextTrial.now);
  assert(await lab.getByText(/Paid weak attempt/).isVisible());
  assert.deepEqual(conduction.errors, []);
  await conduction.page.close();
  console.log("PASS schema77 Chromium " + browser.version() + " standalone startup, actual extraction drafts and quotes, held stale Abort, fresh Abort, Once, and Conduction due/abort/paid weak at 390px");
} finally {
  await browser.close();
}
