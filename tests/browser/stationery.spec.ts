import { AxeBuilder } from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
for (const [slug, name, date] of [
  ["the-marigold-letter", "Ira", "16 February 2030"],
  ["ivory-and-ink", "Mira", "20 April 2030"],
  ["the-temple-courtyard", "Anu", "12 January 2031"],
  ["pressed-memories", "Tia", "8 March 2031"],
  ["the-wedding-gazette", "Zara", "14 December 2030"],
]) {
  test(
    slug +
      " · direct date, music, calendar, itinerary, gallery, assistance and RSVP",
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/preview/" + slug);
      await expect(page.locator(".stTitle h1")).toContainText(name);
      await expect(page.locator(".stTitle time")).toHaveText(date);
      await expect(page.locator(".stTitle time")).toBeInViewport();
      await page.getByRole("button", { name: "Play music" }).click();
      await expect
        .poll(() =>
          page
            .locator(".blStage audio")
            .evaluate((a: HTMLAudioElement) => a.currentTime),
        )
        .toBeGreaterThan(0);
      await page.getByRole("button", { name: "Pause music" }).click();
      const ics = page.waitForEvent("download");
      await page.getByText("Save to calendar").click();
      expect((await ics).suggestedFilename()).toMatch(/ics$/);
      await page.getByText("View schedule", { exact: true }).click();
      await expect(page.locator(".schedule")).toBeFocused();
      await expect(page.locator(".schedule article a").first()).toHaveAttribute(
        "href",
        /maps/,
      );
      const txt = page.waitForEvent("download");
      await page.getByText("Download itinerary").click();
      expect((await txt).suggestedFilename()).toMatch(/txt$/);
      await page.getByRole("button", { name: "Next photo" }).click();
      await expect(page.locator(".rgCount")).toHaveText("2 / 2");
      await page.getByText("RSVP & help").click();
      await page.getByLabel("Your name").fill("Guest");
      await page.getByLabel("Guests including you").selectOption("3");
      await page.getByText("Preview RSVP").click();
      await expect(page.locator(".rgReplyDone")).toContainText("party of 3");
      await expect(page.locator(".guestContacts")).toBeVisible();
    },
  );
  test(
    slug + " · Hindi, custom copy, private draft and disabled chapters",
    async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      await page.goto("/create/" + slug);
      await page
        .getByLabel("First partner’s name")
        .fill("अदिति प्रियदर्शिनी शर्मा");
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
        /^(RSVP demo|Collect guest RSVPs)$/,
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
      await expect(page.locator(".blStage")).toHaveAttribute("lang", "hi");
      await expect(page.locator(".blCover h1")).toContainText("प्रियदर्शिनी");
      await expect(page.locator(".blLetter h2")).toHaveText("स्नेह निमंत्रण");
      await expect(page.locator(".stEnd h2")).toHaveText("आपका इंतज़ार रहेगा");
      await expect(
        page.locator(
          ".blStage audio,.blPrayer,.stStory,.blAlbum,.blReply,.blProgram,.blBook .countdown,.blBook .weekInner li",
        ),
      ).toHaveCount(0);
      expect(
        await page
          .locator(".blScroll")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
    },
  );
  test(
    slug +
      " · keyboard tour, reduced motion, responsive layout and accessibility",
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/templates/" + slug);
      for (const [name, selector] of [
        ["Events", ".blProgram h2"],
        ["Story", ".stStory h2"],
        ["Venue", ".blProgram article:last-of-type"],
        ["RSVP", ".blReply h2"],
      ]) {
        await page
          .getByRole("group", { name: "Explore invitation sections" })
          .getByRole("button", { name })
          .click();
        await expect(page.locator(selector)).toBeInViewport();
      }
      await page.goto("/preview/" + slug);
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
        await expect(page.locator(".stTitle time")).toBeInViewport();
        await expect
          .poll(() =>
            page
              .locator(".blScroll")
              .evaluate((el) => el.scrollWidth - el.clientWidth),
          )
          .toBeLessThanOrEqual(1);
      }
      const report = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      expect(
        report.violations.map((v) => [
          v.id,
          v.nodes.map((n) => [n.target, n.failureSummary]),
        ]),
      ).toEqual([]);
    },
  );
}
