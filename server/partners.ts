import { bands } from "../lib/brand";
import { cardId } from "./commerce";
import { randomUUID, randomBytes } from "node:crypto";
import type { Store } from "./store";
import { z } from "zod";
import { snapshotSchema, type Receipt, type Snapshot } from "../lib/delivery";
import {
  pricingSchema,
  rates,
  indiaDate,
  type ProjectRow,
  type Overview,
  type Project,
} from "../lib/partners";
import { RequestError } from "./error";
import type { Commerce } from "./commerce";
import { auth, type Admin, type Identity } from "./auth";
export type { Admin };
export type Scope = {
  slug: string;
  id: string;
  partner: string;
  credit: string;
  verify: () => void;
};
const base = { id: z.uuid(), version: z.number().int().positive() };
const money = z.number().int().min(0).max(100000000);
const mutations = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("issueActivation"),
    reference: z.uuid(),
    amount: money,
    utr: z.string().regex(/^\d{12}$/),
    received: z.literal(true),
  }),
  z.strictObject({ action: z.literal("closeEnquiry"), id: z.uuid() }),
  z.strictObject({
    action: z.literal("activateOffline"),
    reference: z.uuid(),
    amount: money,
    received: z.literal(true),
  }),
  z.strictObject({
    action: z.literal("status"),
    id: z.string().regex(/^[a-f0-9]{64}$/),
    status: z.enum(["approved", "suspended"]),
  }),
  z.strictObject({
    action: z.literal("confirmUpi"),
    reference: z.uuid(),
    amount: money,
    utr: z.string().regex(/^\d{12}$/, "Enter the 12-digit bank reference."),
  }),
  z.strictObject({
    action: z.literal("pricing"),
    band: z.enum(bands).default("Signature"),
    pricing: pricingSchema,
  }),
  z.strictObject({
    action: z.literal("customer"),
    id: z.uuid().optional(),
    name: z.string().trim().min(1).max(80),
    contact: z.string().trim().max(120),
  }),
  z.strictObject({
    action: z.literal("create"),
    customer: z.uuid(),
    draft: snapshotSchema,
  }),
  z.strictObject({ action: z.literal("save"), ...base, draft: snapshotSchema }),
  z.strictObject({
    action: z.literal("terms"),
    ...base,
    sale: money,
    collected: money,
    credit: z.string().trim().max(64),
  }),
  z.strictObject({
    action: z.literal("order"),
    ...base,
    activation: z.string().optional(),
    operation: z.enum([
      "redeem",
      "status",
      "checkout",
      "publish",
      "simulate",
      "withdraw",
      "rotateResponses",
    ]),
    revision: z.number().int().nonnegative(),
    expectedAmount: z.number().int().positive(),
    consent: z.literal(true).optional(),
  }),
]);
const read = z.strictObject({
  action: z.literal("view"),
  id: z.uuid().optional(),
  page: z.number().int().min(0).max(1000000).optional(),
});
type Result = {
  invite?: string;
  session?: string;
  overview: Overview;
  project?: Project;
  checkout?: string;
};

export function partnerService(
  db: Store,
  store: Commerce,
  mode: Receipt["mode"],
  admin: Admin | undefined,
  run: (scope: Scope, input: unknown) => Promise<Receipt>,
  receipt: (scope: Scope) => Receipt,
  codeCheckout: boolean,
) {
  const access = auth(db, admin);
  const listing = `SELECT p.id,p.customer,p.slug,p.title,p.date,p.updated,p.version,p.sale,p.collected,p.credit,
 CASE WHEN o.guest IS NOT NULL THEN 'published' ELSE coalesce(o.state,'new') END state,o.reference,o.guest,o.amount
 FROM projects p LEFT JOIN purchases o ON p.id=o.project AND o.mode=? WHERE p.partner=?`;
  function overview(user?: Identity, page = 0): Overview {
    const month = indiaDate().slice(0, 7),
      pricing = store.prices();
    const result: Overview = {
      mode,
      role: "visitor",
      month,
      monthly: 0,
      rate: 0,
      tiers: user?.admin || user?.status === "approved" ? rates(pricing) : [],
      customers: [],
      projects: [],
      partners: [],
      transactions: [],
      hasMore: false,
    };
    if (!user) return result;
    if (user.admin || user.status === "approved")
      result.schedule = Object.fromEntries(
        bands.map((b) => [b, rates(store.prices(b))]),
      ) as Overview["schedule"];
    result.name = user.name;
    result.role = user.admin ? "admin" : "partner";
    if (user.admin) {
      result.codeCheckout = codeCheckout;
      result.pricing = pricing;
      result.cards = Object.fromEntries(
        bands.map((b) => [b, store.prices(b)]),
      ) as Overview["cards"];
      db.prepare("DELETE FROM custom_requests WHERE created<?").run(
        Date.now() - 90 * 86400000,
      );
      result.enquiries = db
        .prepare(
          "SELECT * FROM custom_requests WHERE created>=? ORDER BY created DESC",
        )
        .all(Date.now() - 90 * 86400000) as Overview["enquiries"];
      result.insights = db
        .prepare(
          `SELECT slug,event,sum(n) n,0 value FROM activity WHERE day>=? GROUP BY slug,event
UNION ALL SELECT slug,CASE WHEN project IS NULL THEN 'Retail ' ELSE 'Partner ' END || event,count(*),sum(amount) FROM transactions_log WHERE mode=? AND at>=? AND event IN ('pending','paid','refunded') GROUP BY slug,event,project IS NULL`,
        )
        .all(
          month + "-01",
          mode,
          Date.parse(month + "-01T00:00:00+05:30"),
        ) as Overview["insights"];
      if (mode === "offline")
        result.activations = db
          .prepare(
            `SELECT o.reference,o.slug,o.amount,p.partner,coalesce(a.name,r.name) name,coalesce(a.email,r.phone) contact,r.created,c.code activation
       FROM offline_requests r JOIN purchases o ON r.reference=o.reference
       LEFT JOIN activation_codes c ON c.reference=o.reference
       LEFT JOIN projects p ON p.id=o.project LEFT JOIN partners a ON a.id=p.partner
       WHERE o.mode='offline' AND o.state='pending' ORDER BY r.created DESC`,
          )
          .all() as Overview["activations"];
      if (mode === "manual")
        result.pendingUpi = db
          .prepare(
            "SELECT reference,slug,amount FROM purchases WHERE mode='manual' AND state='pending' ORDER BY rowid DESC",
          )
          .all() as Overview["pendingUpi"];
      result.totals = db
        .prepare(
          `SELECT coalesce(sum(CASE WHEN project IS NULL THEN amount END),0) b2c,coalesce(sum(CASE WHEN project IS NOT NULL THEN amount END),0) b2b FROM purchases WHERE state='paid' AND mode=?`,
        )
        .get(mode) as Overview["totals"];
      result.partners = db
        .prepare(
          `SELECT a.id,a.name,a.email,a.status,count(p.id) projects,count(o.owner) paid,coalesce(sum(o.amount),0) revenue,
 count(CASE WHEN o.paid_at>=? THEN 1 END) monthly FROM partners a LEFT JOIN projects p ON p.partner=a.id LEFT JOIN purchases o ON o.project=p.id AND o.mode=? AND o.state='paid' GROUP BY a.id ORDER BY a.rowid DESC`,
        )
        .all(month + "-01", mode) as Overview["partners"];
    } else {
      result.status = user.status as Overview["status"];
      if (user.status !== "approved") return result;
      result.monthly = store.monthly(user.id);
      result.rate = store.quote(user.id).amount / 100;
      result.customers = db
        .prepare(
          "SELECT id,name,contact FROM customers WHERE partner=? ORDER BY rowid DESC",
        )
        .all(user.id) as Overview["customers"];
      result.projects = db
        .prepare(listing + " ORDER BY p.updated DESC")
        .all(mode, user.id) as ProjectRow[];
    }
    const rows = db
      .prepare(
        `SELECT t.reference,t.project,t.slug,t.event,t.amount,t.at,p.partner FROM transactions_log t LEFT JOIN projects p ON p.id=t.project WHERE t.mode=? AND (? IS NULL OR p.partner=?) ORDER BY t.seq DESC LIMIT 41 OFFSET ?`,
      )
      .all(
        mode,
        user.admin ? null : user.id,
        user.id,
        page * 40,
      ) as Overview["transactions"];
    result.transactions = rows.slice(0, 40);
    result.hasMore = rows.length > 40;
    return result;
  }
  async function request(session: string, input: unknown): Promise<Result> {
    const action = z.object({ action: z.string() }).safeParse(input);
    if (!action.success) throw new RequestError(400, "Invalid request.");
    if (action.data.action === "logout") {
      access.logout(session);
      return { session: "", overview: overview() };
    }
    if (["register", "login"].includes(action.data.action)) {
      if (!admin)
        throw new RequestError(503, "Partner accounts are not configured.");
      const next = await access.sign(input, session);
      return { session: next, overview: overview(access.identify(next)) };
    }
    const user = access.identify(session);
    function approved() {
      const current = access.identify(session);
      if (
        !current ||
        current.id !== user?.id ||
        current.admin ||
        current.status !== "approved"
      )
        throw new RequestError(403, "Approved partner access required.");
      return current.id;
    }
    const missing = () =>
      new RequestError(404, "Customer or invitation unavailable.");
    function project(id: string) {
      const partner = approved();
      const row = db.prepare(listing + " AND p.id=?").get(mode, partner, id) as
        ProjectRow | undefined;
      if (!row) throw missing();
      const scope: Scope = {
        slug: row.slug,
        partner,
        id,
        credit: row.credit,
        verify: () => {
          approved();
          if (
            db
              .prepare("SELECT version FROM projects WHERE id=? AND partner=?")
              .get(id, partner)?.version !== row.version
          )
            throw new RequestError(
              409,
              "The draft changed. Reopen it to continue.",
            );
        },
      };
      const draft = JSON.parse(
        String(
          db
            .prepare("SELECT draft FROM projects WHERE id=? AND partner=?")
            .get(id, partner)!.draft,
        ),
      ) as Snapshot;
      return {
        scope,
        value: {
          ...row,
          draft,
          order: receipt(scope),
          collections: db
            .prepare(
              "SELECT delta,at FROM client_collections WHERE project=? ORDER BY seq DESC",
            )
            .all(id) as Project["collections"],
        },
      };
    }
    const view = read.safeParse(input);
    if (view.success)
      return {
        overview: overview(user, view.data.page),
        project: view.data.id ? project(view.data.id).value : undefined,
      };
    if (!user) throw new RequestError(401, "Sign in again to continue.");
    if (action.data.action === "invite") {
      if (!user.admin)
        throw new RequestError(403, "Administrator access required.");
      const request = z
        .strictObject({
          action: z.literal("invite"),
          email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
        })
        .safeParse(input);
      if (!request.success) throw new RequestError(400, "Enter a valid email.");
      return {
        overview: overview(user),
        invite: access.invite(request.data.email),
      };
    }
    const parsed = mutations.safeParse(input);
    if (!parsed.success)
      throw new RequestError(
        400,
        parsed.error.issues[0]?.message || "Please check your details.",
      );
    const m = parsed.data;
    if (m.action === "closeEnquiry") {
      if (!user.admin)
        throw new RequestError(403, "Administrator access required.");
      db.prepare("DELETE FROM custom_requests WHERE id=?").run(m.id);
      return { overview: overview(user) };
    }
    if (m.action === "issueActivation") {
      if (!user.admin || mode !== "offline" || !codeCheckout)
        throw new RequestError(403, "Administrator access required.");
      db.atomic(() => {
        const result = db
          .prepare(
            `UPDATE OR IGNORE purchases SET provider=? WHERE mode='offline' AND state='pending' AND amount=? AND reference=? AND provider=reference
        AND (project IS NULL OR project IN (SELECT p.id FROM projects p JOIN partners a ON a.id=p.partner WHERE a.status='approved'))`,
          )
          .run("upi:" + m.utr, m.amount, m.reference);
        if (!result.changes)
          throw new RequestError(
            409,
            "Check the order, amount and partner. A bank reference can only be used once.",
          );
        db.prepare("INSERT INTO activation_codes VALUES(?,?)").run(
          m.reference,
          randomBytes(6).toString("hex").toUpperCase(),
        );
      });
      return { overview: overview(user) };
    }
    if (m.action === "activateOffline") {
      if (!user.admin || mode !== "offline" || codeCheckout)
        throw new RequestError(403, "Administrator access required.");
      db.atomic(() => {
        const update = db
          .prepare(
            `UPDATE purchases SET state='paid' WHERE mode='offline' AND state='pending' AND amount=? AND reference=? AND provider=reference
       AND (project IS NULL OR project IN (SELECT p.id FROM projects p JOIN partners a ON a.id=p.partner WHERE a.status='approved'))`,
          )
          .run(m.amount, m.reference);
        if (!update.changes)
          throw new RequestError(
            409,
            "Refresh the orders and check the amount, partner and activation status.",
          );
        db.prepare("DELETE FROM offline_requests WHERE reference=?").run(
          m.reference,
        );
      });
      return { overview: overview(user) };
    }
    if (m.action === "confirmUpi") {
      if (!user.admin || mode !== "manual")
        throw new RequestError(403, "Manual payment administrator required.");
      // The unique provider column reserves each bank reference across orders.
      const changed = db
        .prepare(
          "UPDATE OR IGNORE purchases SET state='paid',provider=? WHERE reference=? AND mode='manual' AND state='pending' AND amount=? AND provider=reference",
        )
        .run("upi:" + m.utr, m.reference, m.amount);
      if (!changed.changes)
        throw new RequestError(
          409,
          "Check the amount and order status. Each bank reference can be used once.",
        );
      return { overview: overview(user) };
    }
    if (m.action === "pricing" || m.action === "status") {
      if (!user.admin)
        throw new RequestError(403, "Administrator access required.");
      if (m.action === "pricing") {
        const current = store.prices(m.band);
        if (current.revision !== m.pricing.revision)
          throw new RequestError(409, "Rates changed. Refresh and try again.");
        db.prepare("UPDATE pricing SET config=? WHERE id=?").run(
          JSON.stringify({ ...m.pricing, revision: current.revision + 1 }),
          cardId(m.band),
        );
      } else {
        if (
          !db
            .prepare("UPDATE partners SET status=? WHERE id=?")
            .run(m.status, m.id).changes
        )
          throw missing();
        if (m.status === "suspended")
          db.prepare("DELETE FROM sessions WHERE account=?").run(m.id);
      }
      return { overview: overview(user) };
    }
    const partner = approved();
    if (m.action === "customer") {
      if (m.id) {
        if (
          !db
            .prepare(
              "UPDATE customers SET name=?,contact=? WHERE id=? AND partner=?",
            )
            .run(m.name, m.contact, m.id, partner).changes
        )
          throw missing();
      } else
        db.prepare("INSERT INTO customers VALUES(?,?,?,?)").run(
          randomUUID(),
          partner,
          m.name,
          m.contact,
        );
      return { overview: overview(user) };
    }
    const title = (draft: Snapshot) =>
      draft.data.partner1.name + " & " + draft.data.partner2.name;
    if (m.action === "create") {
      if (
        !db
          .prepare("SELECT 1 FROM customers WHERE id=? AND partner=?")
          .get(m.customer, partner)
      )
        throw missing();
      const id = randomUUID();
      db.prepare(
        "INSERT INTO projects(id,partner,customer,slug,title,date,draft,updated) VALUES(?,?,?,?,?,?,?,?)",
      ).run(
        id,
        partner,
        m.customer,
        m.draft.slug,
        title(m.draft),
        m.draft.data.date,
        JSON.stringify(m.draft),
        Date.now(),
      );
      return { overview: overview(user), project: project(id).value };
    }
    const { scope, value } = project(m.id);
    if (m.version !== value.version)
      throw new RequestError(
        409,
        "This draft has changed. Reopen it before saving.",
      );
    let checkout: string | undefined;
    if (m.action === "save") {
      if (m.draft.slug !== value.slug)
        throw new RequestError(
          409,
          "Create a separate invitation for a different design.",
        );
      db.prepare(
        "UPDATE projects SET draft=?,title=?,date=?,updated=?,version=version+1 WHERE partner=? AND id=?",
      ).run(
        JSON.stringify(m.draft),
        title(m.draft),
        m.draft.data.date,
        Date.now(),
        partner,
        m.id,
      );
    } else if (m.action === "terms") {
      if (m.collected > m.sale)
        throw new RequestError(
          400,
          "Collected amount cannot exceed the selling price.",
        );
      db.prepare(
        "UPDATE projects SET credit=?,sale=?,collected=?,updated=?,version=version+1 WHERE partner=? AND id=?",
      ).run(m.credit, m.sale, m.collected, Date.now(), partner, m.id);
    } else {
      const order = await run(scope, {
        slug: value.slug,
        action: m.operation,
        activation: m.activation,
        revision: m.revision,
        expectedAmount: m.expectedAmount,
        ...(m.operation === "publish"
          ? { consent: m.consent, snapshot: value.draft }
          : {}),
      });
      scope.verify();
      checkout = order.checkout;
    }
    return { overview: overview(user), project: project(m.id).value, checkout };
  }
  return { request };
}
