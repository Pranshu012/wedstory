export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "BeyondFolio",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "http://localhost:3000"),
  email: "",
  social: [] as { label: string; href: string }[],
  description:
    "Discover and personalise digital Indian wedding invitations with illustrated openings, ceremony schedules, venue directions and a live preview.",
};
export const invitationPrice = 999;
export const packages = [
  {
    name: "Essential",
    price: 699,
    art: "/art/arches.webp",
    description: "For a wedding website built around your favourite portrait.",
    features: [
      "Personalised invitation",
      "Ceremonies and directions",
      "A story and photo gallery",
    ],
    action: "Explore Essential",
    url: "/templates?price=Essential",
  },
  {
    name: "Signature",
    price: invitationPrice,
    art: "/art/palace.webp",
    description:
      "For an illustrated invitation with a little theatre in the opening.",
    features: [
      "Everything in Essential",
      "Illustrated opening sequence",
      "Coordinated colour palettes",
    ],
    action: "Explore Signature",
    url: "/templates?price=Signature",
  },
  {
    name: "Bespoke Studio",
    price: 4999,
    art: "/art/hands.webp",
    description:
      "A design created around your celebration, from the first sketch.",
    features: [
      "Custom art direction",
      "Bespoke illustrations",
      "Matching stationery design",
    ],
    action: "Explore existing designs",
    url: "/templates",
    from: true,
  },
] as const;
export const rupees = (price: number) => "₹" + price.toLocaleString("en-IN");

export const standardPrice = 1999;
export const wholesaleRates = [
  { from: 1, price: 499 },
  { from: 10, price: 449 },
  { from: 25, price: 399 },
  { from: 50, price: 349 },
];
