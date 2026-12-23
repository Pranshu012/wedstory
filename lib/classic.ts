import { weddingSchema } from "./content";
import { greetings } from "./palace";
const sampleEvent = (
  title: string,
  date: string,
  time: string,
  venue: string,
  landmark: string,
) => ({
  title,
  date,
  time,
  venue,
  address: "Near " + landmark + ", Udaipur, Rajasthan",
  map:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(landmark + ", Udaipur, Rajasthan"),
});
export const classicWedding = weddingSchema.parse({
  partner1: {
    name: "Ira",
    family: "Daughter of Reva and Kunal Mehta",
    bio: "A textile designer who keeps a sketchbook in every handbag.",
  },
  partner2: {
    name: "Neel",
    family: "Son of Asha and Dev Parekh",
    bio: "A quiet photographer who always saves the last frame for her.",
  },
  date: "2029-02-18",
  timezone: "Asia/Kolkata",
  blessing: greetings.Jain,
  message:
    "Please join us in Udaipur for two days of music, laughter and wedding celebrations.",
  events: [
    sampleEvent(
      "Mehendi",
      "2029-02-17",
      "15:30",
      "Kesar Courtyard",
      "Saheliyon Ki Bari",
    ),
    sampleEvent(
      "Sangeet",
      "2029-02-17",
      "19:00",
      "The Lantern Terrace",
      "Saheliyon Ki Bari",
    ),
    sampleEvent(
      "Wedding ceremony",
      "2029-02-18",
      "10:00",
      "Jasmine Mandap",
      "Fateh Sagar Lake",
    ),
    sampleEvent(
      "Reception",
      "2029-02-18",
      "18:30",
      "The Lake Pavilion",
      "Fateh Sagar Lake",
    ),
  ],
  story:
    "On a winter morning by the lake, we reached for the same empty chair. The chai seller brought us another.\n\nA hundred Sunday walks later, he was the first person we told. We hope you’ll take a seat beside us too.",
  portrait: "/art/classic-couple.webp",
  gallery: [
    "/art/classic-couple.webp",
    "/art/classic-walk.webp",
    "/art/classic-tea.webp",
  ],
  contact:
    "Ask Mira at the welcome desk about travel or seating. Demo contact · welcome@example.invalid",
  rsvp: { deadline: "2029-02-01", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
});
