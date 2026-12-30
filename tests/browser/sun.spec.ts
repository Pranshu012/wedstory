import { test, expect } from "@playwright/test";
const slug = "up-before-the-sun",
  url = "/preview/" + slug;
test("Sun · Hindi, custom copy, private draft and disabled chapters", async ({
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

  await page.locator(".sunOpen").click();
  await expect(page.locator(".sunCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".sunClosing h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".sunStage audio,.sunStage .story,.sunStage .gallery,.sunRoute,.lkReply,.sunFamily,.sunStage .countdown",
    ),
  ).toHaveCount(0);
  await page.locator(".sunBoard").click();
  await expect(page.locator(".sunTiles")).toContainText("सितंबर");
  expect(
    await page
      .locator(".lkScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("The sky opens on its own and the hidden date waits for the reader", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto(url);
  const gate = page.locator(".sunGate"),
    board = page.locator(".sunBoard");
  await expect(gate).toBeVisible();
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(175);
  await expect(page.locator(".lkScroll")).toHaveJSProperty("scrollTop", 0);
  await page.clock.fastForward(12500);
  await expect(page.locator(".sunStage")).toHaveAttribute(
    "data-light",
    "night",
  );
  await page.clock.fastForward(3000);
  await expect(page.locator(".sunStage")).toHaveAttribute("data-light", "turn");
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
  await expect(page.locator(".sunStage audio")).toHaveJSProperty(
    "paused",
    true,
  );
});
test("Dial, ascent, music, skyline, date, guests and return", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page.locator(".sunOpen").press("Enter");
  await expect(page.locator(".sunCover")).toBeFocused();
  const balloon = page.locator(".sunBalloon");
  const start = (await balloon.boundingBox())!;
  await expect
    .poll(async () => (await balloon.boundingBox())!.y)
    .toBeLessThan(start.y - 60);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".sunStage audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.locator(".sunBoard").click();
  await expect(page.locator(".sunTiles")).toContainText("February");
  await page.locator(".sunLinks").getByText("View schedule").click();
  await page.locator("summary").filter({ hasText: "Sangeet" }).click();
  await expect(page.locator(".sunRoute")).toHaveAttribute(
    "data-evening",
    "true",
  );
  await expect(
    page.locator(".schedule article").nth(1).locator("a"),
  ).toHaveAttribute("href", /Mirror/);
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
  await page.locator(".sunClosing button").click();
  await expect(page.locator(".sunOpen")).toBeFocused();
  await page.locator(".sunDirect").click();
  await expect(page.locator(".schedule")).toBeFocused();
});
test("Reduced motion and responsive landing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.locator(".sunOpen").click();
  await expect(page.locator(".sunBalloon")).toHaveCSS("animation-name", "none");
  for (const width of [360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const button = (await page.locator(".sunLinks").boundingBox())!,
      balloon = (await page.locator(".sunBalloon").boundingBox())!;
    expect(balloon.y).toBeGreaterThan(button.y + button.height);
    expect(
      await page
        .locator(".lkScroll")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});

test("A turn of the rim opens the dial in landscape", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(url);
  const dial = page.locator(".sunDial");
  const { x, y, width: w } = (await dial.boundingBox())!;
  await page.mouse.move(x + w / 2, y + w * 0.12);
  await page.mouse.down();
  await page.mouse.move(x + w * 0.9, y + w * 0.48, { steps: 8 });
  expect(
    await dial.evaluate((e) => parseFloat((e as HTMLElement).style.rotate)),
  ).toBeGreaterThan(1);
  await page.mouse.up();
  await expect(page.locator(".sunGate")).toHaveCount(0);
  await expect(page.locator(".sunBalloon")).toBeInViewport();
  await expect(page.locator(".sunLinks")).toBeInViewport();
});
