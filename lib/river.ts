import { weddingSchema } from "./content";
import { greetings } from "./palace";

const event = (title: string, date: string, time: string, venue: string) => ({
  title,
  date,
  time,
  venue,
  address: "Gomti House, near Gomti Riverfront Park, Lucknow",
  map: "https://www.google.com/maps/search/?api=1&query=Gomti+Riverfront+Park+Lucknow",
});
export const riverWedding = weddingSchema.parse({
  partner1: {
    name: "Nitya",
    family: "Leena & Nikhil Sharma",
    bio: "I knew his laugh before I knew his name. It carried all the way across the steps by the river.",
  },
  partner2: {
    name: "Arjun",
    family: "Uma & Ravi Joshi",
    bio: "I crossed the bridge to ask if she wanted tea. By the time I got there, she’d already ordered two.",
  },
  date: "2028-02-12",
  timezone: "Asia/Kolkata",
  blessing: greetings.Hindu,
  message: "We invite you to celebrate our marriage by the river in Lucknow.",
  events: [
    event("Mehndi", "2028-02-11", "16:00", "The Mango Terrace"),
    event("Pheras", "2028-02-12", "17:00", "River Pavilion"),
    event("Dinner", "2028-02-12", "20:00", "The Long Lawn"),
  ],
  story:
    "The tea seller never had change. We left him an extra coin and promised we would come back for it tomorrow. Tomorrow became every Sunday.\n\nWhen we told Nani, she took her shawl from the cupboard. For the first time we noticed two tiny cranes sewn into the hem. One was always on its way to the other.",
  portrait: "/art/classic-couple.webp",
  gallery: [
    "/art/classic-tea.webp",
    "/art/classic-walk.webp",
    "/art/classic-couple.webp",
  ],
  contacts: [
    { name: "Rhea", relation: "Sister", phone: "0000000000" },
    { name: "Kabir", relation: "Brother", phone: "0000000000" },
  ],
  contact: "Rhea · Meet me by the garden gate for help finding the pavilion.",
  rsvp: { deadline: "2028-01-25", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
});
