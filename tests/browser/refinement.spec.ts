import { openArchivedDraft } from "./archived-draft";
import { discover } from "../../lib/catalogue";
import { test, expect } from "@playwright/test";

test("Palace sample and the interactive invitation tour", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero .lake")).toHaveAttribute(
    "src",
    /garden-wide\.webp/,
  );
  await expect(page.locator(".heroPhone img")).toHaveAttribute(
    "src",
    /garden-palace\.webp/,
  );
  const tour = page.locator(".tour");
  await tour.scrollIntoViewIfNeeded();
  await expect(tour.locator(".schedule")).toBeVisible();
  await tour.getByLabel("Desktop preview").click();
  for (const [button, selector] of [
    ["Read the couple’s story", ".story"],
    ["Find the venue", ".schedule article:last-of-type"],
    ["Try the RSVP form", ".rsvp"],
  ]) {
    await tour.getByRole("button", { name: button }).click();
    await expect(tour.locator(".screen")).toHaveClass(/wide/);
    await expect(tour.locator(selector)).toBeInViewport();
  }
  await tour.getByRole("button", { name: "Open the invitation" }).click();
  await expect(tour.locator(".wsPoster")).toBeVisible();
  await tour.getByRole("link", { name: "Open full preview" }).click();
  await expect(page.locator(".fullPreview .wsPoster")).toBeVisible();
  await page.getByLabel("Mobile preview").click();
  await expect(page.locator(".fullPreview")).toHaveClass(/narrowView/);
  await page.getByLabel("Desktop preview").click();
  await expect(page.locator(".fullPreview")).not.toHaveClass(/narrowView/);
  await page.goBack();
  await expect(page.locator(".hero")).toBeVisible();
});

test("Style shortcuts, history, keyboard quick view and prices", async ({
  page,
}) => {
  await page.goto("/pricing");
  await page.getByText("Explore Signature").click();
  await expect(page.locator(".productCard")).toHaveCount(
    discover(new URLSearchParams({ price: "Signature" })).length,
  );
  const destination = page.getByRole("button", {
    name: "Destination",
    exact: true,
  });
  const filters = page.locator(".filterBtn");
  await filters.click();
  await destination.click();
  await page.getByText("Show results (11)").click();
  const destinationNames = [
    "The River in the Hem",
    "The Two O’Clock Roofs",
    "The Window Seat",
    "Where the Tide Meets Us",
    "After the Bells",
    "A Postcard from Kashmir",
    "The First Rain",
    "Up Before the Sun",
    "The Sunday Show",
    "A Sea of Stars",
    "Wild at Heart",
  ];
  await expect(page.locator(".productCard h3")).toHaveText(destinationNames);
  await page.reload();
  await filters.click();
  await expect(destination).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await page.getByLabel("Remove Destination Weddings").click();
  await expect(page.locator(".productCard")).toHaveCount(
    discover(new URLSearchParams({ price: "Signature" })).length,
  );
  await page.goBack();
  await expect(page.locator(".productCard h3")).toHaveText(destinationNames);
  const quick = page.getByRole("button", {
    name: "Quick view of The Window Seat",
  });
  await quick.focus();
  await page.keyboard.press("Enter");
  const modal = page.getByRole("dialog");
  await expect(modal.locator(".wsPoster")).toBeVisible();
  await expect(modal.getByText("Personalise this design")).toHaveAttribute(
    "href",
    "/start?design=the-window-seat",
  );
  await page.keyboard.press("Escape");
  await expect(quick).toBeFocused();
});

test("Changing design preserves multilingual content, photos and the original draft", async ({
  page,
}) => {
  await openArchivedDraft(page, "/create/royal-affair");
  const first = page.getByLabel("First partner’s name");
  await first.fill("अभिषेक श्रीवास्तव");
  const second = page.getByLabel("Second partner’s name");
  await second.fill("Ananyalakshmi Venkataraman");
  await page.getByRole("button", { name: "Photos & love story" }).click();
  await page
    .getByLabel("Add gallery photo")
    .setInputFiles("public/art/beach.webp");
  await expect(page.locator(".thumbs img")).toHaveCount(4);
  await page.getByRole("button", { name: /Make it yours/ }).click();
  await page.getByLabel("Invitation language").selectOption("Hindi");
  await expect(page.getByRole("status")).toHaveText("Autosaved");
  const original = page.url();
  await page.getByText("Change design").click();
  const choices = page.getByRole("dialog");
  await expect(
    choices.getByRole("button", { name: "The Editorial" }),
  ).toHaveCount(0);
  await choices.getByText("The Window Seat", { exact: true }).click();
  await choices.getByText("Create copy & edit").click();
  await expect(page).toHaveURL(/create\/the-window-seat\?draft=/);
  await page.reload();
  await expect(first).toHaveValue("अभिषेक श्रीवास्तव");
  await expect(page.locator(".wsStage")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".wsTitle h1")).toContainText(
    "Ananyalakshmi Venkataraman",
  );
  await page.getByRole("button", { name: "Photos & love story" }).click();
  await expect(page.locator(".thumbs img")).toHaveCount(4);
  await page.getByRole("button", { name: "Couple details" }).click();
  await first.fill("सागर");
  await expect(page.getByRole("status")).toHaveText("Autosaved");
  await page.goto(original);
  await expect(first).toHaveValue("अभिषेक श्रीवास्तव");
  await expect(second).toHaveValue("Ananyalakshmi Venkataraman");
  await expect(page.locator(".gallery img")).toHaveCount(4);
  await page.goto("/dashboard");
  await expect(page.locator(".drafts article")).toHaveCount(2);
});
