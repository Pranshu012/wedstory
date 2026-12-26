import { openArchivedDraft } from "./archived-draft";
import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { getDraftDesign, sample } from "../../lib/catalogue";
import { createDraft, type Draft } from "../../lib/drafts";
import { weddingSchema } from "../../lib/content";
const house = getDraftDesign("the-house-of-hours")!;
const url = "/preview/the-house-of-hours";
const save = async (page: Page, name: string) => {
  if (process.env.HOUSE_SHOTS) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: process.env.HOUSE_SHOTS + "/" + name + ".png",
      animations: "disabled",
    });
  }
};
async function load(page: Page, record: Draft) {
  await page.goto("/dashboard");
  await page.evaluate(
    (r) =>
      new Promise<void>((done, fail) => {
        const open = indexedDB.open("wedstory-projects", 1);
        open.onupgradeneeded = () =>
          open.result.createObjectStore("drafts", { keyPath: "id" });
        open.onsuccess = () => {
          const tx = open.result.transaction("drafts", "readwrite");
          tx.objectStore("drafts").put(r);
          tx.oncomplete = () => {
            open.result.close();
            done();
          };
          tx.onabort = () => fail(tx.error);
        };
      }),
    record,
  );
  await page.goto(url + "?draft=" + record.id);
}
async function scan(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
}
test("Courtyard keyboard, motion, scene alignment, jump offsets and guest actions", async ({
  page,
}) => {
  await openArchivedDraft(page, url);
  const draftUrl = page.url();
  for (const [width, height] of [
    [360, 580],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1440, 960],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(draftUrl);
    const open = page.locator(".hoursOpen");
    await expect(open).toBeInViewport();
    await expect(page.locator(".hoursCover .hoursJump")).toBeInViewport();
    if (width === 390) {
      await scan(page);
      await open.press("Enter");
      const skip = page.getByText("Skip opening");
      await expect(skip).toBeFocused();
      await skip.press("Space");
      await expect(page.locator(".reader")).toBeFocused();
      await page.getByLabel("Restart opening").click();
    }
    await page.locator(".hoursCover .hoursJump").press("Enter");
    const heading = page.locator(".schedule h3");
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(page.locator(".schedule a")).toHaveCount(4);
    const stage = page.locator(".hoursStage .hoursArt");
    for (const [i, light] of ["morning", "gold", "noon", "night"].entries()) {
      const dial = page.locator(".hoursDial button").nth(i);
      await dial.press("Enter");
      await expect(dial).toHaveAttribute("aria-pressed", "true");
      await expect(stage).toHaveAttribute("data-light", light);
      const row = page.locator(".schedule article").nth(i);
      await expect(row.locator("h4")).toBeInViewport();
      await expect(row.locator("a")).toHaveAttribute(
        "href",
        /google.com\/maps\/search/,
      );
      await expect(row.locator("button")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
    await page.locator(".hoursDays button").last().click();
    await expect(stage).toHaveAttribute("data-light", "noon");
    await page.locator(".hoursRow button").last().click();
    await expect(stage).toHaveAttribute("data-light", "night");
    await expect(
      page
        .locator(".reader")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).resolves.toBeTruthy();
    if (width === 390) {
      await scan(page);
      await page.getByLabel("Your name").fill("Guest");
      await page
        .locator(".rsvp select")
        .selectOption({ label: "Unable to attend" });
      await page.locator(".rsvp button").click();
      await page.getByText("Try again").click();
      await expect(page.locator(".rsvp form")).toBeVisible();
    }
    await page.locator(".closing .hoursJump").click();
    await expect(heading).toBeFocused();
    await page.locator(".closing .link").click();
    await expect(open).toBeFocused();
  }
});
test("Single event, long names, bilingual text, evening paper, empty sections and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 640 });
  const data = sample(house);
  data.language = "Hindi";
  data.palette = 1;
  data.partner1 = { name: "अभिषेक श्रीवास्तव" };
  data.partner2 = { name: "Ananyalakshmi Venkataraman" };
  data.events = [
    {
      ...data.events[2],
      title: "विवाह समारोह",
      time: "00:00",
      venue: "गुलमोहर आँगन",
      address: "सात फूल मार्ग, जयपुर",
      map: "https://example.org/map",
    },
  ];
  data.message = "आप सपरिवार सादर आमंत्रित हैं।";
  data.timezone = "Asia/Dubai";
  data.gallery = [];
  data.story = "";
  data.contact = "";
  data.blessing = "";
  data.enabled = {
    gallery: false,
    story: false,
    rsvp: false,
    countdown: false,
  };
  await load(page, createDraft(house, weddingSchema.parse(data)));
  await expect(page.locator(".hoursNames")).toContainText(data.partner1.name);
  await save(page, "qa-hindi-cover");
  await page.locator(".hoursOpen").click();
  await expect(page.locator(".entering")).toHaveCount(0);
  await expect(page.locator(".hoursArt")).toHaveAttribute(
    "data-light",
    "night",
  );
  await expect(page.locator(".hoursArt i").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator(".inside")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".schedule article")).toHaveCount(1);
  await expect(page.locator(".schedule a")).toHaveAttribute(
    "href",
    "https://example.org/map",
  );
  await expect(
    page.locator(
      ".gallery,.story,.hoursHelp,.hoursDays,.hoursDial,.hoursFamily,.hoursBlessing,.rsvp,.countdown",
    ),
  ).toHaveCount(0);
  await expect(page.locator(".hoursWelcome h2")).toContainText(
    data.partner2.name,
  );
  await save(page, "qa-hindi-letter");
  await page.locator(".hoursWelcome .hoursJump").click();
  await save(page, "qa-hindi-event");
  await scan(page);
});
test("Fifteen custom events, single host, noncontiguous dates, identical times, slow or broken imagery", async ({
  page,
}) => {
  const data = sample(house);
  data.partner1.name = "Alexandria Krishnamurthy Nair";
  data.partner2.name = "Devansh Rajasekaran Krishnamurthy";
  data.partner2.family = "";
  data.blessing = "ॐ श्री गणेशाय नमः";
  data.gallery = ["/art/beach.webp"];
  data.events = Array.from({ length: 15 }, (_, i) => ({
    ...data.events[i % 2 ? 0 : 2],
    time: "16:00",
    title: "Ceremony " + (i + 1),
    address: "Entrance " + (i + 1),
  }));
  await page.setViewportSize({ width: 390, height: 710 });
  await page.route("**/art/house-*.webp", async (r) => {
    if (r.request().url().includes("gold")) await r.abort();
    else {
      await new Promise((d) => setTimeout(d, 360));
      await r.continue();
    }
  });
  await load(page, createDraft(house, weddingSchema.parse(data)));
  await expect(page.locator(".hoursNames")).toContainText(data.partner2.name);
  await save(page, "qa-delay");
  await page
    .locator(".hoursArt img")
    .first()
    .evaluate((img) => (img as HTMLImageElement).decode());
  await save(page, "qa-long-cover");
  await page.locator(".hoursCover .hoursJump").click();
  await expect(page.locator(".schedule article")).toHaveCount(15);
  await expect(page.locator(".hoursDays button")).toHaveCount(2);
  await expect(page.locator(".gallery img")).toHaveCount(1);
  await expect(page.locator(".schedule h4")).toHaveText(
    data.events.map((e) => e.title),
  );
  await page.locator(".hoursRow button").last().click();
  await expect(page.locator(".hoursRow button[aria-pressed=true]")).toHaveCount(
    1,
  );
  await expect(page.locator(".hoursRow button").last()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".schedule a").last()).toHaveAttribute(
    "href",
    /Entrance%2015/,
  );
  await expect(
    page.locator(".reader").evaluate((el) => el.scrollWidth === el.clientWidth),
  ).resolves.toBeTruthy();
  await page
    .locator(".hoursArt img")
    .first()
    .evaluate((img) => (img as HTMLImageElement).decode());
  await save(page, "qa-events");
  await page.locator(".reader").evaluate((el) => (el.scrollTop = 0));
  await save(page, "qa-blessing");
  await page
    .locator(".gallery")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page
    .locator(".gallery img")
    .evaluate((img) => (img as HTMLImageElement).decode());
  await save(page, "qa-single-photo");
});
test("House sample, edits, upload, reload, switch and return with drafts intact", async ({
  page,
}) => {
  await openArchivedDraft(page, "/create/" + house.slug);
  const name = page.getByLabel("First partner’s name");
  await name.fill("Aditi Anand");
  await page.getByRole("button", { name: "Photos & love story" }).click();
  await page
    .getByLabel("Add gallery photo")
    .setInputFiles("public/art/beach.webp");
  await expect(page.locator(".thumbs img")).toHaveCount(3);
  await page
    .locator(".gallery img")
    .evaluateAll((photos) =>
      Promise.all(photos.map((photo) => (photo as HTMLImageElement).decode())),
    );
  await save(page, "qa-mixed");
  await expect(page.getByRole("status")).toHaveText("Autosaved");
  const original = page.url();
  await page.reload();
  await expect(name).toHaveValue("Aditi Anand");
  await page.getByText("Change design").click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("button", { name: "In Full Bloom" }),
  ).toHaveCount(0);
  await dialog.getByText("The Window Seat", { exact: true }).click();
  await dialog.getByText("Create copy & edit").click();
  await expect(page.locator(".wsStage")).toBeVisible();
  await expect(name).toHaveValue("Aditi Anand");
  await expect(page.locator(".wsGallery")).toBeVisible();
  await name.fill("Aditi");
  await expect(page.getByRole("status")).toHaveText("Autosaved");
  await page.goto(original);
  await expect(name).toHaveValue("Aditi Anand");
  await expect(page.locator(".schedule article")).toHaveCount(4);
});
