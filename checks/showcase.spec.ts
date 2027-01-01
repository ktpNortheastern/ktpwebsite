import { expect, test } from "@playwright/test";

test("Project photos and captions fit above Previous Merch on tablets", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 });
  await page.goto("/projects");
  await page.evaluate(() => document.fonts.ready);
  const showcase = page.locator("section .border");
  for (const tab of await page.locator("section button").all()) {
    await tab.click();
    const image = await showcase.locator("img").boundingBox();
    expect(image?.height, "The selected project photo disappeared").toBeGreaterThan(0);
    const caption = await showcase.locator("p").last().boundingBox();
    const merch = await page.getByRole("heading", { name: "Previous Merch" }).boundingBox();
    expect(caption!.y + caption!.height, "The project covers Previous Merch").toBeLessThan(merch!.y);
  }
});
