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
  await expect(gallery).toContainText("Signature · ₹799");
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
  await expect(page.locator(".tideCover")).toContainText("Amar & Tanvi");
  await expect(page.locator(".tideCover")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.locator(".ivCover h1")).toContainText("Amar & Tanvi");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.locator(".jsCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".jsCover strong")).toContainText("21 March 2030");
  await expect(page.locator(".jsPrayer")).toHaveCount(0);
  await page.locator(".jsFan button").click();
  await expect(page.locator(".jsFan")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.locator(".baCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".baCover strong")).toContainText("21 March 2030");
  await expect(page.locator(".baPrayer")).toHaveCount(0);
  await page.locator(".baDoors button").click();
  await expect(page.locator(".baDoors")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.locator(".gaCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".gaCover strong")).toContainText("21 March 2030");
  await expect(page.locator(".gaPrayer")).toHaveCount(0);
  await page.locator(".gaRing button").click();
  await expect(page.locator(".gaRing")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.locator(".blCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".blCover strong")).toContainText("21 March 2030");
  await expect(page.locator(".blPrayer")).toHaveCount(0);
  await page.locator(".blBell button").click();
  await expect(page.locator(".blBell")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.locator(".lkCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".lkCover strong")).toContainText("21 March 2030");
  await expect(page.locator(".lkPrayer")).toHaveCount(0);
  await page.locator(".lkOpen").click();
  await page.locator(".lkCamera button").click();
  await expect(page.locator(".lkCamera")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await page.locator(".rainOpen").click();
  await expect(page.locator(".rainTitle h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".rainTitle strong")).toContainText(
    "21 March 2030",
  );
  await page.getByRole("link", { name: "Next" }).click();
  await page.locator(".sunOpen").click();
  await expect(page.locator(".sunCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".sunCover strong")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await page.locator(".cinOpen").click();
  await expect(page.locator(".cinCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".cinCover strong")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await page.locator(".ocOpen").click();
  await expect(page.locator(".ocCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".ocCover strong")).toContainText("21 March 2030");
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.locator(".wiAddress")).toContainText("Amar & Tanvi");
  await page.locator(".wiOpen").click();
  await expect(page.locator(".wiCover h1")).toContainText("Amar & Tanvi");
  await expect(page.locator(".wiCover time")).toContainText("21 March 2030");
  await page.locator(".wiStamp").click();
  await expect(page.locator(".wiInk")).toContainText("21 March 2030");
  for (const style of [
    ".stGold",
    ".stInk",
    ".stTemple",
    ".stPressed",
    ".stNews",
  ]) {
    await page.getByRole("link", { name: "Next" }).click();
    await expect(page.locator(style + " .stTitle h1")).toContainText(
      "Amar & Tanvi",
    );
    await expect(page.locator(style + " .stTitle time")).toContainText(
      "21 March 2030",
    );
  }
  await page.getByRole("link", { name: "Next" }).click();
  await expect(
    page
      .frameLocator("iframe")
      .getByRole("button", { name: /Open Amar & Tanvi wedding invitation/i }),
  ).toBeVisible();
  await page.getByText("All designs").click();
  await page
    .getByRole("button", { name: "Review & personalise · The Window Seat" })
    .click();
  await page.getByText("Compare designs", { exact: true }).click();
  await page.locator(".personalGrid article button.btn").first().click();
  await expect(page.locator(".offerTotal")).toContainText("799");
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
  await page.getByText("Compare designs", { exact: true }).click();
  await page
    .getByRole("link", { name: "Preview The Two O’Clock Roofs" })
    .click();
  await expect(page.locator(".rtScene h1")).toContainText("Amar & Tara");
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await expect(page.locator(".offerTotal")).toContainText("799");
  await page.goto("/dashboard");
  await expect(page.locator(".drafts article")).toHaveCount(2);
  await page.goto(original);
  await expect(page.locator(".wsPoster")).toContainText("Amar & Tara");
});

test("A saved wedding can add contacts once, change designs and remove contacts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await page.getByRole("link", { name: "Add contacts" }).click();
  const add = page.getByRole("button", { name: "Add contact", exact: true });
  await expect(add).toBeInViewport();
  await add.click();
  await page.getByLabel("Contact name").fill("Ananya");
  await page.getByLabel("Relationship (optional)").fill("Sister");
  await page.getByLabel("Phone number").fill("1234");
  await page.getByText("All designs", { exact: true }).click();
  await expect(
    page.locator(".contactFields").getByText(/Enter 10 digits/),
  ).toBeVisible();
  await page.getByLabel("Phone number").fill("+1 202 555 0142");
  await page.getByText("Add another contact").click();
  await expect(page.getByLabel("Contact name").nth(1)).toBeFocused();
  await page.getByLabel("Contact name").nth(1).fill("Rohan");
  await page.getByLabel("Phone number").nth(1).fill("+1 202 555 0119");
  await expect(page.getByLabel("Contact name").nth(1)).toHaveValue("Rohan");
  await page.getByText("All designs", { exact: true }).click();
  await expect(page.locator(".personalCover")).toHaveCount(catalogue.length);
  await page.reload();
  for (const design of catalogue) {
    await page.locator("#design-" + design.slug + " .personalCover").click();
    const original = design.renderer === "original";
    const scope = original ? page.frameLocator("iframe") : page;
    if (original)
      await scope.getByRole("button", { name: /Open Amar/ }).click();
    if (design.renderer === "sun") await page.locator(".sunDirect").click();
    if (design.renderer === "cinema") await page.locator(".cinDirect").click();
    if (design.renderer === "ocean") await page.locator(".ocDirect").click();
    if (design.renderer === "wild") await page.locator(".wiDirect").click();
    const section = scope.locator(original ? "#contact" : ".guestContacts");
    await expect(
      scope.getByRole("heading", { name: /get in touch/i }),
    ).toBeVisible();
    await expect(section).toContainText("Ananya");
    await expect(section).toContainText("Sister");
    await expect(section.locator('a[href="tel:+12025550142"]')).toHaveCount(1);
    await expect(
      section.locator('a[href="https://wa.me/12025550119"]'),
    ).toHaveCount(1);
    await page.getByText("All designs", { exact: true }).click();
  }
  await page.getByText("Edit wedding details").click();
  await page.getByLabel("Remove contact 2").click();
  await page.getByLabel("Remove contact 1").click();
  await page.getByText("All designs", { exact: true }).click();
  await page.getByRole("link", { name: "Preview The Window Seat" }).click();
  await expect(page.locator(".wsPoster")).toBeVisible();
  await expect(page.locator(".wsHelp")).toHaveCount(0);
  await expect(page.getByText("My details only")).toHaveCount(0);
  const projectId = new URL(page.url()).searchParams.get("draft");
  await page.goto("/invite?preview=" + projectId);
  await page.locator(".guestVisit .invitation").waitFor();
  await expect(page.locator(".wsHelp")).toHaveCount(0);
});
