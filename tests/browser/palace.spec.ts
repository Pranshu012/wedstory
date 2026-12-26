import { openArchivedDraft } from "./archived-draft";
import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const url = "/preview/palace-garden";
test("Guests can use visible actions without rubbing, swiping or playing music", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openArchivedDraft(page, url);
  await page.locator(".pgOpen").press("Enter");
  await expect(page.locator(".pgPrayer")).toContainText("आदिनाथाय");
  await page
    .getByRole("button", { name: "Reveal wedding date" })
    .press("Enter");
  await expect(page.locator(".pgReveal [role=status]")).toContainText(
    "23 January 2028",
  );
  await expect(page.locator("audio")).toHaveJSProperty("paused", true);
  const next = page.locator(".pgNext");
  for (const item of [
    "Meet the families",
    "Events & maps",
    "Sangeet",
    "Lagna",
    "Wedding lunch",
    "Our story",
    "Photographs",
    "RSVP",
    "Guest help",
  ]) {
    await expect(next).toContainText(item);
    await next.click();
    if (item === "Meet the families") {
      await page.getByRole("button", { name: "Kavya", exact: true }).click();
      await expect(page.locator(".pgKin")).not.toContainText("Raji");
      await page.getByRole("button", { name: "Both families" }).click();
    }
    if (item === "Photographs") {
      await page.getByRole("button", { name: "Next photo" }).click();
      await expect(page.locator(".pgAlbum [aria-live]")).toContainText("2 / 3");
      await page.locator(".pgPrint").click();
      await expect(page.locator("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
    }
  }
  await expect(next).toContainText("Back to the top");
  await page.locator(".pgBar button").first().click();
  await page.getByRole("button", { name: "All events & maps" }).click();
  await expect(page.locator(".schedule h3")).toBeInViewport();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download itinerary" }).click();
  expect((await downloading).suggestedFilename()).toBe("Wedding-itinerary.txt");
});
test("Palace Garden immediate entry, maps and accessible guest view", async ({
  page,
}) => {
  await openArchivedDraft(page, url);
  await page.locator(".pgFast").click();
  await expect(page.locator(".schedule h3")).toBeInViewport();
  await expect(page.locator(".schedule a")).toHaveCount(4);
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    report.violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
});
test("Blessing choices preserve the itinerary and survive autosave", async ({
  page,
}) => {
  await openArchivedDraft(page, "/create/palace-garden");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Hindu", exact: true }).click();
  await expect(page.locator(".pgOm")).toBeVisible();
  await expect(page.locator(".pgPrayer")).toContainText("गणेशाय");
  await expect(page.locator(".schedule article")).toHaveCount(4);
  await expect(page).toHaveURL(/draft=/);
  await expect(page.getByText(/Autosaved/).first()).toBeVisible();
  await page.reload();
  await expect(page.locator(".pgOm")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "No blessing" }).click();
  await expect(page.locator(".pgPrayer,.pgOm,.pgJain")).toHaveCount(0);
});

test("Hindi guest paths omit disabled sections and accommodate long names", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openArchivedDraft(page, "/create/palace-garden");
  await page.getByLabel("First partner’s name").fill("अनन्या श्रीवास्तव");
  await expect(page).toHaveURL(/draft=/);
  await expect(page.getByText(/Autosaved/).first()).toBeVisible();
  const id = new URL(page.url()).searchParams.get("draft");
  await page.evaluate(
    (id) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("wedstory-projects", 1);
        open.onsuccess = () => {
          const db = open.result,
            tx = db.transaction("drafts", "readwrite"),
            store = tx.objectStore("drafts"),
            load = store.get(id!);
          load.onsuccess = () => {
            const record = load.result,
              d = record.data;
            d.language = "Hindi";
            d.partner1.family = "";
            d.partner2.family = "";
            d.partner2.name = "अभिषेक चन्द्रशेखर";
            d.enabled = {
              rsvp: false,
              gallery: false,
              countdown: false,
              story: false,
            };
            d.events = d.events.slice(0, 1);
            d.contact = "";
            d.blessing = "";
            store.put(record);
          };
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    id,
  );
  await page.goto(url + "?draft=" + id);
  await expect(page.locator(".pgPair")).toContainText("अनन्या");
  await page.locator(".pgOpen").click();
  await expect(page.locator(".pgNext")).toContainText("कार्यक्रम");
  await expect(
    page.locator(".pgKin,.story,.gallery,.rsvp,.pgPrayer,.countdown"),
  ).toHaveCount(0);
  await page.locator(".pgNext").click();
  await expect(page.locator(".schedule h3")).toBeInViewport();
  await expect(page.locator(".pgNext")).toContainText("समापन");
});
