import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const slug = "a-postcard-from-kashmir",
  preview = "/preview/" + slug;

test("Lake · a guest can reveal the date, find the mandap and reply", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  const open = page.getByRole("button", { name: "Tap to Open" });
  await expect(page.locator(".lkAddress strong")).toHaveText("18 May 2030");
  await open.press("Enter");
  await expect(page.locator(".lkCover")).toBeFocused();
  await expect(page.locator(".lkArrival")).toHaveCount(0);
  await expect(page.locator(".lkPrayer")).toHaveCount(0);
  await expect(page.locator(".lkCover strong")).toHaveText("18 May 2030");
  await expect(page.locator(".lkStage audio")).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".lkStage audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.locator(".lkCamera button:first-child").press("Enter");
  await expect(page.locator(".lkCamera")).toContainText(
    "Saturday · 18 May 2030",
  );
  const image = page.waitForEvent("download");
  await page.getByText("Save our postcard").click();
  const file = await image;
  expect(file.suggestedFilename()).toBe("Kashmir-postcard.png");
  const png = await (
    await import("node:fs/promises")
  ).readFile(await file.path());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1280, 960]);
  const ics = page.waitForEvent("download");
  await page.getByText("Save to calendar").click();
  expect((await ics).suggestedFilename()).toBe("Wedding-20300518.ics");
  await page.getByText("Wedding week", { exact: true }).click();
  await expect(page.locator(".weekInner")).toContainText("Sangeet");
  await page.locator(".lkCover").getByText("View schedule").click();
  await expect(page.locator(".lkProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".lkProgram article").first().locator("summary"),
  ).toBeInViewport();
  await page.locator("summary").filter({ hasText: "Sangeet" }).click();
  await expect(
    page.locator(".lkProgram article").nth(1).locator("a"),
  ).toHaveAttribute("href", /Walnut/);
  await page.locator(".lkDays button").last().click();
  await expect(page.locator(".lkProgram article")).toHaveCount(4);
  await expect(page.locator(".lkProgram")).not.toContainText("Sangeet");
  await page.locator("summary").filter({ hasText: "Dinner & dancing" }).click();
  const route = page.locator(".lkProgram article").last().locator("a");
  await expect(route).toHaveAttribute("href", /Lantern/);
  await expect
    .poll(() =>
      route.evaluate(
        (el) =>
          el.closest(".lkScroll")!.getBoundingClientRect().bottom -
          el.getBoundingClientRect().bottom,
      ),
    )
    .toBeGreaterThan(64);
  await page.getByText("All days", { exact: true }).click();
  await expect(page.locator(".lkProgram article")).toHaveCount(6);
  const download = page.waitForEvent("download");
  await page.getByText("Download itinerary").click();
  expect((await download).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 2");
  await page.getByText("View larger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".lkCover").getByText("RSVP & help").click();
  await expect(page.locator(".lkReply")).toBeFocused();
  await page.getByLabel("Your name").fill("Guest");
  await page.getByLabel("Guests including you").selectOption("3");
  await page.getByText("Preview RSVP").click();
  await expect(page.locator(".rgReplyDone")).toContainText("party of 3");
  await expect(page.locator(".guestContacts")).toContainText("Tara");
  await page.locator(".lkEnd").scrollIntoViewIfNeeded();
  await expect(page.locator(".lkNight")).toHaveClass(/lkSeen/);

  await page.locator(".lkEnd button").click();
  await expect(page.locator(".lkProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".lkProgram article").first().locator("summary"),
  ).toBeInViewport();
});
test("Lake · Hindi, custom copy, private draft and disabled chapters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/create/" + slug);
  await page.getByLabel("First partner’s name").fill("अदिति प्रियदर्शिनी शर्मा");
  await page
    .getByLabel("Second partner’s name")
    .fill("Ramachandrasubramanian Raman");
  await page.getByRole("button", { name: /Date/ }).first().click();
  await page.getByLabel("Wedding date", { exact: true }).fill("2029-09-27");
  await page.getByLabel("Heading above your invitation").fill("स्नेह निमंत्रण");
  await page.getByLabel("Closing words").fill("आपका इंतज़ार रहेगा");
  await page.getByRole("button", { name: "No blessing" }).click();
  await page.getByRole("button", { name: /Style/i }).click();
  await page.getByLabel("Soundtrack").selectOption("none");
  await page.getByLabel("Invitation language").selectOption("Hindi");
  for (const name of [
    "Love story",
    "Photo gallery",
    /^(RSVP demo|Collect guest RSVPs)$/,
    "Countdown",
    "Family introductions",
    "Addresses and directions",
    "Ceremony timeline",
  ])
    await page.getByRole("checkbox", { name }).uncheck();
  await expect(
    page.getByRole("status").filter({ hasText: "Autosaved" }),
  ).toBeVisible();
  const draft = new URL(page.url()).searchParams.get("draft");
  await page.goto("/invite?preview=" + draft);
  await expect(page.locator(".lkAddress")).toContainText("प्रियदर्शिनी");
  await page.getByRole("button", { name: "खोलने के लिए छुएँ" }).click();
  await expect(page.locator(".lkStage")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".lkCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".lkLetter h2")).toHaveText("स्नेह निमंत्रण");
  await expect(page.locator(".lkEnd h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".lkStage audio,.lkPrayer,.lkStory,.lkAlbum,.lkReply,.lkProgram,.lkBook .countdown,.lkBook .weekInner li",
    ),
  ).toHaveCount(0);
  await page.locator(".lkCamera button:first-child").click();
  await expect(page.locator(".lkCamera")).toContainText("सितंबर");
  const download = page.waitForEvent("download");
  await page.locator(".lkSave").click();
  expect((await download).suggestedFilename()).toBe("Kashmir-postcard.png");
  expect(
    await page
      .locator(".lkScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("Lake · keyboard tour, reduced motion, responsive layout and accessibility", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/templates/" + slug);
  for (const [name, selector] of [
    ["Events", ".lkProgram h2"],
    ["Story", ".lkStory h2"],
    ["Venue", ".lkProgram article:last-of-type"],
    ["RSVP", ".lkReply h2"],
  ]) {
    await page
      .getByRole("group", { name: "Explore invitation sections" })
      .getByRole("button", { name })
      .click();
    await expect(page.locator(selector)).toBeInViewport();
  }
  await page.goto(preview);
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".lkOpen")).toBeInViewport();
    await expect(page.locator(".lkArrival .lkLinks")).toBeInViewport();
    await expect
      .poll(() =>
        page
          .locator(".lkScroll")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      )
      .toBeLessThanOrEqual(1);
  }
  await page.locator(".lkOpen").press("Space");
  await expect(page.locator(".lkArrival")).toHaveCount(0);
  await page.locator(".lkCamera button:first-child").press("Space");
  await expect(page.locator(".lkCamera [aria-live]")).toHaveText(
    "Saturday · 18 May 2030",
  );
  await expect(page.locator(".lkCamera button:first-child")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    await page
      .locator(".lkCamera")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    report.violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
});

test("Lake · take a postcard, reverse and take another by touch", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 360, height: 740 },
    hasTouch: true,
  });
  try {
    await page.goto(preview);
    await page.locator(".lkOpen").tap();
    const shutter = page.locator(".lkCamera button:first-child");
    await shutter.tap();
    await expect(page.locator(".lkPostcard strong")).toHaveText("18 May 2030");
    await expect(page.locator(".lkCamera .lkSave")).toBeVisible();
    await shutter.tap();
    await expect(page.locator(".lkPostcard")).toHaveCount(0);
    await shutter.tap();
    await expect(page.locator(".lkPostcard")).toHaveCount(1);
    await expect(page.locator(".weekInner")).toBeHidden();
    await page.locator(".lkCover").getByText("View schedule").tap();
    await expect(page.locator(".lkProgram .schedule")).toBeFocused();
  } finally {
    await page.close();
  }
});

test("Lake · a guest can skip the envelope by shortcut or scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, selector] of [
    ["View schedule", ".lkProgram .schedule"],
    ["RSVP & help", ".lkReply"],
  ]) {
    await page.goto(preview);
    await page.locator(".lkArrival").getByRole("button", { name }).click();
    await expect(page.locator(selector)).toBeFocused();
    await expect(page.locator(selector)).toBeInViewport();
  }
  await page.goto(preview);
  await page.locator(".lkOpen").hover();
  await page.mouse.wheel(0, 140);
  await expect(page.locator(".lkArrival")).toHaveCount(0);
  await page.locator(".lkScroll").evaluate((el) => (el.scrollTop = 0));
  await expect(page.locator(".lkOpen")).toHaveCount(0);
});
