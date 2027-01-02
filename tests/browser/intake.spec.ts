import { expect, test } from "@playwright/test";
import { catalogue } from "../../lib/catalogue";
test("Featured designs open a clean required form and create private editable invitations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#cinematic .productCard")).toHaveCount(
    catalogue.length,
  );
  await page
    .locator("#cinematic .productCard")
    .filter({ hasText: "The Two O’Clock Roofs" })
    .getByText("Personalise")
    .click();
  await expect(page.getByLabel("Invitation design")).toHaveValue(
    "the-two-oclock-roofs",
  );
  const submit = page.locator(".makeNav button[type=submit]");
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
  await expect(page.locator(".rtAlbum")).toHaveCount(0);
  await expect(page.locator(".rtReply")).toHaveCount(0);
  await expect(page.getByText("My details only")).toHaveCount(0);
  const projectId = new URL(page.url()).searchParams.get("draft");
  await page.goto("/invite?preview=" + projectId);
  await page.locator(".guestVisit .invitation").waitFor();
  await expect(page.locator(".rtReply,.rtAlbum")).toHaveCount(0);
  await page.goBack();
  await page.getByRole("button", { name: "Couple details" }).click();
  await expect(page.getByLabel("Second partner’s name")).toHaveValue("Manav");
});

test("A first-time visitor can correct details without repeating setup", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/");
  await page.locator("#cinematic").scrollIntoViewIfNeeded();
  const listing = page
    .locator("#cinematic .productCard")
    .filter({ hasText: "The Window Seat" });
  await listing.getByRole("link", { name: "Personalise" }).click();
  await expect(page.getByLabel("Invitation design")).toHaveValue(
    "the-window-seat",
  );
  const submit = page.locator(".makeNav button[type=submit]");
  const first = page.getByLabel("First partner’s name");
  await first.fill("   ");
  await submit.click();
  await expect(first).toHaveAttribute("aria-invalid", "true");
  await expect(first).toHaveAccessibleDescription(
    "Add the first partner’s name.",
  );
  await first.fill("Jai");
  await page.getByLabel("Second partner’s name").fill("Pia");
  await submit.click();
  await page.getByLabel("Wedding date").fill("2030-11-22");
  await page.getByLabel("Start time").fill("18:00");
  await page.locator("summary").filter({ hasText: "Time zone" }).click();
  await page.getByLabel("Time zone").selectOption("Europe/Rome");
  await page.getByLabel("Venue").fill("The Garden");
  await page.getByLabel("Address").fill("Como");
  await submit.click();
  await expect(page.locator(".journeyCaption")).toBeInViewport();
  await expect(submit).toBeVisible();
  await page.getByLabel("Invitation message").fill("Join us on the lake.");
  await page.getByText("Edit couple").click();
  await first.fill("Jay");
  await submit.click();
  await expect(page.locator(".makeReview")).toContainText("Jay & Pia");
  await page.getByText("Edit event").click();
  await expect(page.getByLabel("Time zone")).toHaveValue("Europe/Rome");
  await page.getByLabel("Venue").fill("The Terrace");
  await submit.click();
  await expect(page.locator(".makeReview")).toContainText("The Terrace");
  await expect(page.getByLabel("Invitation message")).toHaveValue(
    "Join us on the lake.",
  );
  await expect(
    page.getByRole("alert").filter({ hasText: /Add|Choose/ }),
  ).toHaveCount(0);
});

test("Review preserves hidden content and compares only the chosen band and upgrades", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/start?design=the-window-seat");
  const next = page.locator(".makeNav button[type=submit]");
  await page.getByLabel("First partner’s name").fill("Aditi");
  await page.getByLabel("Second partner’s name").fill("Rohan");
  await expect(page.locator(".journeyCaption")).toContainText("Aditi & Rohan");
  await next.click();
  await page.getByLabel("Wedding date").fill("2031-03-12");
  await page.getByLabel("Start time").fill("14:30");
  await page.getByLabel("Venue").fill("Rose Garden");
  await page.getByLabel("Address").fill("Jaipur");
  await next.click();
  await next.click();
  await page.getByRole("button", { name: "Add story", exact: true }).click();
  await page.getByLabel("Your love story").fill("We met in Jaipur.");
  await page.getByRole("button", { name: "Back to review" }).click();
  const story = page.locator('.choiceLine input[name="enabled.story"]');
  await expect(story).toBeChecked();
  await story.uncheck();
  await page.getByLabel("Soundtrack").selectOption("none");
  await page.getByText("Compare designs", { exact: true }).click();
  await expect(page.locator(".personalGrid")).not.toContainText("Essential");
  await expect(page.locator(".personalGrid")).toContainText("Cinematic");
  await page.getByText("Edit wedding details").click();
  await expect(story).not.toBeChecked();
  await expect(page.locator(".reviewList")).toContainText("We met in Jaipur.");
  await story.check();
  await expect(page.getByLabel("Soundtrack")).toHaveValue("none");
});
