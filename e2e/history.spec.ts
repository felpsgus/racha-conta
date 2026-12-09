import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ timezoneId: "America/Sao_Paulo" });

// Expected strings from the Copy table in specs/history/design.md, never from the code.
const T = {
  save: "Salvar no histórico",
  saved: "Salvo no histórico.",
  deleted: "Racha apagado.",
  cleared: "Histórico apagado.",
  failed: "Não foi possível salvar neste navegador.",
  heading: "Histórico",
  empty: "Nenhum racha salvo ainda.",
  openSuffix: "Abrir no cálculo",
  clear: "Limpar histórico",
  confirmClear: "Apagar todo o histórico?",
};

// 08/12/26, 21:40 in São Paulo (AC-2 example time).
const NOW = new Date("2026-12-09T00:40:00Z");
const ITEM_110 =
  "08/12/26, 21:40 · R$ 110,00 · 3 pessoas · 2 × R$ 36,67, 1 × R$ 36,66";
const ITEM_55 = "08/12/26, 21:40 · R$ 55,00 · 1 pessoa · 1 × R$ 55,00";

const saveButton = (page: Page) => page.getByRole("button", { name: T.save });
// Visible polite live region; not role="status" because split/AC-8 forbids any status role on the page.
const status = (page: Page) => page.locator("#status[aria-live=polite]");
const items = (page: Page) => page.locator("#history-list > li");
// Each item's text is its reopen button (AC-10), named with the hidden suffix; the li also holds "Apagar".
const itemTexts = (page: Page) => items(page).locator(".history-item");
const named = (...texts: string[]) => texts.map((t) => `${t} ${T.openSuffix}`);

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
  await expect(itemTexts(page)).toHaveText(named(ITEM_110));
  await expect(status(page)).toHaveText(T.saved);
  await expect(saveButton(page)).toHaveAttribute("aria-disabled", "true");
  await expect(saveButton(page)).toBeFocused();
  // Save button and status come after #result in document order, never inside it.
  expect(
    await page.evaluate(() => {
      const result = document.getElementById("result")!;
      return ["save", "status"].map((id) => {
        const el = document.getElementById(id)!;
        const after =
          result.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING;
        return !result.contains(el) && after !== 0;
      });
    }),
  ).toEqual([true, true]);
  const storedAfterSave = await storedIds(page);
  expect(storedAfterSave).toHaveLength(1);

  await saveButton(page).press("Enter");
  // aria-disabled fails Playwright's enabled check; force sends the click anyway.
  await saveButton(page).click({ force: true });
  await expect(items(page)).toHaveCount(1);
  await expect(status(page)).toHaveText(T.saved);
  expect(await storedIds(page)).toEqual(storedAfterSave);

  await page.getByLabel("Pessoas").fill("1");
  await page.getByLabel("Valor da conta").fill("50");
  await expect(saveButton(page)).not.toHaveAttribute("aria-disabled", "true");
  await expect(status(page)).toHaveText("");
  await saveButton(page).press("Enter");
  await expect(itemTexts(page)).toHaveText(named(ITEM_55, ITEM_110));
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
  await expect(itemTexts(page)).toHaveText(named(ITEM_55, ITEM_110));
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
  await expect(status(page)).toHaveText(T.failed);
  await expect(items(page)).toHaveCount(0);
  await expect(page.getByText(T.empty)).toBeVisible();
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
  await expect(itemTexts(other)).toHaveText(named(ITEM_55, ITEM_110));

  await page.getByLabel("Pessoas").fill("1");
  await page.getByLabel("Valor da conta").fill("50");
  await saveButton(page).press("Enter");
  await expect(itemTexts(page)).toHaveText(named(ITEM_55, ITEM_55, ITEM_110));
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
  await expect(page.getByText(T.empty)).toBeVisible();
  await expect(items(page)).toHaveCount(0);
});

test("history/AC-11: empty history shows the empty state and no clear button", async ({
  page,
}) => {
  await open(page);
  await expect(
    page.getByRole("heading", { level: 2, name: T.heading }),
  ).toBeVisible();
  await expect(page.getByText(T.empty)).toBeVisible();
  await expect(page.getByRole("button", { name: T.clear })).toHaveCount(0);
});

const SAVED_AT = NOW.toISOString();
const A = {
  id: "a",
  savedAt: SAVED_AT,
  bill: 10000,
  tipPercent: 1000,
  people: 3,
};
const B = {
  id: "b",
  savedAt: SAVED_AT,
  bill: 5000,
  tipPercent: 1000,
  people: 1,
};
const C = {
  id: "c",
  savedAt: SAVED_AT,
  bill: 2000,
  tipPercent: 1000,
  people: 2,
};
const ITEM_22 = "08/12/26, 21:40 · R$ 22,00 · 2 pessoas · 2 × R$ 11,00";
const KEY = "racha-conta:v1";

// Runs before every navigation of the page, so only for tests that never reload.
async function seed(page: Page, entries: object[]) {
  await page.addInitScript(
    ([key, json]) => localStorage.setItem(key, json),
    [KEY, JSON.stringify(entries)],
  );
}

const storedIds = (page: Page) =>
  page.evaluate(
    (key) =>
      (JSON.parse(localStorage.getItem(key) ?? "[]") as { id: string }[]).map(
        (e) => e.id,
      ),
    KEY,
  );
const deleteButton = (page: Page, total: string) =>
  page.getByRole("button", {
    name: `Apagar racha de 08/12/26, 21:40, ${total}`,
    exact: true,
  });
const heading = (page: Page) =>
  page.getByRole("heading", { level: 2, name: T.heading });

test("history/AC-8: Apagar removes that entry, says so, focus goes below, above, then heading", async ({
  page,
}) => {
  await seed(page, [A, B, C]);
  await open(page);
  await expect(itemTexts(page)).toHaveText(named(ITEM_110, ITEM_55, ITEM_22));

  await deleteButton(page, "R$ 55,00").press("Enter");
  await expect(items(page)).toHaveCount(2);
  await expect(status(page)).toHaveText(T.deleted);
  await expect(deleteButton(page, "R$ 22,00")).toBeFocused();
  expect(await storedIds(page)).toEqual(["a", "c"]);

  await deleteButton(page, "R$ 22,00").press("Enter");
  await expect(deleteButton(page, "R$ 110,00")).toBeFocused();
  expect(await storedIds(page)).toEqual(["a"]);

  await deleteButton(page, "R$ 110,00").press("Enter");
  await expect(heading(page)).toBeFocused();
  await expect(items(page)).toHaveCount(0);
  await expect(page.getByText(T.empty)).toBeVisible();
  expect(await storedIds(page)).toEqual([]);
});

test("history/AC-6: a delete that cannot be written keeps the item, button enabled with focus", async ({
  page,
}) => {
  await seed(page, [A]);
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await open(page);
  await deleteButton(page, "R$ 110,00").press("Enter");
  await expect(status(page)).toHaveText(T.failed);
  await expect(items(page)).toHaveCount(1);
  await expect(deleteButton(page, "R$ 110,00")).toBeFocused();
});

test("history/AC-9: Limpar histórico asks; Cancel keeps all, OK empties list and storage", async ({
  page,
}) => {
  await seed(page, [A, B]);
  await open(page);
  const clear = page.getByRole("button", { name: T.clear });
  const messages: string[] = [];

  page.once("dialog", (d) => {
    messages.push(d.message());
    void d.dismiss();
  });
  await clear.click();
  await expect(items(page)).toHaveCount(2);
  expect(await storedIds(page)).toEqual(["a", "b"]);
  await expect(status(page)).toHaveText("");

  page.once("dialog", (d) => {
    messages.push(d.message());
    void d.accept();
  });
  await clear.click();
  await expect(items(page)).toHaveCount(0);
  await expect(status(page)).toHaveText(T.cleared);
  await expect(heading(page)).toBeFocused();
  await expect(clear).toHaveCount(0);
  expect(await storedIds(page)).toEqual([]);
  expect(messages).toEqual([T.confirmClear, T.confirmClear]);
});

test("history/AC-10: reopening fills the fields, clears errors and status, shows and announces once, enables save, focus in conta", async ({
  page,
}) => {
  await seed(page, [B, A]);
  await page.clock.install({ time: new Date(NOW.getTime() - 1000) });
  await page.goto("/");
  await page.clock.pauseAt(NOW);
  const bill = page.getByLabel("Valor da conta");
  await bill.fill("abc");
  await bill.blur();
  await expect(page.locator("#bill-error")).not.toHaveText("");
  await deleteButton(page, "R$ 55,00").press("Enter");
  await expect(status(page)).toHaveText(T.deleted);
  await page.clock.runFor(1000);
  await page.evaluate(() => {
    const w = window as unknown as { mutations: number };
    w.mutations = 0;
    new MutationObserver((records) => (w.mutations += records.length)).observe(
      document.getElementById("announcement")!,
      { childList: true, characterData: true, subtree: true },
    );
  });

  await page
    .getByRole("button", { name: `${ITEM_110} ${T.openSuffix}` })
    .press("Enter");
  await expect(bill).toHaveValue("100,00");
  await expect(page.getByLabel("Gorjeta (%)")).toHaveValue("10");
  await expect(page.getByLabel("Pessoas")).toHaveValue("3");
  await expect(bill).toBeFocused();
  await expect(page.locator("#bill-error")).toHaveText("");
  await expect(bill).not.toHaveAttribute("aria-invalid");
  await expect(status(page)).toHaveText("");
  await expect(page.locator("#result")).toContainText("R$ 36,67");

  const region = page.locator("#announcement");
  await page.clock.runFor(499);
  await expect(region).not.toContainText("R$ 110,00");
  await page.clock.runFor(1);
  await expect(region).toHaveText(
    "Gorjeta R$ 10,00, total R$ 110,00. 2 pessoas pagam R$ 36,67, 1 pessoa paga R$ 36,66.",
  );
  await page.clock.runFor(1000);
  expect(
    await page.evaluate(
      () => (window as unknown as { mutations: number }).mutations,
    ),
  ).toBe(1);

  await expect(saveButton(page)).toBeVisible();
  await expect(saveButton(page)).not.toHaveAttribute("aria-disabled", "true");
  await saveButton(page).press("Enter");
  await expect(items(page)).toHaveCount(2);
  expect(await storedIds(page)).toHaveLength(2);
});

test("history/AC-10: small bill keeps two decimals, tip drops trailing zeros", async ({
  page,
}) => {
  await seed(page, [{ ...A, bill: 5, tipPercent: 1250 }]);
  await open(page);
  await items(page).locator(".history-item").click();
  await expect(page.getByLabel("Valor da conta")).toHaveValue("0,05");
  await expect(page.getByLabel("Gorjeta (%)")).toHaveValue("12,5");
});

const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const axeStates: Record<string, (page: Page) => Promise<void>> = {
  empty: async (page) => {
    await open(page);
  },
  items: async (page) => {
    await seed(page, [A, B]);
    await open(page);
  },
  "status shown": async (page) => {
    await open(page);
    await fillAll(page, "100,00", "10", "3");
    await saveButton(page).press("Enter");
    await expect(status(page)).toHaveText(T.saved);
  },
};
for (const [state, setup] of Object.entries(axeStates)) {
  test(`history/AC-12: no axe violations at 360 px, ${state}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await setup(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(axeTags)
      .analyze();
    expect(violations).toEqual([]);
  });
}

test("history/AC-12: history buttons at least 44 px tall and reached by Tab", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await seed(page, [A, B]);
  await open(page);
  const buttons = page.locator(".history button");
  await expect(buttons).toHaveCount(5); // 2 × (item, Apagar) + Limpar
  for (const b of await buttons.all()) {
    expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const reached = new Set<number>();
  await page.getByLabel("Valor da conta").focus();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    reached.add(
      await page.evaluate(() =>
        [...document.querySelectorAll(".history button")].indexOf(
          document.activeElement!,
        ),
      ),
    );
  }
  reached.delete(-1);
  expect([...reached].sort()).toEqual([0, 1, 2, 3, 4]);
});

test("history/AC-12: no horizontal scroll at 320 px with 50 items", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seed(
    page,
    Array.from({ length: 50 }, (_, i) => ({
      id: `e${i}`,
      savedAt: SAVED_AT,
      bill: 9999999,
      tipPercent: 10000,
      people: 99,
    })),
  );
  await open(page);
  await expect(items(page)).toHaveCount(50);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("history/AC-8: focus follows the re-read list when another page changed storage", async ({
  page,
  context,
}) => {
  await seed(page, [A, B, C]);
  await open(page);
  await expect(itemTexts(page)).toHaveText(named(ITEM_110, ITEM_55, ITEM_22));

  // Another page adds an entry on top after this page rendered.
  const other = await context.newPage();
  await open(other);
  await other.evaluate(
    ([key, json]) => localStorage.setItem(key, json),
    [KEY, JSON.stringify([{ ...C, id: "x" }, A, B, C])],
  );

  await deleteButton(page, "R$ 55,00").press("Enter");
  await expect(status(page)).toHaveText(T.deleted);
  expect(await storedIds(page)).toEqual(["x", "a", "c"]);
  // Below B in the re-read list is C, the third item now; A is above it.
  await expect(page.locator("#history-list .delete").nth(2)).toBeFocused();
});

test("history/AC-6: a clear that cannot be written keeps list and storage, focus on Limpar histórico", async ({
  page,
}) => {
  await seed(page, [A, B]);
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("quota", "QuotaExceededError");
    };
  });
  await open(page);
  page.once("dialog", (d) => void d.accept());
  const clear = page.getByRole("button", { name: T.clear });
  await clear.press("Enter");
  await expect(status(page)).toHaveText(T.failed);
  await expect(items(page)).toHaveCount(2);
  expect(await storedIds(page)).toEqual(["a", "b"]);
  await expect(clear).toBeFocused();
});

test("history/AC-6: delete and clear re-read storage, keeping or removing another page's entry", async ({
  page,
  context,
}) => {
  await seed(page, [A, B]);
  await open(page);
  await expect(items(page)).toHaveCount(2);

  const other = await context.newPage();
  await open(other);
  await other.evaluate(
    ([key, json]) => localStorage.setItem(key, json),
    [KEY, JSON.stringify([C, A, B])],
  );
  await deleteButton(page, "R$ 55,00").press("Enter");
  await expect(status(page)).toHaveText(T.deleted);
  expect(await storedIds(page)).toEqual(["c", "a"]);
  await expect(itemTexts(page)).toHaveText(named(ITEM_22, ITEM_110));

  await other.evaluate(
    ([key, json]) => localStorage.setItem(key, json),
    [KEY, JSON.stringify([B, C, A])],
  );
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: T.clear }).press("Enter");
  await expect(status(page)).toHaveText(T.cleared);
  await expect(items(page)).toHaveCount(0);
  expect(await storedIds(page)).toEqual([]);
});
