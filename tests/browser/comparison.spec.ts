import { AxeBuilder } from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import { catalogue } from "../../lib/catalogue";

async function start(page: Page, design = "") {
  await page.goto("/");
  if (design) await page.goto("/start?design=" + design);
  else {
    await page.getByRole("link", { name: "Add wedding details" }).click();
    await expect(page.getByLabel("Invitation design")).toHaveCount(0);
  }
  const submit = page.locator(".makeNav button[type=submit]");
  await page.getByLabel("First partner’s name").fill("Amar");
  await page.getByLabel("Second partner’s name").fill("Tara");
  await submit.click();
  await page.getByLabel("Wedding date").fill("2030-03-21");
  await page.getByLabel("Start time").fill("15:45");
  await page.getByLabel("Venue").fill("Lotus Villa");
  await page.getByLabel("Address").fill("Lake Road, Jaipur");
  await submit.click();
  if (design) await submit.click();
}

test("Enter once, edit all covers, preview and choose one invitation on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await start(page);
  const gallery = page.locator(".personalGrid");
  await expect(gallery.locator(".personalCover")).toHaveCount(catalogue.length);
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    report.violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
  const id = new URL(page.url()).searchParams.get("draft");
  expect(id).toBeTruthy();
  expect(page.url()).not.toMatch(/Amar|Tara|Lotus/);
  await expect(page.locator("body")).not.toContainText("₹");
  await expect(page.locator(".galleryIntro")).toContainText("Lotus Villa");
  await page.getByText("Edit wedding details").click();
  await page.getByLabel("Second partner’s name").fill("Tanvi");
  await page.getByText("All designs", { exact: true }).click();
  await expect(gallery).toContainText("Tanvi");
  await page.reload();
  for (const design of catalogue) {
    const card = page.locator("#design-" + design.slug);
    await expect(card.locator(".coverNames")).toContainText(/Amar.*Tanvi/);
    await expect(card.locator(".coverDate")).toContainText("21 March 2030");
  }
  await page.getByRole("link", { name: "Preview The Window Seat" }).click();
  await expect(page.locator(".wsPoster")).toContainText("Amar & Tanvi");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(
    page
      .frameLocator("iframe")
      .getByRole("button", { name: /Open Amar & Tanvi wedding invitation/i }),
  ).toBeVisible();
  await page.getByText("All designs").click();
  await page
    .getByRole("button", { name: "Make it yours · The Window Seat" })
    .click();
  await expect(page.locator(".offerTotal")).toContainText("999");
  await expect(
    page.getByText("The Window Seat", { exact: true }).first(),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get("draft")).toBe(id);
  await page.goto("/dashboard");
  await expect(page.locator(".drafts article")).toHaveCount(1);
  await page.getByText("Compare designs").click();
  await expect(gallery).toContainText("Tanvi");
});
test("Selecting another design from a saved single-design project preserves the original", async ({
  page,
}) => {
  await page.goto("/compare?draft=missing");
  await expect(
    page.getByRole("heading", { name: "Start with your wedding details" }),
  ).toBeVisible();
  await start(page, "the-window-seat");
  await expect(page.locator(".wsPoster")).toContainText("Tara");
  const original = page.url();
  await page.getByText("All designs", { exact: true }).click();
  await page
    .getByRole("link", { name: "Preview The Two O’Clock Roofs" })
    .click();
  await expect(page.locator(".rtScene h1")).toContainText("Amar & Tara");
  await page.getByRole("button", { name: "Make it yours" }).click();
  await expect(page.locator(".offerTotal")).toContainText("999");
  await page.goto("/dashboard");
  await expect(page.locator(".drafts article")).toHaveCount(2);
  await page.goto(original);
  await expect(page.locator(".wsPoster")).toContainText("Amar & Tara");
});
