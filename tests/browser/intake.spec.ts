import { expect, test } from "@playwright/test";
import { cinematic } from "../../lib/catalogue";
test("Cinematic designs open a clean required form and create private editable invitations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#cinematic .productCard")).toHaveCount(
    cinematic.length,
  );
  await page
    .locator("#cinematic .productCard")
    .filter({ hasText: "The Two O’Clock Roofs" })
    .getByText("Personalise")
    .click();
  await expect(page.getByLabel("Invitation design")).toHaveValue(
    "the-two-oclock-roofs",
  );
  const submit = page.locator("form button[type=submit]");
  await submit.click();
  await expect(page.getByLabel("First partner’s name")).toBeFocused();
  await page.getByLabel("First partner’s name").fill("Isha");
  await page.getByLabel("Second partner’s name").fill("Manav");
  await submit.click();
  await submit.click();
  await expect(page.getByLabel("Wedding date")).toBeFocused();
  await page.getByLabel("Wedding date").fill("2031-09-12");
  await page.getByLabel("Start time").fill("15:30");
  await page.getByLabel("Venue").fill("The Orchard");
  await page.getByLabel("Address").fill("Rose Lane, Pune");
  await submit.click();
  await expect(page.locator(".makeReview")).toContainText("The Orchard");
  await page.getByLabel("Include RSVP preview").uncheck();
  await submit.click();
  await expect(page.locator(".rtScene h1")).toContainText("Isha & Manav");
  await expect(page.locator(".rtScroll")).not.toContainText("Jaipur");
  await expect(page.locator(".rtDetails")).toContainText("The Orchard");
  await expect(page.locator(".rtReply,.rtAlbum")).toHaveCount(0);
  await page.getByText("Continue editing").click();
  await expect(page.getByLabel("Second partner’s name")).toHaveValue("Manav");
});
