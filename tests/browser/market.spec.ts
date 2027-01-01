import { test, expect } from "@playwright/test";
test("Names appear across all covers and carry into the editor without sample venues", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const form = page.locator(".bfTry");
  await form.getByLabel("Your name").fill("Reema");
  await form.getByLabel("Partner’s name").fill("Tarun");
  await form.getByLabel("Wedding date").fill("2032-03-21");
  await form.getByRole("button", { name: /Show our/ }).click();
  await expect(page.locator(".galleryArt .cover")).toHaveCount(22);
  expect(page.url()).not.toContain("Reema");
  await page
    .getByRole("button", { name: "Quick view of The Window Seat" })
    .click();
  await expect(page.locator(".wsPoster")).toContainText("Tarun");
  await page.getByText("Personalise this design").click();
  await expect(page.getByLabel("First partner’s name")).toHaveValue("Reema");
  await page.locator(".makeNav button[type=submit]").click();
  await expect(page.getByLabel("Wedding date")).toHaveValue("2032-03-21");
  await expect(page.getByLabel("Venue")).toHaveValue("");
});
test("Custom Design is the fourth pricing option", async ({ page }) => {
  await page.goto("/pricing/");
  const cards = page.locator(".bfBands .bfBand");
  await expect(cards.locator("h2")).toHaveText([
    "Essential",
    "Signature",
    "Cinematic",
    "Custom Design",
  ]);
  await expect(cards.last()).toContainText("By quote");
  await cards.last().click();
  await expect(page.locator(".bfBrief [name=idea]")).toBeVisible();
});

test("Kashmir artwork stays above the personalised gallery background", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "bf.try.v1",
      JSON.stringify({ first: "Diya", second: "Ved", date: "2030-03-12" }),
    ),
  );
  await page.goto("/templates/");
  const card = page.locator(".galleryArt .cover.lake");
  await card.scrollIntoViewIfNeeded();
  await expect(card).toContainText("Diya");
  await expect
    .poll(() =>
      card
        .locator("img")
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  for (const width of [360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await card.evaluate((el) => parseInt(getComputedStyle(el).zIndex) || 0),
    ).toBeGreaterThanOrEqual(0);
  }
});
