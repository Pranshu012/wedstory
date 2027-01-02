import { OfflineOrder } from "../offline";
import { UpiPanel } from "../upi";
import { useState } from "react";
import { getDesign } from "@/lib/catalogue";
import { rupees } from "@/lib/brand";
import { publishedUrl } from "@/lib/owner";
import type { Project } from "@/lib/partners";
import { ResponseLink } from "../response-link";
import { SharePanel } from "../finish";
import Image from "../site-image";
import type { Act } from "./admin";

export function Order({
  project: p,
  act,
  onEdit,
  onPreview,
  customer,
}: {
  project: Project;
  act: Act;
  onEdit: () => void;
  onPreview: () => void;
  customer: string;
}) {
  const design = getDesign(p.slug)!;
  const order = p.order;
  const paid = !!order.guest || order.state === "paid";
  const [dirty, setDirty] = useState(false);
  const [consent, approve] = useState(false);
  function execute(operation: string, activation?: string) {
    return act(
      {
        action: "order",
        operation,
        activation,
        id: p.id,
        version: p.version,
        revision: order.revision,
        expectedAmount: order.amount,
        ...(operation === "publish" ? { consent: true } : {}),
      },
      operation === "rotateResponses"
        ? "Private RSVP link replaced."
        : operation === "publish"
          ? "Guest version published."
          : operation === "withdraw"
            ? "Guest link disabled."
            : "Order refreshed.",
    ).then((ok) => {
      if (ok) approve(false);
    });
  }
  const published = order.published;
  return (
    <>
      <div className="psRow psLead">
        <Image
          width={118}
          height={95}
          src={design.listing?.image ?? design.thumbnail}
          alt=""
        />
        <div>
          <div className="psKicker">
            {customer} · {p.state === "new" ? "draft" : p.state}
          </div>
          <h2>{p.title}</h2>
          <p>
            {design.name} · {p.date}
          </p>
        </div>
        <div className="psActions">
          <button className="link" disabled={dirty} onClick={onEdit}>
            Edit invitation
          </button>
          <button className="btn small" disabled={dirty} onClick={onPreview}>
            Guest preview
          </button>
        </div>
      </div>
      {paid && (
        <ResponseLink
          key={order.responseKey}
          order={order}
          disabled={dirty}
          rotate={() => void execute("rotateResponses")}
        />
      )}
      <div className="psSplit">
        <form
          className="psPanel psForm"
          onChange={() => {
            setDirty(true);
            approve(false);
          }}
          onSubmit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            void act(
              {
                action: "terms",
                id: p.id,
                version: p.version,
                sale: Number(f.sale),
                collected: Number(f.collected),
                credit: f.credit,
              },
              "Private order details saved.",
            ).then((ok) => {
              if (ok) setDirty(false);
            });
          }}
        >
          <h3>Client payment</h3>
          <p>
            Collect directly from your client and record the total received.
            Only you see these figures.
          </p>
          <div className="psInputs">
            <label>
              Selling price (₹)
              <input
                name="sale"
                type="number"
                required
                min="0"
                defaultValue={p.sale}
              />
            </label>
            <label>
              Received (₹)
              <input
                name="collected"
                type="number"
                required
                min="0"
                defaultValue={p.collected}
              />
            </label>
          </div>
          <p>Balance due · {rupees(p.sale - p.collected)}</p>
          {p.collections.length > 0 && (
            <details>
              <summary>Payment records ({p.collections.length})</summary>
              {p.collections.map((c, i) => (
                <p key={i}>
                  {new Date(c.at).toLocaleDateString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}{" "}
                  · {c.delta < 0 ? "Adjustment " : "Received "}
                  {rupees(c.delta)}
                </p>
              ))}
            </details>
          )}
          <label>
            Guest-facing studio credit (optional)
            <input
              maxLength={64}
              name="credit"
              defaultValue={p.credit}
              placeholder="e.g. By Marigold Studio"
            />
          </label>
          <p>
            Leave blank for an unbranded invitation. Changes reach guests only
            after publication.
          </p>
          <button className="link" disabled={!dirty}>
            Save order details
          </button>
        </form>
        <section className="psPanel psForm">
          <h3>{paid ? "Guest website" : "Partner checkout"}</h3>
          <p>
            {paid ? "Purchase price" : "One invitation"} ·{" "}
            <strong>{rupees(order.amount / 100)}</strong> · {order.state}
          </p>
          {order.reference && (order.mode !== "offline" || paid) && (
            <small>Order {order.reference}</small>
          )}
          {dirty && <p>Save your order details before continuing.</p>}
          {order.state === "refunded" ? (
            <p>
              This order was refunded. Create a new invitation to purchase
              again.
            </p>
          ) : paid ? (
            <>
              <p>
                Preview the guest copy before publishing. Anyone with its link
                can view the included details.{" "}
                {p.draft.data.enabled.rsvp
                  ? "Responses go to the private RSVP dashboard."
                  : "RSVP is off for this draft."}
              </p>
              <label className="psConsent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => approve(e.target.checked)}
                />{" "}
                I have the client’s approval and permission to publish the
                details, contacts, photos, music and studio credit shown.
              </label>
              <button
                className="btn"
                disabled={!consent || dirty}
                onClick={() => void execute("publish")}
              >
                {order.guest ? "Publish changes" : "Publish invitation"}
              </button>
              {order.guest && (
                <button
                  className="link"
                  disabled={dirty}
                  onClick={() => {
                    if (
                      confirm(
                        "Disable the current link and QR code? Republishing will create a new address.",
                      )
                    )
                      void execute("withdraw");
                  }}
                >
                  Disable guest link
                </button>
              )}
            </>
          ) : (
            <>
              <p>
                One purchase covers this invitation and future edits. Payment
                alone keeps the invitation private.
              </p>
              {order.checkoutPaused ? (
                <p>Payments are currently disabled. Your draft is saved.</p>
              ) : order.mode === "offline" ? (
                <OfflineOrder
                  wholesale
                  template={design.name}
                  redeem={(code) => void execute("redeem", code)}
                  order={order}
                  busy={dirty}
                  submit={() => void execute("checkout")}
                  refresh={() => void execute("status")}
                />
              ) : order.mode === "manual" && order.state === "pending" ? (
                <UpiPanel order={order} />
              ) : (
                <button
                  className="btn"
                  disabled={dirty}
                  onClick={() =>
                    void execute(
                      order.mode === "sandbox" && order.state === "pending"
                        ? "simulate"
                        : "checkout",
                    )
                  }
                >
                  {order.mode === "sandbox"
                    ? order.state === "pending"
                      ? "Simulate payment"
                      : "Start test checkout"
                    : order.state === "pending"
                      ? "Resume payment"
                      : "Buy for " + rupees(order.amount / 100)}
                </button>
              )}
            </>
          )}
          {(order.mode !== "offline" || paid) && (
            <button
              className="link"
              disabled={dirty}
              onClick={() => void execute("status")}
            >
              Refresh payment status
            </button>
          )}
        </section>
      </div>
      {order.guest && published && (
        <section className="psPanel">
          <h3>Share the published version</h3>
          <SharePanel
            key={order.revision}
            example={false}
            url={publishedUrl(order.guest, design.slug)}
            data={{
              ...p.draft.data,
              partner1: { name: published.first },
              partner2: { name: published.second },
              date: published.date,
            }}
          />
        </section>
      )}
    </>
  );
}
