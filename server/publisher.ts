import { DatabaseSync } from "node:sqlite";
import type { Gateway } from "./payment";
import type { Admin } from "./auth";
import { engine } from "./engine";
export { RequestError } from "./error";
export function publisher(filename: string, gateway: Gateway, admin?: Admin) {
  const db = new DatabaseSync(filename);
  db.exec("PRAGMA busy_timeout=5000;");
  return engine(
    {
      exec: (sql) => db.exec(sql),
      prepare: (sql) =>
        db.prepare(sql) as unknown as ReturnType<
          import("./store").Store["prepare"]
        >,
      atomic(work) {
        db.exec("BEGIN IMMEDIATE");
        try {
          const result = work();
          db.exec("COMMIT");
          return result;
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      },
      close: () => db.close(),
    },
    gateway,
    admin,
  );
}
