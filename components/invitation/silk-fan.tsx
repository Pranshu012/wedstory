"use client";
import { useId, useRef, useState, type PointerEvent } from "react";
import { displayDate } from "@/lib/content";

export function SilkFan({ date, hi }: { date: string; hi: boolean }) {
  const [open, setOpen] = useState(false);
  const [spread, setSpread] = useState<number | null>(null);
  const grip = useRef<{
    id: number;
    x: number;
    extent: number;
    moved: boolean;
  } | null>(null);
  const skipClick = useRef(false),
    id = useId();
  const civil = new Date(date + "T00:00:00Z");
  const label = (part: "month" | "weekday") =>
    civil.toLocaleDateString(hi ? "hi-IN" : "en-GB", {
      [part]: "long",
      timeZone: "UTC",
    });
  const p = spread ?? Number(open);
  function track(e: PointerEvent<HTMLButtonElement>) {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    const distance = Math.abs(e.clientX - g.x);
    if (distance > 6) g.moved = true;
    if (g.moved) {
      const amount = Math.min(1, distance / g.extent);
      const next = open ? 1 - amount : amount;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        setSpread(next);
      return amount;
    }
  }
  return (
    <div className="jsFan">
      <button
        type="button"
        aria-pressed={open}
        aria-label={
          open
            ? hi
              ? "पंखा बंद करें"
              : "Fold the fan"
            : hi
              ? "पंखा खोलकर तारीख देखें"
              : "Open the fan for our date"
        }
        data-drag={spread !== null}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          skipClick.current = false;
          grip.current = {
            id: e.pointerId,
            x: e.clientX,
            extent: e.currentTarget.getBoundingClientRect().width * 0.38,
            moved: false,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={track}
        onPointerUp={(e) => {
          const amount = track(e);
          if (grip.current?.id !== e.pointerId) return;
          if (amount !== undefined) {
            skipClick.current = true;
            if (amount > 0.38) setOpen(!open);
          }
          grip.current = null;
          setSpread(null);
        }}
        onLostPointerCapture={(e) => {
          if (grip.current?.id === e.pointerId) {
            grip.current = null;
            setSpread(null);
          }
        }}
        onClick={(e) => {
          if (!skipClick.current || e.detail === 0) setOpen(!open);
          skipClick.current = false;
        }}
      >
        <svg viewBox="0 0 360 229" aria-hidden="true">
          <defs>
            <linearGradient id={id + "silk"}>
              <stop stopColor="#551021" />
              <stop offset=".48" stopColor="#bb3119" />
              <stop offset=".52" stopColor="#912012" />
              <stop offset="1" stopColor="#6e1120" />
            </linearGradient>
            <linearGradient id={id + "gold"}>
              <stop stopColor="#a0520b" />
              <stop offset=".46" stopColor="#ffe598" />
              <stop offset="1" stopColor="#ae571c" />
            </linearGradient>
            <g id={id + "leaf"}>
              <path
                d="M0 0L-5 -45L-14 -163Q0 -178 14 -163L5 -45Z"
                fill={"url(#" + id + "silk)"}
                stroke="#a96623"
                strokeWidth=".65"
              />
              <path
                d="M-13 -160Q0 -151 13 -160L11 -138Q0 -134 -11 -138Z M-4 -32L0 -43L4 -32L2 6H-2Z"
                fill={"url(#" + id + "gold)"}
              />
              <path
                d="M0 -140Q-12 -144 -9 -152Q-5 -152 -3 -149Q-2 -156 0 -157Q3 -155 3 -149Q6 -152 9 -152Q11 -144 0 -140"
                fill="#14483c"
                stroke="#fff0b7"
                strokeWidth="1"
              />
              <path
                d="M0 -143Q-5 -148 0 -153Q5 -148 0 -143M-2 -161L0 -166L2 -161L0 -159ZM0 -44Q-6 -47 0 -54Q6 -47 0 -44"
                fill="#ffdf82"
              />
              <path
                d="M-11 -133Q0 -129 11 -133M-11 -135Q0 -131 11 -135M-4 -40Q0 -52 4 -40M0 -33V-13"
                stroke="#ffc864"
                fill="none"
              />
              <circle cy="-128" r="1.5" fill="#fff0a8" />
            </g>
          </defs>
          <g transform="translate(180 180)">
            <g
              className="jsTassel"
              style={{ transform: "rotate(" + (18 - 27 * p) + "deg)" }}
            >
              <path
                d="M0 0Q-7 18 0 23Q7 18 0 0"
                fill="none"
                stroke="#c08222"
                strokeWidth="2"
              />
              <path d="M-2 22L-7 42Q0 46 7 42L2 22Z" fill="#94192b" />
              <path d="M-3 25H3M-5 39H5M0 27V42" stroke="#f5b64c" />
              <circle cy="20" r="3.5" fill="#b57618" />
            </g>
            {Array.from({ length: 19 }, (_, i) => (
              <use
                key={i}
                href={"#" + id + "leaf"}
                style={{
                  transform: "rotate(" + (i - 9) * (2.9 + p * 6.1) + "deg)",
                }}
              />
            ))}
            <circle r="10" fill={"url(#" + id + "gold)"} stroke="#894e11" />
            <circle r="6" fill="#006150" stroke="#ffedac" strokeWidth="2" />
          </g>
        </svg>
        <span
          aria-hidden
          className="jsGilt"
          style={{ opacity: Math.max(0, (p - 0.62) / 0.38) }}
        >
          <b>{civil.getUTCDate()}</b>
          {label("month")} {civil.getUTCFullYear()}
        </span>
      </button>
      <span aria-live="polite">
        {open
          ? label("weekday") + " · " + displayDate(date, hi)
          : hi
            ? "तारीख देखने के लिए पंखे को छुएँ या खींचें"
            : "Tap or slide the fan for our date"}
      </span>
    </div>
  );
}
