import { expect, test } from "@playwright/test";
import { faqs } from "../src/content/home";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wako-beans-notice", "1"));
});

test("good to know: every question has its card and its answer", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#faq");
  await expect(section.getByRole("heading", { level: 2, name: "Good to know" })).toBeAttached();
  for (const item of faqs) {
    const card = section.getByRole("article", { name: item.q });
    await card.scrollIntoViewIfNeeded();
    await expect(card.getByRole("heading", { level: 3, name: item.q })).toBeVisible();
    await expect(card.getByText(item.a)).toBeVisible();
  }
});
