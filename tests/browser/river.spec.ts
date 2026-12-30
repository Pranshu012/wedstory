import { expect, test } from "@playwright/test";
const slug = "the-river-in-the-hem";

test("The cinematic invitations are selectable, with working miniature tours", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 360, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/templates?style=Cinematic");
  await page.getByRole("button", { name: "More invitations" }).click();
  await expect(page.locator(".productCard h3")).toHaveText([
    "Palace Garden Original",
    "The River in the Hem",
    "The Two O’Clock Roofs",
    "Two Keys on Cloth",
    "The Window Seat",
    "Where the Tide Meets Us",
    "The Ivory Ascent",
    "The Jasmine Swing",
    "The Moonlit Baraat",
    "One More Round",
    "After the Bells",
    "A Postcard from Kashmir",
    "The First Rain",
    "Up Before the Sun",
    "The Sunday Show",
    "A Sea of Stars",
    "Wild at Heart",
  ]);
  await page
    .getByRole("button", { name: "Quick view of The River in the Hem" })
    .click();
  await expect(page.locator(".rvShawl")).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .getByRole("link", { name: "The River in the Hem", exact: true })
    .click();
  for (const [name, selector] of [
    ["Events", ".rvProgramme h2"],
    ["Story", ".rvStage .story h2"],
    ["Venue", ".rvProgramme article:last-of-type"],
    ["RSVP", ".rvLetter h2"],
  ]) {
    await page
      .getByRole("group", { name: "Explore invitation sections" })
      .getByRole("button", { name })
      .click();
    await expect(page.locator(selector)).toBeInViewport();
  }
  await page.getByLabel("Desktop preview").click();
  await expect
    .poll(() => page.locator(".rvStage").evaluate((e) => e.clientWidth))
    .toBe(1280);
  await page.getByLabel("Mobile preview").click();
  await expect
    .poll(() => page.locator(".rvStage").evaluate((e) => e.clientWidth))
    .toBe(390);
  expect(errors).toEqual([]);
});

test("Guests can light the river, meet families, get directions, turn prints and preview both replies", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/preview/" + slug);
  const reader = page.locator(".rvScroll"),
    bar = page.locator(".rvBar");
  const next = page.locator(".rvNext");
  await expect(page.locator(".guestTools audio")).toHaveJSProperty(
    "paused",
    true,
  );
  await page.getByRole("button", { name: "Play music" }).click();
  await expect(page.getByRole("button", { name: "Pause music" })).toBeVisible();
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.getByText("Open invitation", { exact: true }).click();
  await expect(next).toContainText("Meet the couple");
  await page.getByText("Light a diya").click();
  await expect
    .poll(() =>
      page
        .locator(".rvWater")
        .evaluate((e) =>
          Number(getComputedStyle(e).getPropertyValue("--night")),
        ),
    )
    .toBeGreaterThan(0.9);
  await page.getByText("Show daylight").click();
  await next.click();
  await expect(next).toContainText("Events");
  await page.getByRole("button", { name: "Arjun", exact: true }).click();
  await expect(page.locator(".rvVoices")).toContainText("Uma & Ravi");
  await bar.getByText("Events & maps").click();
  await expect(next).toContainText("Pheras");
  await next.click();
  await expect(next).toContainText("Dinner");
  await reader.getByText("Pheras", { exact: true }).click();
  await expect(reader.locator("article").nth(1).locator("p")).toBeVisible();
  await expect(
    reader.getByRole("link", { name: "Directions to River Pavilion" }),
  ).toHaveAttribute("href", /^https:\/\/www.google.com\/maps/);
  const download = page.waitForEvent("download");
  await page.getByText("Download itinerary").click();
  expect((await download).suggestedFilename()).toBe("Wedding-itinerary.txt");
  await bar.getByText("Menu").click();
  const menu = page.getByRole("dialog");
  await menu.getByText("Pause motion").click();
  await menu.getByText("Photographs").click();
  await page.getByLabel("Next photo", { exact: true }).click();
  await page.locator(".rvAlbum").getByText("View larger").click();
  await expect(menu.locator("img")).toHaveAttribute("alt", "Memory 2 of 3");
  await menu.getByLabel("Next photo").click();
  await expect(menu.locator("img")).toHaveAttribute("alt", "Memory 3 of 3");
  await page.keyboard.press("Escape");
  await next.click();
  await expect(page.locator(".rvLetter")).toBeInViewport();
  await page.getByLabel("Your name").fill("Sam");
  await page.getByLabel("Guests including you").selectOption("3");
  await page.getByText("Preview RSVP").click();
  await expect(page.getByRole("status")).toContainText("party of 3");
  await page.getByText("Edit reply").click();
  await page.getByText("Can’t attend", { exact: true }).click();
  await expect(reader.locator("select")).toHaveCount(0);
  await page.getByText("Preview RSVP").click();
  await expect(page.getByRole("status")).toContainText("can’t attend");
  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("");
});

test("River resizes, saves long names and honours editor switches and a Jain blessing", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/preview/" + slug);
  await expect(page.locator(".rvShawl")).toBeVisible();
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [430, 920],
    [768, 1024],
    [1024, 768],
    [1440, 920],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".rvUnfold button").first()).toBeInViewport({
      ratio: 0.98,
    });
    expect(
      await page
        .locator(".rvScroll")
        .evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBe(0);
  }
  await page.setViewportSize({ width: 1440, height: 920 });
  await page.goto("/create/" + slug);
  const name = "Ananya Chandrashekhar Rajagopalan";
  await page.getByLabel("First partner’s name").fill(name);
  await page.getByLabel("Second partner’s name").fill("अभिषेक");
  const advance = () =>
    page.getByRole("button", { name: "Next", exact: true }).click();
  await advance();
  await page.getByRole("button", { name: "Jain", exact: true }).click();
  await expect(page.locator(".rvPrayer")).toContainText("आदिनाथाय");
  await advance();
  await advance();
  await page.getByRole("button", { name: "Use initials instead" }).click();
  await expect(page.locator(".rvArch")).toHaveCount(0);
  await advance();
  for (const option of [
    "Love story",
    "Countdown",
    "Photo gallery",
    "RSVP demo",
  ])
    await page.getByLabel(option, { exact: true }).uncheck();
  await expect(
    page.locator(
      ".rvStage .story,.rvStage .rsvp,.rvStage .rvAlbum,.rvStage .countdown",
    ),
  ).toHaveCount(0);
  await expect(page.getByText(/Autosaved/).first()).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("First partner’s name")).toHaveValue(name);
  await expect(page.locator(".rvCover h1")).toContainText("अभिषेक");
  await expect(page.locator(".rvScroll .rsvp,.rvScroll .gallery")).toHaveCount(
    0,
  );
  expect(
    await page
      .locator(".rvScroll")
      .evaluate((e) => e.scrollWidth - e.clientWidth),
  ).toBe(0);
});
