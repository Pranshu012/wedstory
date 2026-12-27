import { weddingSchema } from "./content";

const loom = {
  venue: "The Loom Courtyard",
  address: "Navrangpura, Ahmedabad",
  map: "https://www.google.com/maps/search/?api=1&query=Navrangpura+Ahmedabad+Gujarat",
};
const gulmohar = {
  address: "Sabarmati Walk, Ahmedabad",
  map: "https://www.google.com/maps/search/?api=1&query=Sabarmati+Riverfront+Ahmedabad+Gujarat",
};

export const registerWedding = weddingSchema.parse({
  partner1: {
    name: "Devika Nair",
    family: "Daughter of Meenakshi & Suresh Nair",
    bio: "He brought a steel ruler to our first printing class. I still love the crooked corner he made when I took his hand.",
  },
  partner2: {
    name: "Rohan Kulkarni",
    family: "Son of Asha & Milind Kulkarni",
    bio: "She slipped our very first print into her bag. Five years later, I found it folded inside her favourite book.",
  },
  date: "2029-02-18",
  timezone: "Asia/Kolkata",
  blessing: "",
  message:
    "We’ve saved you a place at our wedding table. Come for the music, stay for lunch and dance with us under the neem trees.",
  events: [
    {
      ...loom,
      title: "Welcome Chai",
      date: "2029-02-16",
      time: "16:00",
    },
    {
      title: "Sangeet",
      date: "2029-02-17",
      time: "19:00",
      venue: "Gulmohar Terrace",
      ...gulmohar,
    },
    {
      title: "The Wedding",
      date: "2029-02-18",
      time: "10:30",
      venue: "The Garden Pavilion",
      ...gulmohar,
    },
  ],
  story:
    "At a printing class in Ahmedabad, we were given two wooden blocks and one piece of cotton. Devika printed a tiny red flower. Rohan added a leaf beside it, slightly crooked.\n\nOn the morning we got engaged, we took that piece of cloth back to the same table. This time we printed a border together. It took us all afternoon.",
  portrait: "/art/register-couple.webp",
  gallery: [
    "/art/register-couple.webp",
    "/art/register-table.webp",
    "/art/hands.webp",
  ],
  contacts: [
    { name: "Ananya", relation: "Cousin", phone: "0000000000" },
    { name: "Yash", relation: "Brother", phone: "0000000000" },
  ],
  contact:
    "Need step-free access or directions to Gulmohar House? Ask for Ananya at the welcome desk.",
  rsvp: { deadline: "2029-02-01", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
});
