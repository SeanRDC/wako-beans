import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// the portfolio note has been seen, so its card does not cover the page on a phone (e2e/notice.spec.ts tests it)
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wako-beans-notice", "1"));
});

const pages = ["/", "/shop", "/coffee/atok", "/coffee/lipa", "/credits", "/orders"];

for (const path of pages) {
  test(`${path} has no serious accessibility problems`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.html.slice(0, 120)}`)).toEqual([]);
  });
}

test("checkout has no serious accessibility problems, with errors showing", async ({ page }) => {
  await page.goto("/shop");
  await page.getByRole("button", { name: /Add to bag/ }).first().click();
  await page.getByRole("dialog", { name: "Your bag" }).getByRole("link", { name: "Check out" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await page.getByRole("button", { name: /Place the order/ }).click();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.html.slice(0, 120)}`)).toEqual([]);
});

test("the bag drawer can be used from the keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard only");
  await page.goto("/shop");
  await page.getByRole("button", { name: /Add to bag/ }).first().click();
  const bag = page.getByRole("dialog", { name: "Your bag" });
  await expect(bag).toBeVisible();
  await expect(bag.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(bag).toBeHidden();
});
