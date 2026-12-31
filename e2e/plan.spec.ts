import { expect, test, type Page } from "@playwright/test";

// The day card's items per section, by link text
const sections = (page: Page) => page.evaluate(() => {
  const out: Record<string, string[]> = {};
  const card = document.querySelector("input[aria-label='Pick a date']")!.closest(".card")!;
  for (const p of card.querySelectorAll("p.font-semibold")) {
    const name = p.firstChild?.textContent?.trim() ?? "";
    if (/^(Patterns|Gen AI|System design)$/.test(name)) out[name] = [...p.nextElementSibling!.querySelectorAll("a")].map((a) => a.textContent!);
  }
  return out;
});
const later = (page: Page) => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("dsa-patterns-v1") ?? "{}")).filter((k) => k.startsWith("later:")));
const day = (page: Page, d: string) => page.getByLabel("Pick a date").fill(d);

test("Later moves one section by a day, or one item to the end, and Undo puts it back", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-25T22:00:00"));   // idle days have already moved the plan
  await page.goto("/plan");
  await day(page, "2027-01-12");
  const before = await sections(page);
  expect(Object.keys(before)).toEqual(["Patterns", "System design"]);
  await day(page, "2027-01-13");
  const nextBefore = await sections(page);
  await day(page, "2027-01-12");

  // Tomorrow on the first System design item: System design leaves the day, the others stay
  const g = before["System design"][0];
  await page.getByRole("button", { name: `Do ${g} later` }).first().click();
  await page.getByRole("button", { name: "Tomorrow", exact: true }).click();
  const after = await sections(page);
  expect(after["System design"]).toBeUndefined();
  expect(after.Patterns).toEqual(before.Patterns);
  expect(await later(page)).toHaveLength(1);
  await day(page, "2027-01-13");
  const next = await sections(page);
  expect(next["System design"]).toEqual(before["System design"]);
  expect(next.Patterns).toEqual(nextBefore.Patterns);
  await day(page, "2027-01-12");
  await page.getByRole("status", { name: "Last move" }).getByRole("button", { name: "Undo" }).click();   // the bar shown right after a move
  expect(await sections(page)).toEqual(before);
  expect(await later(page)).toHaveLength(0);

  // Last on the last Patterns item: only that item leaves the day
  const p = before.Patterns.at(-1)!;
  await page.getByRole("button", { name: `Do ${p} later` }).first().click();
  await page.getByRole("button", { name: "Last", exact: true }).click();
  const last = await sections(page);
  expect(last.Patterns ?? []).toEqual(before.Patterns.filter((t) => t !== p));
  expect(last["System design"]).toEqual(before["System design"]);
  await expect(page.getByText(`${p} moved to the end of Patterns`).first()).toBeVisible();
  await page.locator(".card", { has: page.getByLabel("Pick a date") }).last().getByRole("button", { name: "Undo" }).click();
  expect(await sections(page)).toEqual(before);
});

test("a Later move in the week list can be undone there, also after a reload", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-25T22:00:00"));
  await page.goto("/plan");
  const tile = page.locator(".tile", { has: page.getByRole("button", { name: /^Sat,? 26 Dec/ }) });
  await tile.getByRole("button", { name: "Do Making deep nets train (init, normalisation, residuals, dropout) later" }).click();
  await tile.getByRole("button", { name: "Tomorrow", exact: true }).click();
  await expect(tile.getByRole("link", { name: "Making deep nets train (init, normalisation, residuals, dropout)" })).toHaveCount(0);
  await page.getByRole("button", { name: "Dismiss" }).click();
  await page.clock.setFixedTime(new Date("2026-12-25T22:01:00"));
  await page.reload();
  await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(0);   // the bar is only for moves just made
  await tile.getByRole("button", { name: "Undo" }).click();
  await expect(tile.getByRole("link", { name: "Making deep nets train (init, normalisation, residuals, dropout)" })).toBeVisible();
  expect(await later(page)).toHaveLength(0);
});

test("what is not ticked on a past day moves to the next one, whatever else was clicked", async ({ page }) => {
  await page.addInitScript((x) => localStorage.setItem("dsa-patterns-v1", JSON.stringify(x)), { "habit:E:2026-12-29": { d: "2026-12-29" } });
  await page.clock.setFixedTime(new Date("2026-12-29T10:00:00"));
  await page.goto("/plan");
  await day(page, "2026-12-29");
  const work = await sections(page);
  expect(Object.keys(work).length).toBeGreaterThan(0);
  await page.clock.setFixedTime(new Date("2026-12-30T10:00:00"));
  await page.reload();
  await day(page, "2026-12-29");
  expect(await sections(page)).toEqual({});
  await expect(page.getByText("What was not ticked this day moved on a day.")).toBeVisible();
  await day(page, "2026-12-30");
  expect(await sections(page)).toEqual(work);
});
