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
  const guest = page.frameLocator(frame);
  const open = guest.getByRole("button", {
    name: /Open Aarav & Mahi wedding invitation/i,
  });
  await expect(open).toBeVisible();
  await expect(guest.locator("audio")).toHaveJSProperty("paused", true);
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
