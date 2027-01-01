import { expect, test } from "@playwright/test";

test.use({ hasTouch: true });

test("The Home corner logo has room to tap and returns to the top on phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const header = page.locator("header");
  const logo = header.getByRole("link", { name: "ΚΘΠ", exact: true });
  await expect(logo).toBeVisible();
  expect((await logo.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await page.setViewportSize({ width: 844, height: 390 });
  // The orientation change can reset scroll while the layout settles.
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, innerHeight));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  }).toPass({ timeout: 5000 });
  await expect(logo).toBeVisible();
  await expect.poll(() => header.evaluate(el => el.getBoundingClientRect().top)).toBe(0);
  expect((await logo.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await logo.tap({ position: { x: 10, y: 1 } });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("The logo stays wide enough to tap during the letter scramble", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/contact");
  await page.evaluate(() => document.fonts.ready);
  const logo = page.locator('header a[href="/"]').first();
  const width = await logo.evaluate(link => {
    // Replay a narrow frame instead of relying on random letters.
    link.querySelector("span")!.textContent = "JSI";
    return link.getBoundingClientRect().width;
  });
  expect(width).toBeGreaterThanOrEqual(44);
});
