import { weddingSchema } from "./content";

const address = "Varenna, Lake Como, Italy";
const date = "2028-09-09";

export const windowWedding = weddingSchema.parse({
  partner1: {
    name: "Mira",
    family: "Daughter of Nisha and Jay Mehta",
    bio: "On our first trip, Kabir stayed awake for six hours so I wouldn’t miss the first glimpse of the lake.",
  },
  partner2: {
    name: "Kabir",
    family: "Son of Tara and Amit Shah",
    bio: "Mira has kept every ticket we’ve ever bought. Even the one for the train we missed.",
  },
  date,
  timezone: "Europe/Rome",
  message:
    "Mira brings the coffee. Kabir picks the route. This September, join our families for a wedding by the lake.",
  blessing: "",
  events: [
    ["11:00", "Haldi", "Lemon Garden"],
    ["16:00", "Family welcome", "Villa Alba · Lake Terrace"],
    ["16:30", "Wedding ceremony", "Villa Alba · Lake Terrace"],
    ["19:30", "Dinner & dancing", "Villa Alba · Courtyard"],
  ].map(([time, title, venue]) => ({
    time,
    title,
    venue,
    address,
    date,
    map: "",
  })),
  story:
    "We’ve always taken turns at the window. On the way to Varenna, Kabir asked if we could share the view.\n\nWe were halfway across the lake before I noticed the question written on the back of my ticket. I wrote “yes” on his.",
  gallery: [
    "/art/como-sail.webp",
    "/art/como-coffee.webp",
    "/art/como-table.webp",
  ],
  contacts: [
    { name: "Neha", relation: "Sister", phone: "0000000000" },
    { name: "Aman", relation: "Travel help", phone: "0000000000" },
  ],
  contact:
    "For step-free access or help finding the terrace, ask for Neha at the villa entrance.",
  rsvp: { deadline: "2028-08-01", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
  windowSeat: {
    destination: "Lake Como · Italy",
    heading: "We saved you\nthe window seat.",
    farewell: "See you\nby the lake.",
    dedication: "Look for the red poppy.\nThat’s your place at our table.",
    mandap: true,
  },
});
