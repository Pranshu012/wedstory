"use client";
import { useState, useRef, useEffect, useId, type RefObject } from "react";
import { publicPath } from "@/lib/assets";
import { displayDate, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { Photo } from "./covers";

type Props = { data: WeddingContent };
function monogram(data: WeddingContent) {
  return [data.partner1, data.partner2]
    .map((p) => Array.from(p.name.trim())[0] || "")
    .join(" & ");
}
// Count only time spent looking at the object. Keep elapsed time on short interruptions.
function useVisibleDelay(
  ref: RefObject<HTMLElement | null>,
  ms: number,
  active: boolean,
  done: () => void,
) {
  const callback = useRef(done);
  useEffect(() => {
    callback.current = done;
  }, [done]);
  useEffect(() => {
    const node = ref.current;
    if (!node || !active) return;
    let visible = false,
      left = ms,
      start = 0,
      timer: number | undefined;
    function sync() {
      if (timer !== undefined) {
        clearTimeout(timer);
        left -= performance.now() - start;
        timer = undefined;
      }
      if (visible && !document.hidden) {
        start = performance.now();
        timer = window.setTimeout(() => callback.current(), Math.max(0, left));
      }
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              visible = entry.intersectionRatio >= 0.45;
              sync();
            },
            { threshold: [0, 0.45] },
          );
    if (observer) observer.observe(node);
    else {
      visible = true;
      sync();
    }
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer?.disconnect();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active, ms, ref]);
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
export function RainPrint({ data }: Props) {
  const [error, setError] = useState(false),
    hi = data.language === "Hindi";
  async function save() {
    try {
      const art = new Image(),
        gem = new Image();
      art.src = publicPath("/art/rain-evening.webp");
      gem.src = publicPath("/art/rain-clasp.webp");
      await Promise.all([art.decode(), gem.decode(), document.fonts.ready]);
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 2280 + Math.max(0, data.events.length - 3) * 290;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#002416";
      ctx.fillRect(0, 0, 1080, canvas.height);
      ctx.drawImage(art, 0, canvas.height - 2280, 1080, 2280);
      ctx.drawImage(gem, 450, 80, 180, 180);
      ctx.textAlign = "center";
      function line(text: string, y: number, size: number, gold = false) {
        ctx.font =
          "600 " + size + "px " + getComputedStyle(document.body).fontFamily;
        ctx.fillStyle = gold ? "#f4c77a" : "#fff3d6";
        ctx.fillText(text, 540, y, 965);
      }
      line(monogram(data), 185, 36, true);
      line(data.partner1.name + " & " + data.partner2.name, 385, 78);
      line(data.timezone, 465, 34, true);
      data.events.forEach((event, i) => {
        const y = 626 + i * 290;
        line(
          displayDate(event.date, hi) + " · " + guestTime(event.time),
          y,
          40,
          true,
        );
        line(event.title, y + 86, 60);
        if (data.rooftops?.venue !== false) {
          line(event.venue, y + 148, 41);
          line(event.address, y + 198, 32);
        }
      });
      const a = document.createElement("a");
      a.download = "wedding-programme.jpg";
      a.href = canvas.toDataURL("image/jpeg", 0.95);
      a.click();
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <button className="rainSave" type="button" onClick={save}>
      {error
        ? hi
          ? "फिर से सहेजें"
          : "Try saving again"
        : hi
          ? "कार्यक्रम की तस्वीर सहेजें"
          : "Save programme as a picture"}
    </button>
  );
}
