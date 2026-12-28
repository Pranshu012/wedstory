import { weddingSchema } from "./content";
import { greetings } from "./palace";

const date = "2029-02-18";
const address = "Malligai House, Mylapore, Chennai, Tamil Nadu";

export const jasmineWedding = weddingSchema.parse({
  partner1: {
    name: "Vani",
    family: "Lakshmi and Suresh",
    bio: "I asked him to hold my jasmine while I poured the coffee.",
  },
  partner2: {
    name: "Arjun",
    family: "Janaki and Ravi",
    bio: "I went home with three flowers in my shirt pocket.",
  },
  date,
  timezone: "Asia/Kolkata",
  blessing: greetings.Hindu,
  jasmine: {
    welcome: "A seat on the swing",
    farewell: "Stay for one more coffee with us.",
  },
  message:
    "With the blessings of Lord Ganesha and our elders, we invite you to our wedding. Come early, sit close and sing with our families as the swing begins to move.",
  events: [
    {
      title: "Evening music & dinner",
      date: "2029-02-17",
      time: "18:30",
      venue: "The Garden Verandah",
      address,
      map: "",
    },
    {
      title: "Ganapati puja",
      date,
      time: "07:00",
      venue: "The Prayer Hall",
      address,
      map: "",
    },
    {
      title: "Oonjal · the wedding swing",
      date,
      time: "08:15",
      venue: "Jasmine Courtyard",
      address,
      map: "",
    },
    {
      title: "Wedding ceremony",
      date,
      time: "09:15",
      venue: "The Mandapam",
      address,
      map: "",
    },
    {
      title: "Banana leaf lunch",
      date,
      time: "12:00",
      venue: "The Dining Hall",
      address,
      map: "",
    },
  ],
  story:
    "On the first morning we met, the power went out. My grandmother handed us a little red fan and two tumblers of coffee.\n\nWe sat on her swing, taking turns with the fan. By the time we noticed the ceiling fan turning above us, our coffee was cold.\n\nShe’s lending us the swing for our wedding.",
  portrait: "/art/jasmine-portrait.webp",
  gallery: ["/art/jasmine-coffee.webp", "/art/jasmine-petals.webp"],
  contacts: [
    { name: "Nila", relation: "Guest arrangements", phone: "0000000000" },
    { name: "Karthik", relation: "Travel", phone: "0000000000" },
  ],
  rsvp: { deadline: "2029-02-04", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
  rooftops: { track: "library" },
});
