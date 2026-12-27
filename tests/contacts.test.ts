import { test } from "node:test";
import assert from "node:assert/strict";
import {
  contactDetails,
  contactsSchema,
  dialNumber,
  demoPhone,
} from "../lib/contacts";
import { guestSnapshot } from "../lib/delivery";
import { catalogue, sample } from "../lib/catalogue";
import { snapshot } from "../original/snapshot";
test("Guest contacts validate entries and normalise phone destinations", () => {
  assert.equal(dialNumber("98765 43210"), "+919876543210");
  assert.equal(dialNumber("+1 (202) 555-0142"), "+12025550142");
  assert.equal(dialNumber(demoPhone), "");
  for (const phone of [
    "1234",
    "123ABC1234",
    "tel:1234",
    "+91 123456789",
    "+1;2025550142",
  ]) {
    assert.equal(
      contactsSchema.safeParse([{ name: "Host", phone }]).success,
      false,
    );
  }
  assert.equal(
    contactsSchema.safeParse([{ name: "  ", phone: demoPhone }]).success,
    false,
  );
  assert.equal(
    contactsSchema.safeParse(Array(5).fill({ name: "Host", phone: demoPhone }))
      .success,
    false,
  );
});
test("Saved contact notes and older Palace contacts survive the shared editor and guest publishing", () => {
  const note = "Meet at the gate";
  assert.deepEqual(contactDetails({ contact: note }), {
    contact: note,
    contacts: [],
  });
  const { contacts } = contactDetails({
    contact: "Asha|Sister|+12025550142\nKiran|Brother|+12025550119",
  });
  assert.equal(contacts.length, 2);
  for (const design of catalogue) {
    const data = { ...sample(design), contact: note, contacts };
    const guest = guestSnapshot({
      slug: design.slug,
      version: design.version,
      data,
    });
    assert.deepEqual(guest.data.contacts, contacts);
    assert.equal(guest.data.contact, note);
    assert.equal(snapshot(guest.data).contacts[1].name, "Kiran");
  }
});
