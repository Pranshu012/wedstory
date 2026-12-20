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
    await page.locator("h1,.unseal").first().waitFor();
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
  await page.goto(origin + prefix + "preview/the-house-of-hours/");
  await page.locator(".hoursCover .hoursJump").click();
  for (const [index, band] of ["morning", "gold", "noon", "night"].entries()) {
    await page.locator(".hoursDial button").nth(index).click();
    await expect(page.locator(".hoursArt")).toHaveAttribute("data-light", band);
  }
  await page
    .locator(".hoursArt img")
    .evaluateAll((photos) =>
      Promise.all(photos.map((photo) => photo.decode())),
    );
  await expect(page.locator(".gallery img")).toHaveCount(2);
  await page.goto(origin + prefix);
  await page.getByLabel("Open menu").click();
  await page.getByRole("button", { name: "Explore", exact: true }).click();
  await page.getByText("All wedding websites").click();
  await page.getByRole("button", { name: "Floral", exact: true }).click();
  await expect(page.locator(".productCard h3")).toHaveText(["In Full Bloom"]);
  await page.reload();
  await page.getByRole("heading", { name: "In Full Bloom" }).click();
  await page
    .getByRole("link", { name: "Live preview", exact: true })
    .first()
    .click();
  await page.locator(".unseal").click();
  await expect(page.locator(".reader")).toBeVisible();
  await page.getByRole("link", { name: "Personalise", exact: true }).click();
  const first = page.getByLabel("First partner’s name");
  await first.fill("Samar");
  await expect(page.getByRole("status")).toHaveText("Autosaved");
  await page.reload();
  await expect(first).toHaveValue("Samar");
  await page.getByText("My Projects").first().click();
  await page.getByText("Continue editing").click();
  await expect(first).toHaveValue("Samar");
  const sitemap = await readFile(resolve(root, "sitemap.xml"), "utf8");
  assert.match(sitemap, /\/wedstory\/templates\/in-full-bloom/);
  assert.deepEqual(issues, []);
  console.log(
    `Verified ${pages.length} static routes, local assets, navigation, filtering, preview and saved project under ${prefix}`,
  );
} finally {
  await browser.close();
}
