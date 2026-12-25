import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const shots = process.env.SCREENSHOTS;

test("Two Keys on Cloth journey: register reveal, voices, day stamps, album, RSVP and colophon", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/preview/two-keys-on-cloth");

  await expect(
    page.locator(".rgCover").getByRole("heading", { name: /Devika Nair/i }),
  ).toBeVisible();
  const open = page.getByRole("button", { name: "Open invitation" });
  await expect(open).toBeInViewport();
  const audio = page.locator(".rgStage audio");
  await expect(audio).toHaveJSProperty("paused", true);
  await page.getByRole("button", { name: "Play music" }).click();
  await expect(page.getByRole("button", { name: "Pause music" })).toBeVisible();
  await page.getByRole("button", { name: "Pause music" }).click();
  if (shots) {
    mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: resolve(shots, "register-cover-390.png") });
  }

  // Immediate bypass check from cover to events & maps works before opening
  await page
    .locator(".rgCover")
    .getByRole("button", { name: /Events & maps/i })
    .click();
  await expect(
    page.getByRole("heading", { name: "Every day leaves a mark" }),
  ).toBeInViewport();

  // Back to cover and open in a single action
  await page.getByRole("button", { name: /Back to cover/i }).click();
  await expect(
    page.getByRole("button", { name: /Open invitation/i }),
  ).toBeVisible();

  await open.click();
  await expect(page.locator(".rgInvite h2")).toBeInViewport();
  // Stamp the date and verify the optional calendar reminder
  await page.getByRole("button", { name: /Stamp the date/i }).click();
  await expect(page.getByText("Wedding date · Stamped")).toBeVisible();

  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: /Save to calendar/ }).click();
  expect((await saving).suggestedFilename()).toBe("Wedding-20290218.ics");
  // Toggle between Devika and Rohan voices
  await page.getByRole("button", { name: /Rohan · Madder/i }).click();
  await expect(page.getByText(/Asha & Milind Kulkarni/)).toBeVisible();
  if (shots) {
    await page.screenshot({ path: resolve(shots, "register-arrival-390.png") });
  }

  // Day-register rail switching highlights the chosen day
  const rail = page.locator(".rgStampRail");
  await rail.getByRole("button", { name: /17 Feb/ }).click();
  await expect(rail.getByRole("button", { name: /17 Feb/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".rgEventRow.active")).toContainText(
    "Evening Music & Dinner",
  );
  await expect(
    page
      .locator(".rgEventRow.active")
      .getByRole("link", { name: /Get directions/i }),
  ).toHaveAttribute("href", /^https:\/\//);
  if (shots) {
    await page.screenshot({ path: resolve(shots, "register-events-390.png") });
  }

  await page.getByRole("button", { name: "Print our initials" }).click();
  await expect(page.locator(".rgMonogram")).toHaveText("D · R");

  // Proof-strip album navigation and modal focus recovery
  await page.locator(".rgAlbum").scrollIntoViewIfNeeded();
  await page
    .locator(".rgAlbum")
    .getByRole("button", { name: "Next photo" })
    .click();
  await expect(page.locator(".rgCount")).toHaveText("2 / 3");
  await page
    .locator(".rgAlbum")
    .getByRole("button", { name: /View larger/i })
    .click();
  await expect(page.getByRole("dialog", { name: "Photographs" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Photographs" })).toBeHidden();

  // RSVP accept & decline demo previews stay client-only
  const rsvp = page.locator(".rgReply");
  await rsvp.scrollIntoViewIfNeeded();
  await rsvp.getByLabel("Your name").fill("Ananya Rao");
  await rsvp.getByRole("button", { name: "Preview RSVP" }).click();
  await expect(rsvp.getByRole("status")).toContainText("Thank you, Ananya Rao");
  await expect(rsvp.getByRole("status")).toContainText("No reply was sent");
  await rsvp.getByRole("button", { name: "Edit reply" }).click();
  await rsvp.getByRole("button", { name: "Can’t attend" }).click();
  await rsvp.getByLabel("Your name").fill("Ananya Rao");
  await rsvp.getByRole("button", { name: "Preview RSVP" }).click();
  await expect(rsvp.getByRole("status")).toContainText("Unable to attend");

  // Colophon unites all 3 days' aligned stamps
  await page.locator(".rgColophon").scrollIntoViewIfNeeded();
  await expect(page.locator(".rgColophonStamps img")).toHaveCount(3);
  if (shots) {
    await page.screenshot({
      path: resolve(shots, "register-colophon-390.png"),
    });
  }

  // No broken images and no horizontal overflow at key widths
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [430, 932],
    [568, 320],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow, `Overflow at ${width}x${height}`).toBeLessThanOrEqual(1);
    const readerOverflow = await page.evaluate(() => {
      const sc = document.querySelector(".rgScroll");
      return sc ? sc.scrollWidth - sc.clientWidth : 0;
    });
    expect(
      readerOverflow,
      `Reader overflow at ${width}x${height}`,
    ).toBeLessThanOrEqual(1);
    await page.evaluate(() =>
      Promise.all(Array.from(document.images, (img) => img.decode())),
    );
    const broken = await page.evaluate(
      () =>
        Array.from(document.images).filter(
          (i) => !i.complete || !i.naturalWidth,
        ).length,
    );
    expect(broken, `Broken images at ${width}x${height}`).toBe(0);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  if (shots) {
    await page.locator(".rgCover").scrollIntoViewIfNeeded();
    await page.screenshot({ path: resolve(shots, "register-wide-1280.png") });
  }
});

test("Two Keys on Cloth editor supports Hindi, Madder palette, optional omissions, autosave and WCAG", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/create/two-keys-on-cloth");

  await page.getByLabel("First partner’s name").fill("प्रियम्वदा देशमुख");
  await page.getByLabel("Second partner’s name").fill("सिद्धार्थवर्धन कुलकर्णी");
  await expect(
    page.getByRole("status").filter({ hasText: "Autosaved" }),
  ).toBeVisible();

  // Jump to Step 5 (Style) and switch to Madder & Khadi + Hindi + hide story/gallery/rsvp
  await page.getByRole("button", { name: /Style/i }).click();
  await page.getByLabel("Soundtrack").selectOption("none");
  await page.getByLabel("Colour palette").selectOption("1");
  await page.getByLabel("Invitation language").selectOption("Hindi");
  await page.getByRole("checkbox", { name: "Love story" }).uncheck();
  await page.getByRole("checkbox", { name: "Photo gallery" }).uncheck();
  await page.getByRole("checkbox", { name: "RSVP demo" }).uncheck();
  await expect(
    page.getByRole("status").filter({ hasText: "Autosaved" }),
  ).toBeVisible();

  const draftId = new URL(page.url()).searchParams.get("draft");
  expect(draftId).toBeTruthy();

  await page.goto("/preview/two-keys-on-cloth?draft=" + draftId);
  await expect(page.locator(".rgStage")).toHaveClass(/rgMadder/);
  await expect(page.locator(".rgStage")).toHaveAttribute("lang", "hi");
  await expect(
    page.locator(".rgCover").getByText("प्रियम्वदा देशमुख"),
  ).toBeVisible();
  await expect(page.locator(".rgStage audio")).toHaveCount(0);
  await expect(page.locator(".rgStory")).toHaveCount(0);
  await expect(page.locator(".rgAlbum")).toHaveCount(0);
  await expect(page.locator(".rgReply")).toHaveCount(0);
  if (shots) {
    await page.screenshot({ path: resolve(shots, "register-hindi-360.png") });
  }

  // Catalogue entry and tour shortcut resolve cleanly
  await page.goto("/templates/two-keys-on-cloth");
  await expect(
    page.getByRole("heading", { name: "Two Keys on Cloth" }),
  ).toBeVisible();

  // Automated WCAG scan on full English preview
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/preview/two-keys-on-cloth");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
