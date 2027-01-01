import { expect, test } from "@playwright/test";

test("Small scrolls on Home keep their progress and a larger scroll still snaps", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForSelector("#smooth-wrapper.smoother-active");
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 120);
  // Wait through the snap delay and tween so an initial movement cannot mask a reversal.
  await page.waitForTimeout(1600);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);

  // Model a continuous wheel gesture across frames, ending short of the section.
  for (let i = 0; i < 3; i++) {
    await page.mouse.wheel(0, 180);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
  }
  const welcome = page.locator("#presidential-welcome");
  await expect.poll(() => welcome.evaluate(el => Math.abs(el.getBoundingClientRect().top)))
    .toBeLessThan(2);
});
