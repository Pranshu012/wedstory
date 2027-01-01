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

function edition(
  date: string,
  place: string,
  families: [string, string],
  lines: [string, string],
  opening: string,
  message: string,
  story: string,
  closing: string,
  programme: string[][],
  gallery: string[],
  contact: string,
  blessing = "",
) {
  const day = (offset: number) =>
    new Date(Date.parse(date + "T12:00:00Z") + offset * 86400000)
      .toISOString()
      .slice(0, 10);
  return weddingSchema.parse({
    partner1: { name: "First", family: families[0], bio: lines[0] },
    partner2: { name: "Second", family: families[1], bio: lines[1] },
    date,
    timezone: "Asia/Kolkata",
    blessing,
    stationery: { welcome: opening, farewell: closing },
    message,
    story,
    events: programme.map(([title, time, venue], i) => ({
      title,
      time,
      venue,
      address: place,
      date: day(i === 0 ? -1 : 0),
      map: "",
    })),
    gallery: gallery.map((file) => "/art/" + file + ".webp"),
    contacts: [
      { name: contact, relation: "Guest assistance", phone: "0000000000" },
    ],
    rsvp: { deadline: day(-18), guestLimit: 4 },
    language: "English",
    enabled: { countdown: true, story: true, gallery: true, rsvp: true },
    palette: 0,
    rooftops: { track: "library" },
  });
}
export const stationerySamples: Record<string, typeof letterWedding> = {
  w26: edition(
    "2031-01-12",
    "Thanjavur, Tamil Nadu",
    ["Daughter of Vani and Suresh", "Son of Uma and Raman"],
    [
      "I learned the first few notes of his favourite raga.",
      "She played them at sunrise on the day we got engaged.",
    ],
    "With our families",
    "Please bless our marriage in the temple courtyard. Join us for music the evening before and a banana-leaf feast after the ceremony.",
    "We sat on opposite steps of the tank during a winter music festival. We both stayed when the last song ended.\n\nFor three years we returned to the same steps. This January, we’ll walk down them together.",
    "May we meet by the lamps.",
    [
      ["Evening concert", "18:00", "Lotus Hall"],
      ["Muhurtham", "08:15", "Nandi Courtyard"],
      ["Wedding feast", "11:30", "Mango Grove"],
    ],
    ["hands", "silk-vows"],
    "Kavya",
    "श्री गणेशाय नमः",
  ),
  w27: edition(
    "2031-03-08",
    "Landour, Uttarakhand",
    ["The Roy family", "The Das family"],
    [
      "I still have the first flower he left between the pages.",
      "It was the only way I knew to bookmark a poem.",
    ],
    "A note for you",
    "Meet us among the cedar trees for an afternoon wedding. Bring a warm layer and stay for supper under the lights.",
    "A blue notebook went back and forth between two houses on the hill. One of us filled it with poems, the other with flowers.\n\nOn the last page we wrote a date. We’d love you to be there.",
    "Keep a flower for us.",
    [
      ["Tea on the terrace", "16:00", "Cedar Lodge"],
      ["Garden vows", "15:30", "Fern Bank"],
      ["Supper", "18:30", "The Glasshouse"],
    ],
    ["flowers", "bells-supper"],
    "Ria",
  ),
  w28: edition(
    "2030-12-14",
    "Colaba, Mumbai",
    ["The Pinto family", "The D’Silva family"],
    [
      "I wrote the listings for the city paper.",
      "I bought it every Friday just to read her column.",
    ],
    "You’re on the guest list",
    "Join us for a seaside wedding, a long lunch and a very late last dance. The band takes requests.",
    "It started with a correction. The Sunday jazz show was at six, not seven. The reader who spotted the mistake offered to save the columnist a seat.\n\nFour years later, that same band is playing at our wedding.",
    "That’s all for this edition.",
    [
      ["Jazz night", "19:30", "The Record Room"],
      ["Wedding ceremony", "11:30", "Harbour House"],
      ["Lunch & dancing", "13:00", "The Sea Club"],
    ],
    ["tide-rings", "bells-supper"],
    "Ruth",
  ),
};
