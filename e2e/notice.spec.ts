import { expect, test } from "@playwright/test";

const note = (page: import("@playwright/test").Page) => page.getByRole("complementary", { name: "About this site" });

test("a note says it is a portfolio project, then leaves by itself", async ({ page }) => {
  await page.goto("/shop");
  await expect(note(page)).toBeVisible({ timeout: 6000 });
  await expect(note(page)).toContainText("A portfolio project");
  await expect(note(page)).toContainText("nothing is charged and no coffee ships");
  // five seconds, then it goes
  await expect(note(page)).toBeHidden({ timeout: 9000 });
  // and once a visit is enough
  await page.goto("/");
  await page.waitForTimeout(3500);
  await expect(note(page)).toBeHidden();
});

test("the note closes at the × and does not come back", async ({ page, context }) => {
  await page.goto("/shop");
  await note(page).getByRole("button", { name: "Close this note" }).click({ timeout: 6000 });
  await expect(note(page)).toBeHidden();
  // a new visit in the same browser
  const again = await context.newPage();
  await again.goto("/shop");
  await again.waitForTimeout(3500);
  await expect(note(again)).toBeHidden();
});
