import { weddingSchema } from "./content";
import { greetings } from "./palace";

const celebration = (
  title: string,
  date: string,
  time: string,
  venue: string,
  area: string,
) => ({
  title,
  date,
  time,
  venue,
  address: area + ", Jaipur",
  map:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(area + ", Jaipur"),
});

export const rooftopWedding = weddingSchema.parse({
  partner1: {
    name: "Tara",
    family: "Meena & Rakesh Soni",
    bio: "I said the kite was for catching the wind. My sister knew why I checked the roof across the lane first.",
  },
  partner2: {
    name: "Kabir",
    family: "Veena & Mohan Mehta",
    bio: "I kept a stool by the stairs so I could see that first flash of yellow. I was usually waiting by ten to two.",
  },
  date: "2029-02-17",
  timezone: "Asia/Kolkata",
  blessing: greetings.Hindu,
  message:
    "Our families invite you back to the lane where we grew up. Come for the music, stay for the wedding, and save us a dance on the roof.",
  events: [
    celebration("Haldi", "2029-02-16", "10:00", "Tara’s terrace", "Kishanpole"),
    celebration(
      "Sangeet",
      "2029-02-16",
      "19:00",
      "Kabir’s terrace",
      "Chaura Rasta",
    ),
    celebration(
      "Wedding",
      "2029-02-17",
      "14:00",
      "The family haveli",
      "Johari Bazaar",
    ),
  ],
  story:
    "One Sunday the string snapped. Kabir ran three streets in his slippers and came back with a torn kite, two paper cups of chai and the widest grin.\n\nYears later, when I moved away, he posted me that same kite. He’d mended it with a strip from the edge of a train ticket.\n\nOn the back he’d written, “I’m coming home on Sunday. Upstairs at two?”",
  portrait: "/art/roofs-portrait.webp",
  gallery: ["/art/arches.webp", "/art/hands.webp", "/art/night.webp"],
  contacts: [
    { name: "Mira", relation: "Cousin", phone: "0000000000" },
    { name: "Rohan", relation: "Brother", phone: "0000000000" },
  ],
  contact:
    "Ask for Mira at the haveli gate. She can show you the lift to the terrace and help arrange a ride home.",
  rsvp: { deadline: "2029-02-01", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
  rooftops: {
    city: "Jaipur",
    signal:
      "Every Sunday at two, I flew a yellow kite.\nThat meant “come upstairs.”",
    answer: "He always came.\nThen one day, he asked me to stay.",
    farewell: "At two, as always.",
    wish: "This time, we’ll be on the same roof.\nWill you come upstairs too?",
    track: "library",
    volume: 52,
    start: 0,
    end: 0,
    families: true,
    timeline: true,
    venue: true,
    itinerary: true,
  },
});
