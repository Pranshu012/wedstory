"use client";
import { useState, useEffect } from "react";
import type { Receipt } from "@/lib/delivery";
import Image from "next/image";
import { rupees } from "@/lib/brand";

export function UpiPanel({ order }: { order?: Receipt }) {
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
      <strong>{payee ? "Pay by UPI" : "UPI checkout preview"}</strong>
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
