import { expect, test } from "@playwright/test";

test.use({ hasTouch: true });

test("The Home logos have room to tap and the corner logo returns to the top", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const title = page.locator('a[href="/"][aria-hidden="false"]').first();
  expect((await title.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => window.scrollTo(0, innerHeight));
  const logo = page.locator('header a[href="/"][aria-hidden="false"]');
  await expect(logo).toBeVisible();
  expect((await logo.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await logo.tap({ position: { x: 10, y: 1 } });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
