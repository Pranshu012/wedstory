import { publicPath } from "./assets";
import {
  receiptSchema,
  type Command,
  type Receipt,
  type Snapshot,
} from "./delivery";
import { type Draft } from "./drafts";

export const api = (process.env.NEXT_PUBLIC_VOWRA_API || "").replace(/\/$/, "");
export const ownerKey = (id: string) => "vowra.owner." + id;
const orderKey = (ref: string) => "vowra.order." + ref;
export function returnDraft(ref: string) {
  return localStorage.getItem(orderKey(ref));
}
export function publishedUrl(guest: string, slug: string) {
  return guestUrl("id=" + encodeURIComponent(guest), slug);
}
export function guestUrl(query: string, slug?: string) {
  return new URL(
    publicPath("/invite/" + (slug ? encodeURIComponent(slug) + "/" : "")) +
      "?" +
      query,
    location.origin,
  ).href;
}
export async function requestOrder(
  draft: Draft,
  action: Command["action"],
  receipt?: Receipt,
  snapshot?: Snapshot,
  buyer?: Command["buyer"],
  activation?: string,
) {
  const storageKey = ownerKey(draft.id);
  let secret = localStorage.getItem(storageKey);
  if (!secret) {
    if (action !== "checkout" && action !== "status")
      throw Error("Open this project in its original browser.");
    secret = Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
      v.toString(16).padStart(2, "0"),
    ).join("");
    // Checking a new project must not bind it to a design before checkout.
    if (action === "checkout") localStorage.setItem(storageKey, secret);
  }
  const body: Command = {
    action,
    ...(activation ? { activation } : {}),
    ...(buyer ? { buyer } : {}),
    ...(action === "checkout" && receipt
      ? { expectedAmount: receipt.amount }
      : {}),
    slug: draft.slug,
    revision: receipt?.revision ?? 0,
    ...(snapshot ? { snapshot, consent: true as const } : {}),
  };
  const response = await fetch(api + "/owner", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + secret,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(45000),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Please try again.");
  const order = receiptSchema.parse(result);
  if (order.reference)
    localStorage.setItem(orderKey(order.reference), draft.id);
  return order;
}
