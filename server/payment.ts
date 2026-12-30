import { z } from "zod";
import { offer, type Receipt } from "../lib/delivery";

export interface Gateway {
  mode: Receipt["mode"];
  upi?: Receipt["upi"];
  create(
    reference: string,
    amount?: number,
    project?: string,
  ): Promise<{ id: string; url?: string }>;
  check(
    id: string,
    reference: string,
    amount?: number,
  ): Promise<"pending" | "paid" | "expired" | "refunded">;
}
const link = z.object({
  id: z.string().regex(/^plink_[a-zA-Z0-9]+$/),
  reference_id: z.string(),
  amount: z.number().int().positive(),
  currency: z.literal(offer.currency),
  amount_paid: z.number(),
  status: z.string(),
  short_url: z.url({ protocol: /^https$/ }).optional(),
  payments: z
    .array(
      z.object({
        payment_id: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
        status: z.string(),
      }),
    )
    .nullish(),
});
export function razorpay(key: string, secret: string, origin: string): Gateway {
  const mode = key.startsWith("rzp_live_") ? "live" : "test";
  if (!secret || !/^rzp_(live|test)_/.test(key))
    throw Error("Set the Razorpay credentials.");
  async function api(path: string, body?: object) {
    const res = await fetch("https://api.razorpay.com/v1/" + path, {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "Basic " + Buffer.from(key + ":" + secret).toString("base64"),
      },
      signal: AbortSignal.timeout(12000),
      redirect: "error",
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw Error("Payment service unavailable");
    return res.json();
  }
  return {
    mode,
    async create(reference, amount: number = offer.amount, project) {
      const result = link.parse(
        await api("payment_links", {
          currency: offer.currency,
          amount,
          accept_partial: false,
          reference_id: reference,
          description: "BeyondFolio wedding invitation",
          callback_url:
            origin +
            (project
              ? "/partners?project=" + project
              : "/finish?order=" + reference),
          callback_method: "get",
          notify: { sms: false, email: false },
        }),
      );
      if (
        result.amount !== amount ||
        result.reference_id !== reference ||
        !result.short_url
      )
        throw Error("Order mismatch");
      return { id: result.id, url: result.short_url };
    },
    async check(id, reference, amount: number = offer.amount) {
      // A browser return, even with payment query parameters, never grants access.
      const result = link.parse(await api("payment_links/" + id));
      if (
        result.amount !== amount ||
        result.id !== id ||
        result.reference_id !== reference
      )
        throw Error("Order mismatch");
      if (
        ["expired", "cancelled"].includes(result.status) &&
        result.amount_paid === 0
      )
        return "expired";
      if (result.status === "refunded") return "refunded";
      if (result.status !== "paid" || result.amount_paid !== amount)
        return "pending";
      const payment = result.payments?.find(
        (p) => p.status === "captured" || p.status === "refunded",
      );
      if (!payment) return "pending";
      const captured = await api("payments/" + payment.payment_id);
      if (
        captured.id !== payment.payment_id ||
        captured.amount !== amount ||
        captured.currency !== offer.currency
      )
        throw Error("Payment mismatch");
      if (captured.amount_refunded > 0 || captured.status === "refunded")
        return "refunded";
      return captured.status === "captured" &&
        captured.captured === true &&
        captured.amount_refunded === 0
        ? "paid"
        : "pending";
    },
  };
}
