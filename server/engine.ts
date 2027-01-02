import { createHash, randomUUID } from "node:crypto";
import type { Store } from "./store";
import {
  commandSchema,
  guestSnapshot,
  offer,
  type Receipt,
} from "../lib/delivery";
import { market } from "./market";
import { getDesign } from "../lib/catalogue";
import { responseStore } from "./replies";
import { commerce } from "./commerce";
import { partnerService, type Admin, type Scope } from "./partners";
import type { Gateway } from "./payment";

import { RequestError } from "./error";
export { RequestError } from "./error";
type Purchase = {
  amount: number;
  project: string | null;
  owner: string;
  mode: string;
  slug: string;
  reference: string;
  provider: string | null;
  url: string | null;
  state: "pending" | "paid" | "expired" | "refunded";
  guest: string | null;
  revision: number;
};
// Single writer, one entitlement per design project. The random owner credential never appears in a URL.
export function engine(db: Store, gateway: Gateway, admin?: Admin) {
  db.exec(`
 CREATE TABLE IF NOT EXISTS purchases(
 owner TEXT PRIMARY KEY, mode TEXT NOT NULL, slug TEXT NOT NULL, reference TEXT UNIQUE NOT NULL,
 provider TEXT UNIQUE, url TEXT, state TEXT NOT NULL, guest TEXT UNIQUE, revision INTEGER NOT NULL DEFAULT 0, snapshot TEXT
 );`);
  db.exec(
    "CREATE TABLE IF NOT EXISTS offline_requests(reference TEXT PRIMARY KEY REFERENCES purchases(reference),name TEXT,phone TEXT,created INTEGER NOT NULL);",
  );
  // Additive migration. Existing pending requests can also receive a code.
  db.exec(
    "CREATE TABLE IF NOT EXISTS activation_codes(reference TEXT PRIMARY KEY REFERENCES purchases(reference), code TEXT NOT NULL)",
  );
  const store = commerce(db, gateway.mode);
  const replies = responseStore(db, gateway.mode);
  const find = db.prepare(
    "SELECT owner,mode,slug,reference,provider,url,state,guest,revision,amount,project FROM purchases WHERE owner=?",
  );
  const lookup = (owner: string) => find.get(owner) as Purchase | undefined;
  const paused =
    (gateway.mode === "manual" && !gateway.upi) ||
    (gateway.mode === "offline" && !admin);
  const active = new Set<string>();
  const summary = db.prepare(
    "SELECT json_extract(snapshot, '$.data.partner1.name') AS first,json_extract(snapshot, '$.data.partner2.name') AS second,json_extract(snapshot, '$.data.date') AS date,json_extract(snapshot,'$.data.enabled.rsvp') AS rsvp FROM purchases WHERE guest=?",
  );
  function receipt(
    p: Purchase | undefined,
    scope: Scope | undefined,
    slug: string,
  ): Receipt {
    return {
      mode: gateway.mode,
      codeIssued:
        (gateway.mode === "offline" &&
          p?.state === "pending" &&
          p.provider?.startsWith("upi:")) ||
        undefined,
      checkoutPaused: paused || undefined,
      upi: p?.state === "pending" ? gateway.upi : undefined,
      currency: offer.currency,
      ...store.quote(scope?.partner, slug),
      ...(p && p.state !== "expired" ? { amount: p.amount } : {}),
      revision: p?.revision ?? 0,
      state: p?.guest ? "published" : (p?.state ?? "new"),
      reference: p?.reference,
      guest: p?.guest ?? undefined,
      responseKey:
        p?.state === "paid" && p.mode === gateway.mode
          ? replies.token(p.owner)
          : undefined,
      published: p?.guest
        ? (summary.get(p.guest) as Receipt["published"])
        : undefined,
    };
  }
  async function execute(owner: string, input: unknown, scope?: Scope) {
    scope?.verify();
    const parsed = commandSchema.safeParse(input);
    if (!parsed.success || !getDesign(parsed.data.slug))
      throw new RequestError(400, "Check the invitation details.");
    const { action, slug, snapshot, consent, revision } = parsed.data;
    if (action === "checkout" && paused)
      throw new RequestError(503, "Payments are not enabled.");
    let row = lookup(owner);
    if (
      row &&
      (row.mode !== gateway.mode ||
        row.slug !== slug ||
        row.project !== (scope?.id ?? null))
    )
      throw new RequestError(
        409,
        "This order belongs to a different design or environment.",
      );
    if (action === "redeem") {
      if (
        gateway.mode !== "offline" ||
        !row ||
        row.state !== "pending" ||
        !parsed.data.activation
      )
        throw new RequestError(
          409,
          "Check the order status before entering a code.",
        );
      const ref = row.reference;
      db.atomic(() => {
        const result = db
          .prepare(
            `UPDATE purchases SET state='paid' WHERE owner=? AND reference=? AND mode='offline' AND state='pending'
          AND EXISTS(SELECT 1 FROM activation_codes WHERE reference=? AND code=?)`,
          )
          .run(owner, ref, ref, parsed.data.activation!);
        if (!result.changes)
          throw new RequestError(
            400,
            "This code does not match this order. Check the studio message.",
          );
        db.prepare("DELETE FROM activation_codes WHERE reference=?").run(ref);
        db.prepare("DELETE FROM offline_requests WHERE reference=?").run(ref);
      });
      return receipt(lookup(owner), scope, slug);
    }
    if (action === "rotateResponses") {
      if (row?.state !== "paid")
        throw new RequestError(403, "A paid invitation is required.");
      replies.rotate(owner);
      return receipt(row, scope, slug);
    }
    if (action === "withdraw") {
      if (!row?.guest || revision !== row.revision)
        throw new RequestError(
          409,
          "Refresh this invitation before making changes.",
        );
      db.prepare(
        "UPDATE purchases SET guest=NULL,snapshot=NULL,revision=revision+1 WHERE owner=?",
      ).run(owner);
      return receipt(lookup(owner), scope, slug);
    }
    if (action === "simulate") {
      if (
        gateway.mode !== "sandbox" ||
        !row?.provider ||
        row.state !== "pending"
      )
        throw new RequestError(403, "Payment verification required.");
      db.prepare("UPDATE purchases SET state='paid' WHERE owner=?").run(owner);
      row = lookup(owner);
    }
    if (
      row?.provider &&
      gateway.mode !== "sandbox" &&
      gateway.mode !== "manual" &&
      gateway.mode !== "offline" &&
      (row.state !== "paid" || action === "publish") &&
      ["pending", "paid"].includes(row.state)
    ) {
      const status = await gateway.check(
        row.provider,
        row.reference,
        row.amount,
      );
      scope?.verify();
      if (row.state === "paid" && status !== "paid" && status !== "refunded")
        throw new RequestError(
          503,
          "Could not confirm payment. Please refresh.",
        );
      if (status === "refunded") {
        db.prepare(
          "UPDATE purchases SET state='refunded', guest=NULL,snapshot=NULL,revision=revision+1 WHERE owner=?",
        ).run(owner);
      } else
        db.prepare("UPDATE purchases SET state=? WHERE owner=?").run(
          status,
          owner,
        );
      row = lookup(owner);
    }
    if (
      action === "checkout" &&
      (!row || row.state === "expired" || row.state === "pending")
    ) {
      if (!row || row.state === "expired") {
        const { amount } = store.quote(scope?.partner, slug);
        if (
          (scope ||
            gateway.mode === "offline" ||
            parsed.data.expectedAmount !== undefined) &&
          parsed.data.expectedAmount !== amount
        )
          throw new RequestError(
            409,
            "The price changed. Refresh to review the new rate.",
          );
        const ref = randomUUID();
        if (gateway.mode === "offline") {
          const buyer = parsed.data.buyer;
          if (!scope && !buyer)
            throw new RequestError(
              400,
              "Enter your name and phone number for offline payment.",
            );
          db.atomic(() => {
            db.prepare(
              "INSERT INTO purchases(owner,slug,reference,mode,state,amount,project,provider) VALUES(?,?,?,'offline','pending',?,?,?)",
            ).run(owner, slug, ref, amount, scope?.id ?? null, ref);
            db.prepare("INSERT INTO offline_requests VALUES(?,?,?,?)").run(
              ref,
              scope ? null : buyer!.name,
              scope ? null : buyer!.phone,
              Date.now(),
            );
          });
          return receipt(lookup(owner), scope, slug);
        }
        db.prepare(
          `INSERT INTO purchases(owner,slug,reference,mode,state,amount,project) VALUES(?,?,?,?,'pending',?,?)
 ON CONFLICT(owner) DO UPDATE SET amount=excluded.amount,reference=excluded.reference,provider=NULL,url=NULL,state='pending' WHERE purchases.state='expired'`,
        ).run(owner, slug, ref, gateway.mode, amount, scope?.id ?? null);
        row = lookup(owner)!;
      }
      // Persist the reference before contacting the gateway. Retries always use that reference.
      if (!row.provider) {
        const payment = await gateway.create(
          row.reference,
          row.amount,
          scope?.id,
        );
        db.prepare(
          "UPDATE purchases SET provider=?,url=? WHERE owner=? AND reference=?",
        ).run(payment.id, payment.url ?? null, owner, row.reference);
        row = lookup(owner)!;
      }
      scope?.verify();
      return { ...receipt(row, scope, slug), checkout: row.url ?? undefined };
    }
    if (action === "publish") {
      if (row?.state !== "paid")
        throw new RequestError(403, "Confirm payment before publishing.");
      if (!consent || !snapshot || snapshot.slug !== slug)
        throw new RequestError(
          400,
          "Approve the guest version before publishing.",
        );
      const content = JSON.stringify({
        ...guestSnapshot(snapshot, true),
        ...(scope ? { credit: scope.credit } : {}),
      });
      const saved = db
        .prepare(
          "UPDATE purchases SET guest=COALESCE(guest,?), snapshot=?,revision=revision+1 WHERE owner=? AND revision=? AND state='paid'",
        )
        .run(randomUUID(), content, owner, revision);
      if (!saved.changes)
        throw new RequestError(
          409,
          "A newer version is available. Refresh before publishing.",
        );
      row = lookup(owner);
    }
    return receipt(row, scope, slug);
  }
  async function run(key: string, input: unknown, scope?: Scope) {
    if (!scope && !/^[a-f0-9]{64}$/.test(key))
      throw new RequestError(401, "Missing project access.");
    const owner = scope
      ? "partner:" + scope.id
      : createHash("sha256").update(key).digest("hex");
    if (active.has(owner))
      throw new RequestError(
        409,
        "Another request is in progress. Please retry.",
      );
    active.add(owner);
    try {
      return await execute(owner, input, scope);
    } finally {
      active.delete(owner);
    }
  }
  const partners = partnerService(
    db,
    store,
    gateway.mode,
    admin,
    (scope, input) => run("", input, scope),
    (scope) => receipt(lookup("partner:" + scope.id), scope, scope.slug),
    Boolean(gateway.upi),
  );
  return {
    market: market(db, store),
    partners,
    replies,
    run: (key: string, input: unknown) => run(key, input),
    async reconcile() {
      if (
        gateway.mode === "sandbox" ||
        gateway.mode === "manual" ||
        gateway.mode === "offline"
      )
        return;
      const rows = db
        .prepare(
          "SELECT owner,slug FROM purchases WHERE state IN ('pending','paid') AND mode=? AND provider IS NOT NULL",
        )
        .all(gateway.mode);
      for (const row of rows) {
        const owner = String(row.owner);
        if (active.has(owner)) continue;
        active.add(owner);
        try {
          const order = lookup(owner);
          if (!order?.provider) continue;
          const status = await gateway.check(
            order.provider,
            order.reference,
            order.amount,
          );
          if (status === "refunded")
            db.prepare(
              "UPDATE purchases SET state='refunded', guest=NULL,snapshot=NULL,revision=revision+1 WHERE owner=?",
            ).run(owner);
          else if (order.state === "pending")
            db.prepare("UPDATE purchases SET state=? WHERE owner=?").run(
              status,
              owner,
            );
        } catch {
          console.warn("Payment reconciliation deferred. Will retry.");
        } finally {
          active.delete(owner);
        }
      }
    },
    read(id: string) {
      const record = db
        .prepare(
          "SELECT snapshot FROM purchases WHERE guest=? AND state='paid' AND mode=?",
        )
        .get(id, gateway.mode);
      if (!record)
        throw new RequestError(404, "This invitation is unavailable.");
      return JSON.parse(String(record.snapshot));
    },
    close: () => db.close(),
  };
}
