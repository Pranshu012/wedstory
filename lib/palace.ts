import { weddingSchema } from "./content";

export const greetings = {
  Jain: "॥ श्री आदिनाथाय नमः ॥",
  Hindu: "॥ श्री गणेशाय नमः ॥",
  "Jain · Mahavir": "॥ श्री महावीराय नमः ॥",
  "Jain · Parshvanath": "॥ श्री पार्श्वनाथाय नमः ॥",
  "Jain · Shantinath": "॥ श्री शान्तिनाथाय नमः ॥",
  "Jain · Navkar":
    "णमो अरिहंताणं । णमो सिद्धाणं । णमो आयरियाणं । णमो उवज्झायाणं । णमो लोए सव्वसाहूणं ।",
  "Hindu · Shubh Vivah": "॥ शुभ विवाह ॥",
  "Hindu · Shiva": "ॐ नमः शिवाय",
  "Hindu · Radha Krishna": "॥ श्री राधाकृष्णाभ्यां नमः ॥",
  "Hindu · Lakshmi Narayan": "॥ श्री लक्ष्मीनारायणाभ्यां नमः ॥",
  "Hindu · Ram Sita": "॥ श्री सीतारामचंद्राभ्यां नमः ॥",
  "Hindu · Durga": "॥ श्री दुर्गायै नमः ॥",
  "Hindu · Kuldevta": "॥ श्री कुलदेवतायै नमः ॥",
  "Hindu · Sai": "॥ ॐ साईं राम ॥",
  "Hindu · Vakratunda": "॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ॥",
  "Sikh · Ik Onkar": "॥ ੴ सतिनामु करता पुरखु ॥",
  "Muslim · Bismillah": "बिस्मिल्लाहिर्रहमानिर्रहीम",
  "Christian · Grace":
    "By the grace of God, we invite you to celebrate our union",
  "Buddhist · Peace": "॥ नमो बुद्धाय ॥",
  Family: "With the blessings of our parents and grandparents",
  "Family · Hindi": "बड़ों के आशीर्वाद और अपनों के स्नेह से",
  "Family · Warm": "With love and blessings from both families",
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
