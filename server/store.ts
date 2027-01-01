// Common synchronous subset used by node:sqlite and Workers SQLite storage.
export type Value = string | number | null;
type Row = Record<string, Value>;
export interface Store {
  exec(sql: string): void;
  prepare(sql: string): {
    get(...args: Value[]): Row | undefined;
    all(...args: Value[]): Row[];
    run(...args: Value[]): { changes: number | bigint };
  };
  atomic<T>(work: () => T): T;
  close(): void;
}
