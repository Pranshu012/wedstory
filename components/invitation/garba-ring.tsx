"use client";
import { RotateCw } from "lucide-react";
import { displayDate } from "@/lib/content";
import { Photo } from "./covers";
import { usePullReveal } from "./use-pull-reveal";

export function GarbaRing({ date, hi }: { date: string; hi: boolean }) {
  const { open, progress, direction, controls } = usePullReveal("turn");
  const civil = new Date(date + "T00:00:00Z");
  const part = (key: "month" | "weekday") =>
    civil.toLocaleDateString(hi ? "hi-IN" : "en-GB", {
      timeZone: "UTC",
      [key]: "long",
    });
  const hint = hi
    ? "तारीख देखने के लिए गरबा घुमाएँ या छुएँ"
    : "Spin the dancers or tap for our date";
  return (
    <div className="gaRing">
      <button
        type="button"
        {...controls}
        aria-pressed={open}
        aria-label={
          open ? (hi ? "फिर से घुमाएँ" : "Reset the garba circle") : hint
        }
      >
        <span
          aria-hidden
          className="gaWheel"
          style={{ transform: "rotate(" + direction * progress * 90 + "deg)" }}
        >
          <Photo src="/art/garba-ring.webp" alt="" />
          <svg viewBox="0 0 100 100" aria-hidden>
            {Array.from({ length: 16 }, (_, i) => (
              <g key={i} transform={"rotate(" + 22.5 * i + " 50 50)"}>
                <path
                  className="gaFlash"
                  fill="#fffdee"
                  style={{ animationDelay: 0.12 + i * 0.055 + "s" }}
                  d="M50 -1Q50 3 54 3Q50 3 50 7Q50 3 46 3Q50 3 50 -1Z"
                />
              </g>
            ))}
          </svg>
        </span>
        <span aria-hidden className="gaMirror">
          <span
            style={{
              transform: "scaleX(" + Math.max(0, 1 - 2 * progress) + ")",
            }}
          >
            <RotateCw size={31} strokeWidth={1.4} />
            {hi ? "घुमाएँ" : "Spin"}
          </span>
          <span
            style={{
              transform: "scaleX(" + Math.max(0, 2 * progress - 1) + ")",
            }}
          >
            <b>{civil.getUTCDate()}</b>
            {part("month")}
            <small>{civil.getUTCFullYear()}</small>
          </span>
        </span>
      </button>
      <span aria-live="polite">
        {open ? part("weekday") + " · " + displayDate(date, hi) : hint}
      </span>
    </div>
  );
}
