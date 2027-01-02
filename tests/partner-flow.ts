// Run against a dedicated disposable loopback sandbox only. No live payments.
import { chromium, webkit, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

async function main() {
  const root = process.env.VOWRA_TEST_SITE!,
    admin = process.env.VOWRA_ADMIN_EMAIL!,
    secret = process.env.VOWRA_ADMIN_PASSWORD!;
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(root) || !admin || !secret)
    throw Error("Provide the local test site and administrator credentials.");
  const browser = await (
    process.env.ENGINE === "webkit" ? webkit : chromium
  ).launch();
  try {
    const agency = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const operator = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    });
    const email = randomUUID() + "@example.test",
      password = randomUUID();
    const errors: string[] = [];
    for (const p of [agency, operator]) {
      p.setDefaultTimeout(12000);
      p.on("pageerror", (e) => errors.push(e.message));
    }
    const click = (p: Page, name: string) =>
      p.getByRole("button", { name, exact: true }).click();
    const field = (p: Page, name: string, v: string) =>
      p.getByLabel(name, { exact: true }).fill(v);
    async function shot(p: Page, name: string) {
      await p.evaluate(() => document.fonts.ready);
      await expect
        .poll(() =>
          p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        )
        .toBeLessThanOrEqual(1);
      if (process.env.SHOTS)
        await p.screenshot({ path: process.env.SHOTS + "/" + name + ".png" });
    }
    await operator.goto(root + "/admin");
    await field(operator, "Email", admin);
    await field(operator, "Password", secret);
    await operator
      .locator("form button[type=submit],form button.btn")
      .first()
      .click();
    await field(operator, "Partner email", email);
    await click(operator, "Create invitation code");
    await expect(operator.getByLabel("One-time code")).toBeVisible();
    const invite = await operator.getByLabel("One-time code").inputValue();
    await agency.goto(root + "/partners");
    const offline = process.env.OFFLINE_TEST === "yes";
    if (!offline) await expect(agency.getByText(/Sandbox ·/)).toBeVisible();
    await shot(agency, "landing");
    await click(agency, "Use an invitation");
    await field(agency, "Invitation code", invite);
    await field(agency, "Business name", "Peony Studio");
    await field(agency, "Email", email);
    await field(agency, "Password", password);
    await click(agency, "Request approval");
    await expect(agency.getByText("Application received")).toBeVisible();
    await click(operator, "Partners");
    await operator
      .locator(".psRow")
      .filter({ hasText: email })
      .getByText("Approve", { exact: true })
      .click();
    await expect(operator.getByText("Partner approved.")).toBeVisible();
    await shot(operator, "admin");
    await click(operator, "Pricing");
    await operator.locator("input[name=discount]").fill("10");
    await click(operator, "Save pricing");
    await expect(operator.getByText(/Rates saved/)).toBeVisible();
    await click(agency, "Check status");
    await expect(agency.locator(".psMetrics")).toContainText("₹449");
    await operator.locator("input[name=discount]").fill("0");
    await click(operator, "Save pricing");
    await expect(operator.getByText(/Rates saved/)).toBeVisible();
    await click(agency, "Invitations");
    await expect(agency.locator(".psMetrics")).toContainText("₹499");
    await expect(agency.locator(".psEarnings")).toContainText("₹10,050");
    await shot(agency, "approved-rates");
    await field(agency, "Orders", "50");
    await expect(agency.locator(".psForecast")).toContainText("₹21,550");
    await field(agency, "Selling price (₹)", "1000");
    await expect(agency.locator(".psForecast")).toContainText("₹28,450");
    await click(agency, "New invitation");
    await field(agency, "Customer name", "Test Client");
    await field(agency, "Email or phone (optional)", "private@example.test");
    await click(agency, "Save & choose design");
    await expect(agency.locator(".psGallery article")).toHaveCount(22);
    await shot(agency, "designs");
    await agency
      .locator(".psGallery article")
      .filter({ hasText: "A Postcard from Kashmir" })
      .getByRole("button")
      .click();
    await field(agency, "First partner’s name", "Maya");
    await field(agency, "Second partner’s name", "Kabir");
    await agency.locator(".makeNav button[type=submit]").click();
    await agency.locator("input[name=date]").fill("2031-05-12");
    await agency.locator("input[name=time]").fill("15:30");
    await field(agency, "Venue", "The Garden");
    await field(agency, "Address", "Srinagar");
    await agency.locator(".makeNav button[type=submit]").click();
    await click(agency, "Create private draft");
    await field(agency, "Selling price (₹)", "2400");
    await field(agency, "Received (₹)", "1800");
    await field(
      agency,
      "Guest-facing studio credit (optional)",
      "By Peony Studio",
    );
    await click(agency, "Save order details");
    await expect(agency.getByText(/Balance due · ₹600/)).toBeVisible();
    await click(agency, "Edit invitation");
    await field(agency, "First partner’s name", "Mira");
    await agency.locator(".studioBar button.btn").click();
    await expect(
      agency.getByRole("heading", { name: "Mira & Kabir" }),
    ).toBeVisible();
    await click(agency, "Guest preview");
    await expect(agency.locator(".lkOpen")).toBeVisible();
    await shot(agency, "branded");
    await click(agency, "Back to order");
    if (offline) {
      const first = await browser.newPage({
        viewport: { width: 390, height: 844 },
      });
      const site = root;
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

      await expect(first.locator("form.bfOffline")).toBeVisible();
      await first.getByLabel("Your name", { exact: true }).fill("Retail Buyer");
      await first
        .getByLabel("Phone number", { exact: true })
        .fill("0000000000");
      for (const buyer of [first, agency]) {
        await buyer
          .getByRole("button", { name: /Continue to payment/ })
          .click();
        await expect(buyer.getByAltText("UPI payment QR")).toHaveAttribute(
          "src",
          /^data:image/,
        );
        await expect(buyer.locator(".buyerRsvp")).toHaveCount(0);
        await buyer
          .getByPlaceholder("12 digits from payment receipt")
          .fill(buyer === first ? "123456789012" : "123456789013");
        const chat = await buyer
          .getByText("Request code on WhatsApp")
          .getAttribute("href");
        expect(decodeURIComponent(chat!)).toContain(
          buyer === first ? "123456789012" : "123456789013",
        );
        expect(chat).not.toMatch(/draft=|preview=|private@example/);
      }
      await operator.getByRole("button", { name: /^Activations/ }).click();
      for (const [q, channel, rate] of [
        ["Retail Buyer", "Retail", "₹799"],
        ["Peony Studio", "Wholesale", "₹499"],
      ]) {
        const card = operator
          .locator(".bfQueue article")
          .filter({ hasText: q })
          .first();
        await expect(card).toContainText(channel);
        await expect(card).toContainText(rate);
        const buyer = channel === "Retail" ? first : agency;
        await card
          .getByPlaceholder("12 digits from bank statement")
          .fill(buyer === first ? "123456789012" : "123456789013");
        await card.getByRole("checkbox").check();
        await card
          .getByRole("button", { name: "Issue activation code" })
          .click();
        await expect(card.getByText("Copy WhatsApp reply")).toBeVisible();
        const code = await card.locator("code").last().innerText();
        await buyer.getByPlaceholder("12-character activation code").fill(code);
        await click(buyer, "Activate invitation");
      }
      await expect(first.locator(".confirmGuest")).toBeVisible();
      await first.locator(".confirmGuest input").check();
      await click(first, "Publish invitation");
      await expect(
        first.getByLabel("Guest link", { exact: true }),
      ).toBeVisible();
    } else {
      await click(agency, "Start test checkout");
      await click(agency, "Simulate payment");
    }
    const hostLink = agency.getByRole("link", { name: "View RSVPs" });
    await expect(hostLink).toBeVisible();
    const privateUrl = await hostLink.getAttribute("href");
    await agency.locator(".psConsent input").check();
    await click(agency, "Publish invitation");
    const url = await agency
      .getByLabel("Guest link", { exact: true })
      .inputValue();
    await click(agency, "QR code");
    await expect(agency.getByRole("dialog")).toBeVisible();
    await agency.keyboard.press("Escape");
    const guest = await browser.newPage();
    await guest.goto(url);
    await expect(guest.locator(".lkAddress")).toContainText("Mira");
    await expect(
      guest.getByText("By Peony Studio", { exact: true }),
    ).toBeVisible();
    await expect(guest.locator("body")).not.toContainText(
      /private@example|BeyondFolio|₹/,
    );
    await shot(guest, "guest");
    await guest.locator(".lkOpen").click();
    const form = guest.locator(".rsvp").last();
    await form.getByLabel("Your name").fill("Ana");
    await form.getByRole("button", { name: "Send RSVP" }).click();
    await expect(form).toContainText("Your RSVP has been saved");
    const host = await browser.newPage();
    await host.goto(privateUrl!);
    await expect(host.locator("article")).toContainText("Ana");
    await agency.reload();
    await expect(agency.locator(".psMetrics")).toContainText("₹600");
    await agency.evaluate(() => window.scrollTo(0, 0));
    await shot(agency, "dashboard");
    expect(
      await agency.evaluate(() =>
        sessionStorage.getItem("vowra-intake:session"),
      ),
    ).toBeNull();
    expect(
      await agency.evaluate(async () =>
        (await indexedDB.databases()).map((d) => d.name),
      ),
    ).not.toContain("wedstory-projects");
    await click(agency, "Manage →");
    await click(agency, "Edit invitation");
    await field(agency, "Second partner’s name", "Rishi");
    await agency.locator(".studioBar button.btn").click();
    await expect(
      agency.getByRole("heading", { name: "Mira & Rishi" }),
    ).toBeVisible();
    await agency.locator(".psConsent input").check();
    await click(agency, "Publish changes");
    await expect(agency.getByText("Guest version published.")).toBeVisible();
    await expect(agency.getByLabel("Guest link", { exact: true })).toHaveValue(
      url,
    );
    await guest.reload();
    await expect(guest.locator(".lkAddress")).toContainText("Rishi");
    await click(agency, "Transactions");
    await expect(agency.locator(".psRow").first()).toContainText("paid");
    await click(operator, "Partners");
    const row = operator.locator(".psRow").filter({ hasText: email });
    await expect(row).toContainText("1 paid");
    operator.once("dialog", (d) => d.accept());
    await row.getByText("Suspend").click();
    await expect(row).toContainText("suspended");
    await host.reload();
    await expect(host.locator(".hostStatus[role=alert]")).toContainText(
      "no longer available",
    );
    await expect(host.locator("article")).toHaveCount(0);
    await agency.reload();
    await expect(agency.locator(".psLogin")).toBeVisible();
    await expect(agency.locator("body")).not.toContainText("Mira & Rishi");
    expect(errors).toEqual([]);
    console.log(
      "Sandbox approval, customer, catalogue, editor, preview, purchase, guest publication, QR, update and suspension passed.",
    );
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(String(e).replace(/[a-f0-9]{64}/g, "[redacted]"));
  process.exitCode = 1;
});
