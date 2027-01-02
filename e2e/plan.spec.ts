import { expect, test, type Page } from "@playwright/test";
import PLAN from "../lib/plan.json" with { type: "json" };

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

// opens the plan at a time, with everything planned before that day ticked on its day
const visit = async (page: Page, now: string) => {
  const ticks = Object.fromEntries(PLAN.days.filter((r) => r.d < now.slice(0, 10)).flatMap((r) => Object.values(r.items as Record<string, { list: { k: string }[] }>).flatMap((v) => v.list.filter((x) => x.k).map((x) => [x.k, { d: r.d }]))));
  await page.addInitScript((x) => { if (!localStorage.getItem("dsa-patterns-v1")) localStorage.setItem("dsa-patterns-v1", JSON.stringify(x)); }, ticks);
  await page.clock.setFixedTime(new Date(now));
  await page.goto("/plan");
  await expect(page.getByLabel("Pick a date")).toBeVisible();
};
const open = (page: Page, t: string) => page.getByRole("button", { name: `Move ${t}`, exact: true }).first().click();
const undo = (page: Page) => page.getByRole("status", { name: "Last move" }).getByRole("button", { name: "Undo" }).click();   // the bar shown right after a move

test("Move takes a section a day later or earlier, or one item to the end, and Undo puts it back", async ({ page }) => {
  await visit(page, "2027-01-02T22:00:00");
  const at = async (d: string) => { await day(page, d); return sections(page); };
  const days = ["2027-01-12", "2027-01-13", "2027-01-14"], [d0, d1, d2] = [await at(days[0]), await at(days[1]), await at(days[2])];
  expect(Object.keys(d1)).toEqual(["Patterns", "System design", "Gen AI"]);

  // a day later: System design leaves the day, the others stay
  await day(page, days[1]);
  const g = d1["System design"][0];
  await open(page, g);
  await page.getByRole("button", { name: "A day later", exact: true }).click();
  expect(await sections(page)).toEqual({ Patterns: d1.Patterns, "Gen AI": d1["Gen AI"] });
  expect(await later(page)).toHaveLength(1);
  expect(await at(days[2])).toEqual({ ...d2, "System design": d1["System design"] });
  await undo(page);
  expect(await at(days[1])).toEqual(d1);
  expect(await later(page)).toHaveLength(0);

  await page.clock.setFixedTime(new Date("2027-01-02T22:01:00"));
  // a day earlier: it joins the day before, and what follows comes a day earlier too
  await open(page, g);
  await page.getByRole("button", { name: "A day earlier", exact: true }).click();
  await expect(page.getByText(`${g} and what follows in System design moved a day earlier`).first()).toBeVisible();
  expect(await sections(page)).toEqual({ ...d1, "System design": d2["System design"] });
  expect(await at(days[0])).toEqual({ ...d0, "System design": [...d0["System design"], g] });
  await undo(page);
  expect(await at(days[0])).toEqual(d0);

  // Last: only that item leaves the day
  await day(page, days[1]);
  const p = d1.Patterns.at(-1)!;
  await open(page, p);
  await page.getByRole("button", { name: "Last", exact: true }).click();
  const last = await sections(page);
  expect(last.Patterns ?? []).toEqual(d1.Patterns.filter((t) => t !== p));
  expect(last["System design"]).toEqual(d1["System design"]);
  await expect(page.getByText(`${p} moved to the end of Patterns`).first()).toBeVisible();
  await page.locator(".card", { has: page.getByLabel("Pick a date") }).last().getByRole("button", { name: "Undo" }).click();
  expect(await sections(page)).toEqual(d1);
});

test("today's work has no day earlier, tomorrow's comes to today", async ({ page }) => {
  await visit(page, "2027-01-03T10:00:00");
  const today = await sections(page);
  await open(page, today["System design"][0]);
  await expect(page.getByRole("button", { name: "A day later", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "A day earlier", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Cancel" }).click();
  await day(page, "2027-01-04");
  const next = await sections(page);
  await open(page, next["System design"][0]);
  await page.getByRole("button", { name: "A day earlier", exact: true }).click();
  await day(page, "2027-01-03");
  expect((await sections(page))["System design"]).toEqual([...today["System design"], ...next["System design"]]);
});

test("a move in the week list can be undone there, also after a reload", async ({ page }) => {
  await visit(page, "2027-01-02T22:00:00");
  const tile = page.locator(".tile", { has: page.getByRole("button", { name: /^Sun,? 3 Jan/ }) }), t = "Queues, streams and async work";
  await tile.getByRole("button", { name: `Move ${t}` }).click();
  await tile.getByRole("button", { name: "A day later", exact: true }).click();
  await expect(tile.getByRole("link", { name: t })).toHaveCount(0);
  await page.getByRole("button", { name: "Dismiss" }).click();
  await page.clock.setFixedTime(new Date("2027-01-02T22:01:00"));
  await page.reload();
  await expect(page.getByRole("button", { name: "Dismiss" })).toHaveCount(0);   // the bar is only for moves just made
  await tile.getByRole("button", { name: "Undo" }).click();
  await expect(tile.getByRole("link", { name: t })).toBeVisible();
  expect(await later(page)).toHaveLength(0);
});

test("what is not ticked on a past day moves to the next one, whatever else was clicked", async ({ page }) => {
  await page.addInitScript((x) => localStorage.setItem("dsa-patterns-v1", JSON.stringify(x)), { "habit:E:2027-01-06": { d: "2027-01-06" } });
  await page.clock.setFixedTime(new Date("2027-01-06T10:00:00"));
  await page.goto("/plan");
  await day(page, "2027-01-06");
  const work = await sections(page);
  expect(Object.keys(work).length).toBeGreaterThan(0);
  await page.clock.setFixedTime(new Date("2027-01-07T10:00:00"));
  await page.reload();
  await day(page, "2027-01-06");
  expect(await sections(page)).toEqual({});
  await expect(page.getByText("What was not ticked this day moved on a day.")).toBeVisible();
  await day(page, "2027-01-07");
  expect(await sections(page)).toEqual(work);
});
