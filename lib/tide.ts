import { weddingSchema } from "./content";

const date = "2029-02-14";
const address = "Saffron Bay, South Goa";

export const tideWedding = weddingSchema.parse({
  partner1: {
    name: "Anika",
    family: "Nisha and Sanjay Shah",
    bio: "I knew it was love when he learned to make chai exactly the way my grandmother does.",
  },
  partner2: {
    name: "Ishaan",
    family: "Meera and Vijay Rao",
    bio: "She can name every fishing boat in the bay. I still think she makes a few of them up.",
  },
  date,
  timezone: "Asia/Kolkata",
  message:
    "We’d carry two cups of chai and stay until the fishing boats came home. This time, we’d love you to walk with us.",
  tide: {
    destination: "South Goa · India",
    heading: "Every Sunday, we walked\nto the water.",
    farewell: "We saved\nyou a seat.",
    travel:
      "A shuttle leaves the hotel lobby at 4:30 pm on the wedding day. Wear something light for the sand.",
  },
  events: [
    {
      date: "2029-02-13",
      time: "16:00",
      title: "Mehendi & chai",
      venue: "The Coconut Grove",
      address,
      map: "",
    },
    {
      date,
      time: "17:15",
      title: "Wedding ceremony",
      venue: "The Palm Lawn",
      address,
      map: "",
    },
    {
      date,
      time: "19:30",
      title: "Dinner by the sea",
      venue: "Lantern Terrace",
      address,
      map: "",
    },
  ],
  story:
    "One Sunday, there was a little shell beside my cup. Inside it was a ring. I looked up and he was down on one knee, trying to keep the tide out of his shoes.\n\nWe came back the next morning with our parents. For the first time, two cups weren’t enough.",
  gallery: [
    "/art/tide-chai.webp",
    "/art/tide-boat.webp",
    "/art/tide-rings.webp",
  ],
  contacts: [
    { name: "Diya Shah", relation: "Guest travel", phone: "0000000000" },
  ],
  rsvp: { deadline: "2029-01-20", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
  rooftops: { track: "library" },
});
