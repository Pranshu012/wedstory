import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { catalogue, sample } from "../lib/catalogue";
import {
  defaults,
  indiaDate,
  nextRate,
  pricingSchema,
  retail,
} from "../lib/partners";
import { publisher } from "../server/publisher";
import type { Gateway } from "../server/payment";

test("Monthly bands include each threshold and promotions expire at Indian midnight", () => {
  assert.deepEqual(
    [1, 9, 10, 24, 25, 49, 50, 51].map((n) => nextRate(defaults, n - 1)),
    [499, 499, 449, 449, 399, 399, 349, 349],
  );
  const promo = {
    ...defaults,
    standard: 1999,
    introductory: 999,
    discount: 10,
    discountEnd: "2030-05-31",
    introductoryEnd: "2030-05-31",
  };
  const before = indiaDate(Date.parse("2030-05-31T18:29:59Z")),
    after = indiaDate(Date.parse("2030-05-31T18:30:00Z"));
  assert.deepEqual(
    [
      retail(promo, before),
      retail(promo, after),
      nextRate(promo, 0, before),
      nextRate(promo, 0, after),
    ],
    [999, 1999, 449, 499],
  );
  assert.equal(
    pricingSchema.safeParse({ ...defaults, tiers: [{ from: 2, price: 1 }] })
      .success,
    false,
  );
  assert.equal(
    pricingSchema.safeParse({
      ...defaults,
      tiers: [defaults.tiers[0], defaults.tiers[0]],
    }).success,
    false,
  );
});
const d = catalogue[0],
  draft = { slug: d.slug, version: d.version, data: sample(d) };
const admin = { email: "admin@example.test", password: randomUUID() };
const sandbox: Gateway = {
  mode: "sandbox",
  async create() {
    return { id: randomUUID() };
  },
  async check() {
    throw Error("no network");
  },
};
type Service = ReturnType<typeof publisher>;
async function setup(service: Service) {
  const call = service.partners.request;
  const root = (await call("", { action: "login", ...admin })).session!;
  const operator = (input: object) => call(root, input);
  const register = async (name: string) => {
    const credentials = {
      email: name + "@example.test",
      password: randomUUID(),
    };
    const { invite } = await operator({
      action: "invite",
      email: credentials.email,
    });
    const session = (
      await call("", { action: "register", name, invite, ...credentials })
    ).session!;
    const partner = (input: object) => call(session, input);
    assert.deepEqual((await partner({ action: "view" })).overview.tiers, []);
    await assert.rejects(
      partner({ action: "invite", email: "other@example.test" }),
    );
    await assert.rejects(
      partner({ action: "customer", name: "Private", contact: "" }),
      /Approved/,
    );
    const id = (await operator({ action: "view" })).overview.partners.find(
      (p) => p.name === name,
    )!.id;
    await operator({ action: "status", id, status: "approved" });
    const customer = (
      await partner({
        action: "customer",
        name: "Private",
        contact: "hidden@example.test",
      })
    ).overview.customers[0].id;
    return { partner, id, customer, credentials, session };
  };
  return { operator, register };
}
test("Approval, isolation, private draft updates, consent, branding, stable links and immediate session revocation", async (t) => {
  const service = publisher(":memory:", sandbox, admin);
  t.after(() => service.close());
  const { operator, register } = await setup(service),
    a = await register("agency"),
    b = await register("studio");
  const p = (await a.partner({ action: "create", draft, customer: a.customer }))
    .project!;
  const base = { id: p.id, version: 1 };
  const order = {
    ...base,
    action: "order",
    revision: 0,
    expectedAmount: 49900,
  };
  for (const input of [
    { action: "status", id: b.id, status: "approved" },
    { action: "pricing", pricing: defaults },
    { action: "view", id: p.id },
    { action: "customer", id: a.customer, name: "Changed", contact: "" },
    { action: "create", draft, customer: a.customer },
    { action: "save", ...base, draft },
    { ...order, operation: "checkout" },
    { ...order, operation: "publish", consent: true },
  ]) {
    await assert.rejects(b.partner(input), /unavailable|Administrator/);
  }
  await assert.rejects(
    a.partner({ ...order, operation: "checkout", expectedAmount: 1 }),
    /price changed/,
  );
  await assert.rejects(
    a.partner({ ...order, operation: "publish", consent: true }),
    /Confirm payment/,
  );
  const terms = {
    ...base,
    action: "terms",
    credit: "Peony",
    sale: 2000,
    collected: 400,
  };
  assert.equal((await a.partner(terms)).project!.collections[0].delta, 400);
  await assert.rejects(a.partner(terms), /draft has changed/);
  order.version++;
  await a.partner({ ...order, operation: "checkout" });
  const token = (await a.partner({ ...order, operation: "simulate" })).project!
    .order.responseKey!;
  assert.equal(service.replies.list(token).state, "unpublished");
  await assert.rejects(
    b.partner({ ...order, operation: "rotateResponses" }),
    /unavailable/,
  );
  await assert.rejects(
    a.partner({ ...order, operation: "publish" }),
    /Approve/,
  );
  const publish = { ...order, operation: "publish", consent: true };
  const guest = (await a.partner(publish)).project!.guest!;
  assert.equal(service.read(guest).credit, "Peony");
  assert.doesNotMatch(
    JSON.stringify(service.read(guest)),
    /hidden@example|collected|reference|sale":2000/,
  );
  const changed = structuredClone(draft);
  changed.data.partner1.name = "Changed";
  await a.partner({ action: "save", ...base, version: 2, draft: changed });
  assert.notEqual(service.read(guest).data.partner1.name, "Changed");
  assert.equal(
    (await a.partner({ ...publish, version: 3, revision: 1 })).project!.guest,
    guest,
  );
  assert.equal(service.read(guest).data.partner1.name, "Changed");
  assert.deepEqual(
    (await b.partner({ action: "view" })).overview.transactions,
    [],
  );
  assert.match(service.replies.list(token).couple, /Changed/);
  await operator({ action: "status", id: a.id, status: "suspended" });
  assert.throws(() => service.replies.list(token), /no longer available/);
  await assert.rejects(
    a.partner({ ...order, operation: "withdraw", version: 3, revision: 2 }),
    /Sign in/,
  );
  await assert.rejects(
    service.partners.request("", { action: "login", ...a.credentials }),
    /suspended/,
  );
  await operator({ action: "status", id: a.id, status: "approved" });
  assert.equal((await a.partner({ action: "view" })).overview.role, "visitor");
  const fresh = await service.partners.request("", {
    action: "login",
    ...a.credentials,
  });
  await service.partners.request(fresh.session!, {
    ...order,
    operation: "withdraw",
    version: 3,
    revision: 2,
  });
  assert.throws(() => service.read(guest), /unavailable/);
  await service.partners.request(fresh.session!, { action: "logout" });
  assert.equal(
    (await service.partners.request(fresh.session!, { action: "view" }))
      .overview.role,
    "visitor",
  );
});
test("Fifty confirmed partner purchases, duplicate retries, price locks and separate B2C revenue", async (t) => {
  const service = publisher(":memory:", sandbox, admin);
  t.after(() => service.close());
  const { operator, register } = await setup(service),
    { partner, customer } = await register("wholesale");
  let total = 0;
  for (let i = 1; i <= 50; i++) {
    const p = (await partner({ action: "create", customer, draft })).project!;
    const price = 100 * (i >= 50 ? 349 : i >= 25 ? 399 : i >= 10 ? 449 : 499);
    const request = {
      action: "order",
      operation: "checkout",
      id: p.id,
      version: 1,
      revision: 0,
      expectedAmount: price,
    };
    const pending = await partner(request);
    assert.equal(pending.overview.monthly, i - 1);
    assert.equal(pending.project!.amount, price);
    assert.equal(
      (await partner(request)).project?.reference,
      pending.project!.reference,
    );
    if (i === 50) {
      await operator({
        action: "pricing",
        pricing: {
          ...defaults,
          standard: 1999,
          introductory: null,
          discount: 10,
        },
      });
      await assert.rejects(
        operator({ action: "pricing", pricing: defaults }),
        /changed/,
      );
    }
    const result = await partner({ ...request, operation: "simulate" });
    assert.equal(result.overview.monthly, i);
    assert.equal(result.project!.amount, price);
    total += price;
  }
  const key = "b".repeat(64);
  const receipt = await service.run(key, {
    action: "checkout",
    slug: d.slug,
    revision: 0,
  });
  assert.equal(receipt.amount, 199900);
  await service.run(key, { action: "simulate", slug: d.slug, revision: 0 });
  const stats = (await operator({ action: "view" })).overview;
  assert.deepEqual({ ...stats.totals }, { b2c: 199900, b2b: total });
  assert.equal(stats.partners[0].paid, 50);
  assert.equal(
    (await partner({ action: "view", page: 2 })).overview.transactions.length,
    20,
  );
});
test("Provider verification uses locked wholesale amount and refunds revoke the guest snapshot and volume", async (t) => {
  let status: "paid" | "refunded" = "paid";
  const service = publisher(
    ":memory:",
    {
      mode: "test",
      async create(ref, amount, project) {
        assert.equal(amount, 49900);
        assert.ok(project);
        return { id: ref };
      },
      async check(id, ref, amount) {
        assert.equal(id, ref);
        assert.equal(amount, 49900);
        return status;
      },
    },
    admin,
  );
  t.after(() => service.close());
  const { operator, register } = await setup(service),
    { partner, customer } = await register("supplier");
  const { id } = (await partner({ action: "create", customer, draft }))
    .project!;
  const order = {
    action: "order",
    operation: "checkout",
    id,
    version: 1,
    revision: 0,
    expectedAmount: 49900,
  };
  await partner(order);
  await assert.rejects(
    partner({ ...order, operation: "simulate" }),
    /verification/,
  );
  await service.reconcile();
  const guest = (
    await partner({ ...order, operation: "publish", consent: true })
  ).project!.guest!;
  assert.equal(service.read(guest).credit, "");
  status = "refunded";
  await service.reconcile();
  assert.throws(() => service.read(guest), /unavailable/);
  assert.equal((await partner({ action: "view" })).overview.monthly, 0);
  assert.equal((await operator({ action: "view" })).overview.totals!.b2b, 0);
});

test("Manual UPI requires operator verification and a unique bank reference before publication", async (t) => {
  const svc = publisher(
    ":memory:",
    {
      ...sandbox,
      mode: "manual",
      upi: {
        address: "demo@invalid",
        name: "BeyondFolio",
        phone: "910000000000",
      },
      async create(reference) {
        return { id: reference };
      },
    },
    admin,
  );
  t.after(() => svc.close());
  const adminSession = (
    await svc.partners.request("", { action: "login", ...admin })
  ).session!;
  const d = catalogue[0],
    key = "a".repeat(64);
  const base = { slug: d.slug, revision: 0 };
  const order = await svc.run(key, { ...base, action: "checkout" });
  assert.equal(order.state, "pending");
  assert.equal(order.upi?.address, "demo@invalid");
  const approve = {
    action: "confirmUpi",
    reference: order.reference,
    amount: order.amount,
    utr: "123456789012",
  };
  const publish = {
    ...base,
    action: "publish",
    consent: true,
    snapshot: { slug: d.slug, version: d.version, data: sample(d) },
  };
  await assert.rejects(svc.run(key, publish));
  await assert.rejects(svc.run(key, { ...base, action: "simulate" }));
  await assert.rejects(svc.partners.request("", approve));
  await assert.rejects(
    svc.partners.request(adminSession, { ...approve, amount: 1 }),
  );
  await svc.partners.request(adminSession, approve);
  await assert.rejects(svc.partners.request(adminSession, approve));
  const second = await svc.run("b".repeat(64), { ...base, action: "checkout" });
  await assert.rejects(
    svc.partners.request(adminSession, {
      ...approve,
      reference: second.reference,
    }),
  );
  const paid = await svc.run(key, { ...base, action: "status" });
  assert.equal(paid.state, "paid");
  assert.ok(paid.responseKey);
  assert.ok((await svc.run(key, publish)).guest);
});

test("Only an admin can issue a partner invite. Codes are email bound, replaceable and single use", async (t) => {
  const service = publisher(":memory:", sandbox, admin);
  t.after(() => service.close());
  const request = service.partners.request,
    { operator } = await setup(service);
  const email = "owner@example.test",
    issue = { action: "invite", email },
    apply = {
      action: "register",
      email,
      name: "Studio",
      password: randomUUID(),
    };
  assert.deepEqual((await request("", { action: "view" })).overview.tiers, []);
  await assert.rejects(request("", issue));
  await assert.rejects(request("", apply));
  const old = await operator(issue),
    { invite } = await operator(issue);
  await assert.rejects(
    request("", { ...apply, invite: old.invite }),
    /invalid or expired/,
  );
  await assert.rejects(
    request("", { ...apply, invite, email: "someone@example.test" }),
    /invalid or expired/,
  );
  assert.equal(
    (await request("", { ...apply, invite })).overview.status,
    "pending",
  );
  await assert.rejects(request("", { ...apply, invite }), /invalid or expired/);
});
test("Offline orders lock retail and wholesale quotes and require separate admin activation", async (t) => {
  const service = publisher(
    ":memory:",
    {
      mode: "offline",
      async create() {
        throw Error("No online checkout");
      },
      async check() {
        throw Error("No gateway");
      },
    },
    admin,
  );
  t.after(() => service.close());
  const { operator, register } = await setup(service);
  const { partner, customer, id } = await register("agency");
  const key = "e".repeat(64);
  const base = { slug: d.slug, revision: 0 };
  const order = { ...base, action: "checkout", expectedAmount: 79900 };
  const buyer = { name: "Buyer", phone: "+910000000000" };
  await assert.rejects(service.run(key, order));
  await assert.rejects(
    service.run(key, { ...order, buyer, expectedAmount: 1 }),
  );
  const retail = await service.run(key, { ...order, buyer });
  assert.equal(
    (await service.run(key, { ...order, buyer })).reference,
    retail.reference,
  );
  assert.equal(retail.responseKey, undefined);
  assert.equal(retail.checkout, undefined);
  assert.equal(retail.upi, undefined);
  await assert.rejects(service.run(key, { ...base, action: "simulate" }));
  await assert.rejects(
    service.run(key, {
      ...base,
      action: "publish",
      snapshot: draft,
      consent: true,
    }),
  );
  const p = (await partner({ action: "create", customer, draft })).project!;
  const request = {
    action: "order",
    operation: "checkout",
    id: p.id,
    version: 1,
    revision: 0,
    expectedAmount: 49900,
  };
  const wholesale = await partner(request);
  assert.equal(wholesale.project!.state, "pending");
  assert.equal(wholesale.overview.monthly, 0);
  assert.equal(wholesale.overview.activations, undefined);
  const queue = (await operator({ action: "view" })).overview.activations!;
  assert.equal(queue.length, 2);
  assert.equal(
    queue.find((o) => o.partner === id)?.contact,
    "agency@example.test",
  );
  assert.equal(queue.find((o) => !o.partner)?.contact, buyer.phone);
  const activate = {
    action: "activateOffline",
    reference: retail.reference,
    amount: 79900,
    received: true,
  };
  await assert.rejects(partner(activate));
  await assert.rejects(service.partners.request("", activate));
  await assert.rejects(operator({ ...activate, received: false }));
  await assert.rejects(operator({ ...activate, amount: 1 }));
  const retailPaid = await operator(activate);
  assert.equal(retailPaid.overview.activations!.length, 1);
  assert.deepEqual({ ...retailPaid.overview.totals }, { b2c: 79900, b2b: 0 });
  await assert.rejects(operator(activate));
  const paid = await service.run(key, { ...base, action: "status" });
  assert.equal(paid.state, "paid");
  assert.ok(paid.responseKey);
  assert.equal(paid.guest, undefined);
  const published = await service.run(key, {
    ...base,
    action: "publish",
    snapshot: draft,
    consent: true,
  });
  assert.ok(published.guest);
  assert.ok(
    !JSON.stringify(service.read(published.guest!)).includes(buyer.phone),
  );
  const confirm = {
    ...activate,
    reference: wholesale.project!.reference,
    amount: 49900,
  };
  await operator({ action: "status", id, status: "suspended" });
  await assert.rejects(operator(confirm));
  await operator({ action: "status", id, status: "approved" });
  const done = await operator(confirm);
  assert.equal(done.overview.activations!.length, 0);
  assert.deepEqual({ ...done.overview.totals }, { b2c: 79900, b2b: 49900 });
  assert.equal(done.overview.partners[0].monthly, 1);
  await assert.rejects(operator(confirm));
});

test("Worker sign-in respects the runtime limit and admin access is independent of partner derivation", async (t) => {
  const service = publisher(":memory:", sandbox, admin);
  t.after(() => service.close());
  const derive = crypto.subtle.deriveBits.bind(crypto.subtle);
  const calls: number[] = [];
  t.mock.method(
    crypto.subtle,
    "deriveBits",
    (params: Pbkdf2Params, key: CryptoKey, length: number) => {
      assert.ok(params.iterations <= 100000);
      calls.push(params.iterations);
      return derive(params, key, length);
    },
  );
  const { register } = await setup(service);
  assert.equal(calls.length, 0);
  const { credentials } = await register("Worker");
  assert.equal(
    calls.reduce((a, b) => a + b, 0),
    600000,
  );
  const login = (input: typeof admin) =>
    service.partners.request("", { action: "login", ...input });
  assert.equal((await login(credentials)).overview.role, "partner");
  for (const input of [
    admin,
    credentials,
    { ...admin, email: "missing@example.test" },
  ]) {
    await assert.rejects(
      login({ ...input, password: randomUUID() }),
      /incorrect/,
    );
  }
});

test("Experience rates, minimal family links, aggregate counts and admin access", async (t) => {
  const service = publisher(":memory:", sandbox, admin);
  t.after(() => service.close());
  const { operator, register } = await setup(service);
  const { partner, customer } = await register("Gallery");
  assert.deepEqual(service.market({ action: "prices" }), {
    Essential: 499,
    Signature: 799,
    Cinematic: 1199,
  });
  for (const [slug, amount, cost] of [
    ["two-keys-on-cloth", 79900, 49900],
    ["where-the-tide-meets-us", 79900, 49900],
    ["after-the-bells", 79900, 49900],
    ["the-temple-courtyard", 49900, 39900],
    ["pressed-memories", 49900, 39900],
    ["the-wedding-gazette", 49900, 39900],
    ["the-marigold-letter", 49900, 39900],
    ["ivory-and-ink", 49900, 39900],
    ["the-first-rain", 119900, 99900],
    ["the-window-seat", 79900, 49900],
  ] as const) {
    const design = catalogue.find((d) => d.slug === slug)!;
    const receipt = await service.run(
      randomUUID().replaceAll("-", "").repeat(2),
      { action: "status", slug, revision: 0 },
    );
    assert.equal(receipt.amount, amount);
    const project = (
      await partner({
        action: "create",
        customer,
        draft: { slug, version: design.version, data: sample(design) },
      })
    ).project!;
    assert.equal(project.order.amount, cost);
    service.market({ action: "count", event: "Preview", slug });
  }
  assert.equal(
    (await partner({ action: "view" })).overview.insights,
    undefined,
  );
  const report = (await operator({ action: "view" })).overview;
  assert.deepEqual(
    report.schedule?.Cinematic.map((x) => x.price),
    [999, 899, 799, 699],
  );
  assert.equal(report.insights?.length, 10);
  const plan = report.cards!.Essential;
  await operator({
    action: "pricing",
    band: "Essential",
    pricing: { ...plan, standard: 749 },
  });
  assert.deepEqual(service.market({ action: "prices" }), {
    Essential: 749,
    Signature: 799,
    Cinematic: 1199,
  });
  const sampleLink = {
    action: "share",
    slug: d.slug,
    first: "Mira",
    second: "Karan",
    date: "2031-05-17",
    consent: true,
  };
  assert.throws(() => service.market({ ...sampleLink, phone: "never" }));
  assert.throws(() => service.market({ ...sampleLink, consent: false }));
  const { id } = service.market(sampleLink) as { id: string };
  assert.deepEqual(service.market({ action: "read", id }), {
    slug: d.slug,
    first: "Mira",
    second: "Karan",
    date: "2031-05-17",
  });
  const later = Date.now() + 86400010;
  t.mock.method(Date, "now", () => later);
  assert.throws(() => service.market({ action: "read", id }), /expired/);
});

test("Exclusive design requests are private, validated, retry-safe and removable by admin", async (t) => {
  const service = publisher(":memory:", sandbox, admin);
  t.after(() => service.close());
  const { operator, register } = await setup(service);
  const { partner } = await register("Commission");
  const id = randomUUID(),
    body = {
      action: "enquire",
      id,
      name: "Sample",
      phone: "+910000000000",
      date: "",
      idea: "A memory of the mountains",
      consent: true,
    };
  assert.throws(() => service.market({ ...body, consent: false }));
  assert.throws(() => service.market({ ...body, phone: "bad" }));
  assert.deepEqual(service.market(body), { id });
  service.market(body);
  assert.equal(
    (await partner({ action: "view" })).overview.enquiries,
    undefined,
  );
  assert.equal(
    (await operator({ action: "view" })).overview.enquiries?.length,
    1,
  );
  await assert.rejects(partner({ action: "closeEnquiry", id }));
  assert.deepEqual(
    (await operator({ action: "closeEnquiry", id })).overview.enquiries,
    [],
  );
});

test("All Essential designs support offline activation, private RSVP and guest updates", async (t) => {
  const service = publisher(":memory:", { ...sandbox, mode: "offline" }, admin);
  t.after(() => service.close());
  const { operator } = await setup(service);
  const designs = catalogue.filter((d) => d.price === 499);
  assert.equal(designs.length, 5);
  for (const design of designs) {
    const key = randomUUID().replaceAll("-", "").repeat(2);
    const base = { slug: design.slug, revision: 0 };
    const order = await service.run(key, {
      ...base,
      action: "checkout",
      expectedAmount: 49900,
      buyer: { name: "Customer", phone: "+910000000000" },
    });
    assert.equal(order.amount, 49900);
    assert.equal(order.responseKey, undefined);
    await operator({
      action: "activateOffline",
      reference: order.reference,
      amount: 49900,
      received: true,
    });
    const data = sample(design);
    const published = await service.run(key, {
      ...base,
      action: "publish",
      snapshot: { slug: design.slug, version: design.version, data },
      consent: true,
    });
    assert.ok(published.guest && published.responseKey);
    assert.equal(service.read(published.guest).slug, design.slug);
    assert.ok(
      !JSON.stringify(service.read(published.guest)).includes(
        published.responseKey,
      ),
    );
    const reply = {
      guest: published.guest,
      editKey: randomUUID(),
      name: "Guest " + design.id,
      party: 2,
      attending: true,
      note: "",
    };
    service.replies.submit(reply);
    assert.equal(
      service.replies.list(published.responseKey).replies[0].party,
      2,
    );
    service.replies.submit({ ...reply, attending: false, party: 0 });
    const rows = service.replies.list(published.responseKey).replies;
    assert.equal(rows.length, 1);
    assert.equal(rows[0].attending, false);
  }
});

test("An admin session survives a cold start, expires on schedule and rejects rotated credentials", async (t) => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { sessionSeconds } = await import("../server/auth");
  const dir = mkdtempSync(tmpdir() + "/studio-");
  const open = (credentials = admin) =>
    publisher(dir + "/orders.sqlite", sandbox, credentials);
  let service = open();
  t.after(() => {
    service.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const session = (
    await service.partners.request("", { action: "login", ...admin })
  ).session!;
  const role = async () =>
    (await service.partners.request(session, { action: "view" })).overview.role;
  service.close();
  service = open();
  assert.equal(await role(), "admin");
  service.close();
  service = open({ ...admin, password: randomUUID() });
  assert.equal(await role(), "visitor");
  service.close();
  service = open();
  const time = Date.now();
  t.mock.method(Date, "now", () => time + (sessionSeconds + 1) * 1000);
  assert.equal(await role(), "visitor");
});
test("Verified UPI codes belong to one order, work once and never publish automatically", async (t) => {
  const service = publisher(
    ":memory:",
    {
      ...sandbox,
      mode: "offline",
      upi: { address: "studio@invalid", name: "Test", phone: "910000000000" },
    },
    admin,
  );
  t.after(() => service.close());
  const { operator, register } = await setup(service);
  const { partner, customer } = await register("partner");
  const base = { slug: d.slug, revision: 0 };
  const key = "a".repeat(64);
  const checkout = {
    ...base,
    action: "checkout",
    expectedAmount: 79900,
    buyer: { name: "Buyer", phone: "9000000000" },
  };
  const order = await service.run(key, checkout);
  const other = await service.run("b".repeat(64), checkout);
  const issue = {
    action: "issueActivation",
    reference: order.reference,
    amount: order.amount,
    received: true,
    utr: "123456789012",
  };
  await assert.rejects(partner(issue));
  await assert.rejects(operator({ ...issue, amount: 1 }));
  await assert.rejects(operator({ ...issue, received: false }));
  const code = (await operator(issue)).overview.activations!.find(
    (a) => a.reference === order.reference,
  )!.activation!;
  assert.match(code, /^[0-9A-F]{12}$/);
  await assert.rejects(operator({ ...issue, reference: other.reference }));
  await assert.rejects(operator({ ...issue, utr: "123456789013" }));
  const check = await service.run(key, { ...base, action: "status" });
  assert.equal(check.state, "pending");
  assert.equal(check.codeIssued, true);
  assert.ok(!JSON.stringify(check).includes(code));
  const redeem = { ...base, action: "redeem", activation: code };
  await assert.rejects(service.run("b".repeat(64), redeem));
  const paid = await service.run(key, redeem);
  assert.equal(paid.state, "paid");
  assert.equal(paid.guest, undefined);
  await assert.rejects(service.run(key, redeem));
  const p = (await partner({ action: "create", customer, draft })).project!;
  const request = {
    action: "order",
    operation: "checkout",
    id: p.id,
    version: p.version,
    revision: 0,
    expectedAmount: 49900,
  };
  const wholesale = (await partner(request)).project!.order;
  assert.equal(wholesale.amount, 49900);
  const response = await operator({
    ...issue,
    amount: wholesale.amount,
    reference: wholesale.reference,
    utr: "111111111111",
  });
  const activation = response.overview.activations!.find(
    (a) => a.reference === wholesale.reference,
  )!.activation;
  assert.equal(
    (await partner({ ...request, operation: "redeem", activation })).project!
      .order.state,
    "paid",
  );
});
