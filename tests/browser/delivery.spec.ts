import { expect, test } from "@playwright/test";
import { catalogue } from "../../lib/catalogue";
test("Show prices during discovery and keep intake free of prices, then share a sample without disclosing the draft", async ({
  page,
  browser,
}) => {
  test.skip(!!process.env.NEXT_PUBLIC_VOWRA_API, "Static demonstration flow");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const url of [
    "/",
    "/templates",
    "/pricing",
    "/templates/the-window-seat",
    "/start?design=the-window-seat",
  ]) {
    await page.goto(url);
    if (url.startsWith("/start"))
      await expect(page.locator("body")).not.toContainText(/₹/);
    else await expect(page.locator("body")).toContainText("₹799");
  }
  const submit = page.locator(".makeNav button[type=submit]");
  await page.getByLabel("First partner’s name").fill("Ira");
  await page.getByLabel("Second partner’s name").fill("Arjun");
  await submit.click();
  await page.getByLabel("Wedding date").fill("2030-10-12");
  await page.getByLabel("Start time").fill("12:30");
  await page.getByLabel("Venue").fill("The Orchard");
  await page.getByLabel("Address").fill("Pune");
  await submit.click();
  await expect(page.locator("body")).not.toContainText("₹");
  await submit.click();
  await page.getByText("Compare designs", { exact: true }).click();
  await page.locator(".personalGrid article button.btn").first().click();
  await expect(page.locator(".offerTotal")).toContainText("₹799");
  await expect(page.getByAltText("Demo UPI QR")).toHaveAttribute(
    "src",
    /^data:image\/png/,
  );
  await expect(page.locator(".upiBox")).toContainText("beyondfolio@invalid");
  await expect(page.locator(".upiBox a")).toHaveCount(0);
  await page.getByText("Try guest sharing").click();
  const link = await page
    .getByLabel("Guest link", { exact: true })
    .inputValue();
  expect(link).toMatch(/\/invite\/the-window-seat\/\?sample=the-window-seat$/);
  const text = await page
    .getByRole("link", { name: "Share on WhatsApp" })
    .getAttribute("href");
  expect(decodeURIComponent(text!)).toContain(link);
  expect(decodeURIComponent(text!)).not.toMatch(/Ira|Arjun|draft=|preview=/);
  await page.getByText("QR code", { exact: true }).click();
  await expect(page.locator(".qrDialog img")).toHaveAttribute(
    "src",
    /^data:image\/png/,
  );
  const guest = await browser.newPage({
    viewport: { width: 360, height: 740 },
  });
  try {
    await guest.goto(link);
    await expect(guest.locator(".wsPoster")).toContainText("Mira");
    await expect(guest.locator(".sitehead,.previewNav,.rsvp")).toHaveCount(0);
  } finally {
    await guest.close();
  }
});
test("All active samples open as independent invitations without store or editor controls", async ({
  page,
}) => {
  for (const design of catalogue) {
    await page.goto("/invite/" + design.slug + "/?sample=" + design.slug);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      new RegExp("/share/" + design.slug + ".jpg$"),
    );
    await expect(page.locator(".guestVisit>.invitation")).toBeVisible();
    await expect(page.locator(".previewNav,.sitehead,.studioBar")).toHaveCount(
      0,
    );
  }
  await page.goto("/invite");
  await expect(
    page.getByRole("heading", { name: "Invitation unavailable" }),
  ).toBeVisible();
});

test("A private RSVP page requires the buyer link and keeps its sample separate", async ({
  page,
}) => {
  await page.goto("/responses");
  await expect(page.locator(".hostStatus[role=alert]")).toContainText(
    "private RSVP link",
  );
  await expect(page.locator("article")).toHaveCount(0);
  await page.goto("/responses?sample=1");
  await expect(page.locator(".hostTotals strong")).toHaveText(["6", "3", "1"]);
  await page.getByLabel("Filter attendance").selectOption("Declined");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByLabel("Search guests").fill("Mira");
  await expect(page.getByText("No matching replies.")).toBeVisible();
  await page.getByLabel("Filter attendance").selectOption("All");
  await expect(page.locator("article")).toContainText("Mira Kapoor");
});

test("Public storefront keeps partner rates private and provides a large social card", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("a[href*='/partners']")).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /share\/beyondfolio\.jpg$/,
  );
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
    "content",
    "1200",
  );
  await page.goto("/partners");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.locator("body")).not.toContainText(
    /₹|Pay as you publish|Wholesale rates/,
  );
});
