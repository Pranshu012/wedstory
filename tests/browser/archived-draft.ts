import type { Page } from "@playwright/test";
import { getDraftDesign, sample } from "../../lib/catalogue";
import { createDraft } from "../../lib/drafts";

export async function openArchivedDraft(page: Page, path: string) {
  const design = getDraftDesign(path.split("/").at(-1)!)!;
  const record = createDraft(design, sample(design));
  await page.goto("/dashboard");
  await page.evaluate(
    (draft) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("wedstory-projects", 1);
        open.onupgradeneeded = () =>
          open.result.createObjectStore("drafts", { keyPath: "id" });
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const transaction = db.transaction("drafts", "readwrite");
          transaction.objectStore("drafts").put(draft);
          transaction.oncomplete = () => {
            db.close();
            resolve();
          };
          transaction.onabort = () => {
            db.close();
            reject(transaction.error);
          };
        };
      }),
    record,
  );
  await page.goto(path + "?draft=" + record.id);
}
