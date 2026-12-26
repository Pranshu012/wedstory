import { openArchivedDraft } from "./archived-draft";
import { test, expect } from "@playwright/test";
const slug = "palace-garden-classic";
test("Classic opens privately and uses only the demo itinerary, family names and local media", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const external: string[] = [];
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).hostname !== "127.0.0.1")
      external.push(r.url());
  });
  await openArchivedDraft(page, "/preview/" + slug);
  await expect(page.locator(".pgPair")).toHaveText("Ira & Neel");
  await page.locator(".pgOpen").press("Enter");
  await page.getByRole("button", { name: "Reveal wedding date" }).click();
  await expect(page.locator(".pgReveal [role=status]")).toHaveText(
    /18 February 2029/,
  );
  await expect(page.locator("audio")).toHaveJSProperty("paused", true);
  await expect(
    page.locator(
      ".classicFlow iframe,.classicFlow a:not([href^='https://www.google.com/maps/search/'])",
    ),
  ).toHaveCount(0);
  const next = page.locator(".pgNext");
  for (const name of [
    "Our story",
    "Meet the families",
    "Events & maps",
    "Sangeet",
    "Wedding ceremony",
    "Reception",
    "Photographs",
    "Wedding venue",
    "RSVP",
    "Guest help",
  ]) {
    await expect(next).toContainText(name);
    await next.click();
    if (name === "Meet the families") {
      await page.getByRole("button", { name: /Bride.s Family/i }).click();
      await expect(page.locator('[data-chapter="family"]')).not.toContainText(
        "Dev Parekh",
      );
      await page.getByRole("button", { name: "Both Families" }).click();
      await expect(page.locator('[data-chapter="family"]')).toContainText(
        "Dev Parekh",
      );
    }
    if (name === "Photographs") {
      await page
        .getByRole("button", { name: "Next photo", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Enlarge photo 2" })
        .press("Enter");
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByRole("dialog")).toContainText("03 / 03");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  }
  await expect(next).toContainText("Back to the top");
  await expect(page.locator(".closing")).toContainText(
    "welcome@example.invalid",
  );
  expect(external).toEqual([]);
});
test("Classic personalised copy supports a Hindu welcome, custom bios and initials instead of sample portraits", async ({
  page,
}) => {
  await openArchivedDraft(page, "/create/" + slug);
  await page.getByLabel("First partner’s name").fill("Anvi");
  const advance = () =>
    page.getByRole("button", { name: "Next", exact: true }).click();
  await advance();
  await page.getByRole("button", { name: "Hindu", exact: true }).click();
  await expect(page.locator(".classicFlow header")).toContainText("गणेशाय");
  await expect(
    page.locator('.classicFlow header img[alt="Jain symbol"]'),
  ).toHaveCount(0);
  await advance();
  await advance();
  await page
    .getByLabel("First partner’s introduction")
    .fill("Sketches palaces at sunrise.");
  await page.getByRole("button", { name: "Use initials instead" }).click();
  await expect(page.locator(".classicPortrait img")).toHaveCount(0);
  await expect(page.locator(".classicPortrait").first()).toHaveText("A");
  await expect(page.locator(".story")).toContainText(
    "Sketches palaces at sunrise.",
  );
  await expect(page.getByText(/Autosaved/).first()).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("First partner’s name")).toHaveValue("Anvi");
  await advance();
  await expect(page.locator(".story")).toContainText(
    "Sketches palaces at sunrise.",
  );
  await expect(page.locator(".classicPortrait img")).toHaveCount(0);
});
