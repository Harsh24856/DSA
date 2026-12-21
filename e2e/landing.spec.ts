import { expect, test } from "@playwright/test";
import { TOPICS } from "../lib/patterns";
import { PATTERN_NAMES } from "../lib/landingPatterns";

test("landing: the pattern wall lists every pattern", async ({ page }) => {
  expect(PATTERN_NAMES).toEqual(TOPICS.flatMap((t) => t.patterns.map((p) => p.name)));
  await page.goto("/welcome");
  await expect(page.getByText(PATTERN_NAMES.at(-1)!, { exact: true }).first()).toBeAttached();
});

test("landing: with reduced motion the page is still and fully lit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/welcome");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(800);
  expect(await page.locator("html.lenis").count()).toBe(0);
  expect(await page.locator("main canvas").count()).toBe(0);
  await expect(page.locator("main svg line").first()).toBeAttached();   // the finished search, drawn as SVG
});

test("logo: named on the page, and every icon it links to exists", async ({ page, request }) => {
  await page.goto("/welcome");
  await expect(page.getByRole("link", { name: "DSA Daily" }).first()).toBeVisible();
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  const icons = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((l) => l.map((x) => x.getAttribute("href")!));
  for (const url of [...icons, ...manifest.icons.map((i: { src: string }) => i.src), "/logo/mark.svg", "/logo/mark.webp"]) expect((await request.get(url)).status(), url).toBe(200);
});
