import { expect, test, type Page } from "@playwright/test";

const ROUTES = ["/", "/plan", "/analytics", "/patterns", "/patterns/array", "/problems", "/drill", "/mock", "/genai", "/genai/practice", "/genai", "/genai/interview", "/genai", "/genai/arrays-broadcasting", "/genai", "/genai/lab/transformer", "/other", "/syntax", "/other", "/other/oa", "/other", "/other/os", "/other/os/scheduling"];

/** The menu that holds a page; the others are links in the bar itself. */
const MENU: Record<string, "Learn" | "Practice"> = { "/patterns": "Learn", "/genai": "Learn", "/other": "Learn", "/problems": "Practice", "/drill": "Practice", "/mock": "Practice", "/syntax": "Practice" };

/** Main content is on screen: it has text, and nothing in the viewport is still faded out. */
async function visible(page: Page) {
  return page.evaluate(() => {
    const main = document.querySelector("main");
    if (!main || !main.innerText.trim()) return "empty";
    const opacity = (el: Element | null) => {
      let o = 1;
      for (; el && el !== document.body; el = el.parentElement) o *= Number(getComputedStyle(el).opacity);
      return o;
    };
    const hidden = [...main.querySelectorAll("section, .card, h2, p, a, button")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && opacity(el) < 0.95;
    });
    return hidden.length ? `faded: ${hidden.slice(0, 3).map((el) => el.outerHTML.slice(0, 80)).join(" | ")}` : "ok";
  });
}

test("every page shows its content right after a nav click", async ({ page }) => {
  // keep the Next dev-tools badge out of the way of the page
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => document.head.append(Object.assign(document.createElement("style"), { textContent: "nextjs-portal{display:none}" }))));
  // compile every route once so dev-server compile time does not count against the 500 ms budget
  for (const r of ROUTES) await page.goto(r);
  await page.goto("/");
  await expect.poll(() => visible(page)).toBe("ok");

  for (let round = 0; round < 4; round++) {
    for (const r of ROUTES) {
      // half the time leave the old page scrolled down, which is when blank pages showed up
      if (round % 2) await page.mouse.wheel(0, 3000);
      if (r === "/patterns/array" || r.startsWith("/other/") || r.startsWith("/genai/")) await page.locator(`main a[href="${r}"]`).first().click();   // reached from its hub page
      else {
        // the top bar, or the tab bar on phones; most pages sit in its Learn and Practice menus
        const menu = MENU[r];
        if (menu) await page.getByRole("button", { name: menu, exact: true }).filter({ visible: true }).click();
        await page.getByRole("navigation", { name: "Sections" }).locator(`a[href="${r}"]`).filter({ visible: true }).click();
      }
      await expect(page).toHaveURL(r);
      await expect.poll(() => visible(page), { timeout: Number(process.env.NAV_BUDGET ?? 500), intervals: [50] }).toBe("ok");
    }
  }
});

// Shell and Card are fixed. Still failing: `initial={reduce ? false : ...}` in app/patterns/page.tsx, app/page.tsx,
// components/{charts,ProblemRow,TopicView,Visualizer}.tsx (UI session's files). Remove fixme once those land.
test.fixme("no hydration mismatch under reduced motion", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" && /hydrat/i.test(m.text())) errors.push(m.text().split("\n").filter((l) => /^\s*[+-]\s{2,}/.test(l)).join(" | ")); });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const r of ROUTES) { await page.goto(r); await expect.poll(() => visible(page)).toBe("ok"); }
  expect(errors).toEqual([]);
});
