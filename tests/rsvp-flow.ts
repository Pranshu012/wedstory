// Dedicated disposable loopback sandbox only. Uses fictional weddings.
import { randomBytes } from "node:crypto";
import { chromium, webkit, expect } from "@playwright/test";
import { catalogue, sample } from "../lib/catalogue";
import { receiptSchema } from "../lib/delivery";

async function main() {
  const root = process.env.VOWRA_TEST_SITE!,
    api = process.env.NEXT_PUBLIC_VOWRA_API!;
  if (
    ![root, api.replace(/\/api$/, "")].every((s) =>
      /^http:\/\/127\.0\.0\.1:\d+$/.test(s),
    )
  )
    throw Error("Use loopback sandbox origins.");
  const b = await (
    process.env.ENGINE === "webkit" ? webkit : chromium
  ).launch();
  try {
    const guest = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const buyer = await b.newPage({ viewport: { width: 360, height: 740 } });
    const errors: string[] = [];
    for (const page of [guest, buyer]) {
      page.setDefaultTimeout(7000);
      page.on("pageerror", (e) => errors.push(e.message));
    }
    await guest.route("https://www.google.com/maps**", (r) =>
      r.fulfill({ body: "Map" }),
    );
    for (const d of catalogue) {
      const secret = randomBytes(32).toString("hex");
      async function order(action: string, values: object = {}) {
        const response = await fetch(api + "/owner", {
          method: "POST",
          headers: {
            origin: root,
            authorization: "Bearer " + secret,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            action,
            slug: d.slug,
            revision: 0,
            ...values,
          }),
        });
        const receipt = receiptSchema.parse(await response.json());
        expect(receipt.mode).toBe("sandbox");
        return receipt;
      }
      await order("status");
      expect((await order("checkout")).responseKey).toBeUndefined();
      const key = (await order("simulate")).responseKey;
      expect(key).toBeTruthy();
      const data = sample(d);
      data.enabled.rsvp = true;
      data.rsvp = { deadline: "", guestLimit: 3 };
      const published = await order("publish", {
        consent: true,
        snapshot: { data, slug: d.slug, version: d.version },
      });
      expect(published.responseKey).toBe(key);
      await guest.goto(root + "/invite/" + d.slug + "/?id=" + published.guest);
      const original = d.renderer === "original",
        scope = original ? guest.frameLocator("iframe") : guest;
      if (original)
        await scope.getByRole("button", { name: "RSVP", exact: true }).click();
      if (d.renderer === "ocean") await guest.locator(".ocOpen").tap();
      if (d.renderer === "wild") await guest.locator(".wiOpen").tap();
      if (d.renderer === "cinema") await guest.locator(".cinOpen").tap();
      if (d.renderer === "sun") await guest.locator(".sunOpen").tap();
      if (d.renderer === "rain") await guest.locator(".rainOpen").tap();
      if (d.renderer === "lake") await guest.locator(".lkOpen").tap();
      const reply = scope.locator(".rsvp").last();
      await reply.getByLabel("Your name").fill("Sana");
      if (original)
        await reply.getByRole("button", { name: "Add a guest" }).tap();
      else await reply.getByLabel("Guests including you").selectOption("2");
      await reply
        .getByLabel(/note for the couple/i)
        .fill("Looking forward to it!");
      await reply.getByRole("button", { name: "Send RSVP" }).tap();
      await expect(reply).toContainText("Your RSVP has been saved");
      await buyer.goto(root + "/responses#" + key);
      await expect(buyer.locator(".hostTotals strong").first()).toHaveText("2");
      await expect(buyer.locator("article")).toContainText("Sana");
      await expect(buyer.locator("article")).toContainText("Looking forward");
      await reply.getByText("Edit reply", { exact: true }).tap();
      await reply.getByText("Can’t attend", { exact: true }).tap();
      await reply.getByRole("button", { name: "Update RSVP" }).tap();
      await expect(reply).toContainText("Your RSVP has been saved");
      await buyer.getByRole("button", { name: "Refresh" }).click();
      await expect(buyer.locator(".hostTotals strong").first()).toHaveText("0");
      await expect(buyer.locator("article")).toHaveCount(1);
      await expect(buyer.locator("article")).toContainText("Declined");
      console.log(d.renderer, "submitted, read and changed");
    }
    expect(errors).toEqual([]);
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e.message.replace(/[a-f0-9]{64}/g, "[redacted]").slice(0, 650));
  process.exitCode = 1;
});
