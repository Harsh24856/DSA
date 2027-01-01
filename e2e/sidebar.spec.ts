import { expect, test } from "@playwright/test";

// The sidebar of a reading page can be hidden; the text then gets its room, and the choice is kept.
for (const path of ["/other/design/consistency", "/genai/self-attention", "/patterns/array"]) test(`hide and show the sidebar on ${path}`, async ({ page, isMobile }) => {
  await page.goto(path);
  const hide = page.getByRole("button", { name: "Hide sidebar" }), show = page.getByRole("button", { name: "Show sidebar" });
  await expect(page.locator("main h1").first()).toBeVisible({ timeout: 60_000 });
  if (isMobile) { await expect(hide).toBeHidden(); await expect(show).toBeHidden(); return; }
  await page.setViewportSize({ width: 1440, height: 900 });
  const text = page.locator(".reader .easy p").last(), width = () => text.evaluate((e) => e.parentElement!.getBoundingClientRect().width);
  await expect(text).toBeVisible();
  const before = await width();
  await hide.click();
  await expect(hide).toBeHidden();
  await expect(show).toBeFocused();
  expect(await width()).toBeGreaterThan(before + 200);
  await page.reload();
  await expect(show).toBeVisible();
  expect(await width()).toBeGreaterThan(before + 200);
  await show.click();
  await expect(hide).toBeFocused();
  expect(Math.abs((await width()) - before)).toBeLessThan(2);

  // hiding it in the middle of a page keeps the line being read in place
  const h = page.locator(".reader h2").nth(2);
  await h.evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 190, behavior: "instant" }));
  const y = (await h.boundingBox())!.y;
  await hide.click();
  expect(Math.abs((await h.boundingBox())!.y - y)).toBeLessThan(60);
});
