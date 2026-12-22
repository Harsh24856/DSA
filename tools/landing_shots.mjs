// Takes the real screenshots the landing page shows. Start the app with NEXT_PUBLIC_E2E=1 on :4123 first, then:
//   node tools/landing_shots.mjs
// Progress is sample data, seeded into this browser only.
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:4123", OUT = "public/landing";
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const done = {};
[[0, 10], [1, 11], [2, 7], [3, 12], [4, 8], [5, 13], [6, 9], [7, 14], [8, 5], [9, 15], [10, 6], [11, 16]].forEach(([i, d], k) => { done[i + 3] = { d: day(d % 7), h: k % 4 ? "s" : "h", r: 0, t: 0 }; });
done[0] = { d: day(0), h: "s", r: 0, t: 0 };

const b = await chromium.launch();
// one set per theme, both at once: <name>-dark.jpg and <name>-light.jpg
await Promise.all(["dark", "light"].map(async (theme) => {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, colorScheme: theme, reducedMotion: "reduce" });
  await ctx.addInitScript(([d, t]) => { localStorage.setItem("dsa-daily-v1", JSON.stringify({ done: d })); localStorage.setItem("dsa-daily-theme", t); }, [done, theme]);
  const page = await ctx.newPage();
  const shot = async (name, on = page) => {
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" }); await page.waitForTimeout(900);
    await on.screenshot({ path: `${OUT}/${name}-${theme}.jpg`, type: "jpeg", quality: 82 }); console.log(name, theme);
  };

  await page.goto(`${BASE}/`); await page.waitForTimeout(2500);
  await shot("today");

  await page.goto(`${BASE}/other/react`); await page.getByRole("button", { name: "Start coding" }).click(); await page.waitForTimeout(3000);
  const pg = page.locator(".pg").first();
  await pg.frameLocator("iframe.pg-frame").getByRole("button", { name: "Add one" }).click();
  await shot("playground", pg);

  await page.goto(`${BASE}/other/design#consistency`); await page.waitForTimeout(2500);
  await shot("story", page.locator("h4", { hasText: "In the real world" }).locator(".."));
}));
await b.close();
