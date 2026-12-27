import { createHash, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  commandSchema,
  guestSnapshot,
  offer,
  type Receipt,
} from "../lib/delivery";
import { getDesign } from "../lib/catalogue";
import type { Gateway } from "./payment";

export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
type Purchase = {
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
export function publisher(filename: string, gateway: Gateway) {
  const db = new DatabaseSync(filename);
  db.exec(`PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS purchases(
 owner TEXT PRIMARY KEY, mode TEXT NOT NULL, slug TEXT NOT NULL, reference TEXT UNIQUE NOT NULL,
 provider TEXT UNIQUE, url TEXT, state TEXT NOT NULL, guest TEXT UNIQUE, revision INTEGER NOT NULL DEFAULT 0, snapshot TEXT
 );`);
  const find = db.prepare(
    "SELECT owner,mode,slug,reference,provider,url,state,guest,revision FROM purchases WHERE owner=?",
  );
  const lookup = (owner: string) => find.get(owner) as Purchase | undefined;
  const active = new Set<string>();
  const summary = db.prepare(
    "SELECT json_extract(snapshot, '$.data.partner1.name') AS first,json_extract(snapshot, '$.data.partner2.name') AS second,json_extract(snapshot, '$.data.date') AS date FROM purchases WHERE guest=?",
  );
  function receipt(p?: Purchase): Receipt {
    return {
      mode: gateway.mode,
      ...offer,
      revision: p?.revision ?? 0,
      state: p?.guest ? "published" : (p?.state ?? "new"),
      reference: p?.reference,
      guest: p?.guest ?? undefined,
      published: p?.guest
        ? (summary.get(p.guest) as Receipt["published"])
        : undefined,
    };
  }
  async function execute(owner: string, input: unknown) {
    const parsed = commandSchema.safeParse(input);
    if (!parsed.success || !getDesign(parsed.data.slug))
      throw new RequestError(400, "Check the invitation details.");
    const { action, slug, snapshot, consent, revision } = parsed.data;
    let row = lookup(owner);
    if (row && (row.mode !== gateway.mode || row.slug !== slug))
      throw new RequestError(
        409,
        "This order belongs to a different design or environment.",
      );
    if (action === "withdraw") {
      if (!row?.guest || revision !== row.revision)
        throw new RequestError(
          409,
          "Refresh this invitation before making changes.",
        );
      db.prepare(
        "UPDATE purchases SET guest=NULL,snapshot=NULL,revision=revision+1 WHERE owner=?",
      ).run(owner);
      return receipt(lookup(owner));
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
      (row.state !== "paid" || action === "publish") &&
      ["pending", "paid"].includes(row.state)
    ) {
      const status = await gateway.check(row.provider, row.reference);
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
        const ref = randomUUID();
        db.prepare(
          `INSERT INTO purchases(owner,slug,reference,mode,state) VALUES(?,?,?,?,'pending')
 ON CONFLICT(owner) DO UPDATE SET reference=excluded.reference,provider=NULL,url=NULL,state='pending' WHERE purchases.state='expired'`,
        ).run(owner, slug, ref, gateway.mode);
        row = lookup(owner)!;
      }
      // Persist the reference before contacting the gateway. Retries always use that reference.
      if (!row.provider) {
        const payment = await gateway.create(row.reference);
        db.prepare(
          "UPDATE purchases SET provider=?,url=? WHERE owner=? AND reference=?",
        ).run(payment.id, payment.url ?? null, owner, row.reference);
        row = lookup(owner)!;
      }
      return { ...receipt(row), checkout: row.url ?? undefined };
    }
    if (action === "publish") {
      if (row?.state !== "paid")
        throw new RequestError(403, "Confirm payment before publishing.");
      if (!consent || !snapshot || snapshot.slug !== slug)
        throw new RequestError(
          400,
          "Approve the guest version before publishing.",
        );
      const content = JSON.stringify(guestSnapshot(snapshot));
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
    return receipt(row);
  }
  return {
    async run(key: string, input: unknown) {
      if (!/^[a-f0-9]{64}$/.test(key))
        throw new RequestError(401, "Missing project access.");
      const owner = createHash("sha256").update(key).digest("hex");
      if (active.has(owner))
        throw new RequestError(
          409,
          "Another request is in progress. Please retry.",
        );
      active.add(owner);
      try {
        return await execute(owner, input);
      } finally {
        active.delete(owner);
      }
    },
    async reconcile() {
      if (gateway.mode === "sandbox") return;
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
          const status = await gateway.check(order.provider, order.reference);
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
