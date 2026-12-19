export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Vowra",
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
export const packages = [
  {
    name: "Essential",
    price: 699,
    description: "A wedding website with the details your guests need.",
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
    price: 1499,
    description: "An immersive invitation with a custom opening sequence.",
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
    description:
      "A design created around your celebration, from the first sketch.",
    features: [
      "Custom art direction",
      "Bespoke illustrations",
      "Matching stationery design",
    ],
    action: "Try a design",
    url: "/templates",
    from: true,
  },
] as const;
export const rupees = (price: number) => "₹" + price.toLocaleString("en-IN");
