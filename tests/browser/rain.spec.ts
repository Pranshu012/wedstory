import { expect, test } from "@playwright/test";
const url = "/preview/the-first-rain";
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
test("Rain locks the reader, opens after 15 seconds and reveals the locket only after 10 visible seconds", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto(url);
  const gate = page.locator(".rainGate"),
    reader = page.locator(".lkScroll"),
    date = page.locator(".rainDate");
  await expect(gate).toBeVisible();
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(150);
  await expect(reader).toHaveJSProperty("scrollTop", 0);
  await page.clock.fastForward(13000);
  await expect(gate).toHaveAttribute("data-opening", "false");
  await page.clock.fastForward(2300);
  await expect(gate).toHaveAttribute("data-opening", "true");
  // The release is still travelling at the previous cut.
  await page.clock.fastForward(2000);
  await expect(gate).toHaveCount(1);
  await expect(page.locator(".lkScroll")).toHaveJSProperty("inert", true);
  await page.clock.fastForward(1600);
  await expect(gate).toHaveCount(0);
  await page.clock.fastForward(12000);
  await expect(date).toHaveAttribute("aria-expanded", "false");
  await date.scrollIntoViewIfNeeded();
  await page.waitForTimeout(160);
  await page.clock.fastForward(8800);
  await expect(date).toHaveAttribute("aria-expanded", "false");
  await page.clock.fastForward(1400);
  await expect(date).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".rainStage audio")).toHaveJSProperty(
    "paused",
    true,
  );
});
test("Rain manual entry, date, programme, guest reply, replay and direct route", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.locator(".rainOpen").tap();
  await expect(page.locator(".lkCover")).toBeFocused();
  await page.locator(".rainDate").tap();
  await expect(page.locator(".rainDate")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const dl = page.waitForEvent("download");
  await page.locator(".rainSave").click();
  expect((await dl).suggestedFilename()).toBe("wedding-programme.jpg");
  await page.getByLabel("Your name").fill("Mina");
  await page.getByRole("button", { name: "Preview RSVP" }).click();
  await expect(page.locator(".rsvp")).toContainText("Mina");
  await page.locator(".rainEnd button").click();
  await page.locator(".rainDirect").click();
  await expect(page.locator(".schedule")).toBeFocused();
});

test("Rain carries the opening into the reader and respects reduced motion", async ({
  page,
}) => {
  await page.goto(url);
  await page.locator(".rainOpen").tap();
  await expect(page.locator(".rainInlay").first()).toHaveCSS(
    "animation-name",
    "rainTrace",
  );
  await expect(page.locator(".rainGate")).toHaveCount(0);
  await expect(page.locator(".rainWater img")).toHaveCSS(
    "animation-name",
    "rainApproach",
  );
  for (const [selector, effect] of [
    [".rainSilk g", "rainSpread"],
    [".rainLamp", "rainKindle"],
  ]) {
    const item = page.locator(selector);
    await item.scrollIntoViewIfNeeded();
    await expect(item).toHaveCSS("animation-name", new RegExp(effect));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(item).toHaveCSS("animation-name", "none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("The rain arrives before the parasol unfolds over the couple", async ({
  page,
}) => {
  await page.goto(url);
  await page.locator(".rainOpen").tap();
  const scene = page.locator(".rainScene");
  // Count red silk above the turban rather than just checking a CSS trigger.
  const redPixels = () =>
    scene.evaluate((canvas: HTMLCanvasElement) => {
      const pixels = canvas
        .getContext("2d")!
        .getImageData(250, 975, 360, 115).data;
      let red = 0;
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i] > 125 && pixels[i + 1] < 85 && pixels[i + 2] < 60) red++;
      return red;
    });
  await expect(scene).toHaveAttribute("data-scene", "shower");
  expect(await redPixels()).toBeLessThan(500);
  await expect(scene).toHaveAttribute("data-scene", "raising");
  await expect(scene).toHaveAttribute("data-scene", "shelter");
  expect(await redPixels()).toBeGreaterThan(13000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(scene).not.toHaveAttribute("data-scene", /./);
  await expect(page.locator(".rainWater img")).toBeVisible();
});

test("The opening and the lake stay centred in one reading column across viewports", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    const gate = page.locator(".rainGate");
    await expect(gate.locator("image").first()).toHaveAttribute(
      "href",
      /rain-(wide|square|cover).webp/,
    );
    const area = (await gate.boundingBox())!;
    await page.locator(".rainOpen").click();
    const cover = (await page.locator(".rainVista").boundingBox())!;
    const journal = (await page.locator(".lkJournal").boundingBox())!;
    expect(cover.x + cover.width / 2).toBeCloseTo(area.x + area.width / 2, 0);
    expect(journal.y).toBeGreaterThanOrEqual(cover.y + cover.height - 1);
    expect(
      await page
        .locator(".lkScroll")
        .evaluate((e) => e.scrollWidth - e.clientWidth),
    ).toBeLessThanOrEqual(1);
    if (width >= 768) expect(cover.height).toBeLessThanOrEqual(area.height + 2);
  }
});
