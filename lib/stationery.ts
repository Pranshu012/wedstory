import { weddingSchema } from "./content";
function invitation(ink: boolean) {
  const date = ink ? "2030-04-20" : "2030-02-16",
    eve = ink ? "2030-04-19" : "2030-02-15",
    address = ink ? "Assagao, Goa" : "Udaipur, Rajasthan";
  const event = (title: string, day: string, time: string, venue: string) => ({
    title,
    date: day,
    time,
    venue,
    address,
    map: "",
  });
  return weddingSchema.parse({
    partner1: ink
      ? {
          name: "Mira",
          family: "The D’Souza family",
          bio: "I kept the first photograph Leon took of me. It was entirely out of focus.",
        }
      : {
          name: "Ira",
          family: "Daughter of Nita and Dev Shah",
          bio: "I asked him to save me a seat on the boat.",
        },
    partner2: ink
      ? {
          name: "Leon",
          family: "The Fernandes family",
          bio: "I was laughing too hard to hold the camera still.",
        }
      : {
          name: "Neel",
          family: "Son of Reva and Ajay Mehta",
          bio: "I saved her the one with the best view.",
        },
    date,
    timezone: "Asia/Kolkata",
    blessing: ink ? "" : "श्री गणेशाय नमः",
    stationery: {
      welcome: ink ? "A table for all of us" : "Dear family and friends",
      farewell: ink
        ? "Until the last record spins."
        : "With love, from the lakeside.",
    },
    message: ink
      ? "We’re getting married in Goa. Join us for vows in the courtyard, a long dinner and dancing under the mango trees."
      : "With the blessings of our families, we invite you to our wedding beside Lake Pichola. Come a day early for music and a courtyard full of marigolds.",
    events: ink
      ? [
          event("Welcome supper", eve, "19:00", "The Olive House"),
          event("Wedding vows", date, "16:30", "Casa Alba"),
          event("Dinner & dancing", date, "19:00", "The Orchard"),
        ]
      : [
          event("Mehendi", eve, "15:00", "Kesar Bagh"),
          event("Sangeet", eve, "19:00", "Kesar Bagh"),
          event("Wedding ceremony", date, "10:00", "Champa Haveli"),
          event("Reception", date, "18:30", "Lake Terrace"),
        ],
    story: ink
      ? "Mira had one frame left on a roll of film. She handed Leon the camera and stepped into a patch of afternoon sun.\n\nSeven years and a hundred rolls later, that blurry first print still lives on our fridge."
      : "On the last ferry of the evening, a gust caught Ira’s sketchbook. Neel rescued a drawing of two cranes and asked if he could keep it.\n\nFive monsoons later, he brought the drawing back to the same jetty. On the reverse was a question.",
    gallery: ink
      ? ["/art/tide-rings.webp", "/art/bells-supper.webp"]
      : ["/art/hands.webp", "/art/silk-night.webp"],
    contacts: [
      {
        name: ink ? "Rosa" : "Avni",
        relation: "Guest assistance",
        phone: "0000000000",
      },
    ],
    rsvp: { deadline: ink ? "2030-04-01" : "2030-02-01", guestLimit: 4 },
    language: "English",
    enabled: { countdown: true, story: true, gallery: true, rsvp: true },
    palette: 0,
    rooftops: { track: "library" },
  });
}
export const letterWedding = invitation(false),
  inkWedding = invitation(true);
