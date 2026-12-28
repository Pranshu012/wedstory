import { getDesign, sample } from "../../lib/catalogue";
import { createDraft } from "../../lib/drafts";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const shots = process.env.SCREENSHOTS;

test("Two Keys on Cloth journey: continuous silk, schedule, voices, album, RSVP and closing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/preview/two-keys-on-cloth");

  await expect(
    page.locator(".rgCover").getByRole("heading", { name: /Devika Nair/i }),
  ).toBeVisible();
  await expect(page.locator(".rgCover button")).toHaveCount(0);
  const schedule = page.getByRole("button", { name: "Schedule", exact: true });
  await expect(schedule).toBeInViewport();
  const audio = page.locator(".rgStage audio");
  await expect(audio).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect(page.getByRole("button", { name: "Pause music" })).toBeVisible();
  await page.getByRole("button", { name: "Pause music" }).click();
  if (shots) {
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: resolve(shots, "register-cover-390.png") });
  }

  for (const [i, name] of [
    "Welcome Chai",
    "Sangeet",
    "The Wedding",
  ].entries()) {
    await schedule.click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: new RegExp(name) })
      .click();
    const event = page.locator(".rgEventRow").nth(i);
    await expect(event).toBeFocused();
    await expect(event.locator("h2")).toBeInViewport();
    await expect(
      event.getByRole("link", { name: "Get directions" }),
    ).toHaveAttribute("href", /^https:\/\//);
  }
  await schedule.click();
  await page.keyboard.press("Escape");
  await expect(schedule).toBeFocused();
  const reader = page.locator(".rgScroll");
  await reader.press("Home");
  await expect(page.locator(".rgCover h1")).toBeInViewport();
  await reader.press("PageDown");
  await expect(page.locator(".rgInvite h2")).toBeInViewport();
  await expect(page.locator(".rgMonogram")).toHaveText("D & R");
  await expect(page.locator(".rgInvite .countdown")).toBeVisible();
  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: /Save to calendar/ }).click();
  expect((await saving).suggestedFilename()).toBe("Wedding-20290218.ics");
  await expect(page.getByText(/Asha & Milind Kulkarni/)).toBeVisible();
  await expect(page.getByText(/Meenakshi & Suresh Nair/)).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download itinerary" }).click();
  expect((await download).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await page.getByRole("button", { name: "Share schedule" }).click();
  await expect(page.getByRole("dialog")).toContainText("Gulmohar Terrace");
  await page.keyboard.press("Escape");
  // Proof-strip album navigation and modal focus recovery
  await page.locator(".rgAlbum").scrollIntoViewIfNeeded();
  await page
    .locator(".rgAlbum")
    .getByRole("button", { name: "Next photo" })
    .click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 3");
  await page
    .locator(".rgAlbum")
    .getByRole("button", { name: /View larger/i })
    .click();
  await expect(page.getByRole("dialog", { name: "Photographs" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Photographs" })).toBeHidden();

  // RSVP accept & decline demo previews stay client-only
  const rsvp = page.locator(".rgReply");
  await rsvp.scrollIntoViewIfNeeded();
  await rsvp.getByLabel("Your name").fill("Ananya Rao");
  await rsvp.getByRole("button", { name: "Preview RSVP" }).click();
  await expect(rsvp.getByRole("status")).toContainText("Thank you, Ananya Rao");
  await expect(rsvp.getByRole("status")).toContainText("No reply was sent");
  await rsvp.getByRole("button", { name: "Edit reply" }).click();
  await rsvp.getByRole("button", { name: "Can’t attend" }).click();
  await rsvp.getByLabel("Your name").fill("Ananya Rao");
  await rsvp.getByRole("button", { name: "Preview RSVP" }).click();
  await expect(rsvp.getByRole("status")).toContainText("Unable to attend");

  // The signed closing is available without activating any decorative effect.
  await page.locator(".rgColophon").scrollIntoViewIfNeeded();
  await expect(page.locator(".rgColophon h2")).toHaveText("Devika & Rohan");
  if (shots) {
    await page.screenshot({
      path: resolve(shots, "register-colophon-390.png"),
    });
  }

  // No broken images and no horizontal overflow at key widths
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [430, 932],
    [568, 320],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow, `Overflow at ${width}x${height}`).toBeLessThanOrEqual(1);
    const readerOverflow = await page.evaluate(() => {
      const sc = document.querySelector(".rgScroll");
      return sc ? sc.scrollWidth - sc.clientWidth : 0;
    });
    expect(
      readerOverflow,
      `Reader overflow at ${width}x${height}`,
    ).toBeLessThanOrEqual(1);
    await page.evaluate(() =>
      Promise.all(Array.from(document.images, (img) => img.decode())),
    );
    const broken = await page.evaluate(
      () =>
        Array.from(document.images).filter(
          (i) => !i.complete || !i.naturalWidth,
        ).length,
    );
    expect(broken, `Broken images at ${width}x${height}`).toBe(0);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  if (shots) {
    await page.locator(".rgCover").scrollIntoViewIfNeeded();
    await page.screenshot({ path: resolve(shots, "register-wide-1280.png") });
  }
});

test("Two Keys on Cloth editor supports Hindi, Madder palette, optional omissions, autosave and WCAG", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/create/two-keys-on-cloth");

  await page.getByLabel("First partner’s name").fill("प्रियम्वदा देशमुख");
  await page.getByLabel("Second partner’s name").fill("सिद्धार्थवर्धन कुलकर्णी");
  await expect(
    page.getByRole("status").filter({ hasText: "Autosaved" }),
  ).toBeVisible();

  // Jump to Step 5 (Style) and switch to Madder & Gold + Hindi + hide story/gallery/rsvp
  await page.getByRole("button", { name: /Style/i }).click();
  await page.getByLabel("Soundtrack").selectOption("none");
  await page.getByLabel("Colour palette").selectOption("1");
  await page.getByLabel("Invitation language").selectOption("Hindi");
  await page.getByRole("checkbox", { name: "Love story" }).uncheck();
  await page.getByRole("checkbox", { name: "Photo gallery" }).uncheck();
  await page.getByRole("checkbox", { name: "RSVP demo" }).uncheck();
  await expect(
    page.getByRole("status").filter({ hasText: "Autosaved" }),
  ).toBeVisible();

  const draftId = new URL(page.url()).searchParams.get("draft");
  expect(draftId).toBeTruthy();

  await page.goto("/preview/two-keys-on-cloth?draft=" + draftId);
  await expect(page.locator(".rgStage")).toHaveClass(/rgMadder/);
  await expect(page.locator(".rgStage")).toHaveAttribute("lang", "hi");
  await expect(
    page.locator(".rgCover").getByRole("heading", { name: /प्रियम्वदा देशमुख/ }),
  ).toBeVisible();
  await expect(page.locator(".rgStage audio")).toHaveCount(0);
  await expect(page.locator(".rgStory")).toHaveCount(0);
  await expect(page.locator(".rgAlbum")).toHaveCount(0);
  await expect(page.locator(".rgReply")).toHaveCount(0);
  if (shots) {
    await page.screenshot({ path: resolve(shots, "register-hindi-360.png") });
  }

  // Catalogue entry and tour shortcut resolve cleanly
  await page.goto("/templates/two-keys-on-cloth");
  await expect(
    page.getByRole("heading", { name: "Two Keys on Cloth" }),
  ).toBeVisible();

  for (const [name, selector] of [
    ["Events", ".rgScene1 h2"],
    ["Venue", ".rgScene3 h2"],
    ["Story", ".rgStory h2"],
    ["RSVP", ".rgReply h2"],
  ]) {
    await page
      .getByRole("group", { name: "Explore invitation sections" })
      .getByRole("button", { name })
      .click();
    await expect(page.locator(selector)).toBeInViewport();
  }
  // Automated WCAG scan on full English preview
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/preview/two-keys-on-cloth");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("Silk chapter switches survive reload and omit private directions from sharing", async ({
  page,
}) => {
  await page.goto("/create/two-keys-on-cloth");
  await page.getByRole("button", { name: /Style/i }).click();
  for (const name of ["Family introductions", "Addresses and directions"])
    await page.getByRole("checkbox", { name }).uncheck();
  const saved = page.getByRole("status").filter({ hasText: "Autosaved" });
  await expect(saved).toBeVisible();
  const id = new URL(page.url()).searchParams.get("draft");
  expect(id).toBeTruthy();
  await page.goto("/preview/two-keys-on-cloth?draft=" + id);
  await expect(page.locator(".rgEventRow")).toHaveCount(3);
  await expect(page.locator(".rgDirections,.rgVenue,.rgFamily")).toHaveCount(0);
  await page.getByRole("button", { name: "Schedule", exact: true }).click();
  await expect(page.getByRole("dialog")).not.toContainText(
    "The Loom Courtyard",
  );
  await page.getByRole("button", { name: "Itinerary", exact: true }).click();
  await page.getByRole("button", { name: "Share schedule" }).click();
  await expect(page.getByLabel("Itinerary", { exact: true })).toHaveValue(
    /Sangeet/,
  );
  await expect(page.getByLabel("Itinerary", { exact: true })).not.toHaveValue(
    /Navrangpura|Loom Courtyard|google.com/,
  );
  await page.keyboard.press("Escape");
  await page.goto("/create/two-keys-on-cloth?draft=" + id);
  await page.getByRole("button", { name: /Style/i }).click();
  await page.getByRole("checkbox", { name: "Ceremony timeline" }).uncheck();
  await expect(saved).toBeVisible();
  await page.goto("/preview/two-keys-on-cloth?draft=" + id);
  await expect(page.locator(".rgCover")).toBeVisible();
  await expect(page.locator(".rgEventRow,.rgStage .pgPlan")).toHaveCount(0);
  await page.getByRole("button", { name: "Details", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "RSVP" }).click();
  await expect(page.locator(".rgReply h2")).toBeInViewport();
});
test("Silk reflows for one or fifteen custom events, no photos, long names and extended addresses", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/dashboard");
  const design = getDesign("two-keys-on-cloth")!;
  for (const count of [1, 15]) {
    const data = sample(design);
    data.partner1 = { name: "A".repeat(35) };
    data.partner2 = { name: "Ramachandrasubramanian" };
    data.portrait = undefined;
    data.gallery = [];
    data.enabled.gallery = false;
    data.blessing = "May we always make room at our table.";
    data.events = Array.from({ length: count }, (_, i) => ({
      ...data.events[2],
      title: i === 0 ? "Wedding" : "Ceremony " + i,
      address: "Long wedding venue address ".repeat(8),
    }));
    const record = createDraft(design, data);
    await page.evaluate(
      (r) =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open("wedstory-projects", 1);
          open.onupgradeneeded = () =>
            open.result.createObjectStore("drafts", { keyPath: "id" });
          open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction("drafts", "readwrite");
            tx.objectStore("drafts").put(r);
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onabort = () => reject(tx.error);
          };
          open.onerror = () => reject(open.error);
        }),
      record,
    );
    // Check the exact guest projection, since discovery fills in sample events and photos.
    await page.goto("/invite?preview=" + record.id);
    await expect(page.locator(".rgEventRow")).toHaveCount(count);
    await expect(page.locator(".rgCouple,.rgAlbum")).toHaveCount(0);
    await expect(page.locator(".rgBlessing")).toContainText(data.blessing);
    await page.getByRole("button", { name: "Schedule", exact: true }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: count === 1 ? /Wedding/ : /Ceremony 14/ })
      .click();
    await expect(
      page.locator(".rgEventRow").last().locator("h2"),
    ).toBeInViewport();
    expect(
      await page
        .locator(".rgScroll")
        .evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});
