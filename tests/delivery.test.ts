import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { catalogue, sample } from "../lib/catalogue";
import { guestSnapshot, receiptSchema, offer } from "../lib/delivery";
import { publisher } from "../server/publisher";
import { razorpay, type Gateway } from "../server/payment";

test("A paid project publishes only an approved guest copy and preserves its link until withdrawal", async (t) => {
  const d = catalogue[0],
    key = randomBytes(32).toString("hex");
  const command = { slug: d.slug, revision: 0 };
  let creates = 0;
  let status: Awaited<ReturnType<Gateway["check"]>> = "pending";
  const db = publisher(":memory:", {
    mode: "test",
    async create() {
      creates++;
      return { id: "plink_order", url: "https://example.com/checkout" };
    },
    async check() {
      return status;
    },
  });
  t.after(() => db.close());
  const snapshot = { slug: d.slug, version: d.version, data: sample(d) };
  const publish = { ...command, action: "publish", snapshot, consent: true };
  const checkout = { ...command, action: "checkout" };
  const pending = await db.run(key, checkout);
  assert.equal(pending.state, "pending");
  assert.equal(pending.amount, 99900);
  assert.equal((await db.run(key, checkout)).reference, pending.reference);
  assert.equal(creates, 1);
  await assert.rejects(db.run(key, publish), /Confirm payment/);
  status = "paid";
  const paid = await db.run(key, { ...command, action: "status" });
  assert.equal(paid.state, "paid");
  assert.equal(paid.guest, undefined);
  await assert.rejects(
    db.run(key, { ...publish, consent: undefined }),
    /Approve/,
  );
  const result = receiptSchema.parse(await db.run(key, publish));
  assert.equal(result.revision, 1);
  assert.equal(result.state, "published");
  const id = result.guest!;
  const view = db.read(id);
  assert.deepEqual(Object.keys(view).sort(), ["data", "slug", "version"]);
  assert.equal(view.data.enabled.rsvp, true);
  assert.ok(paid.responseKey);
  assert.equal(paid.responseKey, result.responseKey);
  assert.ok(!JSON.stringify(view).includes(paid.responseKey));
  const first = result.published!.first;
  snapshot.data.partner1.name = "Kavi";
  assert.equal(
    (await db.run(key, { ...command, action: "status" })).published!.first,
    first,
  );
  assert.equal(db.read(id).data.partner1.name, first);
  const update = await db.run(key, { ...publish, revision: 1 });
  assert.equal(update.guest, id);
  assert.equal(update.published?.first, "Kavi");
  await assert.rejects(
    db.run(key, { ...publish, revision: 1 }),
    /newer version/,
  );
  await db.run(key, { ...command, revision: 2, action: "withdraw" });
  assert.throws(() => db.read(id), /unavailable/);
  const again = await db.run(key, { ...publish, revision: 3 });
  assert.notEqual(again.guest, id);
  assert.equal(creates, 1);
  assert.notEqual(again.responseKey, paid.responseKey);
  assert.throws(
    () => db.replies.list(paid.responseKey!),
    /no longer available/,
  );
  status = "refunded";
  await db.reconcile();
  assert.throws(
    () => db.replies.list(again.responseKey!),
    /no longer available/,
  );
  assert.throws(() => db.read(again.guest!), /unavailable/);
});
test("Guest projections remove disabled media, venue, family, story and demo replies", () => {
  for (const design of catalogue) {
    const data = sample(design);
    data.enabled.gallery = false;
    data.enabled.story = false;
    data.partner1.family = "Private family";
    data.rooftops = {
      families: false,
      venue: false,
      track: "none",
      mp3: "data:audio/mpeg;base64,AA==",
    };
    const guest = guestSnapshot({
      slug: design.slug,
      version: design.version,
      data,
    });
    assert.equal(guest.data.partner1.family, undefined);
    assert.equal(guest.data.enabled.rsvp, false);
    assert.equal(guest.data.story, "");
    assert.equal(guest.data.gallery.length, 0);
    assert.equal(guest.data.events[0].map, "");
    assert.equal(guest.data.rooftops?.mp3, undefined);
    assert.equal(data.partner1.family, "Private family");
  }
});
test("Razorpay adapter confirms the matching captured INR payment through server requests", async (t) => {
  const paid = {
    id: "plink_fixture",
    reference_id: "fixture",
    short_url: "https://example.com/pay",
    ...offer,
    status: "paid",
    amount_paid: 99900,
    payments: [{ payment_id: "pay_fixture", status: "captured" }],
  };
  const payment = {
    ...offer,
    id: "pay_fixture",
    status: "captured",
    captured: true,
    amount_refunded: 0,
  };
  const original = global.fetch;
  t.after(() => {
    global.fetch = original;
  });
  global.fetch = async (url, init) => {
    if (init?.body) {
      const body = JSON.parse(String(init.body));
      assert.equal(body.amount, 99900);
      assert.equal(body.currency, "INR");
      assert.equal(body.accept_partial, false);
    }
    return Response.json(
      String(url).endsWith("/payments/pay_fixture") ? payment : paid,
    );
  };
  const gateway = razorpay("rzp_test_fixture", "dummy", "https://example.com");
  const created = await gateway.create("fixture");
  assert.equal(await gateway.check(created.id, "fixture"), "paid");
  payment.amount_refunded = 99900;
  assert.equal(await gateway.check(created.id, "fixture"), "refunded");
});

test("Tide travel details stay out of disabled venues and other designs", () => {
  const design = catalogue.find((item) => item.renderer === "tide")!;
  const data = sample(design);
  const resolve = (slug: string) =>
    guestSnapshot({ slug, version: 1, data }).data;
  assert.ok(resolve(design.slug).tide?.travel);
  data.rooftops = { venue: false };
  assert.equal(resolve(design.slug).tide?.destination, undefined);
  assert.equal(resolve(design.slug).tide?.travel, undefined);
  assert.equal(resolve(catalogue[0].slug).tide, undefined);
  assert.ok(data.tide?.travel);
});

test("Ivory captions travel only with their own guest copy", () => {
  const design = catalogue.find((d) => d.renderer === "ivory")!;
  const data = sample(design);
  const resolve = (slug: string) =>
    guestSnapshot({ slug, version: 1, data }).data;
  assert.ok(resolve(design.slug).ivory?.farewell);
  assert.equal(resolve(catalogue[0].slug).ivory, undefined);
  assert.ok(data.ivory?.farewell);
});

test("Jasmine captions travel only with their own guest copy", () => {
  const design = catalogue.find((d) => d.renderer === "jasmine")!;
  const data = sample(design);
  const resolve = (slug: string) =>
    guestSnapshot({ slug, version: 1, data }).data;
  assert.ok(resolve(design.slug).jasmine?.farewell);
  assert.equal(resolve(catalogue[0].slug).jasmine, undefined);
  assert.ok(data.jasmine?.farewell);
});

test("Baraat captions travel only with their own guest copy", () => {
  const design = catalogue.find((d) => d.renderer === "baraat")!;
  const data = sample(design);
  const resolve = (slug: string) =>
    guestSnapshot({ slug, version: 1, data }).data;
  assert.ok(resolve(design.slug).baraat?.farewell);
  assert.equal(resolve(catalogue[0].slug).baraat, undefined);
  assert.ok(data.baraat?.farewell);
});

test("Garba captions travel only with their own guest copy", () => {
  const design = catalogue.find((d) => d.renderer === "garba")!;
  const data = sample(design);
  const resolve = (slug: string) =>
    guestSnapshot({ slug, version: 1, data }).data;
  assert.ok(resolve(design.slug).garba?.farewell);
  assert.equal(resolve(catalogue[0].slug).garba, undefined);
  assert.ok(data.garba?.farewell);
});

test("Bells captions travel only with their own guest copy", () => {
  const design = catalogue.find((d) => d.renderer === "bells")!;
  const data = sample(design);
  const resolve = (slug: string) =>
    guestSnapshot({ slug, version: 1, data }).data;
  assert.ok(resolve(design.slug).bells?.farewell);
  assert.equal(resolve(catalogue[0].slug).bells, undefined);
  assert.ok(data.bells?.farewell);
});

test("Lake captions travel only with their own guest copy", () => {
  const design = catalogue.find((d) => d.renderer === "lake")!;
  const data = sample(design);
  const resolve = (slug: string) =>
    guestSnapshot({ slug, version: 1, data }).data;
  assert.ok(resolve(design.slug).lake?.farewell);
  assert.equal(resolve(catalogue[0].slug).lake, undefined);
  assert.ok(data.lake?.farewell);
});
