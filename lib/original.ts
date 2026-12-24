import { weddingSchema } from "./content";
import { greetings } from "./palace";
const place = "Fateh Sagar Lake, Udaipur";
const ceremony = (
  title: string,
  date: string,
  time: string,
  venue: string,
) => ({
  title,
  date,
  time,
  venue,
  address: "Near " + place + ", Rajasthan",
  map:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(place),
});
export const originalWedding = weddingSchema.parse({
  partner1: {
    name: "Aarav",
    bio: "A photographer who finds the best light just before sunset.",
    family: "Sonal & Vikram Mehta",
  },
  partner2: {
    name: "Mahi",
    bio: "A designer with a fondness for old postcards and morning chai.",
    family: "Amita & Nilesh Shah",
  },
  date: "2029-11-25",
  timezone: "Asia/Kolkata",
  blessing: greetings.Jain,
  message: "A celebration of love and togetherness.",
  events: [
    ceremony("Haldi", "2029-11-23", "10:00", "Marigold Courtyard"),
    ceremony("Mehndi & Sangeet", "2029-11-23", "18:00", "The Terrace"),
    ceremony("Mayra & Binola", "2029-11-24", "17:00", "Kesar Pavilion"),
    ceremony("Shubh Vivah", "2029-11-25", "10:30", "Lakeview Haveli"),
    ceremony("Reception", "2029-11-25", "19:30", "The Lantern Lawn"),
  ],
  story:
    "We met on a walk beside the lake. Now we’re returning to its shores with our favourite people to begin our life together. We would love to have you there.",
  portrait: "/art/classic-couple.webp",
  gallery: [
    "/art/classic-couple.webp",
    "/art/classic-walk.webp",
    "/art/classic-tea.webp",
    "/art/arches.webp",
    "/art/hands.webp",
    "/art/night.webp",
  ],
  contact:
    "Aarav|Groom|0000000000\nVikram|Groom’s father|0000000000\nJay|Groom’s uncle|0000000000",
  rsvp: { deadline: "2029-11-05", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
});
