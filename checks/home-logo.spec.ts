import { expect, test } from "@playwright/test";

test("Both Home links have room to tap on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const title = page.locator('a[href="/"][aria-hidden="false"]').first();
  expect((await title.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await page.evaluate(() => window.scrollTo(0, 900));
  const logo = page.locator('header a[href="/"][aria-hidden="false"]');
  await expect(logo).toBeVisible();
  expect((await logo.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});
