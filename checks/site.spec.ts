import { test, expect } from "@playwright/test";
import { readdirSync } from "node:fs";
import { baseline } from "./layout-baseline";

function checkLayout(key: string, problem: string, violations: string[]) {
  const known = baseline[key];
  const remaining = [...(known?.labels ?? [])];
  const added = violations.filter(label => {
    const index = remaining.indexOf(label);
    if (index < 0) return true;
    remaining.splice(index, 1);
    return false;
  });
  if (known) {
    expect.soft(violations.length, key + " is fixed. Remove its baseline entry for " + known.issue).toBeGreaterThan(0);
    if (violations.length > added.length)
      console.warn(`::warning::${key} - ${problem} (${violations.length - added.length} known). ${known.issue}`);
  }
  expect.soft(added, key + " - " + problem).toEqual([]);
}

const routes = readdirSync("src/app", { recursive: true, encoding: "utf8" })
  .map(file => file.replaceAll("\\", "/"))
  .filter(file => /(^|\/)page\.tsx$/.test(file))
  .map(file => "/" + file.replace(/\/?page\.tsx$/, ""));

const missing = "/ci-missing-page";

function clippedText(elements: Element[]) {
  return elements.filter(el => {
    if (!el.clientWidth || !el.checkVisibility()) return false;
    if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) return true;
    // A card may crop a paragraph even when the paragraph itself fits.
    const box = el.getBoundingClientRect();
    for (let parent = el.parentElement; parent; parent = parent.parentElement) {
      if (getComputedStyle(parent).overflow === "hidden") {
        if (!parent.clientHeight) return false;
        const frame = parent.getBoundingClientRect();
        return box.left < frame.left - 1 || box.right > frame.right + 1 ||
          box.top < frame.top - 1 || box.bottom > frame.bottom + 1;
      }
      if (parent.matches("figure,section,button")) break;
    }
    return false;
  }).map(el => el.textContent?.trim() ?? "");
}

for (const width of [390, 768, 1024, 1440]) {
  test.describe(width + "px", () => {
    test.use({ viewport: { width, height: 900 }, hasTouch: width < 1024 });

    test.beforeEach(async ({ page, baseURL }) => {
      const report = (message: string) => expect.soft(false, page.url() + " " + message).toBe(true);
      page.on("pageerror", error => report(error.message));
      page.on("console", msg => {
        if (msg.location().url === baseURL + missing && msg.text().includes("404")) return;
        if (msg.type() === "error" || (msg.type() === "warning" && /hydrat/i.test(msg.text())))
          report(msg.text());
      });
      page.on("response", response => {
        if (response.request().resourceType() === "image" && response.status() >= 400)
          report("Broken image " + response.url());
      });
      page.on("request", req => {
        if (req.resourceType() !== "image") return;
        const url = new URL(req.url());
        const source = url.pathname === "/_next/image" ? url.searchParams.get("url") : null;
        if (url.origin !== baseURL || (source && new URL(source, baseURL).origin !== baseURL))
          report("External image " + (source || url));
      });
    });

    for (const route of [...routes, missing]) {
      test(route + " layout and images", async ({ page }) => {
        const response = await page.goto(route);
        expect(response?.status(), route + " failed to load").toBe(route === missing ? 404 : 200);
        const broken = await page.evaluate(async () => {
          await document.fonts.ready;
          for (const img of document.images) img.loading = "eager";
          const images = Array.from(document.images);
          const results = await Promise.allSettled(images.map(img => img.decode()));
          return images.filter((_, i) => results[i].status === "rejected").map(img => img.src);
        });
        expect.soft(broken, "Images failed to load").toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect.soft(overflow, "Page scrolls sideways by " + overflow + "px").toBeLessThanOrEqual(0);

        const cards = new Map([
          ["/members", "figure :is(p,figcaption,span)"],
          ["/", "#why-rush :is(h3,p)"],
          ["/projects", "section :is(p,button span)"],
        ]).get(route);
        if (cards) {
          const text = page.locator(cards);
          expect.soft(await text.count(), "No card text found").toBeGreaterThan(0);
          checkLayout(`${width} ${route} clip`, "Card text is cut off", await text.evaluateAll(clippedText));
        }

        if (width === 390) {
          const targets = "a[href],button,input,textarea,select,[role=button],figure,[data-slot-id]";
          const measure = (elements: Element[]) => elements.flatMap(el => {
            if (!el.checkVisibility({ opacityProperty: true })) return [];
            const { width, height } = el.getBoundingClientRect();
            if (width >= 44 && height >= 44) return [];
            const label = el.getAttribute("aria-label") || el.getAttribute("href") ||
              el.getAttribute("name") || el.textContent?.trim().slice(0, 40) || el.tagName;
            const region = el.closest("header,footer")?.localName;
            if (el instanceof HTMLInputElement) return ["input " + el.type];
            return [region ? region + " " + label : label];
          });
          const small = await page.locator(targets).evaluateAll(measure);
          await page.getByLabel("Open menu").click();
          small.push(...await page.locator("header nav:visible a").evaluateAll(measure));
          checkLayout(`${width} ${route} tap`, "Tap targets smaller than 44 by 44px", small);
          await page.getByLabel("Close menu").click();
        }
      });
    }
    test("navigation from /rush", async ({ page }) => {
      await page.goto("/rush");
      const menu = page.getByLabel("Open menu");
      const links = page.locator("header nav:visible a");
      if (width < 1024) await menu.click();
      const hrefs = await links.evaluateAll(items => items.map(item => item.getAttribute("href")));
      expect(hrefs.sort(), "Navigation should link to every page").toEqual([...routes].sort());
      for (const href of hrefs) {
        if (width < 1024 && !await links.count()) await menu.click();
        await links.and(page.locator(`[href="${href}"]`)).click();
        await expect(page, "Could not navigate to " + href).toHaveURL(href!);
      }
    });
  });
}
