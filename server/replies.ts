import { createHash, randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { RequestError } from "./error";
import { closed, replySchema, type ResponseList } from "../lib/replies";

type Wedding = {
  owner: string;
  guest: string | null;
  first: string | null;
  second: string | null;
  date: string | null;
  zone: string | null;
  enabled: number | null;
  deadline: string | null;
  limitSize: number | null;
};

// Never read or return an invitation's media to display attendance.
export function responseStore(db: DatabaseSync, mode: string) {
  db.function("response_token", () => randomBytes(32).toString("hex"));
  db.exec(`
 CREATE TABLE IF NOT EXISTS response_links(
 owner TEXT PRIMARY KEY REFERENCES purchases(owner),token TEXT UNIQUE NOT NULL);
 CREATE TABLE IF NOT EXISTS guest_replies(
 owner TEXT NOT NULL REFERENCES purchases(owner), editor TEXT NOT NULL,
 name TEXT NOT NULL,attending INTEGER NOT NULL,party INTEGER NOT NULL,note TEXT NOT NULL,
 updated INTEGER NOT NULL,PRIMARY KEY(owner,editor));
 CREATE TRIGGER IF NOT EXISTS grant_response_link AFTER UPDATE OF state ON purchases
 WHEN new.state='paid' AND old.state<>'paid' BEGIN
 INSERT OR IGNORE INTO response_links VALUES(new.owner,response_token());
 END;
 CREATE TRIGGER IF NOT EXISTS revoke_response_link AFTER UPDATE OF state ON purchases
 WHEN new.state='refunded' BEGIN
 DELETE FROM response_links WHERE owner=new.owner;
 DELETE FROM guest_replies WHERE owner=new.owner;
 END;
 CREATE TRIGGER IF NOT EXISTS replace_response_link AFTER UPDATE OF guest ON purchases
 WHEN old.guest IS NOT NULL AND new.guest IS NULL BEGIN
 UPDATE response_links SET token=response_token() WHERE owner=new.owner;
 END;
 INSERT OR IGNORE INTO response_links SELECT owner,response_token() FROM purchases WHERE state='paid';
 `);
  const select = `SELECT o.owner,o.guest,
 json_extract(snapshot,'$.data.partner1.name') first,json_extract(snapshot,'$.data.partner2.name') second,
 json_extract(snapshot,'$.data.date') date,json_extract(snapshot,'$.data.timezone') zone,
 json_extract(snapshot,'$.data.enabled.rsvp') enabled,json_extract(snapshot,'$.data.rsvp.deadline') deadline,
 json_extract(snapshot,'$.data.rsvp.guestLimit') limitSize
 FROM purchases o LEFT JOIN projects p ON p.id=o.project LEFT JOIN partners a ON a.id=p.partner
 WHERE o.state='paid' AND o.mode=? AND (o.project IS NULL OR a.status='approved') AND `;
  const byGuest = db.prepare(select + "o.guest=?");
  const byHost = db.prepare(
    select + "o.owner=(SELECT owner FROM response_links WHERE token=?)",
  );
  const lookup = db.prepare("SELECT token FROM response_links WHERE owner=?");
  const change = db.prepare(
    "UPDATE response_links SET token=response_token() WHERE owner=?",
  );
  const rows = db.prepare(
    "SELECT name,attending,party,note,updated FROM guest_replies WHERE owner=? ORDER BY updated DESC",
  );
  const write =
    db.prepare(`INSERT INTO guest_replies(owner,editor,name,attending,party,note,updated) VALUES(?,?,?,?,?,?,?)
 ON CONFLICT(owner,editor) DO UPDATE SET name=excluded.name,attending=excluded.attending,
 party=excluded.party,note=excluded.note,updated=excluded.updated`);
  const rate = new Map<string, { until: number; count: number }>();
  function state(w: Wedding): ResponseList["state"] {
    if (!w.guest) return "unpublished";
    if (!w.enabled) return "disabled";
    return closed(w.deadline!, w.zone!) ? "closed" : "open";
  }
  function submit(input: unknown) {
    const parsed = replySchema.safeParse(input);
    if (!parsed.success)
      throw new RequestError(400, "Check the guest name and party size.");
    const { guest, editKey, name, party, attending, note } = parsed.data;
    const wedding = byGuest.get(mode, guest) as Wedding | undefined;
    if (!wedding || state(wedding) !== "open")
      throw new RequestError(
        410,
        "This invitation is no longer accepting replies.",
      );
    if (attending ? party < 1 || party > wedding.limitSize! : party !== 0)
      throw new RequestError(400, "Check the number of guests.");
    const now = Date.now();
    const id = wedding.owner;
    const editor = createHash("sha256").update(editKey).digest("hex");
    for (const [key, value] of rate) if (value.until <= now) rate.delete(key);
    const budget = rate.get(id) ?? { until: now + 60000, count: 0 };
    if (++budget.count > 120)
      throw new RequestError(
        429,
        "Too many replies. Please try again in a minute.",
      );
    rate.set(id, budget);
    if (
      (db.prepare("SELECT count(*) n FROM guest_replies WHERE owner=?").get(id)!
        .n as number) >= 5000 &&
      !db
        .prepare("SELECT 1 FROM guest_replies WHERE owner=? AND editor=?")
        .get(id, editor)
    )
      throw new RequestError(429, "Please contact the hosts directly.");
    write.run(id, editor, name, Number(attending), party, note, now);
    return { saved: true };
  }
  function list(token: string): ResponseList {
    const wedding = byHost.get(mode, token) as Wedding | undefined;
    if (!wedding)
      throw new RequestError(404, "This private link is no longer available.");
    return {
      couple: wedding.first ? wedding.first + " & " + wedding.second : "",
      date: wedding.date ?? "",
      state: state(wedding),
      deadline: wedding.deadline ?? "",
      replies: rows
        .all(wedding.owner)
        .map((r) => ({
          name: String(r.name),
          attending: !!r.attending,
          party: Number(r.party),
          note: String(r.note),
          updated: Number(r.updated),
        })),
    };
  }
  return {
    submit,
    list,
    token: (owner: string) => lookup.get(owner)?.token as string | undefined,
    rotate: (owner: string) => change.run(owner),
  };
}
