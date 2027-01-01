"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/owner";
import { call, useCouple } from "./market";
export function CustomForm() {
  const couple = useCouple();
  const token = useRef("");
  const [busy, setBusy] = useState(false),
    [sent, setSent] = useState(""),
    [error, warn] = useState(false);
  if (sent)
    return (
      <div role="status" className="bfBrief">
        <div className="eyebrow">Request #{sent.slice(0, 8)}</div>
        <h2>
          We’ve received <i>your idea.</i>
        </h2>
        <p>
          Our studio will contact you to discuss the design, timeline and quote.
          Nothing has been charged.
        </p>
        <Link className="link" href="/templates">
          Explore invitations →
        </Link>
      </div>
    );
  return (
    <form
      className="bfBrief"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!api || busy) return;
        const fields = new FormData(e.currentTarget);
        setBusy(true);
        warn(false);
        try {
          token.current ||= crypto.randomUUID();
          const result = await call({
            action: "enquire",
            id: token.current,
            name: String(fields.get("name")).trim(),
            phone: String(fields.get("phone")).replace(/[\s()-]/g, ""),
            date: fields.get("date"),
            idea: String(fields.get("idea")).trim(),
            consent: true,
          });
          if (result.id !== token.current) throw Error();
          setSent(result.id);
        } catch {
          warn(true);
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>
        Tell us your <i>idea</i>
      </h2>
      <p>
        Request a free quote. We’ll agree on the artwork, animation, delivery
        date and price with you before any payment.
      </p>
      <label>
        Your name
        <input
          name="name"
          autoComplete="name"
          required
          pattern=".*\S.*"
          maxLength={35}
          placeholder="Your first name"
        />
      </label>
      <label>
        Phone number
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          pattern="[+]?[0-9 ]{8,21}"
          maxLength={22}
          placeholder="+91 98765 43210"
        />
      </label>
      <label>
        Wedding date (optional)
        <input type="date" name="date" defaultValue={couple?.date} />
      </label>
      <label>
        What would make it yours?
        <textarea
          name="idea"
          minLength={10}
          maxLength={600}
          required
          rows={4}
          placeholder="A place, a tradition, a memory or a scene you’d love your guests to see…"
        />
      </label>
      <label className="bfPermission">
        <input type="checkbox" required />I agree to be contacted about this
        design. The studio keeps my request for up to 90 days.
      </label>
      {error && (
        <p role="alert">
          Check your phone number and idea, then try again. If you’ve sent
          several requests, please try later.
        </p>
      )}
      {api ? (
        <button className="btn" disabled={busy}>
          {busy ? "Sending…" : "Request my quote →"}
        </button>
      ) : (
        <p>
          Enquiries are available on the{" "}
          <a className="link" href="https://invites.beyondfolio.in/custom/">
            live site
          </a>
          .
        </p>
      )}
    </form>
  );
}
