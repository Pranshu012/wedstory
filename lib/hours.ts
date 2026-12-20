import { weddingSchema } from "./content";

export function lightAt(time: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return "neutral";
  const hour = Number(time.slice(0, 2));
  return hour < 6 || hour >= 19
    ? "night"
    : hour < 11
      ? "morning"
      : hour < 16
        ? "noon"
        : "gold";
}

const court = {
  venue: "Paper Court",
  address: "7 Marigold Lane, Gulmohar Bagh, Jaipur",
  map: "",
};
const hall = {
  venue: "Lantern Hall",
  address: "2 Jasmine Walk, Gulmohar Bagh, Jaipur",
  map: "",
};
export const houseWedding = weddingSchema.parse({
  partner1: { name: "Ira Sen", family: "Leela & Dev Sen" },
  partner2: { name: "Neel Rao", family: "Anita & Mohan Rao" },
  date: "2028-11-15",
  timezone: "Asia/Kolkata",
  blessing: "May our home always have room for one more.",
  message:
    "We’re getting married in the house where we first danced. Come early for chai, stay for the last song, and save us a place beside you.",
  events: [
    { ...court, date: "2028-11-14", time: "10:00", title: "Garden brunch" },
    { ...hall, date: "2028-11-14", time: "18:00", title: "Sangeet" },
    { ...court, date: "2028-11-15", time: "11:30", title: "Wedding ceremony" },
    {
      ...hall,
      date: "2028-11-15",
      time: "20:00",
      title: "Dinner under the stars",
    },
  ],
  story:
    "We met at a cousin’s sangeet. When the speakers cut out, Neel kept singing. Ira knew the second verse. By the time the music came back, we were the only two still dancing.\n\nFive years later we came back to the courtyard with a little radio and two cups of chai. This time, halfway through the second verse, Ira asked a question. Neel missed his cue for the first time in his life. Then he said yes.",
  gallery: ["/art/house-portrait.webp", "/art/house-walk.webp"],
  contact:
    "For a lift between venues or help with step-free access, ask for Mira at the Paper Court welcome desk.",
  rsvp: { deadline: "2028-10-20", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
});
