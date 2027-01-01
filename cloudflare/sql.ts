import type { Store, Value } from "../server/store";
export interface Storage {
  sql: {
    readonly databaseSize?: number;
    exec: (
      sql: string,
      ...args: Value[]
    ) => { toArray(): Record<string, Value>[]; rowsWritten: number };
  };
  transactionSync<T>(fn: () => T): T;
}
export function sqlite(storage: Storage): Store {
  const sql = storage.sql;
  return {
    exec(statement) {
      sql.exec(statement.replace("PRAGMA foreign_keys=ON;", ""));
    },
    prepare(statement) {
      return {
        get: (...args) => sql.exec(statement, ...args).toArray()[0],
        all: (...args) => sql.exec(statement, ...args).toArray(),
        run: (...args) => {
          const cursor = sql.exec(statement, ...args);
          cursor.toArray();
          return { changes: cursor.rowsWritten };
        },
      };
    },
    atomic: (fn) => storage.transactionSync(fn),
    close() {},
  };
}
