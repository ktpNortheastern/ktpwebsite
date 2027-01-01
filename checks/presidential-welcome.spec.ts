import { expect, test } from "@playwright/test";

for (const [width, height] of [[768, 800], [1024, 800], [1187, 800], [1200, 800], [1366, 650]]) {
  test(`Presidential Welcome fits the whole letter at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const welcome = page.locator("#presidential-welcome");
    await expect(welcome.locator("p").last()).toBeAttached();
    await page.evaluate(() => document.fonts.ready);

    // A paragraph can fit its own box while the section clips the sign-off.
    const clipped = await welcome.evaluate(section => {
      const frame = section.getBoundingClientRect();
      return Array.from(section.querySelectorAll("p")).filter(paragraph => {
        const box = paragraph.getBoundingClientRect();
        return box.top < frame.top - 1 || box.bottom > frame.bottom + 1 || box.left < frame.left - 1 ||
          box.right > frame.right + 1 || paragraph.scrollWidth > paragraph.clientWidth + 1;
      }).map(paragraph => paragraph.textContent);
    });
    expect(clipped).toEqual([]);
  });
}
