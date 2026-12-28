"use client";

import { useId, useState } from "react";
import { displayDate } from "@/lib/content";

// A pressed flower opens around the date, never over the invocation.
export function Marigold({ date, hi }: { date: string; hi: boolean }) {
  const [open, set] = useState(false),
    id = useId();
  const d = new Date(date + "T00:00:00Z");
  const day = d.toLocaleDateString(hi ? "hi-IN" : "en-GB", {
    weekday: "long",
    timeZone: "UTC",
  });
  const month = d.toLocaleDateString(hi ? "hi-IN" : "en-GB", {
    month: "long",
    timeZone: "UTC",
  });
  return (
    <div className="ivBloom">
      <button
        type="button"
        aria-pressed={open}
        aria-label={
          hi ? "फूल में विवाह की तारीख देखें" : "Open the marigold to reveal the date"
        }
        onClick={() => set(!open)}
      >
        <svg viewBox="0 0 320 206" aria-hidden>
          <defs>
            <linearGradient id={id} x2="0" y2="1">
              <stop stopColor="#ffcf52" />
              <stop offset=".44" stopColor="#ed7514" />
              <stop offset="1" stopColor="#9e3008" />
            </linearGradient>
          </defs>
          {[false, true].map((side) => (
            <g
              key={String(side)}
              transform={side ? "translate(320) scale(-1 1)" : undefined}
              stroke="#c8974a"
              fill="#386444"
            >
              <path
                fill="none"
                d="M125 117Q28 156 13 65M65 124Q34 118 33 150M55 112Q64 99 54 80"
              />
              <path d="M17 81Q-2 58 21 41Q15 55 17 81M23 94Q18 79 38 65Q36 85 23 94M40 112Q16 115 9 93Q23 103 40 112M53 116Q41 86 52 72Q65 88 53 116M55 125Q29 118 24 150Q36 131 55 125M78 130Q57 151 36 148Q53 126 78 130" />
              <circle fill="#eeb134" cx="33" cy="60" r="3" />
            </g>
          ))}
          <g transform="translate(160 103)">
            <g className="ivPetals">
              {Array.from({ length: 24 }, (_, i) => (
                <g key={i} transform={`rotate(${i * 15})`}>
                  <g
                    className="ivPetal"
                    style={{ transitionDelay: (i % 6) * 32 + "ms" }}
                  >
                    <path
                      d="M0 0Q-25 -36 -11 -44Q-4 -60 1 -49Q18 -59 14 -37Q18 -17 0 0"
                      fill={`url(#${id})`}
                      stroke="#ffcd64"
                      strokeWidth=".9"
                    />
                    <path
                      d="M0 -5Q-8 -24 -6 -40M0 -10Q7 -34 6 -45"
                      stroke="#ffba38"
                      fill="none"
                      strokeWidth=".7"
                    />
                  </g>
                </g>
              ))}
            </g>
            <circle
              className="ivCoin"
              r="63"
              fill="#fff0c4"
              stroke="#c17a2e"
              strokeWidth="3"
            />
            <circle
              className="ivCoin"
              r="57"
              fill="none"
              stroke="#b8651f"
              strokeDasharray="2 3"
            />
            <path
              className="ivBud"
              d="M0 -15Q2 -2 15 0Q2 2 0 15Q-2 2 -15 0Q-2 -2 0 -15"
              fill="#86310d"
            />
          </g>
        </svg>
        <span className="ivEngraving" aria-hidden>
          <b>{d.getUTCDate()}</b>
          {month}
          <small>{d.getUTCFullYear()}</small>
        </span>
      </button>
      <span aria-live="polite">
        {open
          ? day + " · " + displayDate(date, hi)
          : hi
            ? "फूल छूकर तारीख देखें"
            : "Tap the marigold for our date"}
      </span>
    </div>
  );
}
