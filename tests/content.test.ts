import { test } from "node:test";
import assert from "node:assert/strict";
import { directions, displayDate, weddingSchema, demo } from "../lib/content";
import { getDraftDesign, sample } from "../lib/catalogue";
import { createDraft, draftSchema } from "../lib/drafts";
import { guestTime } from "../lib/palace";
import { originalWedding } from "../lib/original";
import { rooftopWedding } from "../lib/rooftops";
import { snapshot } from "../original/snapshot";

const fakeMp3 = "data:audio/mpeg;base64,SUQzAw==";

test("Rooftops audio validation checks upload, start and end bounds", () => {
  const base = rooftopWedding;
  assert.ok(weddingSchema.safeParse(base).success);

  // Explicit none ignores start/end values
  assert.ok(
    weddingSchema.safeParse({
      ...base,
      rooftops: { ...base.rooftops, track: "none", start: 200, end: 10 },
    }).success,
  );

  // Library track is 144s: start >= 144, end <= start, and end > 144 fail
  assert.ok(
    !weddingSchema.safeParse({
      ...base,
      rooftops: { ...base.rooftops, track: "library", start: 144, end: 0 },
    }).success,
  );
  assert.ok(
    !weddingSchema.safeParse({
      ...base,
      rooftops: { ...base.rooftops, track: "library", start: 40, end: 40 },
    }).success,
  );
  assert.ok(
    !weddingSchema.safeParse({
      ...base,
      rooftops: { ...base.rooftops, track: "library", start: 10, end: 145 },
    }).success,
  );
  assert.ok(
    weddingSchema.safeParse({
      ...base,
      rooftops: { ...base.rooftops, track: "library", start: 10, end: 144 },
    }).success,
  );

  // Uploaded track requires mp3 and finite positive duration
  assert.ok(
    !weddingSchema.safeParse({
      ...base,
      rooftops: { ...base.rooftops, track: "upload", mp3: undefined },
    }).success,
  );
  assert.ok(
    !weddingSchema.safeParse({
      ...base,
      rooftops: {
        ...base.rooftops,
        track: "upload",
        mp3: fakeMp3,
        duration: undefined,
      },
    }).success,
  );
  assert.ok(
    !weddingSchema.safeParse({
      ...base,
      rooftops: {
        ...base.rooftops,
        track: "upload",
        mp3: fakeMp3,
        duration: 60,
        start: 5,
        end: 65,
      },
    }).success,
  );
  assert.ok(
    weddingSchema.safeParse({
      ...base,
      rooftops: {
        ...base.rooftops,
        track: "upload",
        mp3: fakeMp3,
        duration: 60,
        start: 5,
        end: 45,
      },
    }).success,
  );
});

test("directions, displayDate and guestTime format values safely", () => {
  const custom = {
    ...demo.events[0],
    map: "https://maps.example.com/lotus-haveli",
  };
  assert.equal(directions(custom), "https://maps.example.com/lotus-haveli");

  const fallback = directions({ ...demo.events[0], map: "" });
  assert.match(fallback, /^https:\/\/www\.google\.com\/maps\/search\/\?api=1/);
  assert.match(fallback, /Lotus%20Haveli/);

  assert.equal(displayDate("2028-02-18", false), "18 February 2028");
  assert.match(displayDate("2028-02-18", true), /2028/);
  assert.equal(displayDate("invalid"), "—");

  assert.equal(guestTime("00:00"), "12:00 am");
  assert.equal(guestTime("09:05"), "9:05 am");
  assert.equal(guestTime("12:00"), "12:00 pm");
  assert.equal(guestTime("19:30"), "7:30 pm");
  assert.equal(guestTime("soon"), "soon");
});

test("Original snapshot adapter maps groom-first data, contacts and fallbacks", () => {
  const snap = snapshot(originalWedding);
  assert.equal(snap.couple.groom.fullName, originalWedding.partner1.name);
  assert.equal(snap.couple.bride.fullName, originalWedding.partner2.name);
  assert.equal(snap.family.length, 2);
  assert.equal(snap.family[0].side, "groom");
  assert.equal(snap.family[1].side, "bride");
  assert.equal(snap.ceremonialNote?.title, "Baraat");
  assert.equal(snap.contacts[0].phone, "0000000000");
  assert.equal(snap.contacts[0].displayPhone, "+91 00000 00000");
  assert.equal(snap.venue?.city, "Udaipur");

  const hidden = snapshot({
    ...originalWedding,
    enabled: { ...originalWedding.enabled, story: false, gallery: false },
    contact: "Maya|Sister|+919876543210",
    events: [
      {
        title: "Reception",
        date: "2030-01-01",
        time: "19:00",
        venue: "Garden Hall",
        address: "10 Park Road, Jaipur",
        map: "",
      },
    ],
  });
  assert.equal(hidden.couple.story, "");
  assert.deepEqual(hidden.gallery, []);
  assert.equal(hidden.ceremonialNote, undefined);
  assert.equal(hidden.contacts[0].phone, "+919876543210");
  assert.equal(hidden.venue?.name, "Garden Hall");
  assert.equal(hidden.venue?.city, "");
});

test("draftSchema enforces slug, version and supported language", () => {
  const editorial = getDraftDesign("the-editorial")!;
  const draft = createDraft(editorial, sample(editorial));
  assert.ok(draftSchema.safeParse(draft).success);
  assert.ok(
    !draftSchema.safeParse({ ...draft, slug: "missing-design" }).success,
  );
  assert.ok(!draftSchema.safeParse({ ...draft, version: 2 }).success);
  assert.ok(
    !draftSchema.safeParse({
      ...draft,
      data: { ...draft.data, language: "Hindi" },
    }).success,
  );
});
