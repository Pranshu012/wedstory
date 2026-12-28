import { weddingSchema } from "./content";
import { greetings } from "./palace";

const date = "2029-01-21",
  address = "Ambar Baag, Udaipur, Rajasthan";
export const ivoryWedding = weddingSchema.parse({
  partner1: {
    name: "Reva",
    family: "Minal and Harsh Doshi",
    bio: "I draw every arch we pass. He always waits for me to finish.",
  },
  partner2: {
    name: "Jinay",
    family: "Nita and Parag Shah",
    bio: "I keep the flowers that fall into her sketchbook.",
  },
  date,
  timezone: "Asia/Kolkata",
  blessing: greetings.Jain,
  message:
    "Jai Jinendra. With our families’ blessings, we invite you to witness our marriage. May we carry gentleness into every word, every meal and every step we take together.",
  ivory: {
    welcome: "Two families, one path",
    farewell: "We’ll leave two lamps lit for you.",
  },
  events: [
    {
      title: "Mehendi in the garden",
      date: "2029-01-20",
      time: "14:30",
      venue: "Jasmine Terrace",
      address,
      map: "",
    },
    {
      title: "Navkar Mantra recitation",
      date,
      time: "08:00",
      venue: "Marble Hall",
      address,
      map: "",
    },
    {
      title: "Wedding ceremony",
      date,
      time: "10:15",
      venue: "The Sun Court",
      address,
      map: "",
    },
    {
      title: "Jain lunch",
      date,
      time: "12:30",
      venue: "Mango Grove",
      address,
      map: "",
    },
  ],
  story:
    "The first time we walked up the hill, we stopped at the same arch. One of us sat down to draw it. The other held the page against the wind.\n\nA marigold slipped between the pages. When we began planning our wedding, we took out that old sketchbook and found it there, still gold.",
  portrait: "/art/ivory-portrait.webp",
  gallery: ["/art/ivory-book.webp", "/art/ivory-garlands.webp"],
  contacts: [
    {
      name: "Pooja Doshi",
      relation: "Guest arrangements",
      phone: "0000000000",
    },
    { name: "Naman Shah", relation: "Travel", phone: "0000000000" },
  ],
  rsvp: { deadline: "2029-01-04", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
  rooftops: { track: "library" },
});
