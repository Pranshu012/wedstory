import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const slug = "the-moonlit-baraat",
  preview = "/preview/" + slug;

test("Baraat · a guest can reveal the date, find the mandap and reply", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  await expect(page.locator(".baCover")).toContainText("श्री गणेशाय नमः");
  await expect(page.locator(".baCover strong")).toHaveText("25 November 2029");
  await expect(page.locator(".baStage audio")).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".baStage audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.locator(".baDoors button").press("Enter");
  await expect(page.locator(".baDoors")).toContainText(
    "Sunday · 25 November 2029",
  );
  const ics = page.waitForEvent("download");
  await page.getByText("Save to calendar").click();
  expect((await ics).suggestedFilename()).toBe("Wedding-20291125.ics");
  await page.getByText("Wedding week").click();
  await expect(page.locator(".weekInner")).toContainText("Baraat");
  await page.locator(".baCover").getByText("View schedule").click();
  await expect(page.locator(".baProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".baProgram article").first().locator("summary"),
  ).toBeInViewport();
  await page.locator("summary").filter({ hasText: "Sangeet" }).click();
  await expect(
    page.locator(".baProgram article").nth(1).locator("a"),
  ).toHaveAttribute("href", /Sheesh/);
  await page.locator(".baDays button").last().click();
  await expect(page.locator(".baProgram article")).toHaveCount(4);
  await expect(page.locator(".baProgram")).not.toContainText("Sangeet");
  await page.locator("summary").filter({ hasText: "Pheras" }).click();
  const route = page.locator(".baProgram article").last().locator("a");
  await expect(route).toHaveAttribute("href", /Peacock/);
  await expect
    .poll(() =>
      route.evaluate(
        (el) =>
          el.closest(".baScroll")!.getBoundingClientRect().bottom -
          el.getBoundingClientRect().bottom,
      ),
    )
    .toBeGreaterThan(64);
  await page.getByText("All days", { exact: true }).click();
  await expect(page.locator(".baProgram article")).toHaveCount(6);
  const download = page.waitForEvent("download");
  await page.getByText("Download itinerary").click();
  expect((await download).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 2");
  await page.getByText("View larger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".baCover").getByText("RSVP & help").click();
  await expect(page.locator(".baReply")).toBeFocused();
  await page.getByLabel("Your name").fill("Guest");
  await page.getByLabel("Guests including you").selectOption("3");
  await page.getByText("Preview RSVP").click();
  await expect(page.locator(".rgReplyDone")).toContainText("party of 3");
  await expect(page.locator(".guestContacts")).toContainText("Kavya");
  await page.locator(".baEnd button").click();
  await expect(page.locator(".baProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".baProgram article").first().locator("summary"),
  ).toBeInViewport();
});
test("Baraat · Hindi, custom copy, private draft and disabled chapters", async ({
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
  await expect(page.locator(".baStage")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".baCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".baLetter h2")).toHaveText("स्नेह निमंत्रण");
  await expect(page.locator(".baEnd h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".baStage audio,.baPrayer,.baStory,.baAlbum,.baReply,.baProgram,.baBook .countdown,.baBook .weekInner li",
    ),
  ).toHaveCount(0);
  await page.locator(".baDoors button").click();
  await expect(page.locator(".baDoors")).toContainText("सितंबर");
  expect(
    await page
      .locator(".baScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("Baraat · keyboard tour, reduced motion, responsive layout and accessibility", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/templates/" + slug);
  for (const [name, selector] of [
    ["Events", ".baProgram h2"],
    ["Story", ".baStory h2"],
    ["Venue", ".baProgram article:last-of-type"],
    ["RSVP", ".baReply h2"],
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
    await expect(page.locator(".baLinks")).toBeInViewport();
    await expect
      .poll(() =>
        page
          .locator(".baScroll")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      )
      .toBeLessThanOrEqual(1);
  }
  await page.locator(".baDoors button").press("Space");
  await expect(page.locator(".baDoors button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    await page
      .locator(".baDoors")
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

test("Baraat · a short reversal, full drag, and tap work on the doors without taking over scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  const doors = page.locator(".baDoors button");
  await doors.scrollIntoViewIfNeeded();
  await expect(doors).toHaveCSS("touch-action", "pan-y pinch-zoom");
  const box = (await doors.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 75, y, { steps: 6 });
  await expect(doors).toHaveAttribute("data-drag", "true");
  await page.mouse.move(x + 2, y);
  await page.mouse.up();
  await expect(doors).toHaveAttribute("aria-pressed", "false");
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 104, y, { steps: 8 });
  await page.mouse.up();
  await expect(doors).toHaveAttribute("aria-pressed", "true");
  await doors.click();
  await expect(doors).toHaveAttribute("aria-pressed", "false");
  await page.locator(".baCover").getByText("View schedule").click();
  await expect(page.locator(".baProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".baProgram article").first().locator("summary"),
  ).toBeInViewport();
});
