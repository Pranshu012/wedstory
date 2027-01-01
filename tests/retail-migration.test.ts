import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { publisher } from "../server/publisher";
import { cardId } from "../server/commerce";
import type { Band } from "../lib/brand";
import type { Pricing } from "../lib/partners";
test("Upgrade the previous rates once and leave manual pricing alone", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "bf-retail-"));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  const file = join(dir, "test.sqlite");
  const open = () =>
    publisher(file, {
      mode: "offline",
      async create() {
        throw Error();
      },
      async check() {
        throw Error();
      },
    });
  open().close();
  function set(band: Band, values: Partial<Pricing>) {
    const db = new DatabaseSync(file);
    const id = cardId(band);
    const old = JSON.parse(
      String(
        db.prepare("SELECT config FROM pricing WHERE id=?").get(id)!.config,
      ),
    );
    db.prepare("UPDATE pricing SET config=? WHERE id=?").run(
      JSON.stringify({ ...old, ...values }),
      id,
    );
    db.close();
  }
  set("Signature", { standard: 1999, introductory: 999 });
  set("Essential", { standard: 699 });
  set("Cinematic", { standard: 1499, revision: 1 });
  let service = open();
  assert.deepEqual(service.market({ action: "prices" }), {
    Essential: 499,
    Signature: 799,
    Cinematic: 1199,
  });
  service.close();
  set("Essential", { standard: 699, revision: 4 });
  service = open();
  assert.deepEqual(service.market({ action: "prices" }), {
    Essential: 699,
    Signature: 799,
    Cinematic: 1199,
  });
  service.close();
});
