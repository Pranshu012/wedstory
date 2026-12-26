import { test, expect } from "@playwright/test";
const slug = "the-two-oclock-roofs";
test("Roof signal, music, invitations, three terraces, album, RSVP and city lights", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 390, height: 844 });
  page.setDefaultTimeout(8000);
  await page.goto("/templates/" + slug);
  const tour = page.getByRole("group", { name: "Explore invitation sections" });
  await tour.getByRole("button", { name: "Venue" }).click();
  await expect(page.locator(".rtDetails")).toContainText("Johari Bazaar");
  await tour.getByRole("button", { name: "RSVP" }).click();
  await expect(page.locator(".rvLetter")).toBeInViewport();
  await page
    .getByRole("link", { name: "Live preview", exact: true })
    .first()
    .click();
  const bar = page.locator(".rtBar"),
    reader = page.locator(".rtScroll");
  await expect(page.locator(".guestTools audio")).toHaveJSProperty(
    "paused",
    true,
  );
  await page
    .locator(".guestTools")
    .getByRole("button", { name: "Play music" })
    .click();
  await expect(page.getByRole("button", { name: "Pause music" })).toBeVisible();
  await reader.getByText("Light the rooftops").click();
  await expect(reader.getByText(/He always came/)).toBeVisible();
  await reader.getByText("Open invitation").click();
  await expect(reader.locator(".rtLetter")).toBeInViewport();
  await reader.getByText("Next · Meet the couple").click();
  await reader.getByRole("button", { name: "Kabir", exact: true }).click();
  await expect(reader.locator(".rtCouple")).toContainText("Veena");
  await bar.getByText("Events & maps").click();
  for (const [title, area] of [
    ["Haldi", "Kishanpole"],
    ["Sangeet", "Chaura"],
    ["Wedding", "Johari"],
  ]) {
    await reader.getByRole("button", { name: title, exact: true }).click();
    await expect(reader.getByText("Get directions")).toHaveAttribute(
      "href",
      new RegExp(area),
    );
  }
  await reader.locator("summary").click();
  const file = page.waitForEvent("download");
  await reader.getByText("Download itinerary").click();
  expect((await file).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await page.getByRole("button", { name: "Pause music" }).click();
  await bar.getByText("Menu").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Pause motion").click();
  await dialog.getByText("Photographs").click();
  await reader.getByLabel("Next photo", { exact: true }).click();
  await reader.getByText("View larger").click();
  await expect(dialog.locator("img")).toHaveAttribute("alt", "Memory 2 of 3");
  await page.keyboard.press("Escape");
  await reader.getByText("Next · RSVP").click();
  await page.getByLabel("Your name").fill("Demo");
  await page.getByLabel("Guests including you").selectOption("3");
  await page.getByText("Preview RSVP").click();
  await expect(page.getByRole("status")).toContainText("party of 3");
  await page.getByText("Edit reply").click();
  await page.getByText("Can’t attend", { exact: true }).click();
  await page.getByText("Preview RSVP").click();
  await expect(page.getByRole("status")).toContainText("No reply was sent");
  await reader.getByText("Next · Guest help").click();
  await reader.getByText("Next · Wedding wish").click();
  await reader.getByText("Light up Jaipur").click();
  await expect(reader.getByText(/You lit up/)).toBeInViewport();
  await reader.getByText("Back to the beginning").click();
  await expect(reader.getByText("Light the rooftops")).toBeInViewport();
  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("");
  expect(errors).toEqual([]);
});
test("Roof viewport fit, reduced motion, editor audio, optional content and reopened local draft", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/preview/" + slug);
  await expect(page.locator(".rtStill")).toBeVisible();
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1440, 920],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await page
        .locator(".rtScroll")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBe(0);
    await expect(page.getByText("Light the rooftops")).toBeInViewport({
      ratio: 0.95,
    });
  }
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/create/" + slug);
  const next = () =>
    page.getByRole("button", { name: "Next", exact: true }).click();
  await page
    .getByLabel("First partner’s name")
    .fill("Ananya Chandrashekhar Rajagopalan");
  await page.getByLabel("Second partner’s name").fill("अभिषेक");
  await next();
  await page.getByLabel("Wedding city").fill("Bhopal");
  await page.getByRole("button", { name: "Jain", exact: true }).click();
  await expect(page.locator(".rtBlessing")).toContainText("आदिनाथाय");
  await next();
  await next();
  await page.getByText("Use initials instead").click();
  await next();
  await page
    .locator('input[accept*="audio/mpeg"]')
    .setInputFiles("public/audio/two-banks.mp3");
  await expect(page.getByLabel("Soundtrack")).toHaveValue("upload");
  await page.getByLabel("Start in seconds").fill("2");
  await page.getByLabel("End in seconds").fill("5");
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
    .toBeGreaterThan(2);
  await page.getByLabel("Soundtrack").selectOption("none");
  for (const name of [
    "Countdown",
    "Photo gallery",
    "Love story",
    "RSVP demo",
    "Family introductions",
    "Addresses and directions",
    "Ceremony timeline",
  ])
    await page.getByLabel(name, { exact: true }).uncheck();
  await expect(page.getByText(/Autosaved/).first()).toBeVisible();
  await page.reload();
  await expect(page.locator(".rtScene h1")).toContainText("अभिषेक");
  await expect(page.locator(".rtDate")).toContainText("Bhopal");
  await expect(
    page.locator(
      ".rtScroll .schedule,.rtScroll .rvAlbum,.rtScroll .rsvp,.rtScroll .story,.rtScroll .rtPortrait,.rtScroll .countdown,.guestTools audio",
    ),
  ).toHaveCount(0);
  await expect(page.locator(".rtMonogram")).toBeVisible();
});
