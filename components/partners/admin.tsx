import { useState } from "react";
import type { Overview, Pricing } from "@/lib/partners";
import { getDesign } from "@/lib/catalogue";
import { rupees, type Band } from "@/lib/brand";
export type Act = (command: object, success?: string) => Promise<boolean>;
export function Settings({
  config,
  act,
  band,
}: {
  config: Pricing;
  act: Act;
  band: Band;
}) {
  const [tiers, change] = useState(config.tiers);
  return (
    <form
      className="psPanel psForm"
      onSubmit={(e) => {
        e.preventDefault();
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        void act(
          {
            action: "pricing",
            band,
            pricing: {
              revision: config.revision,
              tiers,
              standard: Number(fields.standard),
              introductory: Number(fields.introductory) || null,
              introductoryEnd: fields.introductoryEnd || null,
              discount: Number(fields.discount),
              discountEnd: fields.discountEnd || null,
            },
          },
          "Rates saved. Existing checkouts keep their quotes.",
        );
      }}
    >
      <h2>{band} pricing & offers</h2>
      <p>
        Changes apply to new checkouts. End dates are inclusive in India. Leave
        dates blank for no expiry.
      </p>
      <h3>Direct customers</h3>
      <div className="psInputs">
        <label>
          Standard rate (₹)
          <input
            required
            type="number"
            min="1"
            name="standard"
            defaultValue={config.standard}
          />
        </label>
        <label>
          Offer price (₹) · optional
          <input
            type="number"
            min="1"
            name="introductory"
            defaultValue={config.introductory ?? ""}
          />
        </label>
        <label>
          Offer ends
          <input
            type="date"
            name="introductoryEnd"
            defaultValue={config.introductoryEnd ?? ""}
          />
        </label>
      </div>
      <h3>Partner volume rates</h3>
      <p>
        Start at one purchase. Raise the threshold and lower the price for each
        new tier.
      </p>
      {tiers.map((t, i) => (
        <div className="psInputs" key={i}>
          {(["from", "price"] as const).map((key) => (
            <label key={key}>
              {key === "from" ? "Starting purchase" : "Price each (₹)"}
              <input
                type="number"
                min="1"
                required
                readOnly={!i && key === "from"}
                value={t[key] || ""}
                onChange={(e) =>
                  change(
                    tiers.map((v, n) =>
                      i === n ? { ...v, [key]: Number(e.target.value) } : v,
                    ),
                  )
                }
              />
            </label>
          ))}
          {i > 0 && (
            <button
              type="button"
              className="link"
              onClick={() => change(tiers.filter((_, n) => n !== i))}
            >
              Remove tier
            </button>
          )}
        </div>
      ))}
      {tiers.length < 12 && (
        <button
          className="link"
          type="button"
          onClick={() =>
            change([
              ...tiers,
              {
                from: tiers.at(-1)!.from + 10,
                price: Math.max(1, tiers.at(-1)!.price - 10),
              },
            ])
          }
        >
          + Add tier
        </button>
      )}
      <div className="psInputs">
        <label>
          Partner discount (%)
          <input
            name="discount"
            min={0}
            max={99}
            required
            type="number"
            defaultValue={config.discount}
          />
        </label>
        <label>
          Discount ends
          <input
            type="date"
            name="discountEnd"
            defaultValue={config.discountEnd ?? ""}
          />
        </label>
      </div>
      <button className="btn">Save pricing</button>
    </form>
  );
}
export function Accounts({ data, act }: { data: Overview; act: Act }) {
  const [search, set] = useState("");
  return (
    <section className="psPanel">
      <h2>Partner accounts</h2>
      <input
        type="search"
        value={search}
        onChange={(e) => set(e.target.value)}
        placeholder="Find by name or email"
        aria-label="Find partner"
      />
      {!data.partners.length && <p>New applications will appear here.</p>}
      {data.partners
        .filter((p) =>
          (p.name + " " + p.email).toLowerCase().includes(search.toLowerCase()),
        )
        .map((p) => (
          <div key={p.id} className="psRow">
            <div>
              <h3>{p.name}</h3>
              <p>
                {p.email} · {p.status}
              </p>
            </div>
            <div>
              {p.monthly} this month · {p.projects} projects
              <p>
                {p.paid} paid · {rupees(p.revenue / 100)} total
              </p>
            </div>
            <button
              className="btn small"
              onClick={() => {
                const suspend = p.status === "approved";
                if (
                  !suspend ||
                  window.confirm(
                    "Suspend " +
                      p.name +
                      " and sign them out? Published guest links will stay available.",
                  )
                )
                  void act(
                    {
                      action: "status",
                      id: p.id,
                      status: suspend ? "suspended" : "approved",
                    },
                    suspend ? "Access suspended." : "Partner approved.",
                  );
              }}
            >
              {p.status === "approved"
                ? "Suspend"
                : p.status === "pending"
                  ? "Approve"
                  : "Reinstate"}
            </button>
          </div>
        ))}
    </section>
  );
}
export function History({
  data,
  page,
  turn,
}: {
  data: Overview;
  page: number;
  turn: (n: number) => void;
}) {
  return (
    <section className="psPanel">
      <h2>Transaction history</h2>
      <p>
        Each line records an order status change. Amounts are the original
        quoted prices.
      </p>
      {!data.transactions.length && <p>No transactions yet.</p>}
      {data.transactions.map((t, i) => (
        <div key={i} className="psRow">
          <div>
            <strong>
              {t.partner
                ? (data.projects.find((p) => p.id === t.project)?.title ??
                  data.partners.find((a) => a.id === t.partner)?.name ??
                  "Partner")
                : "Direct customer"}{" "}
              · {getDesign(t.slug)?.name ?? t.slug}
            </strong>
            <p>
              {new Date(t.at).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}{" "}
              IST
            </p>
            <small>{t.reference}</small>
          </div>
          <div>
            {t.event} · <strong>{rupees(t.amount / 100)}</strong>
          </div>
        </div>
      ))}
      <div className="psActions">
        {page > 0 && (
          <button className="link" onClick={() => turn(page - 1)}>
            Newer
          </button>
        )}
        {data.hasMore && (
          <button className="link" onClick={() => turn(page + 1)}>
            Older
          </button>
        )}
      </div>
    </section>
  );
}

export function UpiApprovals({
  orders,
  act,
}: {
  orders: NonNullable<Overview["pendingUpi"]>;
  act: Act;
}) {
  const [query, search] = useState("");
  return (
    <section className="psPanel psForm">
      <h2>Verify UPI payments ({orders.length})</h2>
      <p>
        Match the credited amount and bank reference in your merchant account
        before approving.
      </p>
      <input
        type="search"
        value={query}
        onChange={(e) => search(e.target.value)}
        aria-label="Find UPI order"
        placeholder="Search by order reference"
      />
      {orders
        .filter((o) => o.reference.includes(query.trim().toLowerCase()))
        .map((o) => (
          <form
            key={o.reference}
            className="psPanel psForm"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              void act(
                {
                  action: "confirmUpi",
                  reference: o.reference,
                  amount: o.amount,
                  utr: form.get("utr"),
                },
                "Payment verified. The buyer can publish.",
              );
            }}
          >
            <strong>
              {getDesign(o.slug)?.name} · {rupees(o.amount / 100)}
            </strong>
            <code style={{ overflowWrap: "anywhere" }}>{o.reference}</code>
            <label>
              Bank reference
              <input
                required
                inputMode="numeric"
                pattern="[0-9]{12}"
                name="utr"
                placeholder="12 digits"
              />
            </label>
            <label>
              <input type="checkbox" required /> I verified this credit in the
              bank account
            </label>
            <button className="btn">Approve payment</button>
          </form>
        ))}
    </section>
  );
}

export function Activations({
  codeCheckout,
  orders,
  act,
}: {
  codeCheckout?: boolean;
  orders: NonNullable<Overview["activations"]>;
  act: Act;
}) {
  const [query, search] = useState("");
  const [lastCopied, copied] = useState("");
  const [channel, choose] = useState("All");
  const filtered = orders.filter(
    (o) =>
      (channel === "All" || (o.partner ? "Wholesale" : "Retail") === channel) &&
      [o.name, o.reference, o.contact, getDesign(o.slug)?.name]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="psPanel psForm bfQueue">
      <div className="psTitle">
        <h2>Offline activations ({orders.length})</h2>
        <button className="link" onClick={() => void act({ action: "view" })}>
          Refresh orders
        </button>
      </div>
      <p>
        {codeCheckout
          ? "Match the WhatsApp order with the actual bank credit. Send the code only to the buyer."
          : "Verify the full amount before activating the order."}{" "}
        Activation lets the buyer publish when ready.
      </p>
      {orders.length > 0 && (
        <div className="psInputs">
          <label>
            Find an order
            <input
              type="search"
              placeholder="Name, contact or reference"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <label>
            Channel
            <select value={channel} onChange={(e) => choose(e.target.value)}>
              {["All", "Retail", "Wholesale"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      {!filtered.length && (
        <p>
          {orders.length
            ? "No matching orders."
            : "No payments awaiting confirmation."}
        </p>
      )}
      {filtered.map((o) => (
        <article key={o.reference}>
          <div className="psKicker">
            {o.partner ? "Wholesale" : "Retail"} ·{" "}
            {new Date(o.created).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}{" "}
            IST
          </div>
          <h3>
            {o.name} · {rupees(o.amount / 100)}
          </h3>
          <a
            className="link"
            href={(o.partner ? "mailto:" : "tel:") + o.contact}
          >
            {o.contact}
          </a>
          <span>{getDesign(o.slug)?.name}</span>
          <code>{o.reference}</code>
          {o.activation ? (
            <div className="psForm">
              <strong>Verified · awaiting redemption</strong>
              <code>{o.activation}</code>
              <button
                className="link"
                onClick={async () => {
                  const message =
                    "BeyondFolio · Order " +
                    o.reference +
                    "\nYour activation code is " +
                    o.activation +
                    ". Enter it in the original checkout, then review and publish your invitation.";
                  try {
                    await navigator.clipboard.writeText(message);
                    copied(o.reference);
                  } catch {
                    window.prompt("Copy this reply", message);
                  }
                }}
              >
                {lastCopied === o.reference
                  ? "Reply copied"
                  : "Copy WhatsApp reply"}
              </button>
            </div>
          ) : !codeCheckout ? (
            <form
              className="psForm"
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  !confirm(
                    "Activate " +
                      o.name +
                      "’s " +
                      (o.partner ? "wholesale" : "retail") +
                      " order for " +
                      rupees(o.amount / 100) +
                      "? This records the payment as received.",
                  )
                )
                  return;
                void act(
                  {
                    action: "activateOffline",
                    reference: o.reference,
                    amount: o.amount,
                    received: true,
                  },
                  "Payment recorded. " + o.name + " can now publish.",
                );
              }}
            >
              <label className="psConsent bfConfirm">
                <input type="checkbox" required />I received{" "}
                {rupees(o.amount / 100)} offline for this order.
              </label>
              <button className="btn" type="submit">
                Confirm receipt &amp; activate
              </button>
            </form>
          ) : (
            <form
              className="psForm"
              onSubmit={(e) => {
                e.preventDefault();
                const utr = new FormData(e.currentTarget).get("utr");
                void act(
                  {
                    action: "issueActivation",
                    reference: o.reference,
                    amount: o.amount,
                    received: true,
                    utr,
                  },
                  "Code ready. Copy the reply into the buyer’s WhatsApp chat.",
                );
              }}
            >
              <label>
                Bank reference
                <input
                  name="utr"
                  required
                  pattern="[0-9]{12}"
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="12 digits from bank statement"
                />
              </label>
              <label className="psConsent bfConfirm">
                <input type="checkbox" required />I verified the credit of{" "}
                {rupees(o.amount / 100)} in my account.
              </label>
              <button className="btn" type="submit">
                Issue activation code
              </button>
            </form>
          )}
        </article>
      ))}
    </section>
  );
}
