import { featured, shortcuts, filters } from "../lib/catalogue";
import { packages } from "../lib/brand";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { thumbPath } from "../lib/thumbs";
import {
  catalogue,
  activeCollections,
  archived,
  discover,
  sample,
  templateSchema,
} from "../lib/catalogue";
import { weddingSchema, midnight, demo } from "../lib/content";
import { draftSchema, createDraft } from "../lib/drafts";
test("All public artwork, collections, demos and drafts resolve", () => {
  for (const design of [...catalogue, ...archived]) {
    assert.ok(templateSchema.safeParse(design).success);
    for (const asset of [
      design.thumbnail,
      ...(design.listing ? [design.listing.image] : []),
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
  for (const [collection, art] of activeCollections) {
    assert.ok(discover(new URLSearchParams({ collection })).length > 0);
    assert.ok(existsSync("public/art/" + art + ".webp"));
  }
});
test("Filters intersect, prices sort and the original order stays intact", () => {
  const query = (q: string) => discover(new URLSearchParams(q));
  assert.equal(query("medium=Photo&language=Hindi").length, 1);
  assert.equal(
    query("q=palace&style=Heritage&collection=Royal+Heritage")[0].slug,
    "palace-garden-original",
  );
  assert.equal(query("sort=asc")[0].price, packages[0].price);
  assert.equal(query("sort=desc")[0].price, packages[2].price);
  assert.equal(query("price=Essential").length, 5);
  assert.ok(archived.length >= 6);
  assert.deepEqual(
    query("").map((d) => d.slug),
    [
      "palace-garden-original",
      "the-river-in-the-hem",
      "the-two-oclock-roofs",
      "two-keys-on-cloth",
      "the-window-seat",
      "where-the-tide-meets-us",
      "the-ivory-ascent",
      "the-jasmine-swing",
      "the-moonlit-baraat",
      "one-more-round",
      "after-the-bells",
      "a-postcard-from-kashmir",
      "the-first-rain",
      "up-before-the-sun",
      "the-sunday-show",
      "a-sea-of-stars",
      "wild-at-heart",
      "the-marigold-letter",
      "ivory-and-ink",
      "the-temple-courtyard",
      "pressed-memories",
      "the-wedding-gazette",
    ],
  );
  assert.equal(catalogue[0].slug, "palace-garden-original");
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
    const cover = catalogue.find((d) => d.id === tier.cover)!;
    assert.equal(cover.price, tier.price);
    assert.ok(existsSync("public" + cover.thumbnail));
    assert.ok(discover(new URLSearchParams({ price: tier.name })).length > 0);
  }
});

import { edits, highlights, relatedTo } from "../lib/showroom";
test("The gallery and reel each place every active invitation once", () => {
  const ids = catalogue.map((d) => d.id).sort();
  assert.deepEqual(edits.flatMap((e) => e.items.map((d) => d.id)).sort(), ids);
  assert.deepEqual(highlights.map((d) => d.id).sort(), ids);
  assert.deepEqual(
    highlights.slice(0, edits.length),
    edits.map((e) => e.items[0]),
  );
  for (const design of catalogue)
    assert.ok(relatedTo(design).every((d) => d.id !== design.id));
});

test("Reel and listing cards use small, locally available artwork", () => {
  for (const d of catalogue) {
    for (const image of [d.assets[0], d.listing?.image ?? d.thumbnail]) {
      const file = "public" + thumbPath(image);
      assert.ok(
        statSync(file).size <= 110 * 1024,
        file +
          " exceeds the 110 KiB card budget. Run node scripts/build-thumbs.mjs and review the crop.",
      );
    }
  }
});
