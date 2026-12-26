import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getDraftDesign, sample } from "../lib/catalogue";
import { weddingSchema, type WeddingContent } from "../lib/content";
import { legacyManifestSchema, resolveInvitation } from "../lib/manifest";

const house = getDraftDesign("the-house-of-hours")!;
const fixture = legacyManifestSchema.parse(
  JSON.parse(readFileSync("docs/product/house.current.json", "utf8")),
);

function makeEvents(count: number, date = "2028-11-15") {
  return Array.from({ length: count }, (_, i) => ({
    title: `Event ${i + 1}`,
    date,
    time: `${String((8 + i) % 24).padStart(2, "0")}:30`,
    venue: i % 2 === 0 ? "Paper Court" : "Lantern Hall",
    address: "7 Marigold Lane, Jaipur",
    map: "",
  }));
}

test("House legacy manifest matches default w4 sample without mutating input", () => {
  const data = sample(house);
  const snapshot = structuredClone(data);
  const resolved = resolveInvitation(house, data, fixture);

  assert.deepEqual(data, snapshot);
  assert.equal(resolved.designId, "w4");
  assert.equal(resolved.designVersion, 1);
  assert.equal(resolved.renderer, "hours");
  assert.equal(resolved.language, "English");
  assert.deepEqual(resolved.palette, house.palettes[0]);
  assert.equal(resolved.events.count, 4);
  assert.deepEqual(resolved.events.days, ["2028-11-14", "2028-11-15"]);
  assert.deepEqual(resolved.events.lights, [
    "morning",
    "gold",
    "noon",
    "night",
  ]);
  assert.deepEqual(resolved.audio, { active: false, reason: "unsupported" });
  assert.deepEqual(resolved.roles.itinerary, {
    active: false,
    reason: "unsupported",
  });
  assert.equal(resolved.roles.countdown.active, true);
  assert.equal(resolved.roles.families.active, true);
  assert.equal(resolved.roles.timeline.active, true);
  assert.equal(resolved.roles.gallery.active, true);
  assert.equal(resolved.roles.blessing.active, true);
  assert.equal(resolved.roles.venue.active, true);
  assert.equal(resolved.roles.rsvp.active, true);
  assert.equal(resolved.roles.story.active, true);
  assert.equal(resolved.roles.assistance.active, true);
  assert.equal(resolved.actions.open.active, true);
  assert.equal(resolved.actions.dayJump.active, true);
  assert.equal(resolved.actions.eventJump.active, true);
  assert.equal(resolved.actions.changeLight.active, true);
  assert.equal(resolved.actions.directions.active, true);
  assert.equal(resolved.actions.replyDemo.active, true);
  assert.equal(resolved.assets.courtyard?.morning, "/art/house-court.webp");
  assert.equal(resolved.assets.courtyard?.share, "/art/house-share.webp");
  assert.equal(resolved.assets.courtyard?.noon, "/art/house-noon.webp");
  assert.equal(resolved.assets.courtyard?.gold, "/art/house-gold.webp");
  assert.equal(resolved.assets.courtyard?.night, "/art/house-night.webp");
  assert.equal(resolved.assets.housePetal, "/art/house-petal.webp");
  assert.equal(resolved.assets.gallery.length, 2);
});

test("House resolver matches single-day, 1-event and 15-event dial boundaries", () => {
  const base = sample(house);

  const single = resolveInvitation(
    house,
    { ...base, events: makeEvents(1) },
    fixture,
  );
  assert.deepEqual(single.actions.dayJump, {
    active: false,
    reason: "unavailable",
  });
  assert.deepEqual(single.actions.eventJump, {
    active: false,
    reason: "unavailable",
  });
  assert.deepEqual(single.actions.changeLight, {
    active: true,
    reason: "active",
  });

  const manySameDay = resolveInvitation(
    house,
    { ...base, events: makeEvents(15) },
    fixture,
  );
  assert.equal(manySameDay.events.count, 15);
  assert.deepEqual(manySameDay.events.days, ["2028-11-15"]);
  assert.deepEqual(manySameDay.actions.dayJump, {
    active: false,
    reason: "unavailable",
  });
  assert.deepEqual(manySameDay.actions.eventJump, {
    active: false,
    reason: "unavailable",
  });
  assert.deepEqual(manySameDay.actions.changeLight, {
    active: true,
    reason: "active",
  });
});

test("House resolver handles palettes, Hindi, empty optionals and inert legacy music URL", () => {
  const base = sample(house);
  const minimal: WeddingContent = weddingSchema.parse({
    ...base,
    partner1: { name: "Ira Sen", family: "" },
    partner2: { name: "Neel Rao", family: "" },
    blessing: "",
    contact: "",
    language: "Hindi",
    palette: 1,
    music: "https://example.com/legacy-song.mp3",
  });

  const resolved = resolveInvitation(house, minimal, fixture);
  assert.equal(resolved.language, "Hindi");
  assert.deepEqual(resolved.palette, house.palettes[1]);
  assert.deepEqual(resolved.roles.families, { active: false, reason: "empty" });
  assert.deepEqual(resolved.roles.blessing, { active: false, reason: "empty" });
  assert.deepEqual(resolved.roles.assistance, {
    active: false,
    reason: "empty",
  });
  assert.deepEqual(resolved.audio, { active: false, reason: "unsupported" });
});

test("House resolver covers all 16 combinations of enabled flags", () => {
  const base = sample(house);
  for (let mask = 0; mask < 16; mask++) {
    const enabled = {
      countdown: Boolean(mask & 1),
      story: Boolean(mask & 2),
      gallery: Boolean(mask & 4),
      rsvp: Boolean(mask & 8),
    };
    const resolved = resolveInvitation(house, { ...base, enabled }, fixture);
    assert.equal(resolved.roles.countdown.active, enabled.countdown);
    assert.equal(resolved.roles.story.active, enabled.story);
    assert.equal(resolved.roles.gallery.active, enabled.gallery);
    assert.equal(resolved.roles.rsvp.active, enabled.rsvp);
    assert.equal(resolved.actions.replyDemo.active, enabled.rsvp);
    assert.equal(
      resolved.assets.gallery.length,
      enabled.gallery ? base.gallery.length : 0,
    );
    if (!enabled.rsvp)
      assert.equal(resolved.actions.replyDemo.reason, "prerequisiteMissing");
    if (!enabled.gallery)
      assert.equal(resolved.roles.gallery.reason, "disabled");
  }
});

test("Manifest resolver rejects mismatched design identity", () => {
  const royal = getDraftDesign("royal-affair")!;
  assert.throws(
    () => resolveInvitation(royal, sample(royal), fixture),
    /Manifest mismatch/,
  );
});
