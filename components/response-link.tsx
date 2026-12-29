"use client";
import { useState } from "react";
import { Copy, LockKeyhole, ArrowUpRight } from "lucide-react";
import { publicPath } from "@/lib/assets";
import type { Receipt } from "@/lib/delivery";
export function ResponseLink({
  order,
  rotate,
  disabled = false,
}: {
  order: Receipt;
  rotate: () => void;
  disabled?: boolean;
}) {
  const [manual, reveal] = useState(false),
    [copied, set] = useState(false);
  if (!order.responseKey) return null;
  const href = new URL(
    publicPath("/responses/") + "#" + order.responseKey,
    location.origin,
  ).href;
  return (
    <div className="buyerRsvp">
      <strong>
        <LockKeyhole size={16} /> Private RSVP dashboard
      </strong>
      <p>
        {!order.guest
          ? "Your link is ready. Replies start after you publish with RSVP enabled."
          : order.published?.rsvp
            ? "See attendance, party sizes and guest notes."
            : "RSVP is off. Enable it in Style and publish changes to collect replies."}
      </p>
      <a className="btn" href={href} target="_blank" rel="noopener noreferrer">
        View RSVPs <ArrowUpRight size={17} />
      </a>
      <button
        type="button"
        className="link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(href);
            set(true);
          } catch {
            reveal(true);
          }
        }}
      >
        <Copy size={15} />
        {copied ? "Private link copied" : "Copy private RSVP link"}
      </button>
      {manual && (
        <input
          aria-label="Private RSVP link"
          value={href}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      )}
      <small>
        Anyone with this link can view guest responses. Share only with trusted
        hosts.{" "}
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            if (
              window.confirm(
                "Replace the private RSVP link? The old one will stop working. Replies and the guest invitation will stay unchanged.",
              )
            )
              rotate();
          }}
        >
          Replace private link
        </button>
      </small>
    </div>
  );
}
