import { test, expect } from "@playwright/test";

test("Partner programme explains marginal rates without changing the shopper's path", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Partners", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Your studio.",
  );
  await expect(page.locator(".psRates li")).toHaveCount(4);
  await page.getByLabel("Invitations per month").fill("50");
  await expect(page.locator(".psCalc")).toContainText("₹21,550");
  await page.getByLabel("Your selling price").fill("1000");
  await expect(page.locator(".psCalc")).toContainText("₹28,450");
  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      )
      .toBeLessThanOrEqual(1);
  }
  if (!process.env.NEXT_PUBLIC_VOWRA_API) {
    await expect(page.getByText(/Preview site/)).toBeVisible();
    await expect(page.locator("input[type=password]")).toHaveCount(0);
    await page.goto("/admin");
    await expect(page.getByText(/needs the connected service/)).toBeVisible();
  }
});
