import { test, expect, type Page } from "@playwright/test";
import { historyCopy } from "../src/copy";

test.use({ timezoneId: "America/Sao_Paulo" });

// 08/12/26, 21:40 in São Paulo (AC-2 example time).
const NOW = new Date("2026-12-09T00:40:00Z");
const ITEM_110 =
  "08/12/26, 21:40 · R$ 110,00 · 3 pessoas · 2 × R$ 36,67, 1 × R$ 36,66";
const ITEM_55 = "08/12/26, 21:40 · R$ 55,00 · 1 pessoa · 1 × R$ 55,00";

const saveButton = (page: Page) =>
  page.getByRole("button", { name: historyCopy.save });
// Visible polite live region; not role="status" because split/AC-8 forbids any status role on the page.
const status = (page: Page) => page.locator("#status[aria-live=polite]");
const items = (page: Page) => page.locator("#history-list > li");

async function open(page: Page) {
  await page.clock.setFixedTime(NOW);
  await page.goto("/");
}

async function fillAll(page: Page, b: string, t: string, p: string) {
  await page.getByLabel("Valor da conta").fill(b);
  await page.getByLabel("Gorjeta (%)").fill(t);
  await page.getByLabel("Pessoas").fill(p);
}

test("history/AC-1: save button shows when valid, saves on top, then stays aria-disabled until typing", async ({
  page,
}) => {
  await open(page);
  await expect(saveButton(page)).toBeHidden();
  await expect(status(page)).toHaveText("");
  await fillAll(page, "100,00", "10", "x");
  await expect(saveButton(page)).toBeHidden();

  await page.getByLabel("Pessoas").fill("3");
  await expect(saveButton(page)).toBeVisible();
  await saveButton(page).press("Enter");
  await expect(items(page)).toHaveText([ITEM_110]);
  await expect(status(page)).toHaveText(historyCopy.saved);
  await expect(saveButton(page)).toHaveAttribute("aria-disabled", "true");
  await expect(saveButton(page)).toBeFocused();

  await saveButton(page).press("Enter");
  // aria-disabled fails Playwright's enabled check; force sends the click anyway.
  await saveButton(page).click({ force: true });
  await expect(items(page)).toHaveCount(1);

  await page.getByLabel("Pessoas").fill("1");
  await page.getByLabel("Valor da conta").fill("50");
  await expect(saveButton(page)).not.toHaveAttribute("aria-disabled", "true");
  await expect(status(page)).toHaveText("");
  await saveButton(page).press("Enter");
  await expect(items(page)).toHaveText([ITEM_55, ITEM_110]);
});

test("history/AC-4: saved items listed again after reload, newest first", async ({
  page,
}) => {
  await open(page);
  await fillAll(page, "100,00", "10", "3");
  await saveButton(page).press("Enter");
  await fillAll(page, "50", "10", "1");
  await saveButton(page).press("Enter");
  await page.reload();
  await expect(items(page)).toHaveText([ITEM_55, ITEM_110]);
});

test("history/AC-6: setItem throwing shows the failure, list unchanged, button enabled with focus", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await open(page);
  await fillAll(page, "100,00", "10", "3");
  await saveButton(page).press("Enter");
  await expect(status(page)).toHaveText(historyCopy.failed);
  await expect(items(page)).toHaveCount(0);
  await expect(page.getByText(historyCopy.empty)).toBeVisible();
  await expect(saveButton(page)).not.toHaveAttribute("aria-disabled", "true");
  await expect(saveButton(page)).toBeFocused();
});

test("history/AC-6: a save from another page between saves is not lost", async ({
  page,
  context,
}) => {
  await open(page);
  await fillAll(page, "100,00", "10", "3");
  await saveButton(page).press("Enter");

  const other = await context.newPage();
  await open(other);
  await fillAll(other, "50", "10", "1");
  await saveButton(other).press("Enter");
  await expect(items(other)).toHaveText([ITEM_55, ITEM_110]);

  await page.getByLabel("Pessoas").fill("1");
  await page.getByLabel("Valor da conta").fill("50");
  await saveButton(page).press("Enter");
  await expect(items(page)).toHaveText([ITEM_55, ITEM_55, ITEM_110]);
  await page.reload();
  await expect(items(page)).toHaveCount(3);
});

test("history/AC-6: unreadable storage on open gives an empty history", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException("denied", "SecurityError");
    };
  });
  await open(page);
  await expect(page.getByText(historyCopy.empty)).toBeVisible();
  await expect(items(page)).toHaveCount(0);
});

test("history/AC-11: empty history shows the empty state and no clear button", async ({
  page,
}) => {
  await open(page);
  await expect(
    page.getByRole("heading", { level: 2, name: historyCopy.heading }),
  ).toBeVisible();
  await expect(page.getByText(historyCopy.empty)).toBeVisible();
  await expect(
    page.getByRole("button", { name: historyCopy.clear }),
  ).toHaveCount(0);
});
