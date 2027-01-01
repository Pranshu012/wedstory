import { test, expect } from "@playwright/test";
import { catalogue } from "../../lib/catalogue";
import { edits } from "../../lib/showroom";

test("Explore, save and personalise a shortlist without re-entering details", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await page.locator(".art-grand").click();
  const cards = page.locator(".galleryCard");
  await expect(cards.locator("h3")).toHaveText(
    edits[0].items.map((d) => d.name),
  );
  const art = page.locator(".galleryArt");
  const first = await art.first().boundingBox();
  const second = await art.nth(1).boundingBox();
  expect(first?.y).toEqual(second?.y);
  expect(second!.x).toBeGreaterThan(first!.x + first!.width);
  expect(second!.x + second!.width).toBeLessThan(360);
  for (const i of [0, 1]) await cards.nth(i).locator(".saveDesign").click();
  await page.reload();
  await page.getByRole("link", { name: "Saved invitations (2)" }).click();
  await expect(cards).toHaveCount(2);
  await page.getByRole("link", { name: "Personalise saved designs" }).click();
  const submit = page.locator(".makeNav button[type=submit]");
  await page.getByLabel("First partner’s name").fill("Amar");
  await page.getByLabel("Second partner’s name").fill("Tara");
  await submit.click();
  await page.getByLabel("Wedding date").fill("2030-03-21");
  await page.getByLabel("Start time").fill("15:45");
  await page.getByLabel("Venue").fill("Lotus Villa");
  await page.getByLabel("Address").fill("Lake Road, Jaipur");
  await submit.click();
  const covers = page.locator(".personalCover");
  await expect(covers).toHaveCount(2);
  await expect(covers.first()).toContainText("Amar");
  await expect(page.locator(".personalGrid")).toContainText(
    "Cinematic · ₹1,999",
  );
  await covers.first().click();
  const title = page.locator(".comparePreview .previewNav > span");
  const names = edits[0].items.slice(0, 2).map((d) => d.name);
  await expect(title).toHaveText(names[0]);
  for (const name of [names[1], names[0]]) {
    await page.locator(".nextView").click();
    await expect(title).toHaveText(name);
  }
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".sliderArrow.next")).toBeHidden();
  await page.getByRole("button", { name: "All designs", exact: true }).click();
  await expect(covers).toHaveCount(catalogue.length);
  await page.locator(".sliderArrow.next").click();
  await expect
    .poll(() => page.locator(".personalGrid").evaluate((e) => e.scrollLeft))
    .toBeGreaterThan(10);
  await page.getByRole("button", { name: "Indian heritage" }).click();
  await expect(covers).toHaveCount(edits[1].items.length);
  await expect(covers.first()).toContainText("Tara");
});

test("Collections support history and saved designs can be removed", async ({
  page,
}) => {
  await page.goto("/templates");
  await expect(page.locator(".editShelf")).toHaveCount(edits.length);
  await page.getByRole("button", { name: "Love stories" }).click();
  await page.locator(".galleryCard .saveDesign").first().click();
  await page.getByRole("button", { name: "Saved 1" }).click();
  await expect(page.locator(".galleryCard")).toHaveCount(1);
  await page.locator(".galleryCard .saveDesign").click();
  await expect(page.locator(".empty")).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Love stories", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Saved 0" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});
