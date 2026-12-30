import { weddingSchema } from "./content";
const eve = "2030-02-15",
  date = "2030-02-16";
export const oceanWedding = weddingSchema.parse({
  partner1: {
    name: "Aanya",
    family: "Daughter of Mira and Sameer Rao",
    bio: "The first time I took him out on the water, he wore his best shoes.",
  },
  partner2: {
    name: "Ishaan",
    family: "Son of Lata and Anil Shah",
    bio: "I left them on the jetty. We went back the next day, and the next.",
  },
  date,
  timezone: "Asia/Kolkata",
  ocean: {
    welcome: "Come back to the island with us",
    farewell: "There’s room in our boat for you.",
  },
  message:
    "With the blessings of our families, we invite you to our wedding on Havelock Island. Come barefoot for the vows and stay for dinner beneath the palms.",
  story:
    "The moon had barely risen when we pushed away from the jetty. I dipped my fingers in the water and a thousand tiny lights followed the boat.\n\nIshaan whispered, “All the stars are down here.” For the rest of the crossing we kept one hand in the water and the other in each other’s.\n\nYears later, on that same stretch of sea, he asked if we could make the journey together for the rest of our lives.",
  events: [
    ["Haldi", eve, "11:00", "The Frangipani Grove"],
    ["Sangeet", eve, "18:30", "Lantern Court"],
    ["Wedding ceremony", date, "16:00", "Pearl Beach"],
    ["Dinner under the palms", date, "19:30", "The Lagoon Deck"],
  ].map(([title, date, time, venue]) => ({
    title,
    date,
    time,
    venue,
    address: "Nila Bay Retreat, Vijay Nagar, Swaraj Dweep, Andaman Islands",
    map: "",
  })),
  contacts: [
    { name: "Leela Rao", relation: "Ferry and stay", phone: "0000000000" },
    { name: "Arjun Shah", relation: "Wedding events", phone: "0000000000" },
  ],
  gallery: ["/art/tide-boat.webp", "/art/tide-walk.webp"],
  language: "English",
  palette: 0,
  rooftops: { track: "library" },
  rsvp: { guestLimit: 4, deadline: "2030-01-14" },
  enabled: { story: true, gallery: true, countdown: true, rsvp: true },
});
