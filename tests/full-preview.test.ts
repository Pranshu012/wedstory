import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogue } from "../lib/catalogue";
import { fullPreview } from "../lib/full-preview";
import { weddingSchema } from "../lib/content";
import { guestSnapshot } from "../lib/delivery";
import { contactDetails, dialNumber } from "../lib/contacts";
const wedding = weddingSchema.parse({
  partner1: { name: "Rishi" },
  partner2: { name: "Kavya" },
  date: "2032-03-01",
  timezone: "Asia/Kolkata",
  message: "We would love to see you.",
  events: [
    {
      date: "2032-03-01",
      time: "17:30",
      title: "Wedding",
      venue: "Lotus House",
      address: "Lake Road",
      map: "",
    },
  ],
  gallery: [],
  story: "",
  contacts: [],
  rsvp: { deadline: "", guestLimit: 2 },
  language: "English",
  enabled: { gallery: false, story: false, rsvp: true, countdown: true },
  palette: 0,
});
test("All personalised previews tell a full story without adding fictional details to publication", () => {
  for (const design of catalogue) {
    const before = structuredClone(wedding);
    const shown = fullPreview(wedding, design);
    weddingSchema.parse(shown);
    assert.equal(shown.partner2.name, "Kavya");
    if (design.renderer === "bells") {
      assert.match(shown.story, /Rishi’s blue bicycle/);
      assert.match(shown.story, /Kavya had coaxed/);
      assert.doesNotMatch(shown.story, /Elise|Jude/);
      assert.match(shown.events[0].title, /Welcome tea/);
    }
    assert.ok(shown.partner1.bio && shown.partner2.family);
    assert.ok(
      shown.enabled.gallery &&
        shown.gallery.length &&
        shown.enabled.story &&
        shown.story,
    );
    assert.equal(shown.events[0].date, "2032-02-29");
    assert.deepEqual(shown.events[2], wedding.events[0]);
    assert.ok(contactDetails(shown).contacts.length);
    assert.ok(
      contactDetails(shown).contacts.every((c) => !dialNumber(c.phone)),
    );
    assert.deepEqual(wedding, before);
    const guest = guestSnapshot({
      data: wedding,
      slug: design.slug,
      version: design.version,
    }).data;
    assert.equal(guest.story, "");
    assert.equal(guest.events.length, 1);
    assert.equal(guest.gallery.length, 0);
    assert.deepEqual(guest.contacts, []);
  }
});
test("Customer wording, family, contacts, album, extra events and disabled RSVP take priority", () => {
  const own = {
    ...wedding,
    partner1: {
      ...wedding.partner1,
      family: "Family name",
      bio: "Our introduction",
    },
    events: [...wedding.events, { ...wedding.events[0], title: "Dinner" }],
    gallery: ["/art/night.webp"],
    story: "My own story",
    contacts: [{ name: "Ana", phone: "+12025550142" }],
    enabled: { ...wedding.enabled, rsvp: false },
  };
  for (const design of catalogue) {
    const preview = fullPreview(own, design);
    for (const key of [
      "partner1",
      "events",
      "gallery",
      "story",
      "contacts",
      "enabled",
    ] as const)
      assert.deepEqual(preview[key], own[key]);
  }
});
