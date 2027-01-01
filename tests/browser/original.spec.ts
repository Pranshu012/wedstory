import { expect, test } from "@playwright/test";
const slug = "palace-garden-original";
const frame = 'iframe[title="Palace Garden Original invitation"]';
test("Original guest invitation keeps the curtain, scratch date, PDF, gallery, contact and sharing flow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://www.google.com/maps**", (r) =>
    r.fulfill({ contentType: "text/html", body: "Map" }),
  );
  await page.goto("/templates/" + slug);
  await page
    .getByRole("link", { name: "Live preview", exact: true })
    .first()
    .click();
  // The product tour and full invitation use the same iframe title.
  await expect(page).toHaveURL(/\/preview\/palace-garden-original\/?$/);
  const guest = page.locator(".fullPreview").frameLocator(frame);
  const open = guest.getByRole("button", {
    name: /Open Aarav & Mahi wedding invitation/i,
  });
  await expect(open).toBeVisible();
  const audio = guest.locator("audio");
  await expect(audio).toHaveJSProperty("paused", true);
  await expect(audio).toHaveAttribute("preload", "none");
  await open.click();
  await expect(open).toHaveCount(0);
  await expect(guest.locator("h1")).toHaveText("Aarav & Mahi");
  await expect(guest.locator("audio")).toHaveJSProperty("paused", false);
  await guest.getByRole("button", { name: /Mute Two Banks/ }).click();
  const scratch = guest.getByLabel(/Interactive scratch card/);
  await scratch.press("Enter");
  await expect(guest.getByLabel("Wedding Date Reveal")).toContainText(
    "25 November",
  );
  await expect(
    guest.locator("#program a[href*='google.com/maps']"),
  ).toHaveCount(5);
  const pdf = page.waitForEvent("download");
  await guest.getByRole("button", { name: /Download Event Itinerary/ }).click();
  expect((await pdf).suggestedFilename()).toBe(
    "Aarav-Mahi-Wedding-Itinerary.pdf",
  );
  await guest.getByRole("button", { name: "Next photo", exact: true }).click();
  await expect(guest.getByLabel("View photo 2 of 6")).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(guest.locator("#contact a[href='#demo']")).toHaveCount(6);
  await guest.locator("#contact a").first().click();
  await expect(guest.getByRole("dialog")).toContainText(
    "No one will be contacted",
  );
  await guest.getByRole("button", { name: "Close", exact: true }).click();
  await guest
    .getByRole("button", { name: /Share Aarav & Mahi wedding invitation/i })
    .first()
    .click();
  await expect(guest.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Restart opening").click();
  await expect(open).toBeVisible();
});
test("Original invitation uses local edits, honours reduced motion and reloads the draft", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/create/" + slug);
  const guest = page.frameLocator(frame);
  await page.getByLabel("First partner’s name").fill("Naman");
  await expect(guest.locator("h1")).toHaveText("Naman & Mahi");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByRole("button", { name: "Hindu", exact: true }).click();
  await expect(guest.locator("header")).toContainText("गणेशाय");
  await expect(page.getByText(/Autosaved/).first()).toBeVisible();
  await page.reload();
  await expect(guest.locator("h1")).toHaveText("Naman & Mahi");
  await expect(guest.locator("header")).toContainText("गणेशाय");
});

test("Original RSVP follows the map, accepts and declines, and keeps the reply private", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://www.google.com/maps**", (r) =>
    r.fulfill({ body: "Map" }),
  );
  await page.goto("/preview/" + slug);
  const guest = page.frameLocator(frame);
  const reply = guest.locator("#rsvp");
  await guest.getByRole("button", { name: "RSVP", exact: true }).click();
  await expect(reply).toBeInViewport();
  await expect(guest.locator("#rsvp + #contact")).toHaveCount(1);
  await expect(guest.locator("section:has(iframe) + #rsvp")).toHaveCount(1);
  await expect(reply).toContainText("5 November 2029");
  const name = reply.getByLabel("Your name");
  const preview = reply.getByRole("button", { name: "Preview RSVP" });
  await name.fill("   ");
  await preview.click();
  await expect(name).toBeFocused();
  await name.fill("Priya");
  const plus = reply.getByRole("button", { name: "Add a guest" });
  for (let i = 0; i < 3; i++) await plus.click();
  await expect(plus).toBeDisabled();
  await reply.getByLabel(/A note/).fill("See you by the lake!");
  await preview.click();
  await expect(reply).toContainText("There will be 4 of us");
  await expect(reply).toContainText("No reply was sent");
  await reply.getByRole("button", { name: "Copy reply" }).click();
  await expect(reply).toContainText("Copied.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "See you by the lake!",
  );
  await reply.getByText("Edit reply").click();
  await expect(name).toHaveValue("Priya");
  await reply.getByText("Can’t attend").click();
  await expect(plus).toHaveCount(0);
  await preview.click();
  await expect(reply).toContainText("I won’t be able to attend.");
  await expect(reply).not.toContainText("4 of us");
  await page.reload();
  await expect(name).toHaveValue("");
});
test("Original RSVP supports catalogue tour and editable limits, deadline and visibility", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/templates/" + slug);
  await page.getByRole("button", { name: "RSVP", exact: true }).click();
  const guest = page.frameLocator(frame);
  await expect(guest.locator("#rsvp")).toBeInViewport();
  await page.goto("/create/" + slug);
  for (let i = 0; i < 4; i++)
    await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByLabel(/Reply by/).fill("2029-11-01");
  await page.locator('select[name="rsvp.guestLimit"]').selectOption("1");
  await expect(guest.locator("#rsvp")).toContainText("1 November 2029");
  await expect(guest.getByRole("button", { name: "Add a guest" })).toHaveCount(
    0,
  );
  await page.getByLabel("RSVP demo").uncheck();
  await expect(guest.locator("#rsvp,.replyJump")).toHaveCount(0);
  await expect(page.getByText(/Autosaved/).first()).toBeVisible();
  await page.reload();
  await expect(guest.locator("#contact")).toHaveCount(1);
  await expect(guest.locator("#rsvp,.replyJump")).toHaveCount(0);
});

test("A direct RSVP preview bypasses the curtain only on request", async ({
  page,
}) => {
  await page.route("https://www.google.com/maps**", (r) =>
    r.fulfill({ body: "Map" }),
  );
  await page.goto("/folio/guest.html?view=rsvp");
  await expect(page.locator(".replySubmit")).toBeInViewport();
  await expect(page.getByRole("button", { name: /Open Aarav/ })).toHaveCount(0);
  await page.goto("/folio/guest.html");
  await expect(page.getByRole("button", { name: /Open Aarav/ })).toBeVisible();
});

test("Original device previews keep phone and desktop layouts inside the frame", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route("https://www.google.com/maps**", (r) =>
    r.fulfill({ body: "Map" }),
  );
  await page.goto("/templates/" + slug);
  const checkWidth = async (expected: number) => {
    // A resize changes the wrapper before its ResizeObserver fits the guest.
    await expect
      .poll(() =>
        page.locator(frame).evaluate((node: HTMLIFrameElement) => {
          const box = node.getBoundingClientRect();
          const parent = node.parentElement!.getBoundingClientRect();
          return {
            guestWidth: node.contentWindow?.innerWidth,
            fitsWidth: Math.abs(parent.width - box.width) < 1,
            fitsHeight: Math.abs(parent.height - box.height) < 1,
          };
        }),
      )
      .toEqual({ guestWidth: expected, fitsWidth: true, fitsHeight: true });
  };
  await checkWidth(390);
  await page.getByRole("button", { name: "Desktop preview" }).click();
  await checkWidth(1280);
  await page.setViewportSize({ width: 1024, height: 768 });
  await checkWidth(1280);
});

test("Original sections fit small screens, tablets and a rotated photo viewer", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://www.google.com/maps**", (r) =>
    r.fulfill({ body: "Map" }),
  );
  await page.goto("/folio/guest.html");
  await expect(page.getByRole("timer")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const layout = await page.evaluate(() => {
      const tabs = [...document.querySelectorAll("#intro + section button")];
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        familyRows: new Set(tabs.map((tab) => tab.getBoundingClientRect().top))
          .size,
        clipped: [
          ...document.querySelectorAll(
            "[role=timer] > div, #contact a, #contact div, #rsvp form",
          ),
        ]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent),
      };
    });
    expect(layout, "Guest width " + width).toEqual({
      overflow: 0,
      familyRows: 1,
      clipped: [],
    });
  }
  await page.setViewportSize({ width: 320, height: 568 });
  const deck = page.getByRole("region", { name: /Couple Photo Deck/ });
  await deck.click();
  const viewer = page.getByRole("dialog", { name: "Full screen photo viewer" });
  await expect(viewer).toBeVisible();
  await page.setViewportSize({ width: 568, height: 320 });
  await expect(viewer.locator("img")).toBeInViewport({ ratio: 0.99 });
  await viewer.getByLabel("Close Lightbox").click();
  await expect(viewer).toBeHidden();
});
