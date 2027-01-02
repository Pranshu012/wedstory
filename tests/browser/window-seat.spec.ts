import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const preview = "/preview/the-window-seat";
test("Rail journey reverses, jumps to each ceremony, plays by consent and closes with a local reply", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  const reader = page.locator(".wsScroll"),
    arrival = page.locator(".wsArrival");
  await expect(reader.locator("h1")).toContainText("Mira & Kabir");
  await expect(page.locator(".wsStage audio")).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Play music" }).click();
  const poster = reader.locator(".wsPoster");
  for (const fraction of [0.15, 0.5, 0.9, 1]) {
    await poster.evaluate((el, part) => {
      el.closest(".wsScroll")!.scrollTop = el.clientHeight * part;
    }, fraction);
    await expect
      .poll(async () => {
        const posterBottom = (await poster.boundingBox())!;
        const next = (await arrival.boundingBox())!;
        return next.y - (posterBottom.y + posterBottom.height);
      })
      .toBeGreaterThanOrEqual(-0.5);
  }
  await expect(arrival.locator(".wsWindow")).toHaveClass(/wsSeen/);
  await reader.evaluate((el) => (el.scrollTop = 0));
  await expect(arrival).toHaveCSS("clip-path", "none");
  await expect(page.locator(".wsStage audio")).toHaveJSProperty(
    "paused",
    false,
  );
  await page.getByRole("button", { name: "Pause music" }).click();
  for (const [i, time] of ["11:00", "16:00", "16:30", "19:30"].entries()) {
    await reader.locator(".wsSchedule").click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: new RegExp(time) })
      .click();
    const stop = reader.locator(".wsStation").nth(i);
    await expect(stop).toBeFocused();
    await expect(stop).toHaveAttribute("aria-pressed", "true");
    await expect(reader.locator(".wsMap a")).toBeInViewport();
    await expect(reader.locator(".wsMap a")).toHaveAttribute("href", /^https:/);
  }
  const download = page.waitForEvent("download");
  await reader.getByText("Save to calendar").click();
  expect((await download).suggestedFilename()).toBe("Wedding-20280909.ics");
  const plan = page.waitForEvent("download");
  await reader.getByText("Download itinerary").click();
  expect((await plan).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await reader.locator(".wsVoices").getByText("Kabir").click();
  await expect(reader.locator("blockquote")).toContainText("every ticket");
  await reader.getByRole("button", { name: "Next photo" }).click();
  await expect(reader.locator(".rgCount")).toHaveText("2 / 3");
  await reader.getByText("View larger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await reader.locator(".wsFare").getByText(/RSVP/).click();
  await expect(reader.locator(".wsReply")).toBeFocused();
  await reader.getByLabel("Your name").fill("Arun");
  await reader.getByText("Preview RSVP").click();
  await expect(reader.locator(".wsReply [role=status]")).toContainText(
    "No reply was sent",
  );
});

test("The Window Seat reflows, keeps the static route readable and exposes its product tour", async ({
  page,
}) => {
  await page.goto(preview);
  const reader = page.locator(".wsScroll");
  await expect(reader).toBeVisible();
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
    await expect
      .poll(() => reader.evaluate((el) => el.scrollWidth - el.clientWidth))
      .toBeLessThanOrEqual(1);
    await expect(reader.locator(".wsTitle strong")).toBeInViewport();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await reader.evaluate((el) => (el.scrollTop = 150));
  await expect(page.locator(".wsArrival")).toHaveCSS("clip-path", "none");
  await page.goto("/templates/the-window-seat");
  for (const [name, selector] of [
    ["Events", ".wsStops h2"],
    ["Story", ".wsStory h2"],
    ["Venue", ".wsList article:last-of-type"],
    ["RSVP", ".wsReply h2"],
  ]) {
    await page
      .getByRole("group", { name: "Explore invitation sections" })
      .getByRole("button", { name })
      .click();
    await expect(page.locator(selector)).toBeInViewport();
  }
});

test("Rail draft saves custom Hindi copy, the carriage option, hidden chapters and silent audio", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/create/the-window-seat");
  const saved = page.getByRole("status").filter({ hasText: "Autosaved" });
  await page.getByLabel("First partner’s name").fill("प्रियम्वदा देशमुख");
  await page.getByLabel("Second partner’s name").fill("सिद्धार्थवर्धन कुलकर्णी");
  await expect(saved).toBeVisible();
  await page.getByRole("button", { name: /Date/ }).first().click();
  await page.getByLabel("Destination on the cover").fill("उदयपुर");
  await page.getByLabel("Closing title").fill("आपका इंतज़ार रहेगा");
  await page.getByLabel(/Show the illustrated couple/).uncheck();
  await page.getByRole("button", { name: /Style/i }).click();
  await page.getByLabel("Soundtrack").selectOption("none");
  await page.getByLabel("Invitation language").selectOption("Hindi");
  for (const name of ["Love story", "Photo gallery", "RSVP demo", "Countdown"])
    await page.getByRole("checkbox", { name }).uncheck();
  await expect(saved).toBeVisible();
  const draft = new URL(page.url()).searchParams.get("draft");
  await page.goto(preview + "?draft=" + draft);
  await expect(page.locator(".wsStage")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".wsPlace")).toHaveText("उदयपुर");
  await expect(page.locator(".wsFare h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(page.locator(".wsView")).toHaveCount(1);
  await expect(
    page.locator(
      ".wsStory,.wsGallery,.wsStage audio,.wsReply,.wsDate .countdown",
    ),
  ).toHaveCount(0);
  await expect(page.locator(".wsTitle h1")).toContainText("प्रियम्वदा");
  expect(
    await page
      .locator(".wsScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});

test("Window Seat guided setup omits every demo detail and accepts one wedding", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page
    .locator("#cinematic .productCard")
    .filter({ hasText: "The Window Seat" })
    .getByText("Personalise")
    .click();
  await expect(page.getByLabel("Invitation design")).toHaveValue(
    "the-window-seat",
  );
  const submit = page.locator(".makeNav button[type=submit]");
  await submit.click();
  await expect(page.getByLabel("First partner’s name")).toBeFocused();
  await page.getByLabel("First partner’s name").fill("Isha");
  await page.getByLabel("Second partner’s name").fill("Manav");
  await submit.click();
  await submit.click();
  await expect(page.getByLabel("Wedding date")).toBeFocused();
  await page.getByLabel("Wedding date").fill("2031-09-12");
  await page.getByLabel("Start time").fill("15:30");
  await page.getByLabel("Venue").fill("The Orchard");
  await page.getByLabel("Address").fill("Rose Lane, Pune");
  await submit.click();
  await expect(page.locator(".makeReview")).toContainText("The Orchard");
  const blessings = page.getByLabel("Blessing (optional)");
  await blessings.selectOption("custom");
  await page.getByLabel("Custom blessing").fill("शुभ मंगल");
  await blessings.selectOption("॥ श्री गणेशाय नमः ॥");
  await blessings.selectOption("custom");
  await page.getByLabel("Include RSVP preview").uncheck();
  await submit.click();
  await expect(page.locator(".reviewList")).toContainText("शुभ मंगल");
  await expect(page.locator(".wsPoster h1")).toContainText("Isha & Manav");
  await expect(page.locator(".wsPlace")).toHaveText("The Orchard");
  await expect(page.locator(".wsStation")).toHaveCount(1);
  await expect(page.locator(".wsGallery")).toHaveCount(0);
  await expect(page.getByText("My details only")).toHaveCount(0);
  const projectId = new URL(page.url()).searchParams.get("draft");
  await page.goto("/invite?preview=" + projectId);
  await page.locator(".guestVisit .invitation").waitFor();
  await expect(page.locator(".wsLetter")).toContainText("शुभ मंगल");
  await expect(page.locator(".wsStation")).toHaveCount(1);
  await expect(page.locator(".wsMap")).toContainText("Rose Lane");
  await expect(page.locator(".wsScroll")).not.toContainText(
    /Mira|Kabir|Lake Como|Varenna/,
  );
  await expect(
    page.locator(
      ".wsStage audio,.wsPeople,.wsReply,.wsGallery,.wsHelp,.wsStory",
    ),
  ).toHaveCount(0);
});
