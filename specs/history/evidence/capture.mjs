// UI evidence for specs/history/design.md. Rerun: npm run build, then `node specs/history/evidence/capture.mjs`
// (starts `vite preview` itself on port 4174). Writes PNGs, axe.json and keyboard.json next to this file.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL(".", import.meta.url));
const url = "http://localhost:4174/";
const KEY = "racha-conta:v1";
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--port", "4174", "--strictPort"]);
for (let i = 0; i < 50; i++) {
  try { await fetch(url); break; } catch { await new Promise((r) => setTimeout(r, 200)); }
}

const browser = await chromium.launch();
const axe = {};
const entry = (id, bill, tipPercent, people, savedAt) => ({ id, savedAt, bill, tipPercent, people });
const three = [
  entry("a", 10000, 1000, 3, "2026-12-09T00:40:00.000Z"),
  entry("b", 5000, 1000, 2, "2026-12-08T18:05:00.000Z"),
  entry("c", 2000, 1000, 1, "2026-12-07T12:30:00.000Z"),
];
const fifty = Array.from({ length: 50 }, (_, i) =>
  entry(`m${i}`, 9999999, 10000, 100, new Date(Date.UTC(2026, 11, 9, 0, 40) - i * 3600e3).toISOString()));

async function open(width, { seed, failWrites } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, timezoneId: "America/Sao_Paulo" });
  const page = await context.newPage();
  if (seed) await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(seed)]);
  if (failWrites) await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException("quota", "QuotaExceededError"); }; });
  await page.clock.setFixedTime(new Date("2026-12-09T00:40:00.000Z"));
  await page.goto(url);
  return page;
}

async function state(name, width, opts, steps) {
  const page = await open(width, opts);
  await steps(page);
  await page.screenshot({ path: `${dir}historico-${name}-${width}.png`, fullPage: true });
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  axe[`${name}-${width}`] = { violations: violations.map((v) => v.id), horizontalScroll: overflow };
  await page.context().close();
}

const fill = async (p) => { await p.fill("#bill", "100,00"); await p.fill("#tipPercent", "10"); await p.fill("#people", "3"); };

await state("empty", 360, {}, async () => {});
await state("ready", 360, {}, fill);
await state("saved", 360, {}, async (p) => { await fill(p); await p.press("#save", "Enter"); });
await state("failed", 360, { failWrites: true }, async (p) => { await fill(p); await p.press("#save", "Enter"); });
await state("items", 360, { seed: three }, async () => {});
await state("deleted", 360, { seed: three }, async (p) => { await p.locator("#history-list .delete").nth(1).press("Enter"); });
await state("reopened", 360, { seed: three }, async (p) => { await p.locator("#history-list .history-item").nth(1).press("Enter"); });
await state("focus", 360, { seed: three }, async (p) => { await fill(p); await p.locator("#history-list .delete").first().focus(); });
await state("50", 320, { seed: fifty }, async () => {});

// Keyboard: Tab order and outline from conta, then focus after save, delete, clear and reopen.
const describe = (p) => p.evaluate(() => {
  const el = document.activeElement;
  const s = getComputedStyle(el);
  return { target: el.id || el.className || el.tagName, name: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 60), outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}` };
});
const page = await open(360, { seed: three });
await fill(page);
await page.focus("#people");
const tabOrder = [];
for (let i = 0; i < 8; i++) { await page.keyboard.press("Tab"); tabOrder.push(await describe(page)); }
await page.press("#save", "Enter");
const afterSave = await describe(page);
await page.locator("#history-list .delete").nth(1).press("Enter");
const afterDelete = await describe(page);
await page.locator("#history-list .history-item").nth(1).press("Enter");
const afterReopen = await describe(page);
page.once("dialog", (d) => void d.dismiss());
await page.press("#clear", "Enter");
const afterClearCancel = { ...(await describe(page)), items: await page.locator("#history-list li").count() };
page.once("dialog", (d) => void d.accept());
await page.press("#clear", "Enter");
const afterClearOk = { ...(await describe(page)), items: await page.locator("#history-list li").count() };
writeFileSync(`${dir}keyboard.json`, JSON.stringify({ tabOrder, afterSave, afterDelete, afterReopen, afterClearCancel, afterClearOk }, null, 2));
writeFileSync(`${dir}axe.json`, JSON.stringify(axe, null, 2));

await browser.close();
server.kill();
process.exit(0);
