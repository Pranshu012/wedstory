import { openArchivedDraft } from "./archived-draft";
import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { catalogue, sample } from "../../lib/catalogue";
import { pages } from "../../lib/seo";
import path from "node:path";
const errors = new Map<Page, string[]>();
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(6000);
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (e) => messages.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") messages.push(m.text());
  });
  page.on("response", (res) => {
    if (res.status() >= 400) messages.push(res.url() + " " + res.status());
  });
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
  errors.delete(page);
});
async function capture(page: Page, name: string) {
  if (!process.env.SCREENSHOTS) return;
  if (name.startsWith("homepage"))
    await expect(page.locator(".heroPhone img")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter(
          (im) => im.width > 0 && im.getBoundingClientRect().top < innerHeight,
        )
        .map((i) => i.decode()),
    );
  });
  await page.screenshot({
    path: path.join(process.env.SCREENSHOTS, name + ".png"),
    fullPage: ["catalogue", "template-detail"].includes(name),
    animations: "disabled",
  });
}
async function fit(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
    page.url(),
  ).toBeLessThanOrEqual(0);
}
test("Homepage setup, sample, keyboard and mobile navigation", async ({
  page,
}) => {
  await page.goto("/");
  await capture(page, "homepage-desktop");
  await expect(
    page.getByRole("link", { name: "Add wedding details" }),
  ).toHaveAttribute("href", "/start");
  await expect(page.locator(".hero")).not.toContainText(
    "Open sample invitation",
  );
  await page
    .getByRole("button", { name: "Try Palace Garden Original" })
    .click();
  const modal = page.getByRole("dialog");
  await expect(
    modal
      .frameLocator('iframe[title="Palace Garden Original invitation"]')
      .getByRole("button", { name: /Open Aarav & Mahi wedding invitation/i }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await page
    .getByRole("button", { name: "Quick view of The Two O’Clock Roofs" })
    .press("Enter");
  await expect(modal.locator(".rtScene h1")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await capture(page, "homepage-mobile");
  await page.getByLabel("Open menu").click();
  await page.getByRole("button", { name: "Explore", exact: true }).click();
  await page
    .getByRole("link", { name: "All invitations", exact: true })
    .click();
  await expect(page).toHaveURL(/templates$/);
  await page.getByLabel("Search invitations").fill("no matching invitation");
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByLabel("Collection")
    .selectOption("Destination Weddings");
  await page
    .getByRole("dialog")
    .getByLabel("Style", { exact: true })
    .selectOption("Jain");
  await page.getByText("Show results (0)").click();
  await expect(page.getByText("No matching designs")).toBeVisible();
  await page.getByText("Reset filters").click();
  await expect(page.locator(".cards article")).toHaveCount(catalogue.length);
});
test("Filter URL, search, sorting and product preview toggles", async ({
  page,
}) => {
  await page.goto("/templates");
  await expect(page.locator(".cards article")).toHaveCount(catalogue.length);
  await capture(page, "catalogue");
  await page.getByLabel("Sort by").selectOption("name");
  const names = catalogue.map((item) => item.name);
  await expect(page.locator(".cards h3")).toHaveText(
    names.sort((a, b) => a.localeCompare(b)),
  );
  await page.getByLabel("Search invitations").fill("Lake Como");
  await expect(page.locator(".cards article")).toHaveCount(1);
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  for (const [name, option] of [
    ["Style", "Italian lakes"],
    ["Collection", "Destination Weddings"],
    ["Opening experience", "Through the viaduct"],
  ]) {
    await page
      .getByRole("dialog")
      .getByRole("combobox", { name, exact: true })
      .selectOption(option);
  }
  await page.getByText("Show results (1)").click();
  await page.reload();
  await expect(page.locator(".cards article")).toHaveCount(1);
  await page.getByText("The Window Seat", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "The Window Seat", exact: true }),
  ).toBeVisible();
  await capture(page, "template-detail");
  await page.getByLabel("Desktop preview").click();
  await expect(page.locator(".screen")).toHaveClass(/wide/);
  await page.getByLabel("Mobile preview").click();
  await expect(page.locator(".wsScroll")).toBeVisible();
});
// Original, Rooftops and Register have dedicated end-to-end RSVP journeys in their own specs.
for (const d of catalogue.filter(
  (design) =>
    design.sections.includes("rsvp") &&
    design.renderer !== "original" &&
    design.renderer !== "rooftops" &&
    design.renderer !== "windowSeat" &&
    design.renderer !== "ocean" &&
    design.renderer !== "wild" &&
    design.renderer !== "cinema" &&
    design.renderer !== "sun" &&
    design.renderer !== "rain" &&
    design.renderer !== "lake" &&
    design.renderer !== "stationery" &&
    design.renderer !== "bells" &&
    design.renderer !== "garba" &&
    design.renderer !== "baraat" &&
    design.renderer !== "jasmine" &&
    design.renderer !== "ivory" &&
    design.renderer !== "tide" &&
    design.renderer !== "register",
))
  test("Full preview and RSVP · " + d.name, async ({ page }) => {
    await page.goto("/templates/" + d.slug);
    await page
      .getByRole("link", { name: "Live preview", exact: true })
      .first()
      .click();
    const river = d.renderer === "river";
    const cover = river ? ".rvShawl" : ".unseal";
    await expect(
      page.locator(river ? cover : ".fullPreview .unseal img"),
    ).toBeVisible();
    await capture(page, "preview-" + d.slug);
    await page.getByRole("button", { name: /Open invitation/ }).click();
    if (river) await expect(page.locator(".rvMessage")).toBeInViewport();
    else {
      await expect(page.locator(".reader")).toBeVisible();
      await page.locator(".coverFrame").waitFor({ state: "detached" });
    }
    if (d.renderer === "royal") await capture(page, "invitation-open");
    await expect(page.getByText("Get directions")).toHaveCount(
      sample(d).events.length,
    );
    await page.getByLabel("Your name").fill("Sample Guest");
    await page.getByRole("button", { name: "Preview RSVP" }).click();
    await expect(page.getByText(/No reply was sent/)).toBeVisible();
    await page.getByLabel("Restart opening").click();
    await expect(page.locator(cover)).toBeVisible();
    await page.getByRole("link", { name: "Personalise", exact: true }).click();
    await expect(page.getByLabel("First partner’s name")).toHaveValue("");
    await expect(page.getByLabel("Invitation design")).toHaveValue(d.slug);
  });
test("Guided editor, validation, uploads, autosave, reload, dashboard and deletion", async ({
  page,
}) => {
  await openArchivedDraft(page, "/create/royal-affair");
  const name = page.getByLabel("First partner’s name");
  await expect(name).toBeVisible();
  await capture(page, "editor-desktop");
  await name.fill("");
  await page.getByText("Next", { exact: true }).click();
  await expect(page.getByText("Please complete this field.")).toBeVisible();
  await name.fill("Dev");
  await expect(page.locator(".letter h2")).toContainText("Dev");
  await expect(page.getByRole("status")).toHaveText("Autosaved");
  await page.reload();
  await expect(name).toHaveValue("Dev");
  await page.getByText("Next", { exact: true }).click();
  await page.getByLabel("Wedding date").fill("2029-03-20");
  await page
    .getByLabel("Invitation message")
    .fill("Join us for our special day");
  await expect(page.locator(".letter")).toContainText("20 March 2029");
  await page.getByText("Next", { exact: true }).click();
  await page.getByLabel("Move down").first().click();
  await expect(page.getByLabel("Ceremony name").first()).toHaveValue("Sangeet");
  await page.getByLabel("Remove ceremony").last().click();
  await page.getByText("Add ceremony").click();
  await page.getByLabel("Ceremony name").last().fill("Pheras");
  await page.getByLabel("Venue", { exact: true }).last().fill("Lotus Garden");
  await page.getByLabel("Address").last().fill("Demo courtyard");
  await page.getByText("Next", { exact: true }).click();
  const upload = page.getByLabel("Add gallery photo");
  await upload.setInputFiles({
    name: "large.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(2100000),
  });
  await expect(page.locator("main").getByRole("alert")).toContainText("2 MB");
  await upload.setInputFiles("public/art/beach.webp");
  await expect(page.locator(".thumbs img")).toHaveCount(4);
  await page.getByLabel("Your love story").fill("We met in Udaipur.");
  await page.getByText("Next", { exact: true }).click();
  await page.getByLabel("Colour palette").selectOption("1");
  await page.getByLabel("Invitation language").selectOption("Hindi");
  await page.getByLabel("Countdown").uncheck();
  await page.getByText("Next", { exact: true }).click();
  await page.getByText("Save draft").click();
  await expect(page.getByRole("status")).toHaveText("Draft saved");
  await page.getByText("Open full preview").click();
  await page.locator(".unseal").click();
  await expect(page.getByText("Pheras")).toBeVisible();
  await expect(page.locator(".gallery img")).toHaveCount(4);
  await expect(page.locator(".countdown")).toHaveCount(0);
  await expect(page.locator(".inside")).toHaveAttribute("lang", "hi");
  await page.getByText("Exit preview").click();
  await expect(page.locator(".drafts article")).toHaveCount(1);
  await capture(page, "dashboard");
  await page.getByLabel("Duplicate project").click();
  await expect(page.locator(".drafts article")).toHaveCount(2);
  await page.getByLabel("Delete project").first().click();
  await page.getByText("Cancel").click();
  await expect(page.locator(".drafts article")).toHaveCount(2);
  await page.getByLabel("Delete project").first().click();
  await page.getByRole("button", { name: "Delete draft" }).click();
  await expect(page.locator(".drafts article")).toHaveCount(1);
  await page.getByText("Continue editing").click();
  await expect(name).toHaveValue("Dev");
});
test("Mobile editor and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openArchivedDraft(page, "/create/royal-affair");
  await expect(page.getByLabel("First partner’s name")).toBeVisible();
  await capture(page, "editor-mobile");
  await page.getByLabel("First partner’s name").fill("Riya");
  await page.getByText("Preview", { exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator("h2")).toContainText("Riya");
  await dialog.getByText("Show cover").click();
  await dialog.getByRole("button", { name: /Open invitation/ }).click();
  await expect(dialog.getByText("Skip opening")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByText("Next", { exact: true }).click();
  await expect(page.getByLabel("Wedding date")).toBeVisible();
});
test("Narrow-screen form steps, gallery removal and an uploaded cover portrait", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await openArchivedDraft(page, "/create/the-editorial");
  await page.getByRole("button", { name: "Wedding ceremonies" }).click();
  await expect(
    page.getByRole("heading", { name: "Wedding ceremonies" }),
  ).toBeVisible();
  await fit(page);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page
    .getByLabel("Upload cover portrait")
    .setInputFiles("public/art/arches.webp");
  await expect(page.getByText("Restore sample portrait")).toBeVisible();
  for (let n = 0; n < 3; n++) await page.getByLabel("Remove photo 1").click();
  await page.getByText("Next", { exact: true }).click();
  await expect(page.getByLabel("Photo gallery")).toBeDisabled();
  await fit(page);
  await page.getByText("Next", { exact: true }).click();
  await page.getByText("Preview", { exact: true }).first().click();
  await expect(page.locator("dialog .cover img")).toHaveAttribute(
    "src",
    /^data:image/,
  );
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByText("My Projects").first().click();
  await expect(page.locator(".drafts img")).toHaveAttribute(
    "src",
    /^data:image/,
  );
  await fit(page);
  await page.getByLabel("Delete project").click();
  await page.getByRole("button", { name: "Delete draft" }).click();
  await expect(page.getByText("Your first invitation awaits.")).toBeVisible();
});
test("Layout matrix and all internal destinations", async ({
  page,
  request,
}) => {
  test.setTimeout(120000);
  const hrefs = new Set<string>();
  for (const url of [
    ...pages,
    "/dashboard",
    ...catalogue.flatMap((d) =>
      ["/templates/", "/preview/", "/create/"].map((prefix) => prefix + d.slug),
    ),
  ]) {
    await page.goto(url);
    if (url === "/preview/palace-garden-original") {
      await page
        .frameLocator('iframe[title="Palace Garden Original invitation"]')
        .locator("h1")
        .waitFor();
    } else await page.locator("h1,.unseal").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [360, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await fit(page);
    }
    for (const href of await page
      .locator("a[href^='/']")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")!)))
      hrefs.add(href);
  }
  for (const href of [...hrefs, "/robots.txt", "/sitemap.xml"]) {
    const res = await request.get(href);
    expect(res.ok(), href).toBeTruthy();
  }
});
test("Automated WCAG A and AA scan", async ({ page }) => {
  test.setTimeout(120000);
  const issues = [];
  for (const url of [
    "/",
    "/templates",
    "/custom",
    "/pricing",
    "/start",
    "/templates/the-window-seat",
    "/create/the-window-seat",
    "/dashboard",
    "/preview/the-window-seat",
    "/preview/the-two-oclock-roofs",
  ]) {
    await page.goto(url, { waitUntil: "networkidle" });
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    for (const v of report.violations)
      issues.push([
        url,
        v.id,
        v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
      ]);
  }
  expect(issues).toEqual([]);
});

test("Public SEO and local project isolation", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/templates/the-window-seat");
  expect(sitemap).not.toContain("/templates/royal-affair");
  expect((await request.get("/templates/royal-affair")).status()).toBe(404);
  await page.goto("/preview/royal-affair");
  await expect(
    page.getByRole("heading", { name: "This design is archived" }),
  ).toBeVisible();
  expect(sitemap).not.toMatch(/\/(dashboard|create|preview)/);
  await page.goto("/templates/the-window-seat");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/templates\/the-window-seat$/,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /share\/the-window-seat\.jpg$/,
  );
  await page.goto("/create/in-full-bloom?draft=missing");
  await expect(page.getByText("Draft unavailable")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});
