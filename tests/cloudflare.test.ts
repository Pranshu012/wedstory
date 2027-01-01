import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { randomUUID, randomBytes } from "node:crypto";
import { Studio } from "../cloudflare/worker";
import type { Storage } from "../cloudflare/sql";
import { catalogue } from "../lib/catalogue";

function fixture() {
  const db = new DatabaseSync(":memory:");
  const storage: Storage = {
    sql: {
      exec(sql, ...args) {
        if (
          !args.length &&
          /CREATE TABLE|ALTER TABLE|CREATE UNIQUE INDEX/.test(sql)
        ) {
          db.exec(sql);
          return { toArray: () => [], rowsWritten: 0 };
        }
        const data = db.prepare(sql).all(...args);
        const writes = Number(db.prepare("select changes() n").get()?.n);
        return {
          toArray: () =>
            data as ReturnType<ReturnType<Storage["sql"]["exec"]>["toArray"]>,
          rowsWritten: writes,
        };
      },
    },
    transactionSync(fn) {
      db.exec("BEGIN");
      try {
        const result = fn();
        db.exec("COMMIT");
        return result;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
  const origin = "https://invites.beyondfolio.in";
  const token = randomBytes(32).toString("hex");
  const service = new Studio({ storage }, {});
  function post(path: string, body: object, key = token, source = origin) {
    return service.fetch(
      new Request(origin + "/api/" + path, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: source,
          Authorization: "Bearer " + key,
        },
        body: JSON.stringify(body),
      }),
    );
  }
  return { close: () => db.close(), post };
}
test("Unconfigured Cloudflare checkout refuses orders, simulation and cross-origin writes", async (t) => {
  const { post, close } = fixture();
  t.after(close);
  const command = { slug: catalogue[0].slug, revision: 0 };
  const receipt = await (
    await post("owner", { ...command, action: "status" })
  ).json();
  assert.equal(receipt.checkoutPaused, true);
  assert.equal(
    (await post("owner", { ...command, action: "checkout" })).status,
    503,
  );
  assert.equal(
    (await post("owner", { ...command, action: "simulate" })).status,
    403,
  );
  assert.equal(
    (
      await post(
        "partner",
        { action: "view" },
        undefined,
        "https://other.example",
      )
    ).status,
    403,
  );
  assert.equal((await post("responses", {}, "")).status, 401);
});
test("Cloud copies are private, versioned, removable and limited to ten per customer", async (t) => {
  const { post, close } = fixture();
  t.after(close);
  const id = randomUUID(),
    other = randomBytes(32).toString("hex");
  const save = {
    id,
    action: "save",
    payload: randomBytes(60).toString("base64"),
    version: 0,
  };
  assert.equal((await post("vault", save)).status, 401);
  await post("vault", { action: "create" });
  await post("vault", { action: "create" }, other);
  assert.equal((await post("vault", save)).status, 200);
  assert.equal((await post("vault", save)).status, 409);
  assert.equal(
    (await post("vault", { action: "load", id }, other)).status,
    404,
  );
  assert.equal(
    (await (await post("vault", { action: "load", id })).json()).payload,
    save.payload,
  );
  for (let i = 1; i < 10; i++)
    assert.equal(
      (await post("vault", { ...save, id: randomUUID() })).status,
      200,
    );
  assert.equal(
    (await post("vault", { ...save, id: randomUUID() })).status,
    409,
  );
  assert.equal(
    (await post("vault", { action: "remove", id, version: 1 })).status,
    200,
  );
  assert.equal((await post("vault", { action: "load", id })).status, 404);
});
