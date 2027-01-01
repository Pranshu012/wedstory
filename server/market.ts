import { randomUUID } from "node:crypto";
import { z } from "zod";
import { bands } from "../lib/brand";
import { getDesign } from "../lib/catalogue";
import { indiaDate, retail } from "../lib/partners";
import { RequestError } from "./error";
import type { Commerce } from "./commerce";
import type { Store } from "./store";

const design = z
  .string()
  .max(100)
  .refine((s) => !!getDesign(s));
const name = z.string().trim().min(1).max(35);
const schema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("prices") }),
  z.strictObject({
    action: z.literal("enquire"),
    id: z.uuid(),
    name,
    phone: z.string().regex(/^\+?[0-9]{8,15}$/),
    date: z.union([z.literal(""), z.iso.date()]),
    idea: z.string().trim().min(10).max(600),
    consent: z.literal(true),
  }),
  z.strictObject({
    action: z.literal("count"),
    slug: z.union([z.literal(""), design]),
    event: z.enum([
      "Home",
      "Browse",
      "Personalised",
      "Preview",
      "Saved",
      "Details completed",
      "Review",
    ]),
  }),
  z.strictObject({
    action: z.literal("share"),
    slug: design,
    first: name,
    second: name,
    date: z.iso.date(),
    consent: z.literal(true),
  }),
  z.strictObject({ action: z.literal("read"), id: z.uuid() }),
]);
export function market(db: Store, store: Commerce) {
  db.exec(`CREATE TABLE IF NOT EXISTS custom_requests(id TEXT PRIMARY KEY,name TEXT,phone TEXT,date TEXT,idea TEXT,created INTEGER);
 CREATE TABLE IF NOT EXISTS activity(day TEXT,slug TEXT,event TEXT,n INTEGER,PRIMARY KEY(day,slug,event));
 CREATE TABLE IF NOT EXISTS family_previews(id TEXT PRIMARY KEY, payload TEXT,expires INTEGER);
 CREATE INDEX IF NOT EXISTS family_expiry ON family_previews(expires);`);
  return (raw: unknown) => {
    const result = schema.safeParse(raw);
    if (!result.success) throw new RequestError(400, "Check your details.");
    const m = result.data;
    if (m.action === "enquire") {
      const now = Date.now();
      db.prepare("DELETE FROM custom_requests WHERE created<?").run(
        now - 90 * 86400000,
      );
      if (db.prepare("SELECT id FROM custom_requests WHERE id=?").get(m.id))
        return { id: m.id };
      if (
        Number(
          db
            .prepare(
              "SELECT count(*) n FROM custom_requests WHERE phone=? AND created>?",
            )
            .get(m.phone, now - 86400000)!.n,
        ) >= 3 ||
        Number(db.prepare("SELECT count(*) n FROM custom_requests").get()!.n) >=
          500
      )
        throw new RequestError(429, "Please try again later.");
      db.prepare("INSERT INTO custom_requests VALUES(?,?,?,?,?,?)").run(
        m.id,
        m.name,
        m.phone,
        m.date,
        m.idea,
        now,
      );
      return { id: m.id };
    }
    if (m.action === "prices")
      return Object.fromEntries(bands.map((b) => [b, retail(store.prices(b))]));
    if (m.action === "count") {
      db.prepare(
        "INSERT INTO activity VALUES(?,?,?,1) ON CONFLICT(day,slug,event) DO UPDATE SET n=n+1",
      ).run(indiaDate(), m.slug, m.event);
      return { ok: true };
    }
    const now = Date.now();
    db.prepare("DELETE FROM family_previews WHERE expires<=?").run(now);
    if (m.action === "read") {
      const row = db
        .prepare("SELECT payload FROM family_previews WHERE id=? AND expires>?")
        .get(m.id, now);
      if (!row) throw new RequestError(404, "Preview expired.");
      return JSON.parse(String(row.payload)) as {
        slug: string;
        first: string;
        second: string;
        date: string;
      };
    }
    if (
      Number(db.prepare("SELECT count(*) n FROM family_previews").get()!.n) >=
      5000
    )
      throw new RequestError(429, "Please try again later.");
    const id = randomUUID();
    db.prepare("INSERT INTO family_previews VALUES(?,?,?)").run(
      id,
      JSON.stringify({
        slug: m.slug,
        first: m.first,
        second: m.second,
        date: m.date,
      }),
      now + 86400000,
    );
    return { id };
  };
}
