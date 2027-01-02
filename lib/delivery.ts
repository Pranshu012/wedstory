import { z } from "zod";
import { weddingSchema, type WeddingContent } from "./content";
import { getDesign } from "./catalogue";
import { invitationPrice } from "./brand";

export const offer = {
  amount: invitationPrice * 100,
  currency: "INR",
} as const;
export const snapshotSchema = z
  .object({ slug: z.string(), version: z.number().int(), data: weddingSchema })
  .refine((s) => {
    const design = getDesign(s.slug);
    return (
      design &&
      design.version === s.version &&
      design.languages.includes(s.data.language)
    );
  });
export type Snapshot = z.infer<typeof snapshotSchema>;
export const receiptSchema = z.object({
  mode: z.enum(["sandbox", "test", "live", "manual", "offline"]),
  state: z.enum(["new", "pending", "paid", "published", "expired", "refunded"]),
  amount: z.number().int().positive(),
  standard: z.number().int().positive().optional(),
  currency: z.literal(offer.currency),
  reference: z.uuid().optional(),
  guest: z.uuid().optional(),
  responseKey: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  published: z
    .object({
      first: z.string(),
      second: z.string(),
      date: z.iso.date(),
      rsvp: z.number().nullable().optional(),
    })
    .optional(),
  revision: z.number().int().nonnegative(),
  codeIssued: z.boolean().optional(),
  checkoutPaused: z.boolean().optional(),
  upi: z
    .object({ address: z.string(), name: z.string(), phone: z.string() })
    .optional(),
  checkout: z.url({ protocol: /^https$/ }).optional(),
});
export type Receipt = z.infer<typeof receiptSchema>;
export const commandSchema = z
  .object({
    action: z.enum([
      "status",
      "checkout",
      "redeem",
      "simulate",
      "publish",
      "withdraw",
      "rotateResponses",
    ]),
    slug: z.string().min(1).max(120),
    revision: z.number().int().nonnegative(),
    activation: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-F0-9]{12}$/)
      .optional(),
    buyer: z
      .strictObject({
        name: z.string().trim().min(2).max(80),
        phone: z
          .string()
          .trim()
          .regex(/^\+?[0-9]{8,15}$/),
      })
      .optional(),
    snapshot: snapshotSchema.optional(),
    consent: z.literal(true).optional(),
    expectedAmount: z.number().int().positive().optional(),
  })
  .strict();
export type Command = z.infer<typeof commandSchema>;

// Never copy an editor record wholesale into a guest response.
export function guestSnapshot(input: Snapshot, includeRSVP = false): Snapshot {
  const { slug, version, data } = snapshotSchema.parse(input);
  const { rooftops: prefs } = data;
  const collect =
    includeRSVP &&
    data.enabled.rsvp &&
    getDesign(slug)!.sections.includes("rsvp");
  const clean: WeddingContent = {
    ...data,
    enabled: { ...data.enabled, rsvp: collect },
    rsvp: collect ? data.rsvp : { deadline: "", guestLimit: 1 },
  };
  delete clean.music;
  if (slug !== "the-sunday-show") delete clean.cinema;
  if (slug !== "a-sea-of-stars") delete clean.ocean;
  if (slug !== "wild-at-heart") delete clean.wild;
  if (slug !== "up-before-the-sun") delete clean.sun;
  if (slug !== "the-first-rain") delete clean.rain;
  if (slug !== "a-postcard-from-kashmir") delete clean.lake;
  if (getDesign(slug)?.renderer !== "stationery") delete clean.stationery;
  if (slug !== "after-the-bells") delete clean.bells;
  if (slug !== "one-more-round") delete clean.garba;
  if (slug !== "the-moonlit-baraat") delete clean.baraat;
  if (slug !== "the-jasmine-swing") delete clean.jasmine;
  if (slug !== "the-ivory-ascent") delete clean.ivory;
  if (slug !== "where-the-tide-meets-us") delete clean.tide;
  if (slug !== "the-window-seat") delete clean.windowSeat;
  if (clean.tide && prefs?.venue === false) delete clean.tide.destination;
  if (clean.tide && (prefs?.venue === false || prefs?.timeline === false))
    delete clean.tide.travel;
  if (!data.enabled.gallery) clean.gallery = [];
  if (!data.enabled.story) clean.story = "";
  if (prefs?.track !== "upload" && prefs) delete prefs.mp3;
  if (prefs?.families === false) {
    delete clean.partner1.family;
    delete clean.partner2.family;
  }
  if (prefs?.venue === false) {
    for (const item of clean.events) {
      item.venue = "—";
      item.address = "—";
      item.map = "";
    }
    if (clean.windowSeat) delete clean.windowSeat.destination;
  }
  if (prefs?.timeline === false) {
    clean.events = clean.events.map((e) => ({
      ...e,
      title: "Wedding",
      date: data.date,
      time: "00:00",
    }));
    if (prefs.venue === false) clean.events = clean.events.slice(0, 1);
  }
  return { slug, version, data: clean };
}
