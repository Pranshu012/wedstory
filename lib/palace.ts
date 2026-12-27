import { weddingSchema } from "./content";

export const greetings = {
  Jain: "॥ श्री आदिनाथाय नमः ॥",
  Hindu: "॥ श्री गणेशाय नमः ॥",
  Sikh: "॥ ੴ सतिनामु करता पुरखु ॥",
  Muslim: "बिस्मिल्लाहिर्रहमानिर्रहीम",
  Christian: "By the grace of God, we invite you to celebrate our union",
  Buddhist: "॥ नमो बुद्धाय ॥",
};
export const palaceWedding = weddingSchema.parse({
  partner1: { name: "Kavya", family: "Daughter of Deepa and Nitin Shah" },
  partner2: { name: "Dhruv", family: "Son of Lata and Rajiv Jain" },
  date: "2028-01-23",
  timezone: "Asia/Kolkata",
  message:
    "With the blessings of our families, we invite you to celebrate our wedding in Jaipur.",
  blessing: greetings.Jain,
  events: [
    {
      title: "Mehendi",
      date: "2028-01-22",
      time: "15:00",
      venue: "Rose Courtyard",
      address: "Garden House, near Ram Niwas Garden, Jaipur",
      map: "https://www.google.com/maps/search/?api=1&query=Ram+Niwas+Garden+Jaipur",
    },
    {
      title: "Sangeet",
      date: "2028-01-22",
      time: "19:00",
      venue: "The Terrace",
      address: "Garden House, near Ram Niwas Garden, Jaipur",
      map: "https://www.google.com/maps/search/?api=1&query=Ram+Niwas+Garden+Jaipur",
    },
    {
      title: "Lagna",
      date: "2028-01-23",
      time: "10:30",
      venue: "Marigold Pavilion",
      address: "Gulab Haveli, near Jal Mahal, Jaipur",
      map: "https://www.google.com/maps/search/?api=1&query=Jal+Mahal+Jaipur",
    },
    {
      title: "Wedding lunch",
      date: "2028-01-23",
      time: "12:30",
      venue: "The Garden",
      address: "Gulab Haveli, near Jal Mahal, Jaipur",
      map: "https://www.google.com/maps/search/?api=1&query=Jal+Mahal+Jaipur",
    },
  ],
  story:
    "It started with a Sunday walk through Jaipur. Kavya stopped to draw a palace window. Dhruv held the sketchbook open against the wind.\n\nWe went back every week. By the time the book was full, we knew we wanted to spend our lives together.",
  gallery: ["/art/arches.webp", "/art/hands.webp", "/art/night.webp"],
  contact:
    "For travel and accessible seating, ask Riya at the welcome desk in the courtyard.",
  rsvp: { deadline: "2028-01-05", guestLimit: 4 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
});

export function guestTime(value: string) {
  if (!/^\d{2}:\d{2}$/.test(value)) return value;
  const [hour, minute] = value.split(":");
  return (
    (Number(hour) % 12 || 12) +
    ":" +
    minute +
    (Number(hour) < 12 ? " am" : " pm")
  );
}
