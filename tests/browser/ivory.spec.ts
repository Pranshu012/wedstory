import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const slug = "the-ivory-ascent",
  preview = "/preview/" + slug;

test("Ivory · a guest can reveal the date, explore the courtyard and reply", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  await expect(page.locator(".ivCover")).toContainText("श्री आदिनाथाय नमः");
  await expect(page.locator(".ivCover strong")).toHaveText("21 January 2029");
  await expect(page.locator(".ivStage audio")).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".ivStage audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.locator(".ivBloom button").press("Enter");
  await expect(page.locator(".ivBloom")).toContainText(
    "Sunday · 21 January 2029",
  );
  await page.locator(".ivCover").getByText("View schedule").click();
  await expect(page.locator(".ivProgram")).toBeFocused();
  await page.getByRole("button", { name: /Navkar Mantra/ }).click();
  await expect(page.locator(".ivCanopy")).toHaveAttribute(
    "data-hour",
    "morning",
  );
  await expect(page.locator(".ivProgram a")).toHaveAttribute("href", /Marble/);
  const download = page.waitForEvent("download");
  await page.getByText("Download itinerary").click();
  expect((await download).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 2");
  await page.getByText("View larger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".ivCover").getByText("RSVP & help").click();
  await expect(page.locator(".ivReply")).toBeFocused();
  await page.getByLabel("Your name").fill("Guest");
  await page.getByLabel("Guests including you").selectOption("3");
  await page.getByText("Preview RSVP").click();
  await expect(page.locator(".rgReplyDone")).toContainText("party of 3");
  await expect(page.locator(".guestContacts")).toContainText("Pooja");
  await page.locator(".ivEnd button").click();
  await expect(page.locator(".ivProgram")).toBeFocused();
});
test("Ivory · Hindi, custom copy, private draft and disabled chapters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/create/" + slug);
  await page.getByLabel("First partner’s name").fill("अदिति प्रियदर्शिनी शर्मा");
  await page
    .getByLabel("Second partner’s name")
    .fill("Ramachandrasubramanian Raman");
  await page.getByRole("button", { name: /Date/ }).first().click();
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
  await expect(page.locator(".ivStage")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".ivCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".ivLetter h2")).toHaveText("स्नेह निमंत्रण");
  await expect(page.locator(".ivEnd h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".ivStage audio,.ivPrayer,.ivStory,.ivAlbum,.ivReply,.ivProgram,.ivBook .countdown,.ivBook .weekInner li",
    ),
  ).toHaveCount(0);
  await page.locator(".ivBloom button").click();
  await expect(page.locator(".ivBloom")).toContainText("जनवरी");
  expect(
    await page
      .locator(".ivScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("Ivory · keyboard tour, reduced motion, responsive layout and accessibility", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/templates/" + slug);
  for (const [name, selector] of [
    ["Events", ".ivCanopy"],
    ["Story", ".ivStory h2"],
    ["Venue", ".ivProgram article:last-of-type"],
    ["RSVP", ".ivReply h2"],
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
    await expect(page.locator(".ivLinks")).toBeInViewport();
    await expect
      .poll(() =>
        page
          .locator(".ivScroll")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      )
      .toBeLessThanOrEqual(1);
  }
  await page.locator(".ivBloom button").press("Space");
  await expect(page.locator(".ivBloom button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    await page
      .locator(".ivBloom")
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
