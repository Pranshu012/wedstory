import type { Band } from "./brand";
import { z } from "zod";
import { standardPrice, wholesaleRates } from "./brand";
import type { Receipt, Snapshot } from "./delivery";

const price = z.number().int().positive().max(1000000);
export const pricingSchema = z
  .object({
    standard: price,
    introductory: price.nullable(),
    introductoryEnd: z.iso.date().nullable(),
    tiers: z
      .array(z.object({ from: z.number().int().min(1).max(100000), price }))
      .min(1)
      .max(12),
    discount: z.number().int().min(0).max(99),
    discountEnd: z.iso.date().nullable(),
    revision: z.number().int().nonnegative(),
  })
  .strict()
  .refine(
    (p) =>
      p.tiers[0]?.from === 1 &&
      p.tiers.every(
        (t, i) =>
          !i ||
          (t.from > p.tiers[i - 1].from && t.price < p.tiers[i - 1].price),
      ) &&
      (!p.introductory || p.introductory <= p.standard),
    "Start at 1, increase thresholds and reduce rates. The offer must not exceed the standard price.",
  );
export type Pricing = z.infer<typeof pricingSchema>;
export const defaults: Pricing = {
  standard: standardPrice,
  introductory: null,
  introductoryEnd: null,
  tiers: wholesaleRates,
  discount: 0,
  discountEnd: null,
  revision: 0,
};
export function indiaDate(time = Date.now()) {
  return new Date(time + 19800000).toISOString().slice(0, 10);
}
export function retail(p: Pricing, today = indiaDate()) {
  return p.introductory && (!p.introductoryEnd || p.introductoryEnd >= today)
    ? p.introductory
    : p.standard;
}
export function rates(p: Pricing, today = indiaDate()) {
  const discount = p.discountEnd && p.discountEnd < today ? 0 : p.discount;
  return p.tiers.map((t) => ({
    ...t,
    price: Math.max(1, Math.round((t.price * (100 - discount)) / 100)),
  }));
}
export function nextRate(p: Pricing, paid: number, today = indiaDate()) {
  return rates(p, today)
    .filter((t) => t.from <= paid + 1)
    .at(-1)!.price;
}
export type Customer = { id: string; name: string; contact: string };
export type ProjectRow = {
  id: string;
  customer: string;
  slug: string;
  title: string;
  date: string;
  updated: number;
  version: number;
  sale: number;
  collected: number;
  credit: string;
  state: Receipt["state"];
  guest: string | null;
  amount: number | null;
  reference: string | null;
};
export type Project = ProjectRow & {
  collections: { delta: number; at: number }[];
  draft: Snapshot;
  order: Receipt;
};
export type Account = {
  id: string;
  name: string;
  email: string;
  status: "pending" | "approved" | "suspended";
  paid: number;
  revenue: number;
  monthly: number;
  projects: number;
};
export type Transaction = {
  reference: string;
  slug: string;
  partner: string | null;
  project: string | null;
  event: string;
  amount: number;
  at: number;
};
export type Overview = {
  mode: Receipt["mode"];
  role: "visitor" | "admin" | "partner";
  name?: string;
  status?: Account["status"];
  monthly: number;
  rate: number;
  month: string;
  tiers: Pricing["tiers"];
  pricing?: Pricing;
  cards?: Record<Band, Pricing>;
  schedule?: Record<Band, Pricing["tiers"]>;

  enquiries?: {
    id: string;
    name: string;
    phone: string;
    date: string;
    idea: string;
    created: number;
  }[];
  insights?: { slug: string; event: string; n: number; value: number }[];
  codeCheckout?: boolean;
  activations?: {
    activation?: string | null;
    reference: string;
    slug: string;
    amount: number;
    partner: string | null;
    name: string;
    contact: string;
    created: number;
  }[];
  pendingUpi?: { reference: string; slug: string; amount: number }[];
  totals?: { b2c: number; b2b: number };
  partners: Account[];
  customers: Customer[];
  projects: ProjectRow[];
  transactions: Transaction[];
  hasMore: boolean;
};
