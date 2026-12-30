import { weddingSchema } from "./content";
const date = "2030-02-09",
  eve = "2030-02-08";
export const sunWedding = weddingSchema.parse({
  partner1: {
    name: "Aditi",
    family: "Daughter of Kavita and Rakesh Joshi",
    bio: "I brought a camera. There isn’t a single picture from that morning.",
  },
  partner2: {
    name: "Vihaan",
    family: "Son of Nandini and Ajay Soni",
    bio: "I set five alarms for the second date. She was already on the roof.",
  },
  date,
  timezone: "Asia/Kolkata",
  sun: {
    welcome: "Save us a morning",
    farewell: "From two cups of chai to a table full of you.",
  },
  message:
    "With our families, we invite you to Jaipur. Come for the music on Friday, stay for the wedding on Saturday and join us on the terrace for dinner under the stars.",
  story:
    "We met on a rooftop to watch the sun rise over Jaipur. Two cups of chai later, someone downstairs called us for breakfast. We’d talked straight through the sunrise.\n\nSix winters later we finally saw it, from a balloon above the city. Somewhere between the rooftops and the clouds, we decided to get married.",
  events: [
    ["Mehendi & chai", eve, "15:30", "Marigold Court"],
    ["Sangeet", eve, "19:00", "The Mirror Room"],
    ["Wedding ceremony", date, "10:00", "The Sun Pavilion"],
    ["Dinner under the stars", date, "19:30", "The Upper Terrace"],
  ].map(([title, date, time, venue]) => ({
    title,
    date,
    time,
    venue,
    address: "Aabha Bagh, Amer Road, Jaipur, Rajasthan",
    map: "",
  })),
  contacts: [
    { name: "Kavya Joshi", relation: "Travel and stay", phone: "0000000000" },
    { name: "Arjun Soni", relation: "Wedding events", phone: "0000000000" },
  ],
  gallery: ["/art/classic-tea.webp", "/art/classic-walk.webp"],
  language: "English",
  palette: 0,
  rooftops: { track: "library" },
  rsvp: { guestLimit: 4, deadline: "2030-01-25" },
  enabled: { story: true, gallery: true, countdown: true, rsvp: true },
});
