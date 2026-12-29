import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const slug = "after-the-bells",
  preview = "/preview/" + slug;

test("Bells · a guest can reveal the date, find the chapel and reply", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  await expect(page.locator(".blPrayer")).toContainText("By the grace of God");
  await expect(page.locator(".blCover strong")).toHaveText("15 June 2030");
  await expect(page.locator(".blStage audio")).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".blStage audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.locator(".blBell button").press("Enter");
  await expect(page.locator(".blBell")).toContainText(
    "Saturday · 15 June 2030",
  );
  const ics = page.waitForEvent("download");
  await page.getByText("Save to calendar").click();
  expect((await ics).suggestedFilename()).toBe("Wedding-20300615.ics");
  await page.getByText("Wedding week", { exact: true }).click();
  await expect(page.locator(".weekInner")).toContainText("Rehearsal supper");
  await page.locator(".blCover").getByText("View schedule").click();
  await expect(page.locator(".blProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".blProgram article").first().locator("summary"),
  ).toBeInViewport();
  await page.locator("summary").filter({ hasText: "Rehearsal supper" }).click();
  await expect(
    page.locator(".blProgram article").nth(1).locator("a"),
  ).toHaveAttribute("href", /Glasshouse/);
  await page.locator(".blDays button").last().click();
  await expect(page.locator(".blProgram article")).toHaveCount(4);
  await expect(page.locator(".blProgram")).not.toContainText(
    "Rehearsal supper",
  );
  await page.locator("summary").filter({ hasText: "First dance" }).click();
  const route = page.locator(".blProgram article").last().locator("a");
  await expect(route).toHaveAttribute("href", /Willow/);
  await expect
    .poll(() =>
      route.evaluate(
        (el) =>
          el.closest(".blScroll")!.getBoundingClientRect().bottom -
          el.getBoundingClientRect().bottom,
      ),
    )
    .toBeGreaterThan(64);
  await page.getByText("All days", { exact: true }).click();
  await expect(page.locator(".blProgram article")).toHaveCount(6);
  const download = page.waitForEvent("download");
  await page.getByText("Download itinerary").click();
  expect((await download).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 2");
  await page.getByText("View larger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".blCover").getByText("RSVP & help").click();
  await expect(page.locator(".blReply")).toBeFocused();
  await page.getByLabel("Your name").fill("Guest");
  await page.getByLabel("Guests including you").selectOption("3");
  await page.getByText("Preview RSVP").click();
  await expect(page.locator(".rgReplyDone")).toContainText("party of 3");
  await expect(page.locator(".guestContacts")).toContainText("Grace");
  await page.locator(".blEnd").scrollIntoViewIfNeeded();
  await expect(page.locator(".blEnd")).toHaveClass(/blSeen/);
  await expect(page.locator(".blStage")).toHaveClass(/blDusk/);
  await page.locator(".blEnd button").click();
  await expect(page.locator(".blProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".blProgram article").first().locator("summary"),
  ).toBeInViewport();
});
test("Bells · Hindi, custom copy, private draft and disabled chapters", async ({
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
    "RSVP demo",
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
  await expect(page.locator(".blStage")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".blCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".blLetter h2")).toHaveText("स्नेह निमंत्रण");
  await expect(page.locator(".blEnd h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".blStage audio,.blPrayer,.blStory,.blAlbum,.blReply,.blProgram,.blBook .countdown,.blBook .weekInner li",
    ),
  ).toHaveCount(0);
  await page.locator(".blBell button").click();
  await expect(page.locator(".blBell")).toContainText("सितंबर");
  expect(
    await page
      .locator(".blScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("Bells · keyboard tour, reduced motion, responsive layout and accessibility", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/templates/" + slug);
  for (const [name, selector] of [
    ["Events", ".blProgram h2"],
    ["Story", ".blStory h2"],
    ["Venue", ".blProgram article:last-of-type"],
    ["RSVP", ".blReply h2"],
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
    await expect(page.locator(".blLinks")).toBeInViewport();
    await expect
      .poll(() =>
        page
          .locator(".blScroll")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      )
      .toBeLessThanOrEqual(1);
  }
  await page.locator(".blBell button").press("Space");
  await expect(page.locator(".blBell strong")).toHaveText(
    "Saturday · 15 June 2030",
  );
  await expect(page.locator(".blBell button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    await page
      .locator(".blBell")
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

test("Bells · a short reversal, full drag, and tap work on the bell without taking over scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  const bell = page.locator(".blBell button");
  await bell.scrollIntoViewIfNeeded();
  await expect(bell).toHaveCSS("touch-action", "pan-y pinch-zoom");
  const box = (await bell.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 75, y, { steps: 6 });
  await expect(bell).toHaveAttribute("data-drag", "true");
  await page.mouse.move(x + 2, y);
  await page.mouse.up();
  await expect(bell).toHaveAttribute("aria-pressed", "false");
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 104, y, { steps: 8 });
  await page.mouse.up();
  await expect(bell).toHaveAttribute("aria-pressed", "true");
  await bell.click();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * 0.5, y, { steps: 10 });
  await expect(bell).toHaveAttribute("style", /--tilt: -34deg/);
  await page.mouse.up();
  await expect(bell).toHaveAttribute("aria-pressed", "true");
  await bell.press("Space");
  await expect(bell).toHaveAttribute("aria-pressed", "false");
  await page.locator(".blCover").getByText("View schedule").click();
  await expect(page.locator(".blProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".blProgram article").first().locator("summary"),
  ).toBeInViewport();
});
