import { expect, test } from "@playwright/test";

test("practice page ticks a problem and the module card lists it", async ({ page }) => {
  await page.goto("/genai/practice");
  await expect(page.getByRole("heading", { name: "Build GPT" })).toBeVisible();
  const tick = page.getByRole("button", { name: "Mark Softmax done" });
  await tick.click();
  await expect(tick).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("/genai/loss-gradient-descent");
  await expect(page.getByRole("heading", { name: "Practice on NeetCode" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark Softmax done" })).toHaveAttribute("aria-pressed", "true");
  const link = page.getByRole("link", { name: /Open in NeetCode: Softmax/ });
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noreferrer/);
});
