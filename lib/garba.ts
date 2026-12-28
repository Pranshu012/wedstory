import { weddingSchema } from "./content";
const date = "2030-02-03",
  eve = "2030-02-02",
  address = "Rang Haveli, Khadia, Ahmedabad, Gujarat";
export const garbaWedding = weddingSchema.parse({
  partner1: {
    name: "Jiya",
    family: "Hina and Darshan Shah",
    bio: "I knew it was my stick. My nani had stitched the pink tassel herself.",
  },
  partner2: {
    name: "Dev",
    family: "Rupa and Milan Patel",
    bio: "I’d practised the steps for weeks. All I could come up with was ‘One more round?’",
  },
  date,
  timezone: "Asia/Kolkata",
  blessing: "॥ શ્રી ગણેશાય નમઃ ॥",
  garba: {
    welcome: "આવો, ગરબે રમીએ",
    farewell: "One more round? This time we’re saving a place for you.",
  },
  message:
    "Come dance with us in Ahmedabad. Our families invite you to an evening of garba and to witness our wedding the next morning.",
  events: [
    {
      title: "Pithi",
      date: eve,
      time: "10:30",
      venue: "Turmeric Courtyard",
      address,
      map: "",
    },
    {
      title: "Garba & dandiya",
      date: eve,
      time: "19:00",
      venue: "Rang Chowk",
      address,
      map: "",
    },
    {
      title: "Jaan arrival",
      date,
      time: "09:00",
      venue: "Haveli Gate",
      address,
      map: "",
    },
    {
      title: "Hast melap",
      date,
      time: "10:15",
      venue: "Jasmine Mandap",
      address,
      map: "",
    },
    {
      title: "Mangal pheras",
      date,
      time: "11:00",
      venue: "Jasmine Mandap",
      address,
      map: "",
    },
    {
      title: "Wedding lunch",
      date,
      time: "12:30",
      venue: "The Verandah",
      address,
      map: "",
    },
  ],
  story:
    "Somewhere in the last song, a dandiya stick went missing. When the lights came on, there he was, trying to tie a tiny pink tassel back on.\n\nHe gave it back. She asked for a better knot. By the time he got it right, the musicians had packed up. So we hummed the last song and danced to it all the way home.",
  portrait: "/art/garba-portrait.webp",
  gallery: ["/art/garba-sticks.webp", "/art/garba-pol.webp"],
  contacts: [
    { name: "Hetal Shah", relation: "Garba evening", phone: "0000000000" },
    { name: "Neel Patel", relation: "Travel & stay", phone: "0000000000" },
  ],
  rsvp: { deadline: "2030-01-15", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
  rooftops: { track: "library" },
});
