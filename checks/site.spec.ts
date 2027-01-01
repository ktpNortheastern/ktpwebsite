import { test, expect } from "@playwright/test";
import { readdirSync } from "node:fs";
import { baseline } from "./layout-baseline";

function problem(title: string, where: string, ...details: string[]) {
  test.info().annotations.push({ type: "problem", description: JSON.stringify({ title, where, details }) });
  expect.soft(false, `${title}. ${where}\n${details.join("\n")}`).toBe(true);
}

type Finding = { label: string; detail: string; title: string };

function checkLayout(route: string, width: number, check: string, violations: Finding[]) {
  const where = locationName(route, width);
  const known = baseline[`${width} ${route} ${check}`];
  const remaining = [...(known?.labels ?? [])];
  const added = violations.filter(({ label }) => {
    const index = remaining.indexOf(label);
    if (index < 0) return true;
    remaining.splice(index, 1);
    return false;
  });
  if (known) {
    expect.soft(violations.length, where + " is fixed. Remove its baseline entry for " + known.issue).toBeGreaterThan(0);
    if (violations.length > added.length)
      console.warn(`::warning::${where} - ${violations[0].title}. See ${known.issue}`);
  }
  for (const title of new Set(added.map(item => item.title))) {
    problem(title, where, ...added.filter(item => item.title === title).map(item => item.detail));
  }
}

const routes = readdirSync("src/app", { recursive: true, encoding: "utf8" })
  .map(file => file.replaceAll("\\", "/"))
  .filter(file => /(^|\/)page\.tsx$/.test(file))
  .map(file => "/" + file.replace(/\/?page\.tsx$/, ""));

const menuDestinations = ["/", "/contact", "/faq", "/gallery", "/members", "/projects", "/rush"];
const missing = "/ci-missing-page";
const locationName = (route: string, width: number) =>
  `${route === missing ? "404 page" : route === "/" ? "Home" : route} at ${width}px`;

const imageTitle = (route: string) => route === "/members" ? "Some member photos aren't loading" : "Some images aren't loading";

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
  }).map(el => ({
    label: el.textContent?.trim() ?? "",
    detail: `${el.textContent?.trim()} (text ${el.scrollWidth} x ${el.scrollHeight}px, box ${el.clientWidth} x ${el.clientHeight}px)`,
  }));
}

for (const width of [390, 768, 1024, 1440]) {
  test.describe(width + "px", () => {
    test.use({ viewport: { width, height: 900 }, hasTouch: width < 1024 });

    test.beforeEach(async ({ page, baseURL }) => {
      const where = () => locationName(new URL(page.url()).pathname, width);
      page.on("pageerror", error => problem("The page ran into an error", where(), error.message));
      page.on("console", msg => {
        if (msg.location().url === baseURL + missing && msg.text().includes("404")) return;
        if (msg.type() === "error" || (msg.type() === "warning" && /hydrat/i.test(msg.text())))
          problem("The browser reported an error while showing the page", where(), msg.text());
      });
      page.on("response", response => {
        if (response.request().resourceType() === "image" && response.status() >= 400)
          problem(imageTitle(new URL(page.url()).pathname), where(), response.url() + " returned " + response.status());
      });
      page.on("request", req => {
        if (req.resourceType() !== "image") return;
        const url = new URL(req.url());
        const source = url.pathname === "/_next/image" ? url.searchParams.get("url") : null;
        if (url.origin !== baseURL || (source && new URL(source, baseURL).origin !== baseURL))
          problem("An image comes from another website", where(), source || url.href);
      });
    });

    for (const route of [...routes, missing]) {
      test(route + " layout and images", async ({ page }) => {
        const response = await page.goto(route);
        const where = locationName(route, width);
        expect(response?.status(), where + " did not open as expected").toBe(route === missing ? 404 : 200);
        const broken = await page.evaluate(async () => {
          await document.fonts.ready;
          for (const img of document.images) img.loading = "eager";
          const images = Array.from(document.images);
          const results = await Promise.allSettled(images.map(img => img.decode()));
          return images.filter((_, i) => results[i].status === "rejected").map(img => img.alt + " " + img.src);
        });
        if (broken.length) problem(imageTitle(route), where, ...broken);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (overflow > 0) problem("The page scrolls sideways", where, overflow + "px beyond the screen");

        const cards = new Map([
          ["/members", "figure :is(p,figcaption,span)"],
          ["/", "#why-rush :is(h3,p)"],
          ["/projects", "section :is(p,button span)"],
        ]).get(route);
        if (cards) {
          const text = page.locator(cards);
          expect.soft(await text.count(), where + " has no text on its cards").toBeGreaterThan(0);
          const title = route === "/members" ? "Member names and officer titles are cut off" :
            route === "/" ? "Text is cut off on Why Rush cards" : "Text is cut off on project cards";
          const clipped = await text.evaluateAll(clippedText);
          checkLayout(route, width, "clip", clipped.map(item => ({ ...item, title })));
        }

        if (width === 390) {
          const targets = "a[href],button,input,textarea,select,[role=button],figure,[data-slot-id]";
          const measure = (elements: Element[]) => elements.flatMap(el => {
            if (!el.checkVisibility({ opacityProperty: true })) return [];
            const box = el.getBoundingClientRect();
            const width = box.width;
            // The animated link row can clip an otherwise full-size button.
            const height = el.matches("figure a") && el.parentElement
              ? Math.min(box.height, el.parentElement.clientHeight) : box.height;
            if (width >= 44 && height >= 44) return [];
            const label = el.getAttribute("aria-label") || el.getAttribute("href") ||
              el.getAttribute("name") || el.textContent?.trim().slice(0, 40) || el.tagName;
            const region = el.closest("header,footer")?.localName;
            const name = el instanceof HTMLInputElement ? "input " + el.type : label;
            // The shared Button repeats its text for the hover animation.
            const action = el.matches("a.group.inline-flex");
            const title = action ? "Some action buttons are too small on phones" :
              region === "header" ? "Some menu links and buttons are too small on phones" :
              region === "footer" ? "Some footer links are too small on phones" :
              el.closest("form") ? "Some form fields and buttons are too small on phones" :
              el.matches("figure a") ? "Member contact links are hard to tap on phones" :
              name === "Jump to a class" || el.matches('[role="option"]') ? "The class picker is hard to tap on phones" :
              "Some buttons and links are too small on phones";
            const visible = el.closest("label")?.querySelector("span:not([aria-hidden])")?.textContent ||
              el.querySelector(":scope > span > span")?.textContent ||
              el.textContent?.trim().slice(0, 60) || name;
            return [{
              label: region ? region + " " + name : name,
              title,
              detail: `${el.getAttribute("aria-label") || visible} measures ${width.toFixed(1)} x ${height.toFixed(1)}px (minimum 44 x 44px)`,
            }];
          });
          const small = await page.locator(targets).evaluateAll(measure);
          await page.getByLabel("Open menu").click();
          // During the Home intro, fractional header translations can make a
          // 44px link measure 43.999992px. Measure once the header reaches the top.
          if (route === "/") {
            const header = page.locator("header");
            await expect.poll(() => header.evaluate(el => el.getBoundingClientRect().top)).toBe(0);
          }
          const menu = await page.locator("header nav:visible a").evaluateAll(measure);
          if (menu.length)
            await page.screenshot({ path: test.info().outputPath("open-menu.png") });
          await page.getByLabel("Close menu").click();
          small.push(...menu);

          if (route === "/members") {
            await page.getByLabel("Jump to a class").tap();
            const options = page.getByRole("listbox").getByRole("option");
            await expect(options.first(), "The class picker should show the available classes").toBeVisible();
            const rows = await options.evaluateAll(measure);
            if (rows.length) await page.screenshot({ path: test.info().outputPath("class-picker.png") });
            small.push(...rows);
            await page.keyboard.press("Escape");

            const cards = page.locator("figure:has(a[href])");
            if (await cards.count()) {
              await cards.first().tap();
              // Open the remaining cards together so the test stays fast as the roster grows.
              await cards.evaluateAll(items => items.slice(1).forEach(el => (el as HTMLElement).click()));
              const links = cards.locator("a[href]");
              await expect.poll(() => links.evaluateAll(items => items.every(el =>
                el.checkVisibility({ opacityProperty: true }) && getComputedStyle(el.parentElement!).opacity === "1"
              )), { message: "Tapping a member should reveal their contact links" }).toBe(true);
              small.push(...await links.evaluateAll(measure));
            }
          }
          checkLayout(route, width, "tap", small);
        }
      });
    }
    test("navigation from /rush", async ({ page }) => {
      await page.goto("/rush");
      await expect(page.locator('footer a[href="#"]'), "Footer links should lead somewhere").toHaveCount(0);
      const menu = page.getByLabel("Open menu");
      const links = page.locator("header nav:visible a");
      if (width < 1024) await menu.click();
      const hrefs = await links.evaluateAll(items => items.map(item => item.getAttribute("href")));
      expect(hrefs.sort(), "The menu has missing or unexpected links at " + width + "px").toEqual(menuDestinations);
      for (const href of hrefs) {
        if (width < 1024 && !await links.count()) await menu.click();
        await links.and(page.locator(`[href="${href}"]`)).click();
        await expect(page, "The menu link to " + href + " did not open at " + width + "px").toHaveURL(href!);
      }
    });
  });
}
