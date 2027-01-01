import { contactsSchema } from "./contacts";
import { z } from "zod";
const required = (max: number) =>
  z.string().trim().min(1, "Please complete this field.").max(max);
const date = z.iso.date("Choose a valid date.");
const partner = z.object({
  name: required(35),
  family: z.string().max(100).optional(),
  bio: z.string().max(240).optional(),
});
const photo = z
  .string()
  .max(3000000)
  .regex(
    /^(?:\/art\/[a-z-]+\.webp|data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/,
  );
export const ceremony = z.object({
  title: required(60),
  date,
  time: z.iso.time({ precision: -1, error: "Choose a time." }),
  venue: required(100),
  address: required(240),
  map: z.union([
    z.literal(""),
    z
      .url({ protocol: /^https$/, error: "Use a secure https:// link." })
      .max(2000),
  ]),
});
export const sections = ["countdown", "story", "gallery", "rsvp"] as const;
export const zones = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "Europe/Rome",
  "America/New_York",
  "Australia/Sydney",
  "UTC",
] as const;
export function zoneLabel(zone: string) {
  return zone === "Asia/Kolkata"
    ? "India (IST)"
    : zone.split("/").at(-1)!.replaceAll("_", " ");
}
export const weddingSchema = z
  .object({
    partner1: partner,
    partner2: partner,
    date,
    timezone: z.enum(zones),
    message: required(600),
    blessing: z.string().max(180).optional(),
    events: z.array(ceremony).min(1, "Include at least one ceremony.").max(15),
    story: z.string().max(1600),
    gallery: z.array(photo).max(6),
    portrait: photo.optional(),
    contacts: contactsSchema.optional(),
    contact: z.string().max(120).optional(),
    rsvp: z.object({
      deadline: z.union([date, z.literal("")]),
      guestLimit: z.number().int().min(1).max(10),
    }),
    language: z.enum(["English", "Hindi"]),
    // Additive v1 settings. Existing drafts keep their original shape.
    ivory: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    jasmine: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    baraat: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    garba: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    stationery: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    bells: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    cinema: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    wild: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    ocean: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    sun: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    rain: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    lake: z
      .object({ welcome: z.string().max(100), farewell: z.string().max(120) })
      .partial()
      .optional(),
    tide: z
      .object({
        destination: z.string().max(60),
        heading: z.string().max(120),
        farewell: z.string().max(70),
        travel: z.string().max(240),
      })
      .partial()
      .optional(),
    windowSeat: z
      .object({
        destination: z.string().max(60),
        heading: z.string().max(120),
        farewell: z.string().max(70),
        dedication: z.string().max(180),
        mandap: z.boolean(),
      })
      .partial()
      .optional(),
    rooftops: z
      .object({
        city: z.string().max(40),
        signal: z.string().max(120),
        answer: z.string().max(120),
        farewell: z.string().max(70),
        wish: z.string().max(160),
        families: z.boolean(),
        timeline: z.boolean(),
        venue: z.boolean(),
        itinerary: z.boolean(),
        track: z.enum(["none", "library", "upload"]),
        mp3: z
          .string()
          .max(8400000)
          .regex(/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/)
          .optional(),
        duration: z.number().positive(),
        volume: z.number().min(0).max(100),
        start: z.number().min(0).max(3600),
        end: z.number().min(0).max(3600),
      })
      .partial()
      .optional(),
    music: z.url({ protocol: /^https$/ }).optional(),
    enabled: z.object({
      countdown: z.boolean(),
      story: z.boolean(),
      gallery: z.boolean(),
      rsvp: z.boolean(),
    }),
    palette: z.number().int().min(0).max(1),
  })
  .superRefine((data, ctx) => {
    const audio = data.rooftops;
    const track = audio?.track ?? "library";
    const duration =
      track === "upload" ? audio?.duration : track === "library" ? 144 : 0;
    if (track === "upload") {
      if (!audio?.mp3)
        ctx.addIssue({
          code: "custom",
          path: ["rooftops", "track"],
          message: "Add your audio or choose another music option.",
        });
      if (!audio?.duration || !Number.isFinite(audio.duration))
        ctx.addIssue({
          code: "custom",
          path: ["rooftops", "duration"],
          message: "Choose a playable MP3 so its length can be verified.",
        });
    }
    if (audio && track !== "none") {
      const start = audio.start ?? 0;
      const end = audio.end ?? 0;
      if (duration && start >= duration)
        ctx.addIssue({
          code: "custom",
          path: ["rooftops", "start"],
          message: "Start before the track finishes.",
        });
      if (end > 0 && end <= start)
        ctx.addIssue({
          code: "custom",
          path: ["rooftops", "end"],
          message:
            "Choose an end after the start, or use 0 for the full track.",
        });
      else if (end > 0 && duration && end > duration)
        ctx.addIssue({
          code: "custom",
          path: ["rooftops", "end"],
          message:
            "End before the track finishes, or use 0 for the full track.",
        });
    }
    if (data.enabled.story && !data.story.trim())
      ctx.addIssue({
        code: "custom",
        path: ["story"],
        message: "Tell your story or turn off this section.",
      });
    if (data.enabled.gallery && !data.gallery.length)
      ctx.addIssue({
        code: "custom",
        path: ["gallery"],
        message: "Add a photo or turn off the gallery.",
      });
    if (
      data.enabled.rsvp &&
      data.rsvp.deadline &&
      data.rsvp.deadline > data.date
    )
      ctx.addIssue({
        code: "custom",
        path: ["rsvp", "deadline"],
        message: "Choose a deadline on or before the wedding.",
      });
  });
export type WeddingContent = z.infer<typeof weddingSchema>;
export const demo: WeddingContent = weddingSchema.parse({
  partner1: { name: "Aarav", family: "" },
  partner2: { name: "Meera", family: "" },
  date: "2028-02-18",
  timezone: "Asia/Kolkata",
  message:
    "Together with our families, we invite you to join us for a celebration of love by the lake in Udaipur.",
  blessing: "",
  events: [
    {
      title: "Mehendi",
      date: "2028-02-17",
      time: "15:00",
      venue: "The Courtyard",
      address: "Lotus Haveli, Lake Pichola, Udaipur",
      map: "",
    },
    {
      title: "Sangeet",
      date: "2028-02-17",
      time: "19:30",
      venue: "Mirror Hall",
      address: "Lotus Haveli, Lake Pichola, Udaipur",
      map: "",
    },
    {
      title: "Wedding ceremony",
      date: "2028-02-18",
      time: "17:30",
      venue: "Lakeside Terrace",
      address: "Lotus Haveli, Lake Pichola, Udaipur",
      map: "",
    },
  ],
  story:
    "It began with a borrowed book and a note tucked between its pages. A week later we met for chai to return it. Six years, countless train journeys and a proposal by the lake later, we’re ready for our next chapter.",
  gallery: ["/art/arches.webp", "/art/hands.webp", "/art/night.webp"],
  contact: "",
  rsvp: { deadline: "", guestLimit: 2 },
  language: "English",
  enabled: { countdown: true, story: true, gallery: true, rsvp: true },
  palette: 0,
});
export function directions(e: WeddingContent["events"][number]) {
  return /^https:\/\//i.test(e.map)
    ? e.map
    : "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(e.venue + ", " + e.address);
}
export function displayDate(value: string, hindi = false) {
  const d = new Date(value + "T00:00:00Z");
  return isNaN(d.getTime())
    ? "—"
    : new Intl.DateTimeFormat(hindi ? "hi-IN" : "en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(d);
}
// Resolve local midnight, including changes in daylight saving near the date.
export function midnight(date: string, zone: string) {
  const target = Date.parse(date + "T00:00:00Z");
  if (!Number.isFinite(target)) return 0;
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  let instant = target;
  for (let i = 0; i < 2; i++) {
    const parts = Object.fromEntries(
      formatter.formatToParts(instant).map((p) => [p.type, p.value]),
    );
    instant +=
      target -
      Date.UTC(
        +parts.year,
        +parts.month - 1,
        +parts.day,
        +parts.hour,
        +parts.minute,
      );
  }
  return instant;
}
