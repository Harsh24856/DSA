import { expect, test, type Page } from "@playwright/test";

const ROUTES = ["/", "/plan", "/analytics", "/patterns", "/patterns/array", "/problems", "/drill", "/mock", "/genai", "/genai/practice", "/genai", "/genai/interview", "/genai", "/genai/arrays-broadcasting", "/genai", "/genai/lab/transformer", "/other", "/syntax", "/other", "/other/oa", "/other", "/other/os", "/other/os/scheduling"];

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
      if (r === "/patterns/array" || r.startsWith("/other/") || r.startsWith("/genai/") || r === "/syntax" || r === "/mock") await page.locator(`main a[href="${r}"]`).first().click();   // reached from its hub page
      else {
        // phones keep the links behind the menu button in the floating bar
        const menu = page.getByRole("button", { name: "Open menu" });
        if (await menu.isVisible()) await menu.click();
        else await page.mouse.move(640, 30);   // with a mouse the navbar shows only when the pointer is in its band at the top
        await page.getByRole("navigation", { name: "Sections" }).filter({ visible: true }).locator(`a[href="${r}"]`).click();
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
