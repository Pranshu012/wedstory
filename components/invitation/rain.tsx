"use client";
import { useState, useRef, useEffect, useId } from "react";
import { publicPath } from "@/lib/assets";
import { displayDate, type WeddingContent } from "@/lib/content";

import { useVisibleDelay } from "./use-visible-delay";
import { Photo } from "./covers";

type Props = { data: WeddingContent };
export function monogram(data: WeddingContent) {
  return [data.partner1, data.partner2]
    .map((p) => Array.from(p.name.trim())[0] || "")
    .join(" & ");
}
const cuts = [
  "M200 384 C133 296 276 172 211 -2 H-2 V368 C66 314 124 442 200 384Z",
  "M200 384 C133 296 276 172 211 -2 H402 V400 C334 454 276 326 200 384Z",
  "M200 384 C267 472 126 650 188 846 H402 V400 C334 454 276 326 200 384Z",
  "M200 384 C267 472 126 650 188 846 H-2 V368 C66 314 124 442 200 384Z",
];
export function RainGate({
  data,
  opening,
  enter,
  finish,
  details,
}: {
  opening: boolean;
  enter: () => void;
  finish: () => void;
  details?: () => void;
} & Props) {
  const ref = useRef<HTMLDivElement>(null),
    uid = useId().replace(/[^a-z0-9]/gi, ""),
    hi = data.language === "Hindi";
  const [ratio, setRatio] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.height) setRatio(contentRect.width / contentRect.height);
    });
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);
  // Choose the composition by invitation viewport (including embedded previews).
  // Crop only the outer leaf tips. Keep the clasp registered to the four cuts.
  const wide = ratio >= 1.32;
  const [art, aspect] = wide
    ? (["wide", 1672 / 941] as const)
    : ratio >= 0.68
      ? (["square", 1] as const)
      : (["cover", 863 / 1823] as const);
  const sw = 400 * Math.min(1.22, Math.max(1, aspect / (ratio || aspect)));
  const sh = 844 * Math.min(1.22, Math.max(1, ratio / aspect));
  useVisibleDelay(ref, 15000, !opening, enter);
  useEffect(() => {
    if (opening) {
      const id = setTimeout(finish, 1750);
      return () => clearTimeout(id);
    }
  }, [opening, finish]);
  return (
    <div
      ref={ref}
      className="rainGate"
      data-opening={opening}
      onKeyDown={(e) => {
        if (e.key === "Escape") finish();
      }}
    >
      <button
        type="button"
        className="rainOpen"
        aria-label={hi ? "खोलने के लिए छुएँ" : "Tap to Open"}
        onClick={() => {
          if (!opening) enter();
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 400 844"
          preserveAspectRatio="none"
        >
          {cuts.map((d, i) => {
            const path = wide
              ? d
                  .replace("-2 V368 C66 314 124 442", "-2 V75 C145 60 116 415")
                  .replace(
                    "402 V400 C334 454 276 326",
                    "402 V203 C284 197 325 360",
                  )
              : d;
            return (
              <g className={"rainLeaf leaf" + i} key={i}>
                <clipPath id={uid + i}>
                  <path d={path} />
                </clipPath>
                <path d={path} fill="#00261e" />
                {ratio > 0 && (
                  <image
                    href={publicPath("/art/rain-" + art + ".webp")}
                    x={(400 - sw) / 2}
                    y={(844 - sh) / 2}
                    width={sw}
                    height={sh}
                    preserveAspectRatio="none"
                    clipPath={"url(#" + uid + i + ")"}
                  />
                )}
                <path
                  d={path}
                  fill="none"
                  stroke="#dfb36b"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  className="rainInlay"
                  d={path}
                  pathLength="1"
                  fill="none"
                  stroke="#fff6be"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </svg>
        <span className="rainLock">
          <span className="rainGem">
            <Photo priority src="/art/rain-clasp.webp" alt="" />
            <b>{monogram(data)}</b>
          </span>
        </span>
        <span className="rainAddress">
          {hi ? "स्नेह निमंत्रण" : "A wedding invitation"}
        </span>
        <span className="rainHint">{hi ? "खोलने के लिए छुएँ" : "Tap to open"}</span>
      </button>
      {details && (
        <button type="button" className="rainDirect" onClick={details}>
          {hi ? "विवाह का विवरण" : "Wedding details"} ↓
        </button>
      )}
    </div>
  );
}
export function RainDate({ data, active }: Props & { active: boolean }) {
  const [shown, show] = useState(false),
    ref = useRef<HTMLButtonElement>(null),
    hi = data.language === "Hindi";
  useVisibleDelay(ref, 10000, active && !shown, () => show(true));
  return (
    <button
      ref={ref}
      type="button"
      className="rainDate"
      aria-expanded={shown}
      data-shown={shown}
      onClick={() => show(true)}
    >
      <span className="rainDial">
        <strong>{displayDate(data.date, hi)}</strong>
        <span className="rainGem" aria-hidden>
          <Photo src="/art/rain-clasp.webp" alt="" />
          <b>{monogram(data)}</b>
        </span>
      </span>
      <span aria-live="polite">
        {shown
          ? hi
            ? "विवाह की तारीख"
            : "Our wedding day"
          : hi
            ? "तारीख देखने के लिए लॉकेट खोलें"
            : "Open the locket for our date"}
      </span>
    </button>
  );
}
