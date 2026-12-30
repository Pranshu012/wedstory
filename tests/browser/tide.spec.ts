import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { catalogue, sample } from "../../lib/catalogue";

const slug = "where-the-tide-meets-us",
  preview = "/preview/" + slug;

test("Beach schedule, day light, guest tools and reply demo work by touch", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(preview);
  const cover = page.locator(".tideCover");
  await expect(cover).toContainText("Anika & Ishaan");
  await expect(cover).toContainText("14 February 2029");
  await expect(page.locator(".tideStage audio")).toHaveJSProperty(
    "paused",
    true,
  );
  await cover.getByText("View schedule").click();
  await expect(page.locator(".tidePlan")).toBeFocused();
  await expect(page.locator(".tide-sun")).toHaveAttribute("data-light", "gold");
  await expect(page.locator(".tidePlan")).toContainText("Wedding ceremony");
  await page.locator(".tideDays button").first().click();
  await expect(page.locator(".tide-sun")).toHaveAttribute("data-light", "day");
  await expect(page.locator(".tidePlan")).toContainText("Mehendi & chai");
  await expect(page.locator(".tidePlan a")).toHaveAttribute("href", /Coconut/);
  const plan = page.waitForEvent("download");
  await page.getByText("Download itinerary").click();
  expect((await plan).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 3");
  await page.getByText("View larger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await cover.getByText("RSVP & help").click();
  await expect(page.locator(".tideReply")).toBeFocused();
  await page.getByLabel("Your name").fill("Nitya");
  await page.getByLabel("Guests including you").selectOption("3");
  await page.getByText("Preview RSVP").click();
  await expect(page.locator(".rgReplyDone")).toContainText("party of 3");
  await expect(page.locator(".rgReplyDone")).toContainText("No reply was sent");
  await expect(page.locator(".guestContacts")).toContainText("Diya");
  await page.locator(".tideReturn").click();
  await expect(page.locator(".tideDays button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
test("The beach invitation keeps names and guest actions available at each size", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(preview);
  const reader = page.locator(".tideScroll");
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
    await expect(page.locator(".tideCover strong")).toBeInViewport();
    await expect(page.locator(".tideDirect")).toBeInViewport();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".tide-shore canvas")).toBeHidden();
  await expect(page.locator(".tideStage .marginTrail")).toBeHidden();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(
    results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
});
test("Beach personalisation keeps Hindi, optional chapters, privacy and long names through reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/create/" + slug);
  await page.getByLabel("First partner’s name").fill("अदिति प्रियदर्शिनी शर्मा");
  await page
    .getByLabel("Second partner’s name")
    .fill("Ramachandrasubramanian Venkataraman");
  await page.getByRole("button", { name: /Date/ }).first().click();
  await page.getByLabel("Location on the cover").fill("Private Bay");
  await page.getByLabel("Welcome by the water").fill("आपका हार्दिक स्वागत है");
  await page.getByLabel("Closing words").fill("फिर मिलेंगे");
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
  await expect(page.locator(".tideStage")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".tideCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".tideNote")).toContainText("हार्दिक");
  await expect(page.locator(".tideClose")).toContainText("फिर मिलेंगे");
  await expect(page.locator(".tideBook")).not.toContainText("Private Bay");
  await expect(
    page.locator(
      ".tideStage audio,.tideAlbum,.tideStory,.tideReply,.tidePlan,.tideNote .countdown,.weekInner li",
    ),
  ).toHaveCount(0);
  expect(
    await page
      .locator(".tideScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("A guest can reveal the wedding week with a keyboard and save the correct civil date", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const design of catalogue.filter((d) => d.renderer !== "original")) {
    await page.goto("/preview/" + design.slug);
    if (design.renderer === "rain" || design.renderer === "lake")
      await page.getByRole("button", { name: "Tap to Open" }).press("Enter");
    if (design.renderer === "rain")
      await expect(page.locator(".rainGate")).toHaveCount(0);
    if (design.renderer === "sun") {
      await page.locator(".sunOpen").press("Enter");
      await expect(page.locator(".sunGate")).toHaveCount(0);
    }
    if (design.renderer === "cinema") {
      await page.locator(".cinOpen").press("Enter");
      await expect(page.locator(".cinGate")).toHaveCount(0);
    }
    if (design.renderer === "ocean") {
      await page.locator(".ocOpen").press("Enter");
      await expect(page.locator(".ocGate")).toHaveCount(0);
    }
    if (design.renderer === "wild") {
      await page.locator(".wiOpen").press("Enter");
      await expect(page.locator(".wiGate")).toHaveCount(0);
    }
    const view = page.locator(".weddingWeek"),
      data = sample(design);
    await view.locator("summary").press("Enter");
    await expect(view.locator(".weekInner")).toBeVisible();
    await expect(view.locator('[data-wedding="true"] b')).toHaveText(
      String(Number(data.date.slice(-2))),
    );
    await expect(view.locator(".weekInner")).toContainText(
      data.events[0].title,
    );
    await view.locator("summary").press("Space");
    await expect(view.locator(".weekInner")).toBeHidden();
    const file = page.waitForEvent("download");
    await view.getByRole("button", { name: "Save to calendar" }).click();
    expect((await file).suggestedFilename()).toBe(
      "Wedding-" + data.date.replaceAll("-", "") + ".ics",
    );
  }
});
test("Palace guests can tap the foil once or just read the date", async ({
  page,
}) => {
  await page.goto("/preview/palace-garden-original");
  const scope = page.frameLocator("iframe");
  await scope.getByRole("button", { name: /Open Aarav/ }).click();
  const scratch = scope.getByLabel(/Interactive scratch card/);
  await expect(scope.getByLabel("Wedding Date Reveal")).toContainText(
    "25 November",
  );
  await expect(scope.getByRole("dialog", { name: /Entrance/ })).toHaveCount(0);
  await scratch.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await scratch.click();
  await expect(scratch).toHaveAttribute("tabindex", "-1");
});
test("Beach product shortcuts and customer MP3 preview", async ({ page }) => {
  await page.goto("/templates/" + slug);
  for (const [name, selector] of [
    ["Events", ".tidePlan h2"],
    ["Story", ".tideStory h2"],
    ["Venue", ".tidePlan article:last-of-type"],
    ["RSVP", ".tideReply h2"],
  ]) {
    await page
      .getByRole("group", { name: "Explore invitation sections" })
      .getByRole("button", { name })
      .click();
    await expect(page.locator(selector)).toBeInViewport();
  }
  await page.goto("/create/" + slug);
  await page.getByRole("button", { name: /Style/i }).click();
  await page
    .locator('input[accept*="audio/mpeg"]')
    .setInputFiles("public/audio/two-banks.mp3");
  await expect(page.getByLabel("Soundtrack")).toHaveValue("upload");
  await page
    .locator(".guestTools")
    .getByRole("button", { name: "Play music" })
    .click();
  await expect
    .poll(() =>
      page
        .locator(".guestTools audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page
    .locator(".guestTools")
    .getByRole("button", { name: "Pause music" })
    .click();
  await expect(page.locator(".guestTools audio")).toHaveJSProperty(
    "paused",
    true,
  );
});
