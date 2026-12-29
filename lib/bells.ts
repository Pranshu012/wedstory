import { weddingSchema } from "./content";
import { greetings } from "./palace";
const date = "2030-06-15",
  eve = "2030-06-14",
  address = "Wrenfield, Gloucestershire, England";
export const bellsWedding = weddingSchema.parse({
  partner1: {
    name: "Elise",
    family: "Daughter of Jane and Arthur Reed",
    bio: "He had bicycle grease on his cheek the whole afternoon. I didn’t have the heart to tell him.",
  },
  partner2: {
    name: "Jude",
    family: "Son of Rose and Peter Wells",
    bio: "I could hear the bells all the way down the lane. I hoped she’d take the long way back.",
  },
  date,
  timezone: "Europe/London",
  blessing: greetings.Christian,
  bells: {
    welcome: "Dear friends & family",
    farewell: "Save us a dance under the willow.",
  },
  message:
    "Please join us as we make our vows at St Anne’s Chapel. Afterwards, follow the path across the meadow for supper and dancing in the orchard.",
  events: [
    {
      title: "Welcome tea",
      date: eve,
      time: "15:30",
      venue: "Orchard Hall",
      address,
      map: "",
    },
    {
      title: "Rehearsal supper",
      date: eve,
      time: "18:30",
      venue: "The Glasshouse",
      address,
      map: "",
    },
    {
      title: "Wedding service",
      date,
      time: "13:00",
      venue: "St Anne’s Chapel",
      address,
      map: "",
    },
    {
      title: "Lawn drinks",
      date,
      time: "14:30",
      venue: "Willow Lawn",
      address,
      map: "",
    },
    {
      title: "Wedding breakfast",
      date,
      time: "16:00",
      venue: "Orchard Hall",
      address,
      map: "",
    },
    {
      title: "First dance",
      date,
      time: "19:30",
      venue: "Willow Lawn",
      address,
      map: "",
    },
  ],
  story:
    "A mile from the village, the chain came off Elise’s blue bicycle. By the time Jude had coaxed it back on, the church bells were striking three. We’d missed the picnic.\n\nWe shared two peaches under the willow instead. Every June since, we’ve taken the same lane, packed two peaches and left the afternoon free.",
  portrait: "/art/bells-portrait.webp",
  gallery: ["/art/bells-bicycle.webp", "/art/bells-supper.webp"],
  contacts: [
    { name: "Grace Reed", relation: "Wedding weekend", phone: "0000000000" },
    { name: "Tom Wells", relation: "Travel & stay", phone: "0000000000" },
  ],
  rsvp: { deadline: "2030-05-18", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
  rooftops: { track: "library" },
});
