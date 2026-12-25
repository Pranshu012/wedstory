import { weddingSchema } from "./content";

const loom = {
  venue: "The Loom Courtyard",
  address: "12 Navrangpura Lane, Ahmedabad, Gujarat",
  map: "https://www.google.com/maps/search/?api=1&query=Navrangpura+Ahmedabad+Gujarat",
};
const gulmohar = {
  address: "48 Sabarmati Walk, Ahmedabad, Gujarat",
  map: "https://www.google.com/maps/search/?api=1&query=Sabarmati+Riverfront+Ahmedabad+Gujarat",
};

export const registerWedding = weddingSchema.parse({
  partner1: {
    name: "Devika Nair",
    family: "Daughter of Meenakshi & Suresh Nair",
    bio: "He measured every border with a steel ruler; I preferred the small ink bleed at the corner.",
  },
  partner2: {
    name: "Rohan Kulkarni",
    family: "Son of Asha & Milind Kulkarni",
    bio: "She picked the warm madder proof before the first ink had even dried. I stopped reaching for the ruler.",
  },
  date: "2029-02-18",
  timezone: "Asia/Kolkata",
  blessing: "",
  message:
    "We spent three tries lining up two woodblocks before the print came clean. You only have to show up on the day.",
  events: [
    {
      ...loom,
      title: "Welcome Chai & Block Print",
      date: "2029-02-16",
      time: "16:00",
    },
    {
      title: "Evening Music & Dinner",
      date: "2029-02-17",
      time: "19:00",
      venue: "Terrace Hall · Gulmohar House",
      ...gulmohar,
    },
    {
      title: "Wedding Ceremony & Lunch",
      date: "2029-02-18",
      time: "10:30",
      venue: "The Garden Pavilion",
      ...gulmohar,
    },
  ],
  story:
    "We met over a damp table of test proofs in Ahmedabad. Devika had carved an angular leaf border in teakwood; Rohan brought the wrong shade of madder ink and insisted it looked better anyway.\n\nThree tries later, both plates locked cleanly into register. We kept that first imperfect print—and decided to invite everyone we love for the finished edition.",
  portrait: "/art/register-couple.webp",
  gallery: [
    "/art/register-couple.webp",
    "/art/register-table.webp",
    "/art/hands.webp",
  ],
  contact:
    "Need step-free access or directions to Gulmohar House? Ask for Ananya at the welcome desk.",
  rsvp: { deadline: "2029-02-01", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
});
