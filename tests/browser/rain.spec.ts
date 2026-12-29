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
  await page.clock.fastForward(1900);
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
