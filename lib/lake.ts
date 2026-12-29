import { weddingSchema } from "./content";
const date = "2030-05-18",
  eve = "2030-05-17",
  address = "Gulnaar House, Boulevard Road, Srinagar, Kashmir";
export const lakeWedding = weddingSchema.parse({
  partner1: {
    name: "Naina",
    family: "Daughter of Alka and Rohit Suri",
    bio: "I’ve carried that little photograph in three different purses.",
  },
  partner2: {
    name: "Ved",
    family: "Son of Meena and Sanjay Khanna",
    bio: "I bought a whole box of film for the wedding. We’re getting everyone in this time.",
  },
  date,
  timezone: "Asia/Kolkata",
  lake: {
    welcome: "Meet us on Dal Lake",
    farewell: "The next photograph has you in it.",
  },
  message:
    "We’re going back to the lake where we first met. Join us in Srinagar for two days of music, our wedding vows and a long dinner under the mountains.",
  events: [
    {
      title: "Welcome kahwa",
      date: eve,
      time: "15:30",
      venue: "Chinar Terrace",
      address,
      map: "",
    },
    {
      title: "Sangeet",
      date: eve,
      time: "19:00",
      venue: "Walnut Hall",
      address,
      map: "",
    },
    {
      title: "Haldi",
      date,
      time: "09:00",
      venue: "Orchard Lawn",
      address,
      map: "",
    },
    {
      title: "Pheras",
      date,
      time: "11:00",
      venue: "Lakeside Mandap",
      address,
      map: "",
    },
    {
      title: "Wedding lunch",
      date,
      time: "13:00",
      venue: "Chinar Terrace",
      address,
      map: "",
    },
    {
      title: "Dinner & dancing",
      date,
      time: "19:30",
      venue: "Lantern Deck",
      address,
      map: "",
    },
  ],
  story:
    "There was one shot left in the red camera. We propped it between two cups of kahwa, set the timer and ran for the boat.\n\nWe were still halfway down the steps when the camera clicked. A lake, a mountain and two empty seats. We wrote the date on the back.\n\nYears later, it’s still our favourite picture of us.",
  portrait: "/art/lake-portrait.webp",
  gallery: ["/art/lake-kahwa.webp", "/art/lake-vista.webp"],
  contacts: [
    { name: "Tara Suri", relation: "Arrivals & stay", phone: "0000000000" },
    { name: "Rishi Khanna", relation: "Wedding events", phone: "0000000000" },
  ],
  rsvp: { deadline: "2030-04-20", guestLimit: 4 },
  language: "English",
  enabled: { story: true, gallery: true, countdown: true, rsvp: true },
  palette: 0,
  rooftops: { track: "library" },
});
