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
// Payment details decoded from the studio's Google Pay QR.
export const studioUpi = {
  address: "pranshuj012@okicici",
  name: "Pranshu Jain",
  aid: "uGICAgICg-fLnSg",
};
export const invitationPrice = 799;
export const bands = ["Essential", "Signature", "Cinematic"] as const;
export type Band = (typeof bands)[number];
export const packages = [
  {
    name: "Essential",
    price: 499,
    description:
      "Names, date and an elegant scroll. Choose illustrated stationery or a photographic invitation.",
    cover: "w24",
  },
  {
    name: "Signature",
    price: invitationPrice,
    description:
      "Give guests a part to play. Open a curtain, light a rooftop or develop a postcard.",
    cover: "w15",
  },
  {
    name: "Cinematic",
    price: 1199,
    description:
      "Begin with a full-screen scene. Unlock the monsoon or dive beneath the stars.",
    cover: "w19",
  },
] as const;
export function bandFor(id: string): Band {
  if (["w24", "w25", "w26", "w27", "w28"].includes(id)) return "Essential";
  if (["w19", "w20", "w21", "w22", "w23"].includes(id)) return "Cinematic";
  return "Signature";
}
export const rupees = (price: number) => "₹" + price.toLocaleString("en-IN");

export const standardPrice = invitationPrice;
export const wholesaleRates = [
  { from: 1, price: 499 },
  { from: 10, price: 449 },
  { from: 25, price: 399 },
  { from: 50, price: 349 },
];
