import { createHash } from "node:crypto";
import { z } from "zod";
import { RequestError } from "../server/error";
import type { Store } from "../server/store";
const command = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("create") }),
  z.strictObject({ action: z.literal("list") }),
  z.strictObject({ action: z.literal("load"), id: z.uuid() }),
  z.strictObject({
    action: z.literal("remove"),
    id: z.uuid(),
    version: z.number().int().positive(),
  }),
  z.strictObject({
    action: z.literal("save"),
    id: z.uuid(),
    version: z.number().int().nonnegative(),
    payload: z
      .string()
      .min(40)
      .max(6200000)
      .regex(/^[A-Za-z0-9+/=]+$/),
  }),
]);
// Only ciphertext and opaque project IDs reach this store.
export function backups(db: Store) {
  db.exec(`CREATE TABLE IF NOT EXISTS vaults(account TEXT PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS backups(account TEXT REFERENCES vaults(account),id TEXT,version INTEGER,updated INTEGER,payload TEXT,PRIMARY KEY(account,id));`);
  return (token: string, input: unknown) => {
    const owner = createHash("sha256").update(token).digest("hex");
    const parsed = command.safeParse(input);
    if (!parsed.success)
      throw new RequestError(400, "Check the project and upload size.");
    const c = parsed.data;
    if (c.action === "create")
      db.prepare("INSERT OR IGNORE INTO vaults VALUES(?)").run(owner);
    if (!db.prepare("SELECT 1 FROM vaults WHERE account=?").get(owner))
      throw new RequestError(401, "Check your private sign-in key.");
    if (c.action === "load") {
      const item = db
        .prepare("SELECT payload FROM backups WHERE account=? AND id=?")
        .get(owner, c.id);
      if (!item)
        throw new RequestError(404, "This backup is no longer available.");
      return item;
    }
    if (c.action === "save" || c.action === "remove") {
      const current = db
        .prepare("SELECT version FROM backups WHERE account=? AND id=?")
        .get(owner, c.id);
      if ((current?.version ?? 0) !== c.version)
        throw new RequestError(
          409,
          "Cloud copy changed. Sign in again to refresh.",
        );
      if (c.action === "remove")
        db.prepare("DELETE FROM backups WHERE account=? AND id=?").run(
          owner,
          c.id,
        );
      else {
        if (
          !current &&
          Number(
            db
              .prepare("SELECT count(*) AS n FROM backups WHERE account=?")
              .get(owner)?.n,
          ) >= 10
        )
          throw new RequestError(
            409,
            "Remove an old backup before adding another.",
          );
        db.prepare("INSERT OR REPLACE INTO backups VALUES(?,?,?,?,?)").run(
          owner,
          c.id,
          c.version + 1,
          Date.now(),
          c.payload,
        );
      }
    }
    return {
      items: db
        .prepare(
          "SELECT id,version,updated FROM backups WHERE account=? ORDER BY updated DESC",
        )
        .all(owner),
    };
  };
}
