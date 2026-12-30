import { weddingSchema } from "./content";
const date = "2030-02-17",
  eve = "2030-02-16";
export const wildWedding = weddingSchema.parse({
  partner1: {
    name: "Leela",
    family: "Daughter of Neelam and Arun Mehta",
    bio: "I kept the sketch he made of that butterfly.",
  },
  partner2: {
    name: "Kabir",
    family: "Son of Charu and Dev Anand",
    bio: "I kept the two paper tickets in my wallet.",
  },
  date,
  timezone: "Asia/Kolkata",
  wild: {
    welcome: "Meet us under the banyan",
    farewell: "We’ll leave a lantern lit for you.",
  },
  message:
    "With our families, we invite you to Ranthambore for two days of music, slow breakfasts and a wedding under the tree where we got engaged.",
  story:
    "We had spent the whole morning looking for a tiger when a blue butterfly landed on the rim of Leela’s binoculars. Kabir tried to draw it on the back of a ticket. It came out looking like a bow tie.\n\nFour winters later, under a banyan at the edge of the forest, he handed her another drawing. This time the butterfly was carrying a tiny gold ring.",
  events: [
    ["Haldi in the orchard", eve, "10:30", "The Guava Grove"],
    ["Sangeet", eve, "18:30", "Lantern Pavilion"],
    ["Wedding ceremony", date, "16:00", "Banyan Lawn"],
    ["Dinner under the stars", date, "19:00", "The Lake Tent"],
  ].map(([title, date, time, venue]) => ({
    title,
    date,
    time,
    venue,
    address: "Semal Camp, Sherpur Road, Sawai Madhopur, Rajasthan",
    map: "",
  })),
  contacts: [
    { name: "Ila Mehta", relation: "Stay and transfers", phone: "0000000000" },
    {
      name: "Samir Anand",
      relation: "Wedding celebrations",
      phone: "0000000000",
    },
  ],
  gallery: [
    "/art/wild-tickets.webp",
    "/art/wild-ride.webp",
    "/art/wild-night.webp",
  ],
  palette: 0,
  language: "English",
  rooftops: { track: "library" },
  rsvp: { guestLimit: 4, deadline: "2030-01-18" },
  enabled: { countdown: true, gallery: true, story: true, rsvp: true },
});
