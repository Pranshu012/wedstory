import { chromium, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import assert from "node:assert/strict";

// Map the exported files to one project subdirectory, with no Next.js server
// or fallback to the root. Playwright determines the MIME type from the path.
const prefix = "/wedstory/";
const origin = "http://127.0.0.1:3222";
const root = resolve("out");
const files = await readdir(root, { recursive: true });
const pages = files.filter(
  (file) => file.endsWith("index.html") && !/^(404|_not-found)\//.test(file),
);
assert(pages.includes("index.html"), "Build the static export first");
const issues = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (err) => issues.push(err.message));
  page.on("console", (entry) => {
    if (entry.type() === "error") issues.push(entry.text());
  });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    const path = decodeURIComponent(url.pathname);
    const file = resolve(
      root,
      path.slice(prefix.length) + (path.endsWith("/") ? "index.html" : ""),
    );
    if (
      url.origin !== origin ||
      !path.startsWith(prefix) ||
      !file.startsWith(root + sep) ||
      !files.includes(file.slice(root.length + 1))
    ) {
      issues.push(url.href);
      await route.fulfill({ status: 404, body: "Missing file" });
      return;
    }
    await route.fulfill({ path: file });
  });
  for (const file of pages) {
    await page.goto(origin + prefix + file.replace(/index\.html$/, ""));
    if (file === "preview/palace-garden-original/index.html") {
      await page
        .frameLocator('iframe[title="Palace Garden Original invitation"]')
        .locator("h1")
        .waitFor();
    } else await page.locator("h1,.unseal").first().waitFor();

    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((img) => img.width)
          .map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
      );
    });
    // Preconnect only hints at the origin. It doesn't fetch a path.
    const escaped = await page
      .locator(
        'a[href^="/"],link[href^="/"]:not([rel="preconnect"]),script[src^="/"],img[src^="/"]',
      )
      .evaluateAll(
        (nodes, base) =>
          nodes
            .map((el) => el.getAttribute("href") ?? el.getAttribute("src"))
            .filter((path) => !path.startsWith(base)),
        prefix,
      );
    assert.deepEqual(escaped, [], file);
  }
  assert(!pages.includes("templates/the-house-of-hours/index.html"));
  assert(pages.includes("preview/the-house-of-hours/index.html"));
  await page.goto(origin + prefix + "preview/the-house-of-hours/");
  await expect(
    page.getByRole("heading", { name: "This design is archived" }),
  ).toBeVisible();

  await page.goto(origin + prefix);
  await page.getByLabel("Open menu").click();
  await page.getByRole("button", { name: "Explore", exact: true }).click();
  await page.getByText("All invitations", { exact: true }).click();
  const count = pages.filter((file) =>
    /^templates\/[^/]+\/index.html$/.test(file),
  ).length;
  assert.ok(count >= 12);
  // Discovery renders twelve designs at a time. Exercise its real control
  // and still verify that every exported invitation is reachable.
  const cards = page.locator(".productCard");
  await expect(cards).toHaveCount(Math.min(12, count));
  const more = page.getByRole("button", {
    name: "More invitations",
    exact: true,
  });
  for (let visible = 12; visible < count; visible += 12) {
    await more.click();
    await expect(cards).toHaveCount(Math.min(visible + 12, count));
  }
  await expect(more).toHaveCount(0);
  await expect(cards).toHaveCount(count);
  if (process.env.MOBILE_CATALOGUE_SHOT) {
    await page.locator(".productCard img").evaluateAll((images) =>
      Promise.all(
        images.map((image) => {
          image.loading = "eager";
          return image.decode();
        }),
      ),
    );
    await page.screenshot({
      path: process.env.MOBILE_CATALOGUE_SHOT,
      fullPage: true,
    });
  }
  await page.getByRole("button", { name: "Destination", exact: true }).click();
  await expect(page.locator(".productCard h3")).toHaveText([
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
  ]);
  await page.reload();
  await page.getByRole("heading", { name: "The Window Seat" }).click();
  await page
    .getByRole("link", { name: "Live preview", exact: true })
    .first()
    .click();
  await expect(page.locator(".wsPoster")).toBeVisible();
  await page
    .getByRole("button", { name: "Schedule", exact: true })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toContainText("16:30");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Personalise", exact: true }).click();
  await expect(page.getByLabel("Invitation design")).toHaveValue(
    "the-window-seat",
  );
  const submit = page.locator("form button[type=submit]");
  await page.getByLabel("First partner’s name").fill("Samar");
  await page.getByLabel("Second partner’s name").fill("Naina");
  await submit.click();
  await page.getByLabel("Wedding date").fill("2031-09-12");
  await page.getByLabel("Start time").fill("15:30");
  await page.getByLabel("Venue").fill("The Orchard");
  await page.getByLabel("Address").fill("Rose Lane, Pune");
  await submit.click();
  await submit.click();
  await expect(page.locator(".wsPoster h1")).toContainText("Samar & Naina");
  await page.reload();
  await expect(page.locator(".wsPoster h1")).toContainText("Samar & Naina");
  await page.getByText("Continue editing").click();
  await expect(page.getByLabel("First partner’s name")).toHaveValue("Samar");
  const draftId = new URL(page.url()).searchParams.get("draft");
  assert(draftId);
  await page.goto(origin + prefix + "compare/?draft=" + draftId);
  await expect(page.locator(".personalCover")).toHaveCount(count);
  await page.getByRole("link", { name: "Preview The Window Seat" }).click();
  await expect(page.locator(".wsPoster h1")).toContainText("Samar & Naina");
  await page.getByRole("link", { name: "All designs" }).click();
  await expect(page.locator(".personalGrid")).toContainText("Naina");
  await page
    .getByRole("link", { name: "Preview Where the Tide Meets Us" })
    .click();
  await expect(page.locator(".tideCover h1")).toContainText("Samar & Naina");
  await page.locator(".tideCover").getByText("View schedule").click();
  await expect(page.locator(".tidePlan")).toContainText("The Orchard");
  await page.locator(".drObject").click();
  await expect(page.locator(".drHint")).toContainText("12 September 2031");
  await page.locator(".weddingWeek summary").click();
  await expect(page.locator(".weekInner")).toContainText("12 September 2031");
  const sitemap = await readFile(resolve(root, "sitemap.xml"), "utf8");
  assert.match(sitemap, /\/wedstory\/templates\/the-window-seat/);
  assert.match(sitemap, /\/wedstory\/templates\/where-the-tide-meets-us/);
  assert.ok(sitemap.includes("/wedstory/templates/a-postcard-from-kashmir"));
  assert.doesNotMatch(sitemap, /\/templates\/in-full-bloom/);
  assert.deepEqual(issues, []);
  console.log(
    `Verified ${pages.length} static routes, local assets, navigation, filtering, preview and saved project under ${prefix}`,
  );
} finally {
  await browser.close();
}
