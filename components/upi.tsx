"use client";
import { useState, useEffect } from "react";
import type { Receipt } from "@/lib/delivery";
import Image from "next/image";
import { rupees, studioUpi } from "@/lib/brand";

export function UpiPanel({
  order,
  template,
  wholesale,
}: {
  order?: Receipt;
  template?: string;
  wholesale?: boolean;
}) {
  const [utr, setUtr] = useState("");
  const offline = order?.mode === "offline";
  const ready = /^\d{12}$/.test(utr);
  const payee = order?.upi;
  const reference = order?.reference;
  const address = payee?.address ?? "beyondfolio@invalid";
  const [qr, setQr] = useState({ text: "", src: "" });
  const [message, say] = useState("");
  const text =
    payee && reference
      ? "upi://pay?" +
        new URLSearchParams({
          pa: address,
          pn: payee.name,
          ...(address === studioUpi.address ? { aid: studioUpi.aid } : {}),
          am: (order.amount / 100).toFixed(2),
          cu: "INR",
          tr: reference.replaceAll("-", ""),
          tn: "BeyondFolio " + reference.slice(0, 8),
        })
          .toString()
          .replaceAll("+", "%20")
      : "BeyondFolio demo only. No payment can be made.";
  useEffect(() => {
    let current = true;
    import("qrcode")
      .then((q) =>
        q.toDataURL(text, {
          width: 440,
          margin: 4,
          color: { dark: "#351422" },
        }),
      )
      .then((src) => {
        if (current) setQr({ text, src });
      })
      .catch(() => {
        if (current) say("QR unavailable. Use the UPI ID below.");
      });
    return () => {
      current = false;
    };
  }, [text]);
  return (
    <div className="upiBox">
      <strong>
        {payee
          ? "1 · Pay " + rupees(order.amount / 100) + " by UPI"
          : "UPI checkout preview"}
      </strong>
      <p>
        {payee
          ? "Scan in your UPI app and check the recipient and amount."
          : "Sample QR and UPI ID · No money will be transferred."}
      </p>
      <div className="upiPaper">
        {qr.text === text && (
          <Image
            unoptimized
            src={qr.src}
            width={184}
            height={184}
            alt={payee ? "UPI payment QR" : "Demo UPI QR"}
          />
        )}
      </div>
      <b>{payee?.name ?? "BeyondFolio"}</b>
      <code>{address}</code>
      {payee && reference && (
        <>
          <a className="link" href={text}>
            Open UPI app
          </a>
          <button
            type="button"
            className="link"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(address);
                say("UPI ID copied");
              } catch {
                say("Select and copy the ID above.");
              }
            }}
          >
            Copy UPI ID
          </button>
          <p>
            Order <code>{reference}</code>
          </p>
          {offline ? (
            <>
              <label>
                2 · Your UPI transaction reference
                <input
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="12 digits from payment receipt"
                  value={utr}
                  onChange={(e) =>
                    setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))
                  }
                />
              </label>
              <small>
                Already paid? Don’t pay again. Send the order, design, amount
                and reference to the studio. We’ll check the credit before
                replying with your code.
              </small>
              <a
                className="btn"
                aria-disabled={!ready}
                href={
                  ready
                    ? "https://wa.me/" +
                      payee.phone +
                      "?text=" +
                      encodeURIComponent(
                        [
                          "Hello BeyondFolio, please verify my payment and send my activation code.",
                          (wholesale ? "Partner" : "Retail") + " · " + template,
                          "Order " + reference,
                          "Amount " + rupees(order.amount / 100),
                          "UPI reference " + utr,
                        ].join("\n"),
                      )
                    : undefined
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                Request code on WhatsApp
              </a>
            </>
          ) : (
            <>
              <p>
                After paying, send the order and your 12-digit UPI reference on
                WhatsApp. Return here to check approval.
              </p>
              <a
                className="btn"
                target="_blank"
                rel="noopener noreferrer"
                href={
                  "https://wa.me/" +
                  payee.phone +
                  "?text=" +
                  encodeURIComponent(
                    "BeyondFolio order " +
                      reference +
                      " · " +
                      rupees(order.amount / 100) +
                      " · UPI reference ",
                  )
                }
              >
                Send payment details
              </a>
            </>
          )}
        </>
      )}
      {!payee && (
        <details>
          <summary>Preview the WhatsApp message</summary>
          <p>BeyondFolio order DEMO · UPI reference 123456789012</p>
          <p>The studio checks the credit before you can publish.</p>
        </details>
      )}
      <span role="status">{message}</span>
    </div>
  );
}
