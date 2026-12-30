import { test, expect } from "@playwright/test";
const slug = "a-sea-of-stars",
  url = "/preview/" + slug;
test("Ocean · Hindi, custom copy, private draft and disabled chapters", async ({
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

  await page.locator(".ocOpen").click();
  await expect(page.locator(".ocCover h1")).toContainText("प्रियदर्शिनी");
  await expect(page.locator(".ocClosing h2")).toHaveText("आपका इंतज़ार रहेगा");
  await expect(
    page.locator(
      ".ocStage audio,.ocStage .story,.ocStage .gallery,.ocRoute,.lkReply,.ocFamily,.ocStage .countdown",
    ),
  ).toHaveCount(0);
  await page.locator(".ocBoard").click();
  await expect(page.locator(".ocTiles")).toContainText("सितंबर");
  expect(
    await page
      .locator(".lkScroll")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
test("The dive starts on its own and the hidden date waits for the reader", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto(url);
  const gate = page.locator(".ocGate"),
    board = page.locator(".ocBoard");
  await expect(gate).toBeVisible();
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(175);
  await expect(page.locator(".lkScroll")).toHaveJSProperty("scrollTop", 0);
  await page.clock.fastForward(12500);
  await expect(page.locator(".ocStage")).toHaveAttribute("data-dive", "ready");
  await page.clock.fastForward(3000);
  await expect(page.locator(".ocStage")).toHaveAttribute(
    "data-dive",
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
  await expect(page.locator(".ocStage audio")).toHaveJSProperty("paused", true);
});
test("Pearl, swimming whales, music, moonlight, date, guests and return", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page.locator(".ocOpen").press("Enter");
  await expect(page.locator(".ocCover")).toBeFocused();
  // The silhouettes grow and rotate as they approach. Check the gap
  // between the two leading edges, independent of the tail positions.
  const gap = () =>
    page.locator(".ocPair").evaluate((pair) => {
      const west = pair.querySelector(".ocWest > div")!.getBoundingClientRect();
      const east = pair.querySelector(".ocEast > div")!.getBoundingClientRect();
      return east.left - west.right;
    });
  expect(await gap()).toBeGreaterThan(60);
  await expect.poll(gap).toBeLessThan(10);
  await expect(page.locator(".ocStars")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Play music" }).click();
  await expect
    .poll(() =>
      page
        .locator(".ocStage audio")
        .evaluate((a: HTMLAudioElement) => a.currentTime),
    )
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause music" }).click();
  await page.locator(".ocBoard").click();
  await expect(page.locator(".ocTiles")).toContainText("February");
  await expect
    .poll(() =>
      page.locator(".ocPool").evaluate((pool) => {
        const area = pool.getBoundingClientRect();
        return [...pool.querySelectorAll("svg")].every((fish) => {
          const bounds = fish.getBoundingClientRect();
          return bounds.right <= area.left || bounds.left >= area.right;
        });
      }),
    )
    .toBe(true);
  await page.locator(".ocLinks").getByText("View schedule").click();
  await page.locator("summary").filter({ hasText: "Sangeet" }).click();
  await expect(page.locator(".ocRoute")).toHaveAttribute(
    "data-evening",
    "true",
  );
  await expect(
    page.locator(".schedule article").nth(1).locator("a"),
  ).toHaveAttribute("href", /Lantern/);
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
  await page.locator(".ocClosing button").click();
  await expect(page.locator(".ocOpen")).toBeFocused();
  await page.locator(".ocDirect").click();
  await expect(page.locator(".schedule")).toBeFocused();
});
test("Reduced motion and responsive titles", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.locator(".ocOpen").click();
  await expect(page.locator(".ocWest > div")).toHaveCSS(
    "animation-name",
    "none",
  );
  for (const width of [360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const button = (await page.locator(".ocLinks").boundingBox())!,
      whale = (await page.locator(".ocWest > div").boundingBox())!;
    const scene = (await page.locator(".ocCover").boundingBox())!;
    expect(scene.height).toBeLessThan(scene.width * 2.2);
    expect(whale.y).toBeGreaterThan(button.y + button.height);
    expect(
      await page
        .locator(".lkScroll")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});

test("Part the shoal in landscape without a second tap", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(url);
  await expect(page.locator(".ocPrompt")).toBeInViewport();
  await page.locator(".ocOpen").click();
  await expect(page.locator(".ocGate")).toHaveCount(0);
  await expect(page.locator(".ocPair")).toBeInViewport({ ratio: 0.8 });
  await expect(page.locator(".ocLinks")).toBeInViewport();
  const shoal = page.locator(".ocBoard");
  await shoal.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await shoal.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + 55, y + height / 2, { steps: 8 });
  await expect(page.locator(".ocTiles")).toContainText("February");
  await page.mouse.up();
});
