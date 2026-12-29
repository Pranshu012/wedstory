import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { catalogue, sample } from "../lib/catalogue";
import { publisher } from "../server/publisher";
import { closed, exportReplies } from "../lib/replies";

test("Paid host links are scoped, independent of guest access and replaceable without losing replies", async (t) => {
  const db = publisher(":memory:", {
    mode: "sandbox",
    async create() {
      return { id: randomUUID() };
    },
    async check() {
      throw Error("no network");
    },
  });
  t.after(() => db.close());
  const d = catalogue[0],
    data = sample(d),
    owner = "a".repeat(64);
  data.enabled.rsvp = true;
  data.rsvp = { deadline: "", guestLimit: 2 };
  const run = (action: string, revision = 0, extra: object = {}, id = owner) =>
    db.run(id, { action, slug: d.slug, revision, ...extra });
  const publish = (revision: number) =>
    run("publish", revision, {
      snapshot: { slug: d.slug, version: d.version, data },
      consent: true,
    });
  const { list, submit } = db.replies;
  assert.equal((await run("checkout")).responseKey, undefined);
  await assert.rejects(run("rotateResponses"), /paid/);
  const key = (await run("simulate")).responseKey!;
  assert.equal(list(key).state, "unpublished");
  const guest = (await publish(0)).guest!;
  const answer = {
    guest,
    name: "Sana",
    party: 2,
    attending: true,
    note: "Guest message",
    editKey: randomUUID(),
  };
  for (const bad of [
    { name: " " },
    { party: 0 },
    { party: 3 },
    { note: "x".repeat(181) },
    { attending: false },
    { guest: randomUUID() },
  ]) {
    assert.throws(() => submit({ ...answer, ...bad }));
  }
  assert.deepEqual(submit(answer), { saved: true });
  submit(answer);
  assert.equal(list(key).replies.length, 1);
  assert.equal(list(key).replies[0].party, 2);
  assert.throws(() => list(guest));
  assert.throws(() => list(owner));
  assert.equal((await run("status", 0, {}, key)).responseKey, undefined);
  assert.ok(!JSON.stringify(db.read(guest)).includes(answer.note));
  assert.ok(!JSON.stringify(list(key)).includes(answer.editKey));
  const other = "b".repeat(64);
  await run("checkout", 0, {}, other);
  assert.deepEqual(
    list((await run("simulate", 0, {}, other)).responseKey!).replies,
    [],
  );
  submit({ ...answer, party: 0, attending: false });
  assert.equal(list(key).replies.length, 1);
  const rotated = await run("rotateResponses", 1);
  assert.throws(() => list(key));
  assert.equal(rotated.guest, guest);
  const fresh = rotated.responseKey!;
  assert.equal(list(fresh).replies[0].attending, false);
  data.enabled.rsvp = false;
  await publish(1);
  assert.equal(list(fresh).state, "disabled");
  assert.throws(() => submit(answer));
  data.enabled.rsvp = true;
  data.rsvp.deadline = "2020-01-01";
  await publish(2);
  assert.equal(list(fresh).state, "closed");
  assert.throws(() => submit(answer));
  const withdrawn = await run("withdraw", 3);
  assert.throws(() => list(fresh));
  assert.throws(() => submit(answer));
  assert.equal(list(withdrawn.responseKey!).replies.length, 1);
});
test("RSVP is open through the last day in the wedding timezone", () => {
  assert.equal(
    closed("2030-05-01", "Asia/Kolkata", new Date("2030-05-01T18:29:59Z")),
    false,
  );
  assert.equal(
    closed("2030-05-01", "Asia/Kolkata", new Date("2030-05-01T18:30:00Z")),
    true,
  );
});
test("CSV export protects formula prefixes, embedded quotes and multiline guest notes", () => {
  const csv = exportReplies([
    {
      name: "=1+1",
      attending: true,
      party: 2,
      note: ' @hello, "world"\nline',
      updated: 0,
    },
  ]);
  assert.ok(
    csv.includes(`"'=1+1","Attending","2","' @hello, ""world""\nline"`),
  );
});
