import { expect, test } from "@playwright/test";

test("The Home title clears the tagline on landscape phones", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const title = await page.locator('a[href="/"] span').first().boundingBox();
  const tagline = await page.locator("[data-hero-photo] p").first().boundingBox();
  const hint = await page.locator("[data-hero-photo] > p").boundingBox();
  expect(hint!.y + hint!.height).toBeLessThanOrEqual(390);
  expect(title!.y + title!.height).toBeLessThan(tagline!.y);
});
