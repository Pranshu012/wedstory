import { z } from "zod";
import { weddingSchema, type WeddingContent } from "./content";
import { getDraftDesign, type Design } from "./catalogue";
export const draftSchema = z
  .object({
    id: z.uuid(),
    slug: z.string(),
    version: z.number().int().positive(),
    updated: z.number(),
    data: weddingSchema,
    // Optional in v1. Earlier design-specific drafts keep their original design.
    compareFirst: z.literal(true).optional(),
  })
  .refine((d) => {
    const design = getDraftDesign(d.slug);
    return (
      design &&
      design.version === d.version &&
      design.languages.includes(d.data.language)
    );
  }, "This design version is unavailable.");
export type Draft = z.infer<typeof draftSchema>;
export function createDraft(design: Design, data: WeddingContent): Draft {
  return {
    id: crypto.randomUUID(),
    slug: design.slug,
    version: design.version,
    updated: Date.now(),
    data,
  };
}
export interface DraftRepository {
  all(): Promise<Draft[]>;
  find(id: string): Promise<Draft | undefined>;
  save(value: Draft): Promise<void>;
  saveWithCopy(original: Draft, copy: Draft): Promise<void>;
  remove(id: string): Promise<void>;
}
let connection: Promise<IDBDatabase> | undefined;
function database() {
  if (!connection)
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("wedstory-projects", 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore("drafts", { keyPath: "id" });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(Error("Storage blocked"));
    });
  return connection;
}
async function transact<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
) {
  const db = await database();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction("drafts", mode);
    const req = run(tx.objectStore("drafts"));
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => reject(tx.error);
    tx.onerror = () => reject(tx.error);
  });
}
export const drafts: DraftRepository = {
  async all() {
    const records = await transact("readonly", (s) => s.getAll());
    return records
      .flatMap((value) => {
        const parsed = draftSchema.safeParse(value);
        return parsed.success ? [parsed.data] : [];
      })
      .sort((a, b) => b.updated - a.updated);
  },
  async find(id) {
    const record = await transact("readonly", (s) => s.get(id));
    return record ? draftSchema.parse(record) : undefined;
  },
  async save(value) {
    const checked = draftSchema.parse(value);
    await transact("readwrite", (s) => s.put(checked));
  },
  async saveWithCopy(original, copy) {
    const current = draftSchema.parse(original);
    const next = draftSchema.parse(copy);
    // Keep both snapshots or abort the transaction on storage errors.
    await transact("readwrite", (store) => {
      store.put(current);
      return store.add(next);
    });
  },
  async remove(id) {
    await transact("readwrite", (s) => s.delete(id));
  },
};
