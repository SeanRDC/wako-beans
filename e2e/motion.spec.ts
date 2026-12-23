import { expect, test } from "@playwright/test";

test("motion follows the visitor's setting while the page is open", async ({ page, isMobile }) => {
  await page.goto("/");
  const html = page.locator("html");
  const species = page.locator("#species");
  await expect(html).toHaveClass(/\bjs\b/);
  await expect(html).not.toHaveClass(/\blenis\b/);
  await expect(species).not.toHaveClass(/is-pinned/);

  // turned on: smooth scroll starts, and the species plate pins on a wide screen
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(html).toHaveClass(/\blenis\b/);
  if (!isMobile) await expect(species).toHaveClass(/is-pinned/);
  await species.scrollIntoViewIfNeeded();
  await expect(species.locator(".plate.has-frames").first()).toBeAttached();

  // turned off again: both stop, and the beans go back to their still pictures
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(html).not.toHaveClass(/\blenis\b/);
  await expect(species).not.toHaveClass(/is-pinned/);
  await expect(species.locator(".plate.has-frames")).toHaveCount(0);
});
