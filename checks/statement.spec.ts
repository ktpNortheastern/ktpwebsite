import { expect, test } from "@playwright/test";

test("The Home statement fits a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const statement = await page.locator("#statement h2").boundingBox();
  expect(statement!.x).toBeGreaterThanOrEqual(0);
  expect(statement!.x + statement!.width).toBeLessThanOrEqual(320);
});
