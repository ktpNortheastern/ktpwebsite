import { expect, test } from "@playwright/test";

test("Landscape phones show the tagline and scroll hint without the Home title", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByText("Kappa Theta Pi", { exact: true }).filter({ visible: true })).toHaveCount(0);

  const photo = page.locator("[data-hero-photo]");
  const tagline = photo.locator(":scope > div:has(p)");
  const hint = photo.locator(":scope > p");
  await expect(tagline).toBeInViewport({ ratio: 1 });
  await expect(hint).toBeInViewport({ ratio: 1 });
  const box = await tagline.boundingBox();
  expect(box!.y + box!.height).toBeLessThan((await hint.boundingBox())!.y);
});

test("The Home title appears at the desktop breakpoint and clears the tagline", async ({ page }) => {
  await page.setViewportSize({ width: 1023, height: 768 });
  await page.goto("/");
  const title = page.getByRole("link", { name: "Kappa Theta Pi", exact: true });
  await expect(page.locator("header").getByRole("link", { name: "ΚΘΠ" })).toBeVisible();
  await expect(title).toBeHidden();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(title).toBeVisible();
  const box = await title.boundingBox();
  const tagline = await page.locator("[data-hero-photo] p").first().boundingBox();
  expect(box!.y + box!.height).toBeLessThan(tagline!.y);
});
