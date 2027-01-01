import { bandFor, packages, type Band } from "../lib/brand";
import { getDesign } from "../lib/catalogue";
export const cardId = (band: Band) =>
  ({ Signature: 1, Essential: 2, Cinematic: 3 })[band];
export const experience = (slug: string) => bandFor(getDesign(slug)?.id ?? "");
import type { Store } from "./store";
import {
  defaults,
  indiaDate,
  nextRate,
  pricingSchema,
  retail,
} from "../lib/partners";

// Add columns in place. Historical B2C receipts used the original fixed ₹999 offer.
export function commerce(db: Store, mode: string) {
  db.exec(`PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS partners(id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,hash TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending');
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,account TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS customers(id TEXT PRIMARY KEY,partner TEXT NOT NULL REFERENCES partners(id),name TEXT NOT NULL,contact TEXT NOT NULL,UNIQUE(partner,id));
 CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY,partner TEXT NOT NULL,customer TEXT NOT NULL,slug TEXT NOT NULL,title TEXT NOT NULL,date TEXT NOT NULL,draft TEXT NOT NULL,version INTEGER DEFAULT 1,updated INTEGER NOT NULL,sale INTEGER DEFAULT 0,collected INTEGER DEFAULT 0,credit TEXT DEFAULT '',FOREIGN KEY(partner,customer) REFERENCES customers(partner,id));
 CREATE TABLE IF NOT EXISTS client_collections(seq INTEGER PRIMARY KEY, project TEXT NOT NULL REFERENCES projects(id),delta INTEGER NOT NULL,at INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS collections_by_project ON client_collections(project,seq DESC);
 CREATE TRIGGER IF NOT EXISTS record_collection AFTER UPDATE OF collected ON projects WHEN new.collected<>old.collected BEGIN
 INSERT INTO client_collections(project,delta,at) VALUES(new.id,new.collected-old.collected,new.updated);
 END;
 CREATE INDEX IF NOT EXISTS my_projects ON projects(partner,updated DESC);
 CREATE TABLE IF NOT EXISTS pricing(id INTEGER PRIMARY KEY,config TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS transactions_log(seq INTEGER PRIMARY KEY,reference TEXT NOT NULL,slug TEXT NOT NULL,mode TEXT NOT NULL,project TEXT,amount INTEGER NOT NULL,event TEXT NOT NULL,at INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS history ON transactions_log(mode,seq DESC);`);
  const columns = db.prepare("PRAGMA table_info(purchases)").all();
  for (const def of [
    "amount INTEGER NOT NULL DEFAULT 99900",
    "project TEXT REFERENCES projects(id)",
    "paid_at TEXT",
  ]) {
    if (!columns.some((c) => c.name === def.split(" ")[0]))
      db.exec("ALTER TABLE purchases ADD COLUMN " + def);
  }
  db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS order_project ON purchases(project);
 CREATE INDEX IF NOT EXISTS monthly_orders ON purchases(mode,state,paid_at);
 CREATE TRIGGER IF NOT EXISTS record_checkout AFTER INSERT ON purchases BEGIN
 INSERT INTO transactions_log(reference,slug,mode,project,amount,event,at) VALUES(new.reference,new.slug,new.mode,new.project,new.amount,new.state,unixepoch('subsec')*1000);
 END;
 CREATE TRIGGER IF NOT EXISTS record_transition AFTER UPDATE OF state ON purchases WHEN new.state<>old.state BEGIN
 UPDATE purchases SET paid_at=CASE WHEN new.state='paid' THEN date('now','+330 minutes') WHEN new.state='pending' THEN NULL ELSE paid_at END WHERE owner=new.owner;
 INSERT INTO transactions_log(reference,slug,mode,project,amount,event,at) VALUES(new.reference,new.slug,new.mode,new.project,new.amount,new.state,unixepoch('subsec')*1000);
 END;`);
  for (const item of packages) {
    const plan =
      item.name === "Signature"
        ? defaults
        : {
            ...defaults,
            standard: item.price,
            introductory: null,
            tiers: defaults.tiers.map((t, i) => ({
              ...t,
              price: (item.name === "Essential"
                ? [399, 349, 299, 249]
                : [999, 899, 799, 699])[i],
            })),
          };
    db.prepare("INSERT OR IGNORE INTO pricing VALUES(?,?)").run(
      cardId(item.name),
      JSON.stringify(plan),
    );
  }
  const prices = (band: Band = "Signature") =>
    pricingSchema.parse(
      JSON.parse(
        String(
          db.prepare("SELECT config FROM pricing WHERE id=?").get(cardId(band))!
            .config,
        ),
      ),
    );
  // Migrate the shipped retail schedules once. Keep manual overrides, wholesale
  // rates and the amounts on all pending and published orders intact.
  for (const item of packages) {
    const old = prices(item.name);
    const original =
      item.name === "Signature"
        ? old.revision === 0 &&
          old.standard === 1999 &&
          old.introductory === 999
        : old.introductory === null &&
          (item.name === "Essential"
            ? old.revision === 0 && old.standard === 699
            : (old.standard === 1499 && old.revision <= 1) ||
              (old.standard === 1999 && old.revision === 0));
    if (original && !old.introductoryEnd) {
      db.prepare("UPDATE pricing SET config=? WHERE id=?").run(
        JSON.stringify({
          ...old,
          standard: item.price,
          introductory: null,
          revision: old.revision + 1,
        }),
        cardId(item.name),
      );
    }
  }
  const monthly = (partner: string) =>
    Number(
      db
        .prepare(
          "SELECT count(*) AS n FROM purchases o JOIN projects p ON p.id=o.project WHERE p.partner=? AND o.state='paid' AND o.mode=? AND o.paid_at>=?",
        )
        .get(partner, mode, indiaDate().slice(0, 7) + "-01")!.n,
    );
  function quote(partner?: string, slug = "") {
    const p = prices(experience(slug));
    return {
      amount: 100 * (partner ? nextRate(p, monthly(partner)) : retail(p)),
      standard: partner ? undefined : p.standard * 100,
    };
  }
  return { prices, monthly, quote };
}
export type Commerce = ReturnType<typeof commerce>;
