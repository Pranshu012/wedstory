import { weddingSchema } from "./content";
const date = "2030-12-08",
  eve = "2030-12-07";
export const cinemaWedding = weddingSchema.parse({
  partner1: {
    name: "Rhea",
    family: "Daughter of Priti and Sunil Mehta",
    bio: "I’d seen the film twice. I came back for the boy in G12.",
  },
  partner2: {
    name: "Dev",
    family: "Son of Nisha and Arun Kapoor",
    bio: "I still have the tickets. She’d written her number on the back of mine.",
  },
  date,
  timezone: "Asia/Kolkata",
  cinema: {
    welcome: "A seat for you",
    farewell: "Our favourite part of the story is having you here.",
  },
  message:
    "With our families, we invite you to Mumbai for our wedding. Join us for a weekend of music, a Sunday ceremony by the sea and one very long dance.",
  story:
    "For six Sundays we sat one seat apart at the matinee. On the seventh, the power went out. In the dark, Dev asked if I’d like to walk home.\n\nWe walked the whole curve of Marine Drive. We passed my building twice.\n\nLast winter he booked the same two seats. This time, when the lights went down, he asked me to marry him.",
  events: [
    ["Mehendi", eve, "14:00", "The Palm Terrace"],
    ["Sangeet", eve, "19:00", "The Marigold Ballroom"],
    ["Wedding ceremony", date, "16:30", "Sunset Lawn"],
    ["Dinner & dancing", date, "20:00", "The Grand Salon"],
  ].map(([title, date, time, venue]) => ({
    title,
    date,
    time,
    venue,
    address: "Gulbahar House, Marine Drive, Mumbai, Maharashtra",
    map: "",
  })),
  contacts: [
    { name: "Isha Mehta", relation: "Travel and stay", phone: "0000000000" },
    { name: "Kabir Kapoor", relation: "Wedding events", phone: "0000000000" },
  ],
  gallery: ["/art/house-walk.webp", "/art/hands.webp"],
  language: "English",
  palette: 0,
  rooftops: { track: "library" },
  rsvp: { guestLimit: 4, deadline: "2030-11-22" },
  enabled: { story: true, gallery: true, countdown: true, rsvp: true },
});
