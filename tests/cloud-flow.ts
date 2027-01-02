// Dedicated local Pages + Worker only. No real customers or credentials.
import { chromium, expect } from "@playwright/test";
async function main() {
  const site = process.env.VOWRA_TEST_SITE;
  if (!site || !/^http:\/\/127\.0\.0\.1:\d+$/.test(site))
    throw Error("Use the loopback Pages test server.");
  const browser = await chromium.launch();
  try {
    const first = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    const second = await browser.newPage();
    await first.goto(site + "/start?design=the-window-seat");
    const submit = first.locator(".makeNav button[type=submit]");
    await first.getByLabel("First partner’s name").fill("Ira");
    await first.getByLabel("Second partner’s name").fill("Arjun");
    await submit.click();
    await first.getByLabel("Wedding date").fill("2030-10-12");
    await first.getByLabel("Start time").fill("12:30");
    await first.getByLabel("Venue").fill("The Orchard");
    await first.getByLabel("Address").fill("Pune");
    await submit.click();
    await submit.click();
    await first.getByText("Compare designs", { exact: true }).click();
    await first.locator(".personalGrid article button.btn").first().click();
    await first.goto(site + "/dashboard/");
    await first.locator(".bfCloud summary").click();
    await first.getByText("Create private account").click();
    const secret = await first.getByLabel("Your new sign-in key").inputValue();
    await first.getByRole("button", { name: "Back up", exact: true }).click();
    await expect(first.locator(".bfCloud")).toContainText(
      "Encrypted backup saved.",
    );
    await second.goto(site + "/dashboard/");
    await expect(second.locator(".drafts article")).toHaveCount(0);
    await second.locator(".bfCloud summary").click();
    await second.getByLabel("Private sign-in key").fill(secret);
    await second.getByRole("button", { name: "Sign in" }).click();
    await second.getByRole("button", { name: "Restore", exact: true }).click();
    await expect(second.locator(".drafts article")).toContainText("Ira");
    await expect(second.locator(".drafts article")).toContainText("Arjun");
    console.log(
      "Two independent browsers backed up and restored an encrypted draft.",
    );
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(
    String(e)
      .replace(/[a-f0-9]{64}/gi, "[redacted]")
      .slice(0, 450),
  );
  process.exitCode = 1;
});
