import {
  contactDetails,
  dialNumber,
  showPhone,
  demoPhone,
} from "../lib/contacts";
import { directions, type WeddingContent } from "../lib/content";
import { guestTime } from "../lib/palace";
import type {
  PublicWeddingSnapshot,
  PublicFamilyMember,
} from "./modules/publishing/domain/public-snapshot.schema";
const captions: Record<string, string> = {
  "/art/classic-couple.webp": "Just the two of us",
  "/art/classic-walk.webp": "A walk by the lake",
  "/art/classic-tea.webp": "Chai for two",
  "/art/arches.webp": "Among the arches",
  "/art/hands.webp": "Hand in hand",
  "/art/night.webp": "Our city of lights",
};
const descriptions: Record<string, string> = {
  Haldi:
    "Bring your brightest yellows for a morning of turmeric, music and laughter.",
  "Mehndi & Sangeet":
    "Henna in the courtyard, followed by dancing under the stars.",
  "Mayra & Binola":
    "An evening in honour of the family traditions we grew up with.",
  "Shubh Vivah":
    "Please join our families as we exchange our vows by the lake.",
  Reception: "Stay for dinner and the first dance of our married life.",
};
export function snapshot(data: WeddingContent): PublicWeddingSnapshot {
  const { partner1: groom, partner2: bride } = data;
  const person = (p: typeof groom) => ({
    fullName: p.name,
    bio: p.bio,
    avatarUrl: data.portrait,
  });
  const family: PublicFamilyMember[] = [];
  if (groom.family?.trim())
    family.push({
      side: "groom",
      name: groom.family,
      relation: "Parents of the Groom",
    });
  if (bride.family?.trim())
    family.push({
      side: "bride",
      name: bride.family,
      relation: "Parents of the Bride",
    });
  const ceremony =
    data.events.find((e) => e.date === data.date) ?? data.events[0];
  const schedule = data.events.map((e, i) => ({
    id: String(i),
    name: e.title,
    startTime: guestTime(e.time).toUpperCase(),
    date: e.date,
    venueName: e.venue,
    directionsUrl: directions(e),
    description: descriptions[e.title] ?? e.address,
    activities:
      e.title === "Mayra & Binola" && e.time === "17:00"
        ? ["5:00 PM – Mayra", "6:00 PM – Binola"]
        : undefined,
  }));
  const details = contactDetails(data);
  const contacts = details.contacts.map((person, i) => ({
    id: String(i),
    name: person.name,
    relation: person.relation || "Family",
    phone: dialNumber(person.phone) || demoPhone,
    displayPhone: showPhone(person.phone),
  }));
  const city =
    ceremony?.address === "Near Fateh Sagar Lake, Udaipur, Rajasthan"
      ? "Udaipur"
      : "";
  return {
    slug: "groom",
    weddingTitle: data.message,
    eventDate: data.date,
    eventStartTime: ceremony?.time,
    timezone: data.timezone,
    couple: {
      groom: person(groom),
      bride: person(bride),
      story: data.enabled.story ? data.story : "",
    },
    family,
    schedule,
    contacts,
    contactNote: details.contact,
    gallery: data.enabled.gallery
      ? data.gallery.map((url) => ({
          url,
          aspectRatio: "4:5",
          caption: captions[url],
        }))
      : [],
    ceremonialNote: schedule.some((e) => e.name === "Shubh Vivah")
      ? {
          label: "Ceremonial Note",
          title: "Baraat",
          message:
            "Please gather at the courtyard entrance one hour before the wedding ceremony.",
        }
      : undefined,
    isVenueEnabled: !!ceremony,
    venue: ceremony
      ? {
          name: ceremony.venue,
          address: ceremony.address,
          city,
          directionsUrl: directions(ceremony),
          googleMapsEmbedUrl:
            "https://www.google.com/maps?z=15&output=embed&q=" +
            encodeURIComponent(
              ceremony.address === "Near Fateh Sagar Lake, Udaipur, Rajasthan"
                ? "Fateh Sagar Lake, Udaipur"
                : ceremony.address,
            ),
        }
      : undefined,
    interactive: {
      envelopeSealText: "",
      scratchDateText: data.date,
      invocationText: data.blessing,
      backgroundMusicUrl:
        data.rooftops?.track === "none"
          ? undefined
          : data.rooftops?.track === "upload" && data.rooftops.mp3
            ? data.rooftops.mp3
            : "/audio/two-banks.mp3",
      musicTitle:
        data.rooftops?.track === "upload" ? "Custom music" : "Two Banks",
    },
  };
}
