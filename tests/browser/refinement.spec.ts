import { discover } from "../../lib/catalogue";
import { test, expect } from "@playwright/test";

test("A change of scene and the interactive invitation tour", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "The Editorial", exact: true })
    .click();
  await expect(page.locator(".hero .lake")).toHaveAttribute(
    "src",
    /arches\.webp/,
  );
  await expect(page.locator(".heroPhone img")).toHaveAttribute(
    "src",
    /editorial\.webp/,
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
  await expect(tour.locator(".unseal")).toBeVisible();
  await tour.getByRole("link", { name: "Open full preview" }).click();
  await expect(page.locator(".fullPreview .unseal")).toBeVisible();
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
  const floral = page.getByRole("button", { name: "Floral", exact: true });
  await floral.click();
  await expect(page.locator(".productCard h3")).toHaveText(["In Full Bloom"]);
  await page.reload();
  await expect(floral).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Remove Botanical").click();
  await expect(page.locator(".productCard")).toHaveCount(
    discover(new URLSearchParams({ price: "Signature" })).length,
  );
  await page.goBack();
  await expect(page.locator(".productCard")).toHaveCount(1);
  const quick = page.getByRole("button", {
    name: "Quick view of In Full Bloom",
  });
  await quick.focus();
  await page.keyboard.press("Enter");
  const modal = page.getByRole("dialog");
  await expect(modal.locator(".unseal")).toBeVisible();
  await expect(modal.getByText("Personalise this design")).toHaveAttribute(
    "href",
    "/start?design=in-full-bloom",
  );
  await page.keyboard.press("Escape");
  await expect(quick).toBeFocused();
});

test("Changing design preserves multilingual content, photos and the original draft", async ({
  page,
}) => {
  await page.goto("/create/royal-affair");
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
    choices.getByRole("button", { name: /The Editorial/ }),
  ).toBeDisabled();
  await choices.getByText("In Full Bloom", { exact: true }).click();
  await choices.getByText("Create copy & edit").click();
  await expect(page).toHaveURL(/create\/in-full-bloom\?draft=/);
  await page.reload();
  await expect(first).toHaveValue("अभिषेक श्रीवास्तव");
  await expect(page.locator(".inside")).toHaveAttribute("lang", "hi");
  await expect(page.locator(".gallery img")).toHaveCount(4);
  await expect(page.locator(".letter h2")).toContainText(
    "Ananyalakshmi Venkataraman",
  );
  await page.evaluate(() => document.fonts.ready);
  const lines = await page.locator(".letter h2").evaluate((h) => {
    const word = "Ananyalakshmi";
    const text = h.lastChild!;
    const from = text.textContent!.indexOf(word);
    const range = document.createRange();
    range.setStart(text, from);
    range.setEnd(text, from + word.length);
    return new Set(Array.from(range.getClientRects(), (r) => Math.round(r.top)))
      .size;
  });
  expect(lines).toBe(1);
  await first.fill("सागर");
  await expect(page.getByRole("status")).toHaveText("Autosaved");
  await page.goto(original);
  await expect(first).toHaveValue("अभिषेक श्रीवास्तव");
  await expect(second).toHaveValue("Ananyalakshmi Venkataraman");
  await expect(page.locator(".gallery img")).toHaveCount(4);
  await page.goto("/dashboard");
  await expect(page.locator(".drafts article")).toHaveCount(2);
});
