import { weddingSchema } from "./content";
const date = "2029-07-18",
  eve = "2029-07-17";
export const rainWedding = weddingSchema.parse({
  partner1: {
    name: "Ira",
    family: "Daughter of Pallavi and Deepak Mehta",
    bio: "I had an umbrella in my bag. I never told him.",
  },
  partner2: {
    name: "Neel",
    family: "Son of Amrita and Harish Shah",
    bio: "I still take the longer route when we walk together.",
  },
  date,
  timezone: "Asia/Kolkata",
  rain: {
    welcome: "Together with our families",
    farewell: "This time, we’ve saved two seats for you.",
  },
  message:
    "Join us in Udaipur for two evenings by the water, a courtyard full of music and the beginning of our life together.",
  story:
    "It rained for eleven minutes. We walked the long way home under one red umbrella.\n\nEvery July since, we’ve gone back to the same steps with two cups of tea. This year, we’re bringing everyone we love.",
  events: [
    ["Mehendi", eve, "16:00", "Mango Court"],
    ["Sangeet", eve, "20:00", "Mirror Hall"],
    ["Wedding ceremony", date, "17:30", "Lake Terrace"],
  ].map(([title, date, time, venue]) => ({
    title,
    date,
    time,
    venue,
    address: "Nira Bagh, Udaipur, Rajasthan",
    map: "",
  })),
  gallery: ["/art/classic-tea.webp", "/art/classic-walk.webp"],
  contacts: [
    { name: "Anu Mehta", relation: "Stay and travel", phone: "0000000000" },
    { name: "Parth Shah", relation: "Celebrations", phone: "0000000000" },
  ],
  rsvp: { guestLimit: 4, deadline: "2029-07-01" },
  language: "English",
  enabled: { story: true, gallery: true, rsvp: true, countdown: true },
  palette: 0,
  rooftops: { track: "library" },
});
