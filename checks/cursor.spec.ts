import { expect, test } from "@playwright/test";

test("The cursor follows the pointer immediately and shrinks over links", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/faq");
  const dot = page.locator(".rounded-full.mix-blend-difference");
  await page.waitForSelector("#smooth-wrapper.smoother-active");
  await page.mouse.move(180, 93);
  await expect(dot).toHaveCSS("opacity", "1");
  await expect(dot).toHaveCSS("width", "12px");

  const gap = await dot.evaluate(el => {
    document.body.dispatchEvent(new PointerEvent("pointermove", {
      bubbles: true, clientX: 1000, clientY: 600,
    }));
    const rect = el.getBoundingClientRect();
    return Math.hypot(rect.x + rect.width / 2 - 1000, rect.y + rect.height / 2 - 600);
  });
  expect(gap).toBeLessThan(1);
  await page.locator('header nav:visible a[href="/members"]').hover();
  await expect(dot).toHaveCSS("width", "6px");
});
