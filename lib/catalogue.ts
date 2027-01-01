import { cinemaWedding } from "./cinema";
import { wildWedding } from "./wild";
import { oceanWedding } from "./ocean";
import { sunWedding } from "./sun";
import { rainWedding } from "./rain";
import { lakeWedding } from "./lake";
import { letterWedding, inkWedding, stationerySamples } from "./stationery";
import { bellsWedding } from "./bells";
import { garbaWedding } from "./garba";
import { baraatWedding } from "./baraat";
import { jasmineWedding } from "./jasmine";
import { ivoryWedding } from "./ivory";
import { tideWedding } from "./tide";
import { windowWedding } from "./window-seat";
import { registerWedding } from "./register";
import { rooftopWedding } from "./rooftops";
import { riverWedding } from "./river";
import { originalWedding } from "./original";
import { classicWedding } from "./classic";
import { palaceWedding } from "./palace";
import { z } from "zod";
import { packages, bandFor } from "./brand";
import { houseWedding } from "./hours";
import { sections, demo, type WeddingContent } from "./content";
export const collections = [
  [
    "Royal Heritage",
    "palace",
    "Jewelled arches, lakeside palaces and gilded details.",
  ],
  [
    "Modern Editorial",
    "arches",
    "Cinematic settings with clean, expressive typography.",
  ],
  ["Romantic Florals", "flowers", "Soft garden roses in delicate watercolour."],
  [
    "Traditional Elegance",
    "peacock",
    "A celebration of Indian craft and ceremony.",
  ],
  ["Illustrated Love Stories", "scooter", "Hand-painted worlds for two."],
  ["Destination Weddings", "beach", "Gather loved ones for a weekend away."],
] as const;
const palette = z.object({
  name: z.string(),
  ink: z.string(),
  paper: z.string(),
  accent: z.string(),
});
const asset = z.string().regex(/^\/art\/[a-z-]+\.webp$/);
export const templateSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  version: z.number().int().positive(),
  name: z.string().min(1),
  description: z.string().min(1),
  collections: z.array(z.enum(collections.map((c) => c[0]))).nonempty(),
  type: z.enum([
    "Wedding website",
    "Save the date",
    "Engagement",
    "Animated invitation",
    "Stationery",
    "Anniversary invitation",
    "Wedding memory book",
  ]),
  tags: z.array(z.string()).nonempty(),
  tradition: z.enum(["Traditional", "Modern"]),
  medium: z.enum(["Photo", "Illustration"]),
  price: z.number().int().positive(),
  thumbnail: asset,
  listing: z
    .object({
      image: asset,
      caption: z.string().min(1),
      alt: z.string().min(1),
    })
    .optional(),
  swatch: asset.optional(),
  assets: z.array(asset).nonempty(),
  palettes: z.tuple([palette, palette]),
  languages: z.array(z.enum(["English", "Hindi"])).nonempty(),
  sections: z.array(z.enum(sections)),
  customisation: z.array(z.string()),
  opening: z.object({ name: z.string(), duration: z.number().positive() }),
  status: z.enum(["published", "draft", "archived"]),
  renderer: z.enum([
    "royal",
    "bloom",
    "editorial",
    "hours",
    "palace",
    "classic",
    "original",
    "river",
    "rooftops",
    "register",
    "windowSeat",
    "tide",
    "ivory",
    "jasmine",
    "baraat",
    "garba",
    "stationery",
    "bells",
    "lake",
    "sun",
    "wild",
    "ocean",
    "cinema",
    "rain",
  ]),
  featured: z.boolean(),
  names: z.tuple([z.string(), z.string()]),
});
export type Design = z.infer<typeof templateSchema>;
const shared = {
  version: 1,
  type: "Wedding website",
  sections,
  customisation: [
    "Names and families",
    "Date and wording",
    "Ceremonies and maps",
    "Photos and story",
    "Palette and sections",
  ],
  status: "archived",
  featured: false,
};
const records = z.array(templateSchema).parse([
  {
    ...shared,
    id: "w1",
    slug: "royal-affair",
    name: "Royal Affair",
    names: ["Aarav", "Meera"],
    description:
      "An illustrated palace on Lake Pichola sets the scene for a regal Indian wedding invitation. Gilded arches part to reveal a weekend of celebrations.",
    collections: [
      "Royal Heritage",
      "Traditional Elegance",
      "Illustrated Love Stories",
      "Destination Weddings",
    ],
    tags: ["Regal", "Heritage"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    thumbnail: "/art/palace.webp",
    swatch: "/art/palace-swatch.webp",
    assets: ["/art/royal.webp", "/art/lake.webp"],
    palettes: [
      { name: "Burgundy", ink: "#6d1c2b", paper: "#fff7e6", accent: "#ae8148" },
      { name: "Emerald", ink: "#164e42", paper: "#fbf9e8", accent: "#9c803c" },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Palace doors", duration: 1.1 },
    renderer: "royal",
  },
  {
    ...shared,
    id: "w2",
    slug: "in-full-bloom",
    name: "In Full Bloom",
    names: ["Ishaan", "Anaya"],
    description:
      "A garden wedding website framed by watercolour roses. Petals drift away to reveal your story and a floral programme of events.",
    collections: ["Romantic Florals", "Illustrated Love Stories"],
    tags: ["Romantic", "Botanical"],
    tradition: "Modern",
    medium: "Illustration",
    price: packages[1].price,
    thumbnail: "/art/flowers.webp",
    swatch: "/art/flowers-swatch.webp",
    assets: ["/art/bloom.webp"],
    palettes: [
      { name: "Sage", ink: "#374f3e", paper: "#fcf5ef", accent: "#b67e70" },
      { name: "Rose", ink: "#873953", paper: "#fff3f5", accent: "#cd8374" },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Petal drift", duration: 1.2 },
    renderer: "bloom",
  },
  {
    ...shared,
    id: "w3",
    slug: "the-editorial",
    name: "The Editorial",
    names: ["Kabir", "Tara"],
    description:
      "Your favourite portrait takes the cover of this fashion-inspired invitation. Oversized type and a monochrome photo essay tell the story of your day.",
    collections: ["Modern Editorial", "Destination Weddings"],
    tags: ["Minimal", "Contemporary"],
    tradition: "Modern",
    medium: "Photo",
    price: packages[0].price,
    thumbnail: "/art/arches.webp",
    swatch: "/art/arches-swatch.webp",
    assets: ["/art/editorial.webp"],
    palettes: [
      { name: "Charcoal", ink: "#22221f", paper: "#faf9f5", accent: "#96816e" },
      { name: "Cocoa", ink: "#603726", paper: "#f6eade", accent: "#ae6d52" },
    ],
    languages: ["English"],
    opening: { name: "Cover reveal", duration: 0.85 },
    renderer: "editorial",
  },
  {
    ...shared,
    status: "archived",
    featured: false,
    id: "w4",
    slug: "the-house-of-hours",
    name: "The House of Hours",
    names: ["Ira Sen", "Neel Rao"],
    description:
      "Invite your guests into an illustrated Indian courtyard. Choose a ceremony to watch the same house change from morning sunshine to lamplight, with times and directions always in reach.",
    collections: ["Illustrated Love Stories", "Traditional Elegance"],
    tags: ["Courtyard", "Gouache"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    thumbnail: "/art/house-thumb.webp",
    swatch: "/art/house-swatch.webp",
    assets: [
      "/art/house-court.webp",
      "/art/house-share.webp",
      "/art/house-noon.webp",
      "/art/house-gold.webp",
      "/art/house-night.webp",
    ],
    palettes: [
      { name: "Sunlit", paper: "#fff6e4", ink: "#302439", accent: "#245652" },
      { name: "Evening", paper: "#241f36", ink: "#fff4dc", accent: "#f6deaa" },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Courtyard light", duration: 0.85 },
    renderer: "hours",
    customisation: [
      ...shared.customisation,
      "Optional blessing and guest assistance",
      "Day shortcuts and direct event access",
    ],
  },
  {
    ...shared,
    id: "w5",
    slug: "palace-garden",
    name: "Palace Garden",
    featured: false,
    renderer: "palace",
    names: [palaceWedding.partner1.name, palaceWedding.partner2.name],
    description:
      "Draw back burgundy curtains to discover an illustrated palace garden. Reveal the date in a gold mandala and follow clear prompts to family introductions, the wedding schedule and directions.",
    collections: [
      "Traditional Elegance",
      "Royal Heritage",
      "Illustrated Love Stories",
    ],
    tags: ["Jain", "Hindu", "Heritage"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    thumbnail: "/art/garden-wide.webp",
    assets: [
      "/art/garden-palace.webp",
      "/art/garden-wide.webp",
      "/art/garden-velvet.webp",
      "/art/garden-silk.webp",
      "/art/garden-seal.webp",
      "/art/garden-mandala.webp",
      "/art/garden-paper.webp",
      "/art/garden-jain.webp",
    ],
    palettes: [
      { name: "Burgundy", ink: "#691635", paper: "#fffaef", accent: "#755019" },
      { name: "Jade", ink: "#074c42", paper: "#fff9e9", accent: "#79511d" },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Velvet curtains", duration: 1.8 },
    customisation: [
      ...shared.customisation,
      "Jain, Hindu or your own welcome",
      "Guided navigation and itinerary download",
      "Optional instrumental music",
    ],
  },
  {
    ...shared,
    id: "w6",
    slug: "palace-garden-classic",
    name: "Palace Garden Classic",
    featured: false,
    renderer: "classic",
    names: [classicWedding.partner1.name, classicWedding.partner2.name],
    description:
      "Step through velvet curtains into a painted courtyard. Meet the couple in gilded portrait arches, explore both families, follow the illustrated wedding timeline and leaf through a stack of photographs.",
    collections: [
      "Traditional Elegance",
      "Royal Heritage",
      "Illustrated Love Stories",
    ],
    tags: ["Jain", "Hindu", "Heritage"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    thumbnail: "/art/garden-palace.webp",
    assets: [
      "/art/garden-palace.webp",
      "/art/garden-wide.webp",
      "/art/garden-velvet.webp",
      "/art/garden-silk.webp",
      "/art/garden-seal.webp",
      "/art/garden-mandala.webp",
      "/art/garden-paper.webp",
      "/art/garden-jain.webp",
    ],
    palettes: [
      { name: "Burgundy", ink: "#691635", paper: "#fffaef", accent: "#755019" },
      { name: "Jade", ink: "#074c42", paper: "#fff9e9", accent: "#79511d" },
    ],
    languages: ["English"],
    opening: { name: "Velvet curtains", duration: 1.8 },
    customisation: [
      ...shared.customisation,
      "Jain, Hindu or your own welcome",
      "Guided navigation and itinerary download",
      "Optional instrumental music",
      "Couple portraits and introductions",
      "Swipeable photo album",
    ],
  },
  {
    ...shared,
    id: "w7",
    slug: "palace-garden-original",
    status: "published",
    name: "Palace Garden Original",
    featured: true,
    renderer: "original",
    names: [originalWedding.partner1.name, originalWedding.partner2.name],
    description:
      "Part the burgundy curtains, scratch the golden medallion to reveal the wedding date and meet both families. Save the illustrated itinerary as a PDF and try the monogrammed RSVP.",
    collections: [
      "Traditional Elegance",
      "Royal Heritage",
      "Illustrated Love Stories",
    ],
    tags: ["Jain", "Hindu", "Heritage", "Cinematic"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-palace.webp",
      caption: "A gilded palace courtyard",
      alt: "An illustrated courtyard framed by carved palace arches",
    },
    thumbnail: "/art/garden-velvet.webp",
    assets: [
      "/art/garden-palace.webp",
      "/art/garden-wide.webp",
      "/art/garden-velvet.webp",
      "/art/garden-silk.webp",
      "/art/garden-seal.webp",
      "/art/garden-mandala.webp",
      "/art/garden-paper.webp",
      "/art/garden-jain.webp",
    ],
    palettes: [
      { name: "Burgundy", ink: "#691635", paper: "#fffaef", accent: "#755019" },
      { name: "Jade", ink: "#074c42", paper: "#fff9e9", accent: "#79511d" },
    ],
    languages: ["English"],
    sections,
    opening: { name: "Royal curtain reveal", duration: 3 },
    customisation: [
      "Couple, family, events, photos and guest contacts",
      "Jain, Hindu or your own welcome",
      "Scratch date and illustrated itinerary download",
      "Optional RSVP card with a reply date and guest limit",
      "Optional instrumental music",
      "Couple portraits and introductions",
      "Swipeable photo album",
    ],
  },
  {
    ...shared,
    id: "w8",
    slug: "the-river-in-the-hem",
    status: "published",
    name: "The River in the Hem",
    renderer: "river",
    featured: false,
    names: [riverWedding.partner1.name, riverWedding.partner2.name],
    description:
      "Unfold a crane-embroidered shawl to find a riverside wedding. Float a diya at dusk, follow the pearl trail to each celebration and turn the couple’s keepsake photographs.",
    collections: [
      "Illustrated Love Stories",
      "Traditional Elegance",
      "Destination Weddings",
    ],
    tags: ["Hindu", "Jain", "Embroidery", "River", "Cinematic"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-river.webp",
      caption: "Gold embroidery on deep silk",
      alt: "A gold embroidered crane in flight on peacock silk",
    },
    thumbnail: "/art/river-cranes.webp",
    assets: [
      "/art/river-cranes.webp",
      "/art/river-shore.webp",
      "/art/river-pearls.webp",
    ],
    palettes: [
      {
        name: "Peacock silk",
        ink: "#063a37",
        paper: "#fff2d5",
        accent: "#f6cd88",
      },
      {
        name: "Indigo silk",
        ink: "#142b4c",
        paper: "#fff5e6",
        accent: "#ffdaab",
      },
    ],
    languages: ["English"],
    opening: { name: "Embroidered shawl", duration: 0.85 },
    customisation: [
      "Names, family lines and personal introductions",
      "Jain, Hindu or personal welcome",
      "Ceremonies, maps and a downloadable itinerary",
      "Portrait, story and keepsake photographs",
      "Optional RSVP, guest limit and reply date",
      "Two silk palettes and optional music",
    ],
  },
  {
    ...shared,
    id: "w9",
    slug: "the-two-oclock-roofs",
    name: "The Two O’Clock Roofs",
    renderer: "rooftops",
    status: "published",
    featured: true,
    names: [rooftopWedding.partner1.name, rooftopWedding.partner2.name],
    description:
      "Send a lantern signal across a Jaipur lane. Explore a wedding from terrace to terrace, then light up the city beneath a tiny yellow kite.",
    collections: [
      "Illustrated Love Stories",
      "Traditional Elegance",
      "Destination Weddings",
    ],
    tags: ["Cinematic", "Hindu", "Jain", "Rooftops"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-rooftops.webp",
      caption: "Two Jaipur rooftops at dusk",
      alt: "An illustrated couple across two Jaipur rooftops at dusk",
    },
    thumbnail: "/art/roofs-thumb.webp",
    assets: [
      "/art/roofs-across.webp",
      "/art/roofs-terraces.webp",
      "/art/roofs-together.webp",
    ],
    palettes: [
      {
        name: "Midnight gold",
        ink: "#091332",
        paper: "#fff4dd",
        accent: "#ffda93",
      },
      {
        name: "Mulberry dusk",
        ink: "#28132d",
        paper: "#fff1e2",
        accent: "#ffbeaa",
      },
    ],
    languages: ["English"],
    opening: { name: "Lantern signal", duration: 2.96 },
    customisation: [
      "Personal rooftop messages and two dusk palettes",
      "Jain, Hindu or custom blessing",
      "Couple, family and photographs",
      "Interactive terraces, maps and itinerary",
      "Optional RSVP preview and guest limit",
      "Music, MP3 upload or silence",
    ],
  },
  {
    ...shared,
    id: "w10",
    slug: "two-keys-on-cloth",
    name: "Two Keys on Cloth",
    renderer: "register",
    status: "published",
    featured: false,
    names: [registerWedding.partner1.name, registerWedding.partner2.name],
    description:
      "Follow a painted silk invitation from afternoon chai to a moonlit sangeet and flower-draped mandap. Watch your initials appear on the cloth as you scroll. Guests can open the schedule at any time.",
    collections: ["Illustrated Love Stories", "Traditional Elegance"],
    tags: ["Cinematic", "Woodblock", "Bilingual"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-silk.webp",
      caption: "Painted silk and marigolds",
      alt: "An illustrated couple under a marigold canopy beside a lake",
    },
    thumbnail: "/art/silk-thumb.webp",
    swatch: "/art/silk-swatch.webp",
    assets: [
      "/art/silk-cover.webp",
      "/art/silk-chai.webp",
      "/art/silk-night.webp",
      "/art/silk-vows.webp",
    ],
    palettes: [
      {
        name: "Peacock & Rose",
        ink: "#063c41",
        paper: "#fff3dc",
        accent: "#93234a",
      },
      {
        name: "Madder & Gold",
        ink: "#601635",
        paper: "#ffebda",
        accent: "#7c4516",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Painted silk", duration: 3.7 },
    customisation: [
      "English and Hindi guest labels and dates",
      "Optional Jain, Hindu or personal welcome",
      "Couple portrait, personal monogram and family notes",
      "Optional family notes, event timeline, maps and itinerary export",
      "Two silk palettes and a swipeable album",
      "RSVP preview, music library, personal MP3 or silence",
    ],
  },
  {
    ...shared,
    id: "w11",
    slug: "the-window-seat",
    name: "The Window Seat",
    renderer: "windowSeat",
    status: "published",
    featured: true,
    names: [windowWedding.partner1.name, windowWedding.partner2.name],
    description:
      "A vermilion train crosses Lake Como. Scroll through the viaduct to a window seat saved for you, follow the wedding timetable and find your place at a candlelit villa supper.",
    collections: [
      "Destination Weddings",
      "Illustrated Love Stories",
      "Modern Editorial",
    ],
    tags: ["Cinematic", "Italian lakes", "Bilingual", "Vintage travel"],
    tradition: "Modern",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-window.webp",
      caption: "A railway romance on Lake Como",
      alt: "A vermilion train crossing a stone bridge above Lake Como",
    },
    thumbnail: "/art/como-thumb.webp",
    swatch: "/art/como-swatch.webp",
    assets: [
      "/art/como-rail.webp",
      "/art/como-seat.webp",
      "/art/como-lake.webp",
      "/art/como-villa.webp",
    ],
    palettes: [
      {
        name: "Lake blue & poppy",
        ink: "#092e48",
        paper: "#fff2d7",
        accent: "#a12b17",
      },
      {
        name: "Cypress & terracotta",
        ink: "#103f34",
        paper: "#fff5df",
        accent: "#913419",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Through the viaduct", duration: 1.65 },
    customisation: [
      "Personal travel note and farewell",
      "Portrait and family introductions",
      "Lakeside ceremony or carriage illustration",
      "Local times, maps and downloadable itinerary",
      "English and Hindi labels",
      "Two Banks instrumental, your MP3 or silence",
      "Optional RSVP preview",
    ],
  },
  {
    ...shared,
    id: "w12",
    slug: "where-the-tide-meets-us",
    name: "Where the Tide Meets Us",
    renderer: "tide",
    status: "published",
    names: [tideWedding.partner1.name, tideWedding.partner2.name],
    description:
      "Follow two trails of footprints across a Goan beach. A personal note emerges in the shallows, coral silk catches the sunset and a lantern-lit table waits for your guests.",
    collections: ["Destination Weddings", "Illustrated Love Stories"],
    tags: ["Beach", "Cinematic", "Bilingual", "Goa"],
    tradition: "Modern",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-tide.webp",
      caption: "From the shore to a lantern-lit dinner",
      alt: "A couple walking beside turquoise surf, trailing red silk and two sets of footprints",
    },
    thumbnail: "/art/tide-walk.webp",
    swatch: "/art/tide-swatch.webp",
    assets: [
      "/art/tide-walk.webp",
      "/art/tide-sun.webp",
      "/art/tide-night.webp",
    ],
    palettes: [
      {
        name: "Sea glass & hibiscus",
        ink: "#073d40",
        paper: "#fff3df",
        accent: "#892e24",
      },
      {
        name: "Indigo & rosewood",
        ink: "#112e51",
        paper: "#ffefe4",
        accent: "#82264a",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Follow the tide", duration: 4 },
    customisation: [
      "Personal welcome and farewell",
      "Optional blessing, portrait and families",
      "Wedding week and calendar",
      "Ceremony days, travel, maps and itinerary",
      "Story and photo album",
      "English and Hindi labels",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP preview",
    ],
  },
  {
    ...shared,
    id: "w13",
    slug: "the-ivory-ascent",
    name: "The Ivory Ascent",
    renderer: "ivory",
    status: "published",
    names: [ivoryWedding.partner1.name, ivoryWedding.partner2.name],
    description:
      "A Jain wedding invitation painted in ivory and saffron. Follow the hill path to a marble temple, open a pressed marigold to find the date and return by lamplight.",
    collections: ["Traditional Elegance", "Illustrated Love Stories"],
    tags: ["Jain", "Cinematic", "Bilingual", "Heritage", "Miniature"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-ivory.webp",
      caption: "A Jain wedding in miniature",
      alt: "A couple on marble steps below a sunlit Jain temple",
    },
    thumbnail: "/art/ivory-dawn.webp",
    swatch: "/art/ivory-swatch.webp",
    assets: [
      "/art/ivory-dawn.webp",
      "/art/ivory-court.webp",
      "/art/ivory-lamps.webp",
    ],
    palettes: [
      {
        name: "Malachite & saffron",
        ink: "#093f38",
        paper: "#fff4dc",
        accent: "#8c3519",
      },
      {
        name: "Lapis & garnet",
        ink: "#182f50",
        paper: "#fff1de",
        accent: "#822239",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Light on the marble steps", duration: 2.4 },
    customisation: [
      "Jain blessing, custom wording or no prayer",
      "Personal letter and closing line",
      "Family introductions, portrait and album",
      "Marigold date reveal, countdown and calendar",
      "Ceremonies, directions and itinerary",
      "English and Hindi labels",
      "Two Banks, uploaded MP3 or silence",
      "Guest assistance and RSVP preview",
    ],
  },
  {
    ...shared,
    id: "w14",
    slug: "the-jasmine-swing",
    name: "The Jasmine Swing",
    renderer: "jasmine",
    status: "published",
    names: [jasmineWedding.partner1.name, jasmineWedding.partner2.name],
    description:
      "A Tamil Hindu wedding painted in deep green and gold. Join the couple on a jasmine-draped oonjal, unfold a silk fan to find their date and step into the sunlit mandapam.",
    collections: ["Traditional Elegance", "Illustrated Love Stories"],
    tags: ["Hindu", "Tamil", "Cinematic", "Bilingual", "Heritage"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-jasmine.webp",
      caption: "A Tamil Hindu wedding in gold leaf",
      alt: "A bride in red silk and groom on a gilded swing with jasmine garlands",
    },
    thumbnail: "/art/jasmine-swing.webp",
    swatch: "/art/jasmine-swatch.webp",
    assets: [
      "/art/jasmine-swing.webp",
      "/art/jasmine-hall.webp",
      "/art/jasmine-night.webp",
    ],
    palettes: [
      {
        name: "Peacock & vermilion",
        ink: "#00382e",
        paper: "#fff4d8",
        accent: "#942811",
      },
      {
        name: "Mulberry & sandalwood",
        ink: "#43132b",
        paper: "#ffeccf",
        accent: "#74301a",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "The jasmine swing", duration: 4 },
    customisation: [
      "Hindu blessing, custom words or no prayer",
      "Welcome and farewell",
      "Silk fan date reveal, countdown and calendar",
      "Family voices, portrait and album",
      "Ceremonies, directions and itinerary",
      "English and Hindi labels",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP preview",
    ],
  },
  {
    ...shared,
    id: "w15",
    slug: "the-moonlit-baraat",
    name: "The Moonlit Baraat",
    renderer: "baraat",
    status: "published",
    names: [baraatWedding.partner1.name, baraatWedding.partner2.name],
    description:
      "A royal North Indian Hindu wedding under a rose sky. Follow the baraat to the palace, open the painted peacock doors for the date and meet on the moonlit terrace.",
    collections: [
      "Royal Heritage",
      "Traditional Elegance",
      "Illustrated Love Stories",
    ],
    tags: [
      "Hindu",
      "North Indian",
      "Regal",
      "Rajasthan",
      "Cinematic",
      "Bilingual",
      "Heritage",
    ],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-baraat.webp",
      caption: "A royal Hindu wedding in Rajasthan",
      alt: "A bride at a palace window watches the groom arrive on a white horse",
    },
    thumbnail: "/art/baraat-arrival.webp",
    swatch: "/art/baraat-swatch.webp",
    assets: [
      "/art/baraat-arrival.webp",
      "/art/baraat-mandap.webp",
      "/art/baraat-terrace.webp",
    ],
    palettes: [
      {
        name: "Lapis & rose",
        ink: "#142553",
        paper: "#fff4e4",
        accent: "#852541",
      },
      {
        name: "Wine & pearl",
        ink: "#4b142d",
        paper: "#fff6f1",
        accent: "#6c2949",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "A bird from the balcony", duration: 4 },
    customisation: [
      "Hindu blessing, custom words or no prayer",
      "Welcome and farewell",
      "Peacock door date reveal, countdown and calendar",
      "Family voices, portrait and album",
      "Ceremonies, directions and itinerary",
      "English and Hindi labels",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP preview",
    ],
  },
  {
    ...shared,
    id: "w16",
    slug: "one-more-round",
    name: "One More Round",
    renderer: "garba",
    status: "published",
    names: [garbaWedding.partner1.name, garbaWedding.partner2.name],
    description:
      "A Gujarati wedding stitched in mirrorwork. Spin the garba circle for your date, follow the thread to the pheras and join the couple above the rooftops of Ahmedabad.",
    collections: ["Traditional Elegance", "Illustrated Love Stories"],
    tags: [
      "Hindu",
      "Gujarati",
      "Garba",
      "Embroidery",
      "Mirrorwork",
      "Cinematic",
      "Bilingual",
      "Heritage",
    ],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-garba-dance.webp",
      caption: "A Gujarati wedding in thread and mirrorwork",
      alt: "A Gujarati couple dancing garba in scarlet and ivory on mango silk",
    },
    thumbnail: "/art/garba-dance.webp",
    swatch: "/art/garba-swatch.webp",
    assets: [
      "/art/garba-dance.webp",
      "/art/garba-pheras.webp",
      "/art/garba-kites.webp",
    ],
    palettes: [
      {
        name: "Mango & chilli",
        ink: "#003338",
        paper: "#fff6df",
        accent: "#940c32",
      },
      {
        name: "Jamun & pink",
        ink: "#461431",
        paper: "#fff0ea",
        accent: "#882250",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "A sweep of mirror light", duration: 4 },
    customisation: [
      "Hindu blessing, custom words or no prayer",
      "Welcome and farewell",
      "Spinning garba circle date reveal, countdown and calendar",
      "Family voices, portrait and album",
      "Ceremonies, directions and itinerary",
      "English and Hindi labels",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP preview",
    ],
  },
  {
    ...shared,
    id: "w17",
    slug: "after-the-bells",
    name: "After the Bells",
    renderer: "bells",
    status: "published",
    names: [bellsWedding.partner1.name, bellsWedding.partner2.name],
    description:
      "An English country wedding in oils. Ring the chapel bell for your date, step into the light of the stained glass and stay for a first dance beneath the willow.",
    collections: [
      "Traditional Elegance",
      "Illustrated Love Stories",
      "Destination Weddings",
    ],
    tags: [
      "Christian",
      "Western",
      "Countryside",
      "Oil painting",
      "Chapel",
      "Cinematic",
      "Bilingual",
    ],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-bells.webp",
      caption: "A country chapel in summer",
      alt: "A bride and groom crossing a wildflower meadow to a stone chapel",
    },
    thumbnail: "/art/bells-meadow.webp",
    swatch: "/art/bells-swatch.webp",
    assets: [
      "/art/bells-meadow.webp",
      "/art/bells-chapel.webp",
      "/art/bells-waltz.webp",
    ],
    palettes: [
      {
        name: "Cornflower & cream",
        ink: "#172f52",
        paper: "#fffaf0",
        accent: "#365d86",
      },
      {
        name: "Mulberry & pearl",
        ink: "#421c36",
        paper: "#fff6f3",
        accent: "#863457",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Swallows above the meadow", duration: 4 },
    customisation: [
      "Christian blessing, custom words or no prayer",
      "Welcome and farewell",
      "Swinging chapel bell date reveal, countdown and calendar",
      "Family voices, portrait and album",
      "Ceremonies, directions and itinerary",
      "English and Hindi labels",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP preview",
    ],
  },
  {
    ...shared,
    id: "w18",
    slug: "a-postcard-from-kashmir",
    name: "A Postcard from Kashmir",
    renderer: "lake",
    status: "published",
    names: [lakeWedding.partner1.name, lakeWedding.partner2.name],
    description:
      "An illustrated wedding on Dal Lake. Tap the red camera to develop a dated postcard, find the mandap by the water and follow the lanterns back to the mountains.",
    collections: ["Destination Weddings", "Illustrated Love Stories"],
    tags: [
      "Kashmir",
      "North Indian",
      "Mountains",
      "Dal Lake",
      "Paper art",
      "Cinematic",
      "Bilingual",
    ],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[1].price,
    listing: {
      image: "/art/listing-lake-summit.webp",
      caption: "A mountain wedding on Dal Lake",
      alt: "A couple under a red shikara canopy against snowy mountains on Dal Lake",
    },
    thumbnail: "/art/lake-shikara.webp",
    swatch: "/art/lake-swatch.webp",
    assets: [
      "/art/lake-shikara.webp",
      "/art/lake-mandap.webp",
      "/art/lake-pier.webp",
    ],
    palettes: [
      {
        name: "Pine & saffron",
        ink: "#073b40",
        paper: "#fff6df",
        accent: "#a52d23",
      },
      {
        name: "Chinar & peach",
        ink: "#531832",
        paper: "#ffebda",
        accent: "#1a5e59",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Unseal a Kashmir postcard", duration: 1.5 },
    customisation: [
      "Optional blessing, custom words or no prayer",
      "Welcome and farewell",
      "Instant camera, downloadable date postcard, countdown and calendar",
      "Family voices, portrait and album",
      "Ceremonies, directions and itinerary",
      "English and Hindi labels",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP preview",
    ],
  },
  {
    ...shared,
    id: "w19",
    slug: "the-first-rain",
    name: "The First Rain",
    renderer: "rain",
    status: "published",
    names: ["Ira", "Neel"],
    description:
      "Open a jewelled kingfisher clasp to find a couple sheltering beneath one red parasol. Discover their wedding date inside a locket and keep the illustrated programme.",
    collections: ["Illustrated Love Stories", "Destination Weddings"],
    tags: ["Cinematic", "Udaipur", "Monsoon", "Bilingual"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[2].price,
    listing: {
      image: "/art/rain-arrival.webp",
      caption: "A monsoon wedding in Udaipur",
      alt: "A couple sharing a crimson parasol on the lakeside steps",
    },
    thumbnail: "/art/rain-cover.webp",
    swatch: "/art/rain-cover.webp",
    assets: [
      "/art/rain-cover.webp",
      "/art/rain-arrival.webp",
      "/art/rain-evening.webp",
      "/art/rain-clasp.webp",
      "/art/rain-wide.webp",
    ],
    palettes: [
      {
        name: "Malachite & vermilion",
        ink: "#053d33",
        paper: "#fff1d6",
        accent: "#922812",
      },
      {
        name: "Garnet & ivory",
        ink: "#591c2c",
        paper: "#fff5e6",
        accent: "#126053",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "The kingfisher clasp", duration: 3.2 },
    customisation: [
      "Personal monogram, blessing and invitation",
      "Locket date reveal and countdown",
      "Family, portrait, story and gallery",
      "Ceremonies, directions and illustrated programme",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP",
    ],
  },
  {
    ...shared,
    id: "w20",
    slug: "up-before-the-sun",
    name: "Up Before the Sun",
    renderer: "sun",
    status: "published",
    names: ["Aditi", "Vihaan"],
    description:
      "Turn a celestial dial and fly over Jaipur at sunrise. A rooftop love story, a surprise date on a departure board and a candlelit dinner await your guests.",
    collections: ["Illustrated Love Stories", "Destination Weddings"],
    tags: ["Cinematic", "Jaipur", "Sunrise", "Bilingual"],
    tradition: "Modern",
    medium: "Illustration",
    price: packages[2].price,
    listing: {
      image: "/art/sun-portrait.webp",
      alt: "Two cups of chai on a Jaipur rooftop at dawn",
      caption: "A sunrise flight over Jaipur",
    },
    thumbnail: "/art/sun-night.webp",
    swatch: "/art/sun-portrait.webp",
    assets: [
      "/art/sun-night.webp",
      "/art/sun-dawn.webp",
      "/art/sun-flight.webp",
      "/art/sun-dial.webp",
      "/art/sun-portrait.webp",
    ],
    palettes: [
      {
        name: "Indigo & marigold",
        ink: "#122347",
        paper: "#fff3da",
        accent: "#98330f",
      },
      {
        name: "Rosewood & blush",
        ink: "#511f36",
        paper: "#fff0e7",
        accent: "#932743",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Turn the celestial dial", duration: 3.4 },
    customisation: [
      "Personal invitation, blessing and farewell",
      "Sunrise balloon flight and split-flap date reveal",
      "Story, portrait, family and album",
      "Ceremonies, countdown, maps and downloadable programme",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP",
    ],
  },
  {
    ...shared,
    id: "w21",
    slug: "the-sunday-show",
    name: "The Sunday Show",
    renderer: "cinema",
    status: "published",
    names: ["Rhea", "Dev"],
    description:
      "Start the film with a clapperboard, take a sunset drive along Mumbai’s seafront and pull the cord to see your wedding date in lights.",
    collections: ["Illustrated Love Stories", "Destination Weddings"],
    tags: ["Cinematic", "Mumbai", "Cinema", "Bilingual"],
    tradition: "Modern",
    medium: "Illustration",
    price: packages[2].price,
    listing: {
      image: "/art/cinema-poster.webp",
      alt: "Painted portrait of a newlywed couple above Marine Drive at sunset",
      caption: "A love story on the big screen",
    },
    thumbnail: "/art/cinema-theatre.webp",
    swatch: "/art/cinema-poster.webp",
    assets: [
      "/art/cinema-theatre.webp",
      "/art/cinema-drive.webp",
      "/art/cinema-car.webp",
      "/art/cinema-poster.webp",
      "/art/cinema-seats.webp",
    ],
    palettes: [
      {
        name: "Velvet & vanilla",
        ink: "#311a1c",
        paper: "#fff1d5",
        accent: "#951b2a",
      },
      {
        name: "Peacock & champagne",
        ink: "#102f36",
        paper: "#fff7e5",
        accent: "#00605b",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Snap the clapperboard", duration: 3.1 },
    customisation: [
      "Personal invitation, blessing and farewell",
      "Sunset drive and cinema marquee date reveal",
      "Story, portrait, family and album",
      "Ceremonies, countdown, maps and downloadable programme",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP",
    ],
  },
  {
    ...shared,
    id: "w22",
    slug: "a-sea-of-stars",
    name: "A Sea of Stars",
    renderer: "ocean",
    status: "published",
    names: ["Aanya", "Ishaan"],
    description:
      "Lift a pearl, dive beneath the Andaman Sea and watch two starry whales meet. A shoal of gold fish holds your date until the water stirs.",
    collections: ["Illustrated Love Stories", "Destination Weddings"],
    tags: ["Cinematic", "Andaman", "Ocean", "Bilingual"],
    tradition: "Modern",
    medium: "Illustration",
    price: packages[2].price,
    listing: {
      image: "/art/ocean-portrait.webp",
      alt: "A couple framed by coral and a starry whale in layered cut paper",
      caption: "A love story beneath the waves",
    },
    thumbnail: "/art/ocean-shell.webp",
    swatch: "/art/ocean-portrait.webp",
    assets: [
      "/art/ocean-shell.webp",
      "/art/ocean-reef.webp",
      "/art/ocean-whale.webp",
      "/art/ocean-portrait.webp",
      "/art/ocean-moon.webp",
    ],
    palettes: [
      {
        name: "Lagoon & pearl",
        ink: "#073246",
        paper: "#fff5df",
        accent: "#006260",
      },
      {
        name: "Coral & rose",
        ink: "#33233a",
        paper: "#fff1e9",
        accent: "#902839",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Lift the pearl", duration: 3.4 },
    customisation: [
      "Personal invitation, blessing and farewell",
      "Starry whales and a shoal that reveals the date",
      "Portrait, family, story and album",
      "Ceremonies, countdown, maps and illustrated programme",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP",
    ],
  },

  {
    ...shared,
    id: "w23",
    slug: "wild-at-heart",
    name: "Wild at Heart",
    renderer: "wild",
    status: "published",
    names: ["Leela", "Kabir"],
    description:
      "Unzip an embroidered safari tent at dawn. Follow a blue butterfly into the forest, stamp your wedding date into a field journal and meet by lantern light.",
    collections: ["Illustrated Love Stories", "Destination Weddings"],
    tags: ["Cinematic", "Ranthambore", "Safari", "Bilingual"],
    tradition: "Modern",
    medium: "Illustration",
    price: packages[2].price,
    listing: {
      image: "/art/wild-ride.webp",
      alt: "A couple in a safari jeep beneath a flowering tree in Ranthambore",
      caption: "A wedding in the wild",
    },
    thumbnail: "/art/wild-canvas.webp",
    swatch: "/art/wild-ride.webp",
    assets: [
      "/art/wild-canvas.webp",
      "/art/wild-tiger.webp",
      "/art/wild-ride.webp",
      "/art/wild-camp.webp",
      "/art/wild-night.webp",
    ],
    palettes: [
      {
        name: "Teak & saffron",
        ink: "#123d31",
        paper: "#fff3d7",
        accent: "#983815",
      },
      {
        name: "Lac & rose",
        ink: "#4d2024",
        paper: "#fff0e6",
        accent: "#923041",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Unzip the safari tent", duration: 3.6 },
    customisation: [
      "Personal invitation, blessing and farewell",
      "A monogrammed tent and a field journal date stamp",
      "Couple portrait, family, story and photo album",
      "Day and night celebrations, maps, countdown and illustrated programme",
      "Two Banks, uploaded MP3 or silence",
      "Guest contacts and RSVP",
    ],
  },
  {
    ...shared,
    id: "w24",
    slug: "the-marigold-letter",
    name: "The Marigold Letter",
    names: ["Ira", "Neel"],
    renderer: "stationery",
    status: "published",
    description:
      "A saffron wedding letter on warm ivory paper. Two cranes stand at the water’s edge beneath a flowering tree. Read the date at a glance and follow the letter straight to the festivities.",
    collections: ["Traditional Elegance", "Illustrated Love Stories"],
    tags: ["Hindu", "Jain", "Marigold", "Indian miniature", "Stationery"],
    tradition: "Traditional",
    medium: "Illustration",
    price: packages[0].price,
    thumbnail: "/art/marigold-letter.webp",
    listing: {
      image: "/art/marigold-letter.webp",
      caption: "A painted lakeside letter",
      alt: "Two cranes beside a pavilion under a marigold tree",
    },
    assets: ["/art/marigold-letter.webp"],
    palettes: [
      {
        name: "Saffron lake",
        ink: "#692113",
        paper: "#fff4dc",
        accent: "#96370d",
      },
      { name: "Peacock", ink: "#093d3d", paper: "#fff8e8", accent: "#17605c" },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Printed lakeside letter", duration: 1.4 },
  },
  {
    ...shared,
    id: "w25",
    slug: "ivory-and-ink",
    name: "Ivory & Ink",
    names: ["Mira", "Leon"],
    renderer: "stationery",
    status: "published",
    description:
      "A black-and-white wedding editorial with a full-bleed photograph, oversized names and a clean running order. Replace the cover with your own portrait.",
    collections: ["Modern Editorial", "Destination Weddings"],
    tags: ["Photography", "Minimal", "Editorial", "Western"],
    tradition: "Modern",
    medium: "Photo",
    price: packages[0].price,
    thumbnail: "/art/ivory-ink.webp",
    listing: {
      image: "/art/ivory-ink.webp",
      caption: "A wedding in monochrome",
      alt: "A newlywed couple walking under sunlit stone arches",
    },
    assets: ["/art/ivory-ink.webp"],
    palettes: [
      { name: "Carbon", ink: "#191917", paper: "#faf8f1", accent: "#51483b" },
      {
        name: "Aubergine",
        ink: "#351b2c",
        paper: "#fff7f4",
        accent: "#71405d",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Editorial portrait", duration: 1.6 },
  },
  {
    ...shared,
    price: packages[0].price,
    id: "w26",
    slug: "the-temple-courtyard",
    name: "The Temple Courtyard",
    names: ["Anu", "Hari"],
    renderer: "stationery",
    status: "published",
    description:
      "A temple tank at sunrise, etched in peacock green and antique gold. An arched print opens onto a family invitation, a morning ceremony and a feast.",
    collections: ["Traditional Elegance", "Illustrated Love Stories"],
    tags: ["Hindu", "Temple", "South Indian", "Heritage"],
    tradition: "Traditional",
    medium: "Illustration",
    thumbnail: "/art/temple-courtyard.webp",
    listing: {
      image: "/art/temple-courtyard.webp",
      caption: "Dawn at the temple tank",
      alt: "A couple at a carved temple reflected in a still pool",
    },
    assets: ["/art/temple-courtyard.webp"],
    palettes: [
      {
        name: "Temple brass",
        ink: "#123d38",
        paper: "#fff4dc",
        accent: "#794513",
      },
      {
        name: "Sandalwood",
        ink: "#522725",
        paper: "#f9f1dc",
        accent: "#7e342a",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "Dawn at the temple tank", duration: 1.6 },
  },
  {
    ...shared,
    price: packages[0].price,
    id: "w27",
    slug: "pressed-memories",
    name: "Pressed Memories",
    names: ["Tia", "Neil"],
    renderer: "stationery",
    status: "published",
    description:
      "White cosmos preserved in a deep blue sun print. A botanical keepsake with a handwritten dedication, a personal story and a garden wedding programme.",
    collections: ["Romantic Florals", "Illustrated Love Stories"],
    tags: ["Botanical", "Minimal", "Cyanotype", "Garden"],
    tradition: "Modern",
    medium: "Illustration",
    thumbnail: "/art/pressed-memories.webp",
    listing: {
      image: "/art/pressed-memories.webp",
      caption: "A botanical sun print",
      alt: "White wildflowers and delicate grasses on indigo paper",
    },
    assets: ["/art/pressed-memories.webp"],
    palettes: [
      { name: "Indigo", ink: "#142f61", paper: "#fbfaf2", accent: "#294d86" },
      {
        name: "Eucalyptus",
        ink: "#153f41",
        paper: "#f6fcfa",
        accent: "#176164",
      },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "A botanical sun print", duration: 1.6 },
  },
  {
    ...shared,
    price: packages[0].price,
    id: "w28",
    slug: "the-wedding-gazette",
    name: "The Wedding Gazette",
    names: ["Zara", "Sam"],
    renderer: "stationery",
    status: "published",
    description:
      "A front-page announcement for two. A vintage getaway photograph, the story behind the headline and a neatly typeset wedding edition.",
    collections: ["Modern Editorial", "Illustrated Love Stories"],
    tags: ["Vintage", "Newsprint", "Editorial", "Mumbai"],
    tradition: "Modern",
    medium: "Illustration",
    thumbnail: "/art/wedding-gazette.webp",
    listing: {
      image: "/art/wedding-gazette.webp",
      caption: "A special wedding edition",
      alt: "Newlyweds wave from a vintage convertible along the seafront",
    },
    assets: ["/art/wedding-gazette.webp"],
    palettes: [
      {
        name: "Letterpress",
        ink: "#211c18",
        paper: "#f6efdf",
        accent: "#872319",
      },
      { name: "Midnight", ink: "#162d39", paper: "#f8f6ee", accent: "#324867" },
    ],
    languages: ["English", "Hindi"],
    opening: { name: "A special wedding edition", duration: 1.6 },
  },
]);
for (const key of ["id", "slug"] as const)
  if (new Set(records.map((d) => d[key])).size !== records.length)
    throw Error("Duplicate template " + key);
const localPreview =
  process.env.NODE_ENV === "development"
    ? process.env.NEXT_PUBLIC_PREVIEW_TEMPLATE
    : undefined;
export const catalogue = records.filter(
  (item) =>
    item.status === "published" ||
    (item.status === "draft" && item.slug === localPreview),
);
const selection = catalogue.filter((d) => d.featured);
export const featured = (selection.length ? selection : catalogue).slice(0, 3);
export const activeCollections = collections.filter(([name]) =>
  catalogue.some((d) => d.collections.includes(name)),
);
export const getDesign = (slug: string) =>
  catalogue.find((d) => d.slug === slug);
// Archived designs stay available to saved drafts and retain their versions.
export const archived = records.filter((d) => d.status === "archived");
export const getDraftDesign = (slug: string) =>
  getDesign(slug) ?? archived.find((d) => d.slug === slug);
export function sample(d: Design): WeddingContent {
  const data = structuredClone(
    stationerySamples[d.id] ??
      (d.id === "w24"
        ? letterWedding
        : d.id === "w25"
          ? inkWedding
          : d.renderer === "cinema"
            ? cinemaWedding
            : d.renderer === "wild"
              ? wildWedding
              : d.renderer === "ocean"
                ? oceanWedding
                : d.renderer === "sun"
                  ? sunWedding
                  : d.renderer === "rain"
                    ? rainWedding
                    : d.renderer === "lake"
                      ? lakeWedding
                      : d.renderer === "bells"
                        ? bellsWedding
                        : d.renderer === "garba"
                          ? garbaWedding
                          : d.renderer === "baraat"
                            ? baraatWedding
                            : d.renderer === "jasmine"
                              ? jasmineWedding
                              : d.renderer === "ivory"
                                ? ivoryWedding
                                : d.renderer === "tide"
                                  ? tideWedding
                                  : d.renderer === "windowSeat"
                                    ? windowWedding
                                    : d.renderer === "register"
                                      ? registerWedding
                                      : d.renderer === "rooftops"
                                        ? rooftopWedding
                                        : d.renderer === "river"
                                          ? riverWedding
                                          : d.renderer === "original"
                                            ? originalWedding
                                            : d.renderer === "classic"
                                              ? classicWedding
                                              : d.renderer === "palace"
                                                ? palaceWedding
                                                : d.renderer === "hours"
                                                  ? houseWedding
                                                  : demo),
  );
  data.partner1.name = d.names[0];
  data.partner2.name = d.names[1];
  data.language = d.languages[0];
  for (const key of sections) data.enabled[key] = d.sections.includes(key);
  return data;
}
const unique = (xs: string[]) => Array.from(new Set(xs));
export const filters = {
  style: ["Style", unique(catalogue.flatMap((d) => d.tags))],
  collection: ["Collection", activeCollections.map((c) => c[0])],
  price: ["Experience", unique(catalogue.map((d) => bandFor(d.id)))],
  tradition: ["Design", unique(catalogue.map((d) => d.tradition))],
  medium: ["Imagery", unique(catalogue.map((d) => d.medium))],
  language: ["Language", unique(catalogue.flatMap((d) => d.languages))],
  opening: ["Opening experience", unique(catalogue.map((d) => d.opening.name))],
} satisfies Record<string, [string, string[]]>;
export const cinematic = catalogue.filter((d) => d.tags.includes("Cinematic"));
export const shortcuts = [
  ["Hindu", "style", "Hindu"],
  ["Jain", "style", "Jain"],
  ["Royal", "style", "Regal"],
  ["Floral", "style", "Botanical"],
  ["Minimal", "style", "Minimal"],
  ["Editorial", "collection", "Modern Editorial"],
  ["Traditional", "tradition", "Traditional"],
  ["Illustrated", "medium", "Illustration"],
  ["Destination", "collection", "Destination Weddings"],
] as const;

export function discover(params: URLSearchParams) {
  const matches = (key: string, values: string[]) =>
    !params.get(key) || values.includes(params.get(key)!);
  const q = params.get("q")?.trim().toLowerCase() || "";
  const result = catalogue.filter(
    (d) =>
      [
        d.name,
        ...d.tags,
        ...d.collections,
        d.type,
        d.description,
        d.tradition,
        d.medium,
        d.opening.name,
        ...d.languages,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q) &&
      matches("style", d.tags) &&
      matches("collection", d.collections) &&
      matches("price", [bandFor(d.id)]) &&
      matches("tradition", [d.tradition]) &&
      matches("medium", [d.medium]) &&
      matches("language", d.languages) &&
      matches("opening", [d.opening.name]),
  );
  switch (params.get("sort")) {
    case "asc":
      return result.sort((a, b) => a.price - b.price);
    case "desc":
      return result.sort((a, b) => b.price - a.price);
    case "name":
      return result.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return result.sort(
        (a, b) => Number(cinematic.includes(b)) - Number(cinematic.includes(a)),
      );
  }
}
