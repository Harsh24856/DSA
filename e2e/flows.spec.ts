import { expect, test, type Page } from "@playwright/test";
import { loadSubject } from "../lib/other/index.ts";
import { MODULES } from "../lib/genai2/index.ts";

// Every moving picture in the lessons: it steps through to the end, and nothing in it is cut off, runs out of its frame
// or pushes the page sideways. Pattern visualisers are checked in patterns.spec.ts.
test.describe.configure({ timeout: 300_000 });
test.use({ reducedMotion: "reduce" });

const LAB = 'section[aria-label^="Try your own numbers"]';

/** Text that is cut off or outside picture `i`, and whether the page scrolls sideways. */
const faults = (page: Page, i: number) => page.evaluate((k) => {
  const fig = document.querySelectorAll("figure.viz")[k], box = fig.getBoundingClientRect(), out: string[] = [];
  for (const el of fig.querySelectorAll("[data-part]")) if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) out.push(`cut: "${el.textContent}"`);
  for (const t of fig.querySelectorAll(".viz-stage svg text")) {
    const r = t.getBoundingClientRect(), s = t.closest("svg")!.getBoundingClientRect();
    if (r.width && !t.closest(".overflow-x-auto") && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 2 || r.bottom > s.bottom + 2)) out.push(`off the picture: "${t.textContent}"`);
  }
  for (const t of fig.querySelectorAll(".viz-stage span")) { const r = t.getBoundingClientRect(); if (r.width && !t.closest(".overflow-x-auto") && (r.right > box.right + 1 || r.left < box.left - 1)) out.push(`outside: "${t.textContent}"`); }
  if (document.documentElement.scrollWidth > innerWidth) out.push("the page scrolls sideways");
  return out;
}, i);

/** Steps through every player on the page, first step to last. */
async function walkAll(page: Page, where: string, problems: string[]) {
  const figs = page.locator("figure.viz");
  await expect(figs.first(), where).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < await figs.count(); i++) {
    const f = figs.nth(i), scrub = f.getByRole("slider", { name: "Step" });
    const look = async (step: string) => {
      let r = await faults(page, i);
      if (r.length) { await page.waitForTimeout(400); r = await faults(page, i); }   // it may still be measuring its width
      problems.push(...r.map((x) => `${where}, picture ${i + 1}, ${step}: ${x}`));
    };
    await f.scrollIntoViewIfNeeded();
    if (!(await scrub.count())) { await look("whole"); continue; }   // a chart shown whole has no steps
    const n = Number(await scrub.getAttribute("max")) + 1, next = f.getByRole("button", { name: "Next step" });
    await scrub.focus();
    await page.keyboard.press("Home");
    for (let s = 1; s <= n; s++) {
      await expect(f.locator(".viz-count")).toHaveText(`${s} of ${n}`);
      await look(`step ${s}`);
      if (s < n) await next.click();
    }
    await expect(next).toBeDisabled();
  }
}

/** Every slider changes the picture or says why it cannot; then the picture is walked at both ends of every slider. */
async function dragAll(page: Page, where: string, problems: string[]) {
  const labs = page.locator(LAB);
  for (let k = 0; k < await labs.count(); k++) {
    const lab = labs.nth(k), sliders = lab.locator(".viz-knobs input[type=range]"), shown = () => lab.locator("figure").innerHTML();
    for (let i = 0; i < await sliders.count(); i++) {
      const before = await shown(), slider = sliders.nth(i), start = await slider.inputValue();
      await slider.focus();
      await page.keyboard.press("End");
      if (await slider.inputValue() === start) await page.keyboard.press("Home");
      await expect.poll(async () => await shown() !== before || await lab.getByRole("status").count() > 0, { message: `${where}: slider ${i + 1} changes the picture or explains why not`, timeout: 15_000 }).toBe(true);
      await lab.getByRole("button", { name: "Reset" }).click();
    }
  }
  if (!(await labs.count())) return;
  for (const key of ["End", "Home"]) {
    const sliders = page.locator(`${LAB} .viz-knobs input[type=range]`);
    for (let i = 0; i < await sliders.count(); i++) { await sliders.nth(i).focus(); await page.keyboard.press(key); }
    await expect.poll(async () => {   // the pictures are redrawn a moment after the last slider: wait until they stop changing
      const now = () => page.locator(`${LAB} figure`).evaluateAll((x) => x.map((f) => f.outerHTML).join());
      const a = await now(); await page.waitForTimeout(150); return a === await now();
    }).toBe(true);
    await walkAll(page, `${where} with sliders at ${key}`, problems);
  }
}

async function check(page: Page, pages: string[]) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(`${page.url()}: ${e.message}`));
  for (const p of pages) { await page.goto(p); await walkAll(page, p, problems); await dragAll(page, p, problems); }
  expect([...new Set(problems)]).toEqual([]);
}

for (const s of ["os", "dbms", "cn", "sql", "oops", "aptitude", "syntax", "react", "node", "design"] as const) test(`pictures on /other/${s}`, async ({ page }) => {
  await check(page, (await loadSubject(s)).chapters.filter((c) => c.anim || c.play).map((c) => `/other/${s}/${c.id}`));
});

const GENAI = Object.values(MODULES).filter((m) => m.blocks.some((b) => b.kind === "flow" || b.kind === "play")).map((m) => `/genai/${m.id}`);
for (let i = 0; i < GENAI.length; i += 8) test(`pictures on Gen AI modules ${i + 1} to ${Math.min(i + 8, GENAI.length)}`, async ({ page }) => { await check(page, GENAI.slice(i, i + 8)); });

test("a flow is drawn as parts and arrows, and the parts change as it runs", async ({ page }) => {
  await page.goto("/other/design/caching");
  const f = page.locator("figure.viz").filter({ has: page.locator("[data-part]") }).first();
  await expect(f.locator("[data-part]").first()).toBeVisible({ timeout: 30_000 });
  const names = await f.locator("[data-part]").allTextContents();
  expect(names.length).toBeGreaterThanOrEqual(3);
  await f.getByRole("button", { name: "Next step" }).click();
  await f.getByRole("button", { name: "Next step" }).click();
  await expect.poll(async () => (await f.locator("[data-part]").allTextContents()).join()).not.toBe(names.join());
});

test("play all runs to the end, then offers replay", async ({ browser }) => {
  test.slow();
  const ctx = await browser.newContext({ reducedMotion: "no-preference", viewport: { width: 1280, height: 900 }, baseURL: test.info().project.use.baseURL });
  const page = await ctx.newPage();
  await page.goto("/other/design/caching");
  const f = page.locator("figure.viz").first();
  await f.scrollIntoViewIfNeeded();
  await f.getByRole("button", { name: "Play all" }).click();
  await expect(f.getByRole("button", { name: "Replay" })).toBeVisible({ timeout: 60_000 });
  await expect(f.getByRole("button", { name: "Next step" })).toBeDisabled();
  await ctx.close();
});
