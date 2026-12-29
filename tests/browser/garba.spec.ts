import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const slug = "one-more-round",
  preview = "/preview/" + slug;

test("Garba · a guest can reveal the date, find the mandap and reply", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  await expect(page.locator(".gaCover")).toContainText("શ્રી ગણેશાય નમઃ");
  await expect(page.locator(".gaCover strong")).toHaveText("3 February 2030");
  await expect(page.locator(".gaStage audio")).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".gaStage audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.locator(".gaRing button").press("Enter");
  await expect(page.locator(".gaRing")).toContainText(
    "Sunday · 3 February 2030",
  );
  const ics = page.waitForEvent("download");
  await page.getByText("Save to calendar").click();
  expect((await ics).suggestedFilename()).toBe("Wedding-20300203.ics");
  await page.getByText("Wedding week").click();
  await expect(page.locator(".weekInner")).toContainText("Garba");
  await page.locator(".gaCover").getByText("View schedule").click();
  await expect(page.locator(".gaProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".gaProgram article").first().locator("summary"),
  ).toBeInViewport();
  await page.locator("summary").filter({ hasText: "Garba & dandiya" }).click();
  await expect(
    page.locator(".gaProgram article").nth(1).locator("a"),
  ).toHaveAttribute("href", /Rang%20Chowk|Rang\+Chowk/);
  await page.locator(".gaDays button").last().click();
  await expect(page.locator(".gaProgram article")).toHaveCount(4);
  await expect(page.locator(".gaProgram")).not.toContainText("Garba & dandiya");
  await page.locator("summary").filter({ hasText: "Wedding lunch" }).click();
  const route = page.locator(".gaProgram article").last().locator("a");
  await expect(route).toHaveAttribute("href", /Verandah/);
  await expect
    .poll(() =>
      route.evaluate(
        (el) =>
          el.closest(".gaScroll")!.getBoundingClientRect().bottom -
          el.getBoundingClientRect().bottom,
      ),
    )
    .toBeGreaterThan(64);
  await page.getByText("All days", { exact: true }).click();
  await expect(page.locator(".gaProgram article")).toHaveCount(6);
  const download = page.waitForEvent("download");
  await page.getByText("Download itinerary").click();
  expect((await download).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 2");
  await page.getByText("View larger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".gaCover").getByText("RSVP & help").click();
  await expect(page.locator(".gaReply")).toBeFocused();
  await page.getByLabel("Your name").fill("Guest");
  await page.getByLabel("Guests including you").selectOption("3");
  await page.getByText("Preview RSVP").click();
  await expect(page.locator(".rgReplyDone")).toContainText("party of 3");
  await expect(page.locator(".guestContacts")).toContainText("Hetal");
  await page.locator(".gaEnd button").click();
  await expect(page.locator(".gaProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".gaProgram article").first().locator("summary"),
  ).toBeInViewport();
});
test("Garba · Hindi, custom copy, private draft and disabled chapters", async ({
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
  await expect(page.locator(".gaStage")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".gaCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".gaLetter h2")).toHaveText("स्नेह निमंत्रण");
  await expect(page.locator(".gaEnd h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".gaStage audio,.gaPrayer,.gaStory,.gaAlbum,.gaReply,.gaProgram,.gaBook .countdown,.gaBook .weekInner li",
    ),
  ).toHaveCount(0);
  // Check the widest point of the turn even on machines that finish it quickly.
  const overflow = await page.locator(".gaWheel").evaluate((element) => {
    const style = (element as HTMLElement).style,
      original = style.cssText;
    style.transition = "none";
    style.transform = "rotate(45deg)";
    const reader = element.closest(".gaScroll")!;
    const delta = reader.scrollWidth - reader.clientWidth;
    style.cssText = original;
    return delta;
  });
  expect(overflow).toBeLessThanOrEqual(1);
  await page.locator(".gaRing button").click();
  await expect(page.locator(".gaRing")).toContainText("सितंबर");
  expect(
    await page
      .locator(".gaScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("Garba · keyboard tour, reduced motion, responsive layout and accessibility", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/templates/" + slug);
  for (const [name, selector] of [
    ["Events", ".gaProgram h2"],
    ["Story", ".gaStory h2"],
    ["Venue", ".gaProgram article:last-of-type"],
    ["RSVP", ".gaReply h2"],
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
    await expect(page.locator(".gaLinks")).toBeInViewport();
    await expect
      .poll(() =>
        page
          .locator(".gaScroll")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      )
      .toBeLessThanOrEqual(1);
  }
  const mirror = page.locator(".gaMirror>span");
  await expect(mirror.first()).toBeVisible();
  await expect(mirror.last()).toBeHidden();
  await page.locator(".gaRing button").press("Space");
  await expect(mirror.last()).toBeVisible();
  await expect(mirror.first()).toBeHidden();
  await expect(page.locator(".gaEnd footer")).toHaveCSS(
    "background-color",
    "rgb(148, 12, 50)",
  );
  await expect(page.locator(".gaRing button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    await page
      .locator(".gaRing")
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

test("Garba · a short reversal, full drag, and tap work on the ring without taking over scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  const ring = page.locator(".gaRing button");
  await ring.scrollIntoViewIfNeeded();
  await expect(ring).toHaveCSS("touch-action", "pan-y pinch-zoom");
  const box = (await ring.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 75, y, { steps: 6 });
  await expect(ring).toHaveAttribute("data-drag", "true");
  await page.mouse.move(x + 2, y);
  await page.mouse.up();
  await expect(ring).toHaveAttribute("aria-pressed", "false");
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 104, y, { steps: 8 });
  await page.mouse.up();
  await expect(ring).toHaveAttribute("aria-pressed", "true");
  await ring.click();
  await page.mouse.move(x, y - box.height * 0.36);
  await page.mouse.down();
  await page.mouse.move(x + box.width * 0.36, y, { steps: 10 });
  await expect(ring.locator(".gaWheel")).toHaveAttribute(
    "style",
    /rotate\(90deg\)/,
  );
  await page.mouse.up();
  await expect(ring).toHaveAttribute("aria-pressed", "true");
  await ring.press("Space");
  await expect(ring).toHaveAttribute("aria-pressed", "false");
  await page.locator(".gaCover").getByText("View schedule").click();
  await expect(page.locator(".gaProgram .schedule")).toBeFocused();
  await expect(
    page.locator(".gaProgram article").first().locator("summary"),
  ).toBeInViewport();
});
