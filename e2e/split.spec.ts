import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const HINT = "Preencha a conta, a gorjeta e o número de pessoas.";

const bill = (page: Page) => page.getByLabel("Valor da conta");
const tip = (page: Page) => page.getByLabel("Gorjeta (%)");
const people = (page: Page) => page.getByLabel("Pessoas");
const result = (page: Page) => page.locator("#result");

test("split/AC-4: gorjeta starts at 10", async ({ page }) => {
  await page.goto("/");
  await expect(tip(page)).toHaveValue("10");
});

test("split/AC-5: hint on open and with a field empty or invalid; result updates while typing", async ({
  page,
}) => {
  await page.goto("/");
  await expect(bill(page)).toHaveValue("");
  await expect(people(page)).toHaveValue("");
  await expect(result(page)).toHaveText(HINT);

  await bill(page).fill("100");
  await expect(result(page)).toHaveText(HINT);
  await people(page).pressSequentially("4");
  await expect(result(page)).toContainText("Gorjeta");
  await expect(result(page)).toContainText("Total");
  await expect(result(page)).toContainText("Cada um paga");

  await people(page).press("Backspace");
  await expect(result(page)).toHaveText(HINT);
  await people(page).pressSequentially("x");
  await expect(result(page)).toHaveText(HINT);

  // Synchronous: the result is updated in the same task as the input event.
  const sameTask = await page.evaluate(() => {
    const field = document.getElementById("people") as HTMLInputElement;
    field.value = "4";
    field.dispatchEvent(new Event("input"));
    return document.getElementById("result")!.textContent;
  });
  expect(sameTask).toContain("Cada um paga");
});

async function fillAll(page: Page, b: string, t: string, p: string) {
  await bill(page).fill(b);
  await tip(page).fill(t);
  await people(page).fill(p);
}

test("split/AC-6: 110,00 at 10% / 3 shows Gorjeta, Total and both share lines in order", async ({
  page,
}) => {
  await page.goto("/");
  await fillAll(page, "100,00", "10", "3");
  await expect(result(page).locator("dl > div")).toHaveText(
    [
      "Gorjeta R$ 10,00",
      "Total R$ 110,00",
      "2 pessoas pagam R$ 36,67",
      "1 pessoa paga R$ 36,66",
    ],
    { useInnerText: true },
  );
});

const FORMAT_DECIMAL = "Use só números, com até 2 casas decimais.";

async function expectError(page: Page, id: string, message: string) {
  const field = page.locator(`#${id}`);
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(field).toHaveAccessibleDescription(message);
  const error = page.locator(`#${id}-error`);
  await expect(error).toHaveText(message);
  await expect(error).toHaveAttribute("aria-live", "polite");
}

async function expectNoError(page: Page, id: string) {
  const field = page.locator(`#${id}`);
  await expect(field).not.toHaveAttribute("aria-invalid", "true");
  await expect(field).toHaveAccessibleDescription("");
  await expect(page.locator(`#${id}-error`)).toBeHidden();
}

test("split/AC-7: errors only after blur, format vs range, hidden on any input until the next blur, empty never errors", async ({
  page,
}) => {
  await page.goto("/");

  // No error while typing an invalid value.
  await bill(page).pressSequentially("10,555");
  await expectNoError(page, "bill");
  await expect(result(page)).toHaveText(HINT);

  // Format error after blur.
  await bill(page).blur();
  await expectError(page, "bill", FORMAT_DECIMAL);

  // Gone on the first input that makes it valid.
  await bill(page).press("End");
  await bill(page).press("Backspace");
  await expect(bill(page)).toHaveValue("10,55");
  await expectNoError(page, "bill");

  // Range error after blur.
  await bill(page).fill("0");
  await expectNoError(page, "bill");
  await bill(page).blur();
  await expectError(
    page,
    "bill",
    "Informe um valor entre R$ 0,01 e R$ 99.999,99.",
  );

  // Gone on the first input that makes it empty; empty never errors.
  await bill(page).fill("");
  await expectNoError(page, "bill");
  await bill(page).blur();
  await expectNoError(page, "bill");

  await tip(page).fill("1,2.3");
  await tip(page).blur();
  await expectError(page, "tipPercent", FORMAT_DECIMAL);
  await tip(page).fill("100,01");
  await expectNoError(page, "tipPercent");
  await tip(page).blur();
  await expectError(page, "tipPercent", "Informe uma gorjeta entre 0% e 100%.");
  await tip(page).fill("");
  await tip(page).blur();
  await expectNoError(page, "tipPercent");

  await people(page).fill("3,5");
  await people(page).blur();
  await expectError(page, "people", "Use só números inteiros.");
  // Any input hides the error, even if the value is still invalid.
  await people(page).press("End");
  await people(page).pressSequentially("1");
  await expect(people(page)).toHaveValue("3,51");
  await expectNoError(page, "people");
  await people(page).blur();
  await expectError(page, "people", "Use só números inteiros.");
  await people(page).press("ControlOrMeta+a");
  await people(page).pressSequentially("101");
  await expectNoError(page, "people");
  // The next blur shows the current message.
  await people(page).blur();
  await expectError(page, "people", "Informe de 1 a 100 pessoas.");
  await people(page).fill("3");
  await expectNoError(page, "people");
});

test("split/AC-8: hidden region announces 500 ms after the last input, restarts on new input; visible result is not live", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00") });
  await page.goto("/");
  // Stop time so only runFor moves it.
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01"));
  const region = page.locator("#announcement");
  await expect(region).toHaveAttribute("aria-live", "polite");
  await expect(region).toHaveAttribute("aria-atomic", "true");
  await expect(result(page)).not.toHaveAttribute("aria-live");
  // <output> or role=status would make the visible result an implicit live region.
  await expect(page.getByRole("status")).toHaveCount(0);

  await bill(page).fill("100,00");
  await people(page).fill("3");
  await page.clock.runFor(499);
  await expect(region).toHaveText("");
  await page.clock.runFor(1);
  await expect(region).toHaveText(
    "Gorjeta R$ 10,00, total R$ 110,00. 2 pessoas pagam R$ 36,67, 1 pessoa paga R$ 36,66.",
  );

  // Typing again within 500 ms restarts the wait.
  await people(page).fill("");
  await page.clock.runFor(300);
  await people(page).fill("4");
  await page.clock.runFor(300);
  await expect(region).toHaveText(
    "Gorjeta R$ 10,00, total R$ 110,00. 2 pessoas pagam R$ 36,67, 1 pessoa paga R$ 36,66.",
  );
  await page.clock.runFor(200);
  await expect(region).toHaveText(
    "Gorjeta R$ 10,00, total R$ 110,00. Cada um paga R$ 27,50.",
  );

  // The hint is announced too.
  await bill(page).fill("");
  await page.clock.runFor(500);
  await expect(region).toHaveText(HINT);
});

test("split/AC-9: Enter keeps URL, values and focus", async ({ page }) => {
  await page.goto("/");
  await fillAll(page, "100,00", "10", "3");
  const url = page.url();
  for (const field of [bill(page), tip(page), people(page)]) {
    await field.press("Enter");
    await expect(page).toHaveURL(url);
    await expect(field).toBeFocused();
    await expect(bill(page)).toHaveValue("100,00");
    await expect(tip(page)).toHaveValue("10");
    await expect(people(page)).toHaveValue("3");
  }
});

for (const p of ["1", "99"]) {
  test(`split/AC-10: no horizontal scroll at 320 px with R$ 99.999,99, 100% and ${p} pessoa(s); inputs at least 44 px tall`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    await fillAll(page, "99999,99", "100", p);
    await expect(result(page)).toContainText("R$ 199.999,98");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    for (const field of await page.locator("input").all()) {
      const box = await field.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
  });
}

const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const axeStates: Record<string, (page: Page) => Promise<void>> = {
  empty: async () => {},
  filled: async (page) => {
    await fillAll(page, "100,00", "10", "3");
    await expect(result(page)).toContainText("R$ 36,67");
  },
  error: async (page) => {
    await bill(page).fill("abc");
    await bill(page).blur();
    await expect(page.locator("#bill-error")).toHaveText(FORMAT_DECIMAL);
  },
};

for (const [state, setup] of Object.entries(axeStates)) {
  test(`split/AC-11: no axe violations at 360 px, ${state} state`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    await setup(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(axeTags)
      .analyze();
    expect(violations).toEqual([]);
  });
}
