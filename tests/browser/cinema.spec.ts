import { test, expect } from "@playwright/test";
const slug = "the-sunday-show",
  url = "/preview/" + slug;
test("Cinema · Hindi, custom copy, private draft and disabled chapters", async ({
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

  await page.locator(".cinOpen").click();
  await expect(page.locator(".cinCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".cinClosing h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".cinStage audio,.cinStage .story,.cinStage .gallery,.cinRoute,.lkReply,.cinFamily,.cinStage .countdown",
    ),
  ).toHaveCount(0);
  await page.locator(".cinBoard").click();
  await expect(page.locator(".cinTiles")).toContainText("सितंबर");
  expect(
    await page
      .locator(".lkScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("The film starts on its own and the hidden date waits for the reader", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto(url);
  const gate = page.locator(".cinGate"),
    board = page.locator(".cinBoard");
  await expect(gate).toBeVisible();
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(175);
  await expect(page.locator(".lkScroll")).toHaveJSProperty("scrollTop", 0);
  await page.clock.fastForward(12500);
  await expect(page.locator(".cinStage")).toHaveAttribute("data-film", "ready");
  await page.clock.fastForward(3000);
  await expect(page.locator(".cinStage")).toHaveAttribute(
    "data-film",
    "rolling",
  );
  // The release is still travelling at the previous cut.
  await page.clock.fastForward(2000);
  await expect(gate).toHaveCount(1);
  await expect(page.locator(".lkScroll")).toHaveJSProperty("inert", true);
  await page.clock.fastForward(1600);
  await expect(gate).toHaveCount(0);
  await page.clock.fastForward(11200);
  await expect(board).toHaveAttribute("aria-expanded", "false");
  await board.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.clock.fastForward(10500);
  await expect(board).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".cinStage audio")).toHaveJSProperty(
    "paused",
    true,
  );
});
test("Clapperboard, drive, music, tickets, date, guests and return", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page.locator(".cinOpen").press("Enter");
  await expect(page.locator(".cinCover")).toBeFocused();
  const car = page.locator(".cinCar");
  const start = (await car.boundingBox())!;
  await expect
    .poll(async () => (await car.boundingBox())!.x)
    .toBeGreaterThan(start.x + 60);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".cinStage audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.locator(".cinBoard").click();
  await expect(page.locator(".cinTiles")).toContainText("December");
  await page.locator(".cinLinks").getByText("View schedule").click();
  await page.locator("summary").filter({ hasText: "Sangeet" }).click();
  await expect(page.locator(".cinRoute")).toHaveAttribute(
    "data-evening",
    "true",
  );
  await expect(
    page.locator(".schedule article").nth(1).locator("a"),
  ).toHaveAttribute("href", /Marigold/);
  await page.locator(".lkDays button").last().click();
  await expect(page.locator(".schedule article")).toHaveCount(2);
  const file = page.waitForEvent("download");
  await page.locator(".rainSave").click();
  expect((await file).suggestedFilename()).toBe("wedding-programme.jpg");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 2");
  await page.getByLabel("Your name").fill("Kiran");
  await page.getByRole("button", { name: "Preview RSVP" }).click();
  await expect(page.locator(".rsvp")).toContainText("Kiran");
  await page.locator(".cinClosing button").click();
  await expect(page.locator(".cinOpen")).toBeFocused();
  await page.locator(".cinDirect").click();
  await expect(page.locator(".schedule")).toBeFocused();
});
test("Reduced motion and responsive titles", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.locator(".cinOpen").click();
  await expect(page.locator(".cinCar")).toHaveCSS("animation-name", "none");
  for (const width of [360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const button = (await page.locator(".cinLinks").boundingBox())!,
      car = (await page.locator(".cinCar").boundingBox())!;
    const scene = (await page.locator(".cinCover").boundingBox())!;
    expect(scene.height).toBeLessThan(scene.width * 2.2);
    expect(
      (await page.locator(".cinWheel img").first().boundingBox())!.width,
    ).toBeCloseTo(car.width, 0);
    expect(car.y).toBeGreaterThan(button.y + button.height);
    expect(
      await page
        .locator(".lkScroll")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});

test("Landscape slate and pull cord", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(url);
  await expect(page.locator(".cinPrompt")).toBeInViewport();
  await page.locator(".cinOpen").click();
  await expect(page.locator(".cinGate")).toHaveCount(0);
  await expect(page.locator(".cinCar")).toBeInViewport({
    ratio: 0.8,
    timeout: 6000,
  });
  await expect(page.locator(".cinLinks")).toBeInViewport();
  const cord = page.locator(".cinCord");
  await cord.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await cord.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height * 0.7);
  await page.mouse.down();
  await page.mouse.move(x + width / 2, y + height * 0.7 + 45, { steps: 6 });
  await expect(page.locator(".cinTiles")).toContainText("December");
  await page.mouse.up();
});
