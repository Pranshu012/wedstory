import { featured, shortcuts, filters } from "../lib/catalogue";
import { packages } from "../lib/brand";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  catalogue,
  collections,
  discover,
  sample,
  templateSchema,
} from "../lib/catalogue";
import { weddingSchema, midnight, demo } from "../lib/content";
import { draftSchema, createDraft } from "../lib/drafts";
test("All public artwork, collections, demos and drafts resolve", () => {
  for (const design of catalogue) {
    assert.ok(templateSchema.safeParse(design).success);
    for (const asset of [
      design.thumbnail,
      ...design.assets,
      ...sample(design).gallery,
    ])
      assert.ok(existsSync("public" + asset));
    const data = sample(design);
    assert.ok(weddingSchema.safeParse(data).success);
    const draft = createDraft(design, data);
    assert.ok(draftSchema.safeParse(draft).success);
    assert.ok(!draftSchema.safeParse({ ...draft, version: 0 }).success);
  }
  for (const [collection, art] of collections) {
    assert.ok(discover(new URLSearchParams({ collection })).length > 0);
    assert.ok(existsSync("public/art/" + art + ".webp"));
  }
});
test("Filters intersect, prices sort and the original order stays intact", () => {
  const query = (q: string) => discover(new URLSearchParams(q));
  assert.equal(query("medium=Photo&language=Hindi").length, 0);
  assert.equal(
    query(
      "q=palace&tradition=Traditional&style=Regal&opening=Palace+doors&price=Signature",
    )[0].slug,
    "royal-affair",
  );
  assert.equal(query("sort=asc")[0].price, 699);
  assert.equal(query("sort=desc")[0].price, 1499);
  assert.equal(query("price=Essential")[0].slug, "the-editorial");
  assert.deepEqual(
    query("")
      .slice(0, 5)
      .map((d) => d.slug),
    [
      "palace-garden-original",
      "the-river-in-the-hem",
      "the-two-oclock-roofs",
      "two-keys-on-cloth",
      "the-window-seat",
    ],
  );
  assert.equal(catalogue[0].slug, "royal-affair");
});
test("Validate required content, URLs, section dependencies and dates", () => {
  for (const patch of [
    { events: [] },
    { partner1: { name: "  " } },
    { gallery: [] },
    { date: "2027-02-31" },
    { story: "" },
    { events: [{ ...demo.events[0], map: "javascript:alert(1)" }] },
    { gallery: ["https://example.org/image"] },
    { rsvp: { guestLimit: 1, deadline: "2031-01-01" } },
  ]) {
    assert.ok(!weddingSchema.safeParse({ ...demo, ...patch }).success);
  }
  assert.ok(
    weddingSchema.safeParse({
      ...demo,
      story: "",
      enabled: { ...demo.enabled, story: false },
    }).success,
  );
});
test("Midnight respects local offset and daylight saving", () => {
  assert.equal(
    midnight("2028-02-18", "Asia/Kolkata"),
    Date.parse("2028-02-17T18:30Z"),
  );
  assert.equal(
    midnight("2028-07-01", "America/New_York"),
    Date.parse("2028-07-01T04:00Z"),
  );
});
test("Storefront shortcuts and package links point to available designs", () => {
  for (const d of featured) {
    assert.ok(catalogue.includes(d));
    if (d.swatch) assert.ok(existsSync("public" + d.swatch));
  }
  for (const [, key, value] of shortcuts) {
    if (!filters[key][1].some((option) => option === value)) continue;
    assert.ok(discover(new URLSearchParams({ [key]: value })).length > 0);
  }
  for (const tier of packages) {
    assert.ok(existsSync("public" + tier.art));
    assert.ok(
      discover(new URL(tier.url, "https://example.org").searchParams).length >
        0,
    );
  }
});
