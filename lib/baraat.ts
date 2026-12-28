import { weddingSchema } from "./content";
import { greetings } from "./palace";
const date = "2029-11-25",
  eve = "2029-11-24",
  address = "Gulab Mahal, Amer Road, Jaipur, Rajasthan";
export const baraatWedding = weddingSchema.parse({
  partner1: {
    name: "Ira",
    family: "Radhika and Mahesh Rathore",
    bio: "I thought he’d forgotten my birthday. Then I saw the blue bird on my windowsill.",
  },
  partner2: {
    name: "Veer",
    family: "Sandhya and Rajiv Singh",
    bio: "It took me six tries to get the beak right. She still has the first five.",
  },
  date,
  timezone: "Asia/Kolkata",
  blessing: greetings.Hindu,
  baraat: {
    welcome: "A letter from Jaipur",
    farewell: "Look up when you hear the dhol. We’ll be waiting for you.",
  },
  message:
    "With the blessings of Lord Ganesha and our families, we invite you to join our baraat, gather around the sacred fire and witness our seven vows.",
  events: [
    {
      title: "Mehendi",
      date: eve,
      time: "12:30",
      venue: "Rose Garden",
      address,
      map: "",
    },
    {
      title: "Sangeet",
      date: eve,
      time: "19:00",
      venue: "Sheesh Courtyard",
      address,
      map: "",
    },
    {
      title: "Haldi",
      date,
      time: "10:00",
      venue: "Sun Pavilion",
      address,
      map: "",
    },
    {
      title: "Baraat",
      date,
      time: "16:30",
      venue: "Suraj Gate",
      address,
      map: "",
    },
    {
      title: "Jaimala",
      date,
      time: "18:00",
      venue: "Palace Terrace",
      address,
      map: "",
    },
    {
      title: "Pheras",
      date,
      time: "20:30",
      venue: "The Peacock Mandap",
      address,
      map: "",
    },
  ],
  story:
    "On the inside of that little paper bird was a question. Could we watch the moon rise together?\n\nI folded my answer into a second bird. We spent the evening on the roof, eating hot kachoris out of a paper bag. The moon never made it through the clouds.\n\nOn our wedding night we’re going back up to the terrace. This time we’d love you to come too.",
  portrait: "/art/baraat-portrait.webp",
  gallery: ["/art/baraat-birds.webp", "/art/baraat-dance.webp"],
  contacts: [
    { name: "Kavya Rathore", relation: "Stay & arrivals", phone: "0000000000" },
    {
      name: "Dhruv Singh",
      relation: "Baraat & directions",
      phone: "0000000000",
    },
  ],
  rsvp: { deadline: "2029-11-01", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
  rooftops: { track: "library" },
});
