// UI evidence for specs/split/design.md. Rerun: npm run build, then `node specs/split/evidence/capture.mjs`
// (starts `vite preview` itself on port 4174). Writes PNGs, axe.json and keyboard.json next to this file.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL(".", import.meta.url));
const url = "http://localhost:4174/";
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--port", "4174", "--strictPort"]);
for (let i = 0; i < 50; i++) {
  try { await fetch(url); break; } catch { await new Promise((r) => setTimeout(r, 200)); }
}

const browser = await chromium.launch();
const axe = {};

async function state(name, width, steps) {
  const page = await (await browser.newContext({ viewport: { width, height: 800 } })).newPage();
  await page.goto(url);
  await steps(page);
  await page.screenshot({ path: `${dir}racha-${name}-${width}.png`, fullPage: true });
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  axe[`${name}-${width}`] = { violations: violations.map((v) => v.id), horizontalScroll: overflow };
  await page.close();
}

const fill = (bill, tip, people) => async (page) => {
  if (bill !== null) await page.fill("#bill", bill);
  if (tip !== null) await page.fill("#tipPercent", tip);
  if (people !== null) await page.fill("#people", people);
};

await state("empty", 360, async () => {});
await state("partial", 360, fill("100", null, null));
await state("even", 360, fill("100", "10", "4"));
await state("even", 1280, fill("100", "10", "4"));
await state("uneven", 360, fill("100", "10", "3"));
await state("one-person", 360, fill("100", "10", "1"));
await state("typing-invalid", 360, async (p) => { await p.click("#bill"); await p.keyboard.type("abc"); });
await state("error-format", 360, async (p) => { await p.fill("#bill", "abc"); await p.press("#bill", "Tab"); });
await state("error-range", 360, async (p) => { await p.fill("#people", "101"); await p.press("#people", "Tab"); });
await state("focus", 360, async (p) => { await p.keyboard.press("Tab"); });
await state("long", 320, fill("99999,99", "100", "1"));
await state("long-99", 320, fill("99999,99", "100", "99"));

// Keyboard: Tab order, focus outline, Enter.
const page = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage();
await page.goto(url);
const order = [];
for (let i = 0; i < 4; i++) {
  await page.keyboard.press("Tab");
  order.push(await page.evaluate(() => {
    const el = document.activeElement;
    const s = getComputedStyle(el);
    return { id: el.id || el.tagName, outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}` };
  }));
}
await page.fill("#bill", "100");
await page.press("#bill", "Enter");
const afterEnter = await page.evaluate(() => ({ url: location.href, bill: document.getElementById("bill").value, focus: document.activeElement.id }));
writeFileSync(`${dir}keyboard.json`, JSON.stringify({ tabOrder: order, afterEnter }, null, 2));
writeFileSync(`${dir}axe.json`, JSON.stringify(axe, null, 2));

await browser.close();
server.kill();
process.exit(0);
