import { UpiPanel } from "./upi";
import { useState } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import type { Receipt, Command } from "@/lib/delivery";
import { rupees } from "@/lib/brand";

export function OfflineOrder({
  order,
  wholesale = false,
  template,
  redeem,
  busy,
  submit,
  refresh,
}: {
  order: Receipt;
  wholesale?: boolean;
  template: string;
  redeem: (code: string) => void;
  busy: boolean;
  submit: (buyer?: Command["buyer"]) => void;
  refresh: () => void;
}) {
  const [notice, say] = useState("");
  const amount = rupees(order.amount / 100);
  if (
    order.state === "pending" &&
    order.reference &&
    (order.upi || order.codeIssued)
  ) {
    return (
      <div className="bfOffline">
        {order.codeIssued ? (
          <p role="status">
            Payment verified for {amount}. Please don’t pay again. Enter the
            code sent by the studio for order <code>{order.reference}</code>.
          </p>
        ) : (
          <UpiPanel order={order} template={template} wholesale={wholesale} />
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            redeem(
              String(new FormData(e.currentTarget).get("activation"))
                .trim()
                .toUpperCase(),
            );
          }}
        >
          <label>
            3 · Enter the code from WhatsApp
            <input
              required
              name="activation"
              autoComplete="one-time-code"
              pattern="[0-9A-Fa-f]{12}"
              maxLength={12}
              placeholder="12-character activation code"
            />
          </label>
          <button className="btn" disabled={busy}>
            Activate invitation
          </button>
        </form>
        <small>
          Use this same browser. Activation unlocks publishing. Your guest QR is
          created when you publish.
        </small>
        <button
          type="button"
          disabled={busy}
          className="link"
          onClick={refresh}
        >
          Check activation
        </button>
      </div>
    );
  }
  if (order.state === "pending")
    return (
      <div className="bfOffline" aria-live="polite">
        <div className="bfStage">
          <CheckCircle2 size={18} /> Request received
        </div>
        <p>
          {wholesale
            ? "Settle the wholesale amount directly with the studio. Your client’s payment stays separate."
            : "We’ll contact you on the number you provided to arrange offline payment."}{" "}
          Quote this reference when you pay.
        </p>
        <code>{order.reference}</code>
        <button
          type="button"
          className="link"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(order.reference!);
              say("Reference copied");
            } catch {
              say("Select and copy the reference above.");
            }
          }}
        >
          <Copy size={16} />
          {notice || "Copy reference"}
        </button>
        <p>
          Once the studio confirms receipt of {amount}, you can review and
          publish.{" "}
          {wholesale
            ? "Reopen this order in Invitations."
            : "Return to My Projects on this browser and choose Review & share."}
        </p>
        <button type="button" className="btn" disabled={busy} onClick={refresh}>
          Check activation
        </button>
      </div>
    );
  return (
    <form
      className="bfOffline"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        submit(
          wholesale
            ? undefined
            : {
                name: String(fd.get("name")).trim(),
                phone: String(fd.get("phone")).replace(/[\s()-]/g, ""),
              },
        );
      }}
    >
      <div className="bfStage">
        {wholesale ? "Wholesale" : "Retail"} · Payment details
      </div>
      <p>
        {wholesale
          ? "Request activation at your partner rate. Pay the studio directly, separately from your client’s bill."
          : "Enter your details to reserve your price and see payment instructions. Your name and number are private and won’t appear on the invitation."}
      </p>
      {!wholesale && (
        <>
          <label>
            Your name
            <input
              name="name"
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
            />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              maxLength={22}
              placeholder="+91 98765 43210"
              pattern="[+]?[0-9 ]{8,21}"
              title="Enter 8 to 15 digits, with optional country code and spaces."
            />
          </label>
        </>
      )}
      <button type="submit" className="btn" disabled={busy}>
        Continue to payment · {amount}
      </button>
      <small>This step won’t charge you. You choose when to publish.</small>
    </form>
  );
}
