import { test, expect } from "@playwright/test";
const slug = "wild-at-heart",
  url = "/preview/" + slug;
test("Wild · Hindi, custom copy, private draft and disabled chapters", async ({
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

  await page.locator(".wiOpen").click();
  await expect(page.locator(".wiCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".wiEnd h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".wiStage audio,.wiStage .story,.wiStage .gallery,.wiPlan,.lkReply,.wiFamily,.wiStage .countdown",
    ),
  ).toHaveCount(0);
  await page.locator(".wiStamp").click();
  await expect(page.locator(".wiInk")).toContainText("सितंबर");
  expect(
    await page
      .locator(".lkScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("The zipper starts on its own and the hidden date waits for the reader", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.clock.install();
  await page.goto(url);
  const gate = page.locator(".wiGate"),
    board = page.locator(".wiStamp");
  await expect(gate).toBeVisible();
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(175);
  await expect(page.locator(".lkScroll")).toHaveJSProperty("scrollTop", 0);
  await page.clock.fastForward(12500);
  await expect(page.locator(".wiStage")).toHaveAttribute("data-phase", "ready");
  await page.clock.fastForward(3000);
  await expect(page.locator(".wiStage")).toHaveAttribute(
    "data-phase",
    "rolling",
  );
  // The release is still travelling at the previous cut.
  await page.clock.fastForward(2000);
  await expect(gate).toHaveCount(1);
  await expect(page.locator(".lkScroll")).toHaveJSProperty("inert", true);
  await page.clock.fastForward(1800);
  await expect(gate).toHaveCount(0);
  await page.clock.fastForward(11200);
  await expect(board).toHaveAttribute("aria-expanded", "false");
  await board.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.clock.fastForward(10500);
  await expect(board).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".wiStage audio")).toHaveJSProperty("paused", true);
});
test("A butterfly visits, the stamp leaves a date and dusk settles on the camp", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page
    .getByRole("button", {
      name: /Wedding invitation.*Leela.*Kabir.*Tap to unzip/i,
    })
    .press("Enter");
  await expect(page.locator(".wiCover")).toBeFocused();
  const gap = () =>
    page.locator(".wiDawn").evaluate((el) => {
      const box = el.getBoundingClientRect(),
        fly = el.querySelector(".wiFly")!.getBoundingClientRect();
      return (
        Math.abs(fly.x + fly.width * 0.5 - box.x - box.width * 0.694) +
        Math.abs(fly.bottom - box.y - box.height * 0.503)
      );
    });
  expect(await gap()).toBeGreaterThan(45);
  await expect.poll(gap).toBeLessThan(20);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".wiStage audio")
        .evaluate((e: HTMLAudioElement) => e.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  const stamp = page.locator(".wiStamp");
  await expect(stamp).toHaveAttribute("aria-expanded", "false");
  await stamp.press("Enter");
  await expect(stamp.locator(".wiInk")).toHaveCSS("opacity", "1");
  await expect(stamp).toContainText("17 February 2030");
  const calendar = page.waitForEvent("download");
  await page.locator(".weekSave").click();
  expect((await calendar).suggestedFilename()).toBe("Wedding-20300217.ics");
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 3");
  await page.locator("summary").filter({ hasText: "Sangeet" }).click();
  await expect(page.locator(".wiCamp img").last()).toHaveCSS("opacity", "1");
  await expect(
    page.locator(".schedule article").nth(1).locator("a"),
  ).toHaveAttribute("href", /Lantern/);
  await page.locator(".lkDays button").last().click();
  await expect(page.locator(".schedule article")).toHaveCount(2);
  await expect(page.locator(".wiPlan")).toHaveAttribute("data-night", "false");
  const file = page.waitForEvent("download");
  await page.locator(".rainSave").click();
  expect((await file).suggestedFilename()).toBe("wedding-programme.jpg");
  await page.getByLabel("Your name").fill("Ria");
  await page.getByRole("button", { name: "Preview RSVP" }).click();
  await expect(page.locator(".rsvp")).toContainText("Ria");
  await page.locator(".wiEnd button").click();
  await expect(page.locator(".wiOpen")).toBeFocused();
  await page.locator(".wiDirect").click();
  await expect(page.locator(".schedule")).toBeFocused();
});
test("Wild · responsive title and immediate reduced-motion path", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  for (const width of [360, 390, 430, 768, 1024, 1440, 844]) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 800 });
    await expect(page.locator(".wiPrompt")).toBeInViewport();
    await page.locator(".wiOpen").click();
    await expect(page.locator(".wiFly")).toHaveCSS("animation-name", "none");
    const { scrollWidth, clientWidth } = await page
      .locator(".lkScroll")
      .evaluate((e) => ({
        scrollWidth: e.scrollWidth,
        clientWidth: e.clientWidth,
      }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    await expect(page.locator(".wiFly")).toBeInViewport();
    await expect(page.locator(".wiCover time")).toBeInViewport();
    await page.locator(".wiEnd button").click();
  }
});
test("Wild · phone tour opens each chosen chapter", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/templates/" + slug);
  await expect(page.locator(".wiOpen")).toBeVisible();
  for (const [label, selector] of [
    ["Events", ".schedule"],
    ["Story", ".story"],
    ["Venue", ".schedule article:last-of-type"],
    ["RSVP", ".rsvp"],
    ["Cover", ".wiOpen"],
  ]) {
    await page
      .locator(".tourOptions")
      .getByRole("button", { name: label, exact: true })
      .click();
    await expect(page.locator(".screen " + selector).first()).toBeInViewport();
  }
});
