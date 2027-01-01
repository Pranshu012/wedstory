import { test, expect } from "@playwright/test";

test("The public partner route only offers private access", async ({
  page,
}) => {
  await page.goto("/partners");
  await expect(page.locator(".psEarnings, .psMetrics, .psGallery")).toHaveCount(
    0,
  );
  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      )
      .toBeLessThanOrEqual(1);
  }
  if (!process.env.NEXT_PUBLIC_VOWRA_API) {
    await expect(page.getByText(/By invitation only/)).toBeVisible();
    await expect(page.locator("input[type=password]")).toHaveCount(0);
    await page.goto("/admin");
    await expect(page.getByText(/needs the connected service/)).toBeVisible();
  }
});
