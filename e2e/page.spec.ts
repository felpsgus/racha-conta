import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("skeleton/AC-1: built page has title, heading and lang", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Racha Conta");
  await expect(
    page.getByRole("heading", { level: 1, name: "Racha Conta" }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
});

for (const width of [360, 1280]) {
  test(`skeleton/AC-5: no axe violations (WCAG 2.2 AA) at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations).toEqual([]);
  });
}
