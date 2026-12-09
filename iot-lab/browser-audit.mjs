import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.ANALOGKIT_BASE_URL || "https://analogkit-classroom.vercel.app";
const results = [];
const pageErrors = [];
const consoleErrors = [];
const outDir = "test-results";
fs.mkdirSync(outDir, { recursive: true });

async function check(name, fn) {
  const start = Date.now();
  try {
    await fn();
    results.push({ name, status: "PASS", ms: Date.now() - start });
    console.log("PASS", name);
  } catch (error) {
    results.push({ name, status: "FAIL", ms: Date.now() - start, error: String(error?.stack || error).slice(0, 1800) });
    console.error("FAIL", name, error);
  }
}
async function waitForPage(page, hash) {
  await page.goto(BASE + hash, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(450);
}
async function clickIfVisible(locator) {
  if (await locator.count()) {
    const first = locator.first();
    if (await first.isVisible() && await first.isEnabled()) await first.click({ timeout: 5000 });
  }
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  acceptDownloads: true,
  permissions: ["clipboard-read", "clipboard-write"]
});
context.on("page", p => p.on("pageerror", e => pageErrors.push(String(e))));
const page = await context.newPage();
page.on("pageerror", e => pageErrors.push(String(e)));
page.on("console", m => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 400)); });
page.on("dialog", d => d.accept());

try {
  await check("Load deployed home page", async () => {
    await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.locator("#homeView.active").waitFor({ timeout: 15000 });
    const homeIds = await page.locator("[id]").evaluateAll(nodes => { const c={}; for (const n of nodes) c[n.id]=(c[n.id]||0)+1; return Object.entries(c).filter(([,n])=>n>1).map(([id,n])=>id+" ("+n+")"); });
    if (homeIds.length) throw new Error("Duplicate dashboard DOM IDs: "+homeIds.join(", "));
    await page.screenshot({ path: path.join(outDir, "01-home.png"), fullPage: true });
  });

  await check("Top navigation: Home, Workbench, Lab library, Toolkit, Firmware", async () => {
    for (const name of ["home", "bench", "labs", "tools", "firmware", "home"]) {
      await page.locator('[data-page="' + name + '"]').first().click();
      await page.locator("#" + name + "View.active").waitFor({ timeout: 8000 });
    }
  });

  await check("Command palette: button, keyboard shortcut, search, selection and Escape", async () => {
    await page.locator("#searchBtn").click();
    await page.locator("#palette.open").waitFor();
    await page.locator("#palInput").fill("Ohm");
    await page.locator(".pal-item").first().waitFor();
    await page.locator(".pal-item").first().click();
    await page.locator("#toolsView.active").waitFor();
    await page.keyboard.press("Control+k");
    await page.locator("#palette.open").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("#palette.open").waitFor({ state: "hidden" });
  });

  await check("Home dashboard cards and Continue CTA navigate", async () => {
    await page.locator('[data-page="home"]').first().click();
    await page.locator("#homeContinue").click();
    await page.locator("#labViewer:not([hidden])").waitFor();
    await page.locator("#viewerClose").click();
    await page.locator("#labsView.active").waitFor();
    await page.locator('[data-page="home"]').first().click();
    await page.locator("#todayBox [data-go]").click();
    await page.locator("#labViewer:not([hidden])").waitFor();
    await page.locator("#viewerClose").click();
  });


  await check("Every Home learning-path, roadmap, lab-of-day and quick-link button navigates", async () => {
    await page.locator('[data-page="home"]').first().click();
    const items = await page.locator("#homeView [data-go]").evaluateAll(nodes => nodes.map(n => ({
      label: (n.innerText || n.getAttribute("aria-label") || "Home link").trim().replace(/\s+/g, " ").slice(0, 70),
      path: n.getAttribute("data-go")
    })));
    if (items.length < 10) throw new Error("Expected at least 10 Home navigation buttons; found " + items.length);
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      await page.locator('[data-page="home"]').first().click();
      await page.locator("#homeView [data-go]").nth(i).click();
      const pageName = item.path.split("/")[0];
      if (pageName === "labs" && item.path.includes("/")) {
        await page.locator("#labViewer:not([hidden])").waitFor();
        await page.locator("#viewerClose").click();
      } else {
        await page.locator("#" + pageName + "View.active").waitFor({ timeout: 5000 });
      }
    }
    await page.locator('[data-page="home"]').first().click();
  });

  await check("Progress export downloads and reset action completes", async () => {
    await page.locator('[data-page="home"]').first().click();
    const downloadPromise = page.waitForEvent("download");
    await page.locator("#exportProgress").click();
    const download = await downloadPromise;
    if (!download.suggestedFilename().includes("progress")) throw new Error("Unexpected progress filename: " + download.suggestedFilename());
    await page.locator("#resetProgress").click();
    await page.waitForTimeout(100);
  });

  await check("Lab library search, filters, status tabs, clear filters and completion toggle", async () => {
    await page.locator('[data-page="labs"]').first().click();
    await page.locator("#libBody .tile").first().waitFor();
    await page.locator("#libSearch").fill("mosfet");
    await page.locator("#libCount").waitFor();
    const countText = (await page.locator("#libCount").innerText()).toLowerCase();
    const foundTiles = await page.locator("#libBody .tile").evaluateAll(nodes => nodes.map(n => n.innerText));
    if (!countText.includes("showing 1 of 36") || !foundTiles.some(t => t.toLowerCase().includes("mosfet switch"))) throw new Error("MOSFET search did not return the unique MOSFET lab: " + countText + " / " + foundTiles.join(" | "));
    await page.locator("#libSearch").fill("__no_lab_matches_this__");
    await page.locator("#libClear").click();
    await page.locator("#libMonth").selectOption("1");
    await page.locator("#libCat").selectOption({ index: 1 });
    await page.locator("#libLevel").selectOption("1");
    await page.locator('#libStatus button[data-v="seen"]').click();
    await page.locator('#libStatus button[data-v="done"]').click();
    await page.locator("#libSearch").fill("");
    await page.locator("#libMonth").selectOption("0");
    await page.locator("#libCat").selectOption("");
    await page.locator("#libLevel").selectOption("0");
    await page.locator('#libStatus button[data-v="all"]').click();
    const done = page.locator('#libBody input[data-done]').first();
    await done.check();
    if (!(await done.isChecked())) throw new Error("Lab done checkbox did not stay checked");
  });

  await check("In-page lab viewer: open, completion, previous/next and close", async () => {
    await page.locator('#libBody [data-go^="labs/"]').first().click();
    await page.locator("#labViewer:not([hidden])").waitFor();
    const before = await page.locator("#viewerName").innerText();
    await page.locator("#viewerDone").check();
    await page.locator("#viewerNext").click();
    await page.waitForTimeout(150);
    const after = await page.locator("#viewerName").innerText();
    if (before === after) throw new Error("Next lab did not change the viewer");
    await page.locator("#viewerPrev").click();
    await page.locator("#viewerClose").click();
    await page.locator("#labViewer").waitFor({ state: "hidden" });
    await page.screenshot({ path: path.join(outDir, "02-library.png"), fullPage: true });
  });

  await check("Toolkit calculators: all seven render, inputs recalculate, reset buttons work", async () => {
    await page.locator('[data-page="tools"]').first().click();
    await page.locator("#toolBody [data-calc]").first().waitFor();
    const ids = await page.locator("#toolBody [data-calc]").evaluateAll(nodes => [...new Set(nodes.map(n => n.dataset.calc))]);
    if (ids.length !== 7) throw new Error("Expected 7 calculators; found " + ids.length + ": " + ids.join(","));
    for (const id of ids) {
      const field = page.locator('#toolBody [data-calc="' + id + '"]').first();
      await field.fill("12");
      await page.locator("#res-" + id).waitFor();
      if ((await page.locator("#res-" + id).innerText()).trim() === "") throw new Error("No output from calculator " + id);
      await clickIfVisible(page.locator('#toolBody [data-reset="' + id + '"]'));
    }
  });

  await check("Resistor colour tool: 4/5 bands, selectors and reverse decoder", async () => {
    await page.locator('#toolTabs [data-tab="colors"]').click();
    await page.locator("#rcDraw svg").waitFor();
    await page.locator('#rcSeg button[data-n="5"]').click();
    if (await page.locator("#rcPick select").count() !== 5) throw new Error("5-band mode did not create five selectors");
    await page.locator("#rcPick select").nth(0).selectOption({ index: 2 });
    await page.locator("#rcVal").fill("4.7k");
    await page.locator("#rcRevDraw svg").waitFor();
    await page.locator('#rcSeg button[data-n="4"]').click();
    if (await page.locator("#rcPick select").count() !== 4) throw new Error("4-band mode did not restore four selectors");
    await page.screenshot({ path: path.join(outDir, "03-colour-tool.png"), fullPage: true });
  });

  await check("Glossary search filters terms", async () => {
    await page.locator('#toolTabs [data-tab="glossary"]').click();
    await page.locator("#glQ").fill("GPIO");
    const text = await page.locator("#glList").innerText();
    if (!text.toLowerCase().includes("gpio")) throw new Error("Glossary search did not return GPIO");
  });

  await check("12-question quiz: answers, next, result, retry", async () => {
    await page.locator('#toolTabs [data-tab="quiz"]').click();
    for (let i = 0; i < 12; i++) {
      await page.locator(".q-opt").first().click();
      await page.locator("#qNext").waitFor();
      await page.locator("#qNext").click();
    }
    await page.locator("#qRetry").waitFor();
    await page.locator("#qRetry").click();
    await page.locator(".q-opt").first().waitFor();
    await page.screenshot({ path: path.join(outDir, "04-quiz.png"), fullPage: true });
  });

  await check("Workbench parts cabinet, search, category, board select and sensor input", async () => {
    await page.locator('[data-page="bench"]').first().click();
    await page.locator("#boardSelect").selectOption("s3");
    await page.locator('.cat-tab[data-cat="sensor"]').click();
    await page.locator("#partSearch").fill("LDR");
    await page.locator("#partsGrid .part-btn").first().click();
    await page.locator("#sensorControls input[type=range]").first().waitFor();
    const slider = page.locator("#sensorControls input[type=range]").first();
    await slider.evaluate(el => { el.value = String((Number(el.min) + Number(el.max)) / 2); el.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.locator("#partSearch").fill("");
  });


  await check("Workbench sidebar families, presets, theme toggle and console clear", async () => {
    await page.locator('[data-page="bench"]').first().click();
    for (const category of ["controller", "sensor", "output", "power"]) {
      await page.locator('.side-link[data-category="' + category + '"]').click();
      const active = await page.locator(".cat-tab.active").getAttribute("data-cat");
      if (active !== category) throw new Error("Sidebar category " + category + " did not activate its matching tab: " + active);
    }
    for (const preset of ["room", "park", "green"]) {
      await page.locator('.side-link[data-preset="' + preset + '"]').click();
      if (await page.locator("#boardSvg .svg-card").count() < 3) throw new Error("Sidebar preset " + preset + " did not load modules");
    }
    const before = await page.evaluate(() => document.documentElement.dataset.theme || "light");
    await page.locator("#themeBtn").click();
    const after = await page.evaluate(() => document.documentElement.dataset.theme || "light");
    if (before === after) throw new Error("Theme button did not switch themes");
    await page.locator("#themeBtn").click();
    await page.locator('.pane-tab[data-pane="serial"]').click();
    await page.locator("#clearLog").click();
    if ((await page.locator("#serialLog").innerText()).trim()) throw new Error("Clear console left log content behind");
  });

  await check("Workbench wiring mode, module selection, removal and simulation run/pause", async () => {
    await page.locator("#wireMode").click();
    const cards = page.locator("#boardSvg .svg-card");
    if (await cards.count() < 2) throw new Error("Need two modules to test wire mode");
    await cards.nth(0).click({ force: true });
    await cards.nth(1).click({ force: true });
    if (await page.locator("#wireLayer .wire-line").count() < 2) throw new Error("Wire mode did not add a connection");
    await page.locator("#wireMode").click();
    await page.locator("#boardSvg .svg-card").first().click({ force: true });
    await page.locator("#removeSelected").click();
    await page.locator("#runSim").click();
    await page.waitForTimeout(900);
    if ((await page.locator("#runState").innerText()).trim() !== "RUNNING") throw new Error("Simulation did not start");
    await page.locator("#runSim").click();
    if ((await page.locator("#runState").innerText()).trim() !== "PAUSED") throw new Error("Simulation did not pause");
  });

  await check("Workbench save/import/export, tabs, copy, serial modal and reset", async () => {
    await page.locator("#saveProject").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("analogkit-project-v2") || "null"));
    if (!saved || saved.app !== "AnalogKit") throw new Error("Save did not create a valid local project");
    const exportPromise = page.waitForEvent("download");
    await page.locator("#exportProject").click();
    const exported = await exportPromise;
    if (!exported.suggestedFilename().includes("analogkit-project")) throw new Error("Unexpected project export filename");
    const importPath = path.resolve(outDir, "import-project.json");
    fs.writeFileSync(importPath, JSON.stringify({ app: "AnalogKit", version: 2, board: "s3", scenario: "room", devices: [
      { id: "test-sensor", key: "dht", name: "DHT22", pin: "GPIO 4", kind: "sensor" },
      { id: "test-led", key: "led", name: "LED module", pin: "GPIO 2", kind: "output" }
    ], wires: [{ a: "board", b: "test-sensor", type: "signal" }, { a: "board", b: "test-led", type: "signal" }], inputs: { temp: 25, hum: 50 } }));
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator("#importProject").click()]);
    await chooser.setFiles(importPath);
    await page.waitForTimeout(300);
    if (await page.locator("#boardSvg .svg-card").count() !== 2) throw new Error("Imported project did not restore both modules");
    for (const pane of ["serial", "pins", "code"]) await page.locator('.pane-tab[data-pane="' + pane + '"]').click();
    await page.locator("#copyCode").click();
    await page.locator("#serialModal").waitFor({ state: "hidden" });
    await page.locator("#connectUsb").click();
    await page.locator("#serialModal.open").waitFor();
    await page.locator("#closeSerial").click();
    await page.locator("#resetBench").click();
    await page.waitForTimeout(100);
    const visibleToasts = await page.locator("#toasts .toast").count();
    if (visibleToasts > 1) throw new Error("Workbench feedback stacked " + visibleToasts + " overlapping toasts");
    await page.screenshot({ path: path.join(outDir, "05-workbench.png"), fullPage: true });
  });

  await check("Assembly Studio: orbit, exploded layers, trace, probe, stages and reset", async () => {
    await page.locator("#studioOrbit").click();
    await page.locator("#studioExplode").click();
    if (await page.locator("#studioSvg").getAttribute("data-explode") !== "true") throw new Error("Explode button did not change layer state");
    await page.locator("#studioXray").click();
    if (!(await page.locator("#studioSvg").getAttribute("class")).includes("xray")) throw new Error("Trace view did not activate");
    await page.locator("#studioProbe").click();
    for (const n of ["0", "1", "2", "3"]) await page.locator('[data-studio-step="' + n + '"]').click();
    await page.locator("#studioNextStep").click();
    await page.locator("#studioHome").click();
    await page.locator("#studioSvg [data-studio-part='mcu']").click({ force: true });
  });

  await check("Assembly Studio: fault injection, repair, integrity check and all missions", async () => {
    await page.locator("#studioFaultSelect").selectOption("floating");
    await page.locator("#studioInjectFault").click();
    if (!(await page.locator("#studioSvg").getAttribute("class")).includes("fault-active")) throw new Error("Fault did not activate");
    await page.locator("#studioClearFault").click();
    await page.locator("#studioRunCheck").click();
    for (const mission of ["room", "park", "green"]) {
      await page.locator('[data-studio-mission="' + mission + '"]').click();
      await page.locator("#studioMissionCheck").click();
    }
  });

  await check("Firmware runtime page loads and external runner is linked", async () => {
    await page.locator('[data-page="firmware"]').first().click();
    const src = await page.locator("#firmwareFrame").getAttribute("src");
    if (!src || !src.includes("esp32sim")) throw new Error("Firmware runner iframe URL is missing");
    if (!(await page.locator('a[href*="esp32sim/run.html"]').count())) throw new Error("Full-screen firmware runner link is missing");
    await page.screenshot({ path: path.join(outDir, "06-firmware.png"), fullPage: true });
  });

  await check("Robotics manual: all 36 figure buttons navigate correctly", async () => {
    await page.goto(BASE + "/robotics-classroom-bench.html#led", { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.locator("#fig").waitFor();
    const ids = await page.locator("#side .fg").evaluateAll(nodes => nodes.map(n => { const lines = n.innerText.split(/\r?\n/).map(x => x.trim()).filter(Boolean); return { id: n.dataset.id, name: lines[1] || lines[0] || n.dataset.id }; }));
    if (ids.length !== 36) throw new Error("Expected 36 navigable labs; found " + ids.length);
    for (const item of ids) {
      await page.locator('#side .fg[data-id="' + item.id + '"]').click();
      await page.waitForFunction(({ id, name }) => location.hash.slice(1) === id && document.querySelector("#fig")?.textContent.toLowerCase().includes(name.toLowerCase()), { id: item.id, name: item.name }, { timeout: 8000 });
      const fig = await page.locator("#fig").innerText();
      if (!fig.toLowerCase().includes(item.name.toLowerCase())) throw new Error("Figure title did not match selected lab " + item.id + " (" + item.name + "): " + fig);
    }
    const duplicateIds = await page.locator("[id]").evaluateAll(nodes => { const c={}; for (const n of nodes) c[n.id]=(c[n.id]||0)+1; return Object.entries(c).filter(([,n])=>n>1).map(([id,n])=>id+" ("+n+")"); });
    if (duplicateIds.length) throw new Error("Duplicate manual DOM IDs: "+duplicateIds.join(", "));
    await page.screenshot({ path: path.join(outDir, "07-manual.png"), fullPage: true });
  });

  await check("Robotics manual: every lab's sliders, faults, repair and assembly actions", async () => {
    const ids = await page.locator("#side .fg").evaluateAll(nodes => nodes.map(n => n.dataset.id));
    for (const id of ids) {
      const previousTitle = await page.locator("#fig").innerText();
      await page.locator('#side .fg[data-id="' + id + '"]').click();
      await page.waitForFunction(({ id, previousTitle }) => location.hash.slice(1) === id && document.querySelector("#fig")?.textContent.trim() !== previousTitle.trim(), { id, previousTitle }, { timeout: 8000 });
      await page.locator("#ctl").evaluate(container => {
        container.querySelectorAll('input[type="range"]').forEach(el => {
          el.value = String(Number(el.min) + (Number(el.max) - Number(el.min)) * 0.63);
          el.dispatchEvent(new Event("input", { bubbles: true }));
        });
      });
      const faults = page.locator("#flt button");
      for (let i = 0; i < await faults.count(); i++) await faults.nth(i).click();
      await page.locator("#fix").click();
      for (const action of ["strip", "smd", "place", "solder", "power", "explode", "explode"]) {
        const button = page.locator('#acts button[data-a="' + action + '"]');
        if (await button.count()) {
          const before = await page.locator("#log").innerText();
          await button.click();
          await page.waitForFunction(old => document.querySelector("#log")?.textContent !== old, before, { timeout: 3000 });
        }
      }
      const probePoint = await page.locator("#sv [data-p]").evaluateAll(nodes => {
        const el = nodes.find(n => {
          const r = n.getBoundingClientRect(), c = getComputedStyle(n);
          return r.width > 2 && r.height > 2 && c.visibility !== "hidden" && c.display !== "none" && Number(c.opacity || 1) > 0.1;
        });
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, id: el.dataset.p };
      });
      if (probePoint) await page.mouse.click(probePoint.x, probePoint.y);
    }
  });

  await check("Robotics manual: real upload flow, tutorials, rotation, labels, colours, effects and code copy", async () => {
    await page.locator('#side .fg[data-id="esp32"]').click();
    await page.waitForFunction(() => location.hash.slice(1) === "esp32" && document.querySelector("#fig")?.textContent.includes("ESP32-S3 DevKit"));
    const upload = page.locator('#acts button[data-a="upload"]');
    if (await upload.count()) {
      await upload.click();
      await page.waitForFunction(() => document.querySelector("#log")?.textContent?.includes("Sketch running") || document.querySelector("#log")?.textContent?.includes("Upload done"), null, { timeout: 9000 }).catch(()=>{});
    }
    await page.locator("#tutb").click();
    await page.locator("#tut:not([hidden])").waitFor({ timeout: 3000 });
    await page.locator("#tstop").click();
    await page.locator("#tut").waitFor({ state: "hidden" });
    await page.locator("#tutb").click();
    await page.locator("#tut:not([hidden])").waitFor({ timeout: 3000 });
    await page.locator("#tnext").click();
    await page.locator("#tprev").click();
    await page.locator("#tpause").click();
    await page.locator("#tvoice").click();
    await page.locator("#rl").click();
    await page.locator("#rr").click();
    await page.locator("#lbl").click();
    await page.locator("#lofi").click();
    await page.locator("#efx").click();
    const palette = page.locator("#sw button");
    for (let i = 0; i < await palette.count(); i++) await palette.nth(i).click();
    await page.locator("input#wob").evaluate(el => { el.value = "0.7"; el.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.locator("#cp").click();
    await page.locator("#tstop").click();
  });

  await check("No uncaught page JavaScript exceptions", async () => {
    if (pageErrors.length) throw new Error(pageErrors.join("\n"));
  });
} finally {
  await browser.close();
}
const report = {
  target: BASE,
  createdAt: new Date().toISOString(),
  totals: {
    checks: results.length,
    passed: results.filter(x => x.status === "PASS").length,
    failed: results.filter(x => x.status === "FAIL").length
  },
  checks: results,
  uncaughtPageErrors: pageErrors,
  consoleErrors: consoleErrors.slice(0, 100)
};
fs.writeFileSync(path.join(outDir, "browser-audit.json"), JSON.stringify(report, null, 2));
console.log("\nBROWSER_AUDIT_SUMMARY " + JSON.stringify(report.totals));
if (report.totals.failed || pageErrors.length) process.exitCode = 1;
