import { expect, test } from "@playwright/test";

// the portfolio note has been seen, so its card does not cover the page on a phone (e2e/notice.spec.ts tests it)
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("wako-beans-notice", "1"));
});

test("a visitor can buy a coffee, from its page to the confirmation", async ({ page }) => {
  await page.goto("/coffee/kulaman");
  await expect(page.getByRole("heading", { level: 1, name: "Kulaman" })).toBeVisible();

  await page.getByRole("radio", { name: /500 g/ }).check();
  await page.getByRole("radio", { name: "Moka pot" }).check();
  await page.getByRole("button", { name: /Add to bag/ }).click();

  const bag = page.getByRole("dialog", { name: "Your bag" });
  await expect(bag).toBeVisible();
  await expect(bag.getByText("Kulaman")).toBeVisible();
  await expect(bag.getByText("500 g, moka pot")).toBeVisible();
  await bag.getByRole("link", { name: "Check out" }).click();

  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByText("Nothing here is charged or shipped")).toBeVisible();

  // an empty form says what is missing and goes to the first field
  await page.getByRole("button", { name: /Place the order/ }).click();
  await expect(page.getByText("Tell us who the bags are for.")).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeFocused();

  await page.getByLabel("Full name").fill("Maria Santos");
  await page.getByLabel("Email").fill("maria@example.com");
  await page.getByLabel("Mobile number").fill("0917 123 4567");
  await page.getByLabel("House number and street").fill("12 Mabini Street");
  await page.getByLabel("City or town").fill("Lipa");
  await page.getByLabel("Province").selectOption("Batangas");
  await page.getByLabel("Postal code").fill("4217");
  await page.getByRole("button", { name: /Place the order/ }).click();

  await expect(page).toHaveURL(/\/checkout\/done\?order=WB-/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Maria");
  await expect(page.getByText("1 × Kulaman, 500 g, moka pot")).toBeVisible();

  // the order is kept, and the bag is empty again
  await page.goto("/orders");
  await expect(page.getByRole("heading", { level: 1, name: "Your orders" })).toBeVisible();
  await expect(page.getByText(/WB-\d{6}-/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Bag\s*0\s*items/ })).toBeVisible();
});

test("the bag survives a reload", async ({ page }) => {
  await page.goto("/shop");
  await page.getByRole("button", { name: /Add to bag/ }).first().click();
  await expect(page.getByRole("dialog", { name: "Your bag" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /Bag\s*1\s*item/ })).toBeVisible();
});

test("all five together cost less than one by one", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Add all five/ }).click();
  const bag = page.getByRole("dialog", { name: "Your bag" });
  await expect(bag.getByText("The whole hill, all five together")).toBeVisible();
  await expect(bag.getByText("−₱240")).toBeVisible();
  await expect(bag.getByText("Shipping is free on this order.")).toBeVisible();

  // take one coffee out and the set price goes with it
  await bag.getByRole("button", { name: "Remove Atok" }).click();
  await expect(bag.getByText("The whole hill, all five together")).toBeHidden();
});

test("a standing order is a tenth cheaper and says how often it comes", async ({ page }) => {
  await page.goto("/coffee/atok");
  await expect(page.getByRole("button", { name: "Add to bag · ₱520" })).toBeVisible();
  await page.getByRole("radio", { name: "Every 2 weeks" }).check();
  await page.getByRole("button", { name: "Add to bag · ₱470" }).click();
  await expect(page.getByRole("dialog", { name: "Your bag" }).getByText("every 2 weeks")).toBeVisible();
});

test("an address that does not exist gets the not-found page", async ({ page }) => {
  const response = await page.goto("/coffee/decaf");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Off the map" })).toBeVisible();
});
