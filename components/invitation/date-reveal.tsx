"use client";

import {
  useId,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { ChapelBell } from "./chapel-bell";
import { GarbaRing } from "./garba-ring";
import { PeacockDoors } from "./peacock-doors";
import { SilkFan } from "./silk-fan";
import { Marigold } from "./marigold";
import { publicPath } from "@/lib/assets";
import { displayDate } from "@/lib/content";

const gestures = {
  river: ["Slide the boat right", "नाव को पार ले जाएँ"],
  register: ["Turn the key", "चाबी घुमाएँ"],
  windowSeat: ["Peel the ticket left", "टिकट को बाईं ओर खींचें"],
  tide: ["Hold the shell", "सीप को दबाकर रखें"],
};
type Gesture = keyof typeof gestures;
export type Setting =
  Gesture | "rooftops" | "ivory" | "jasmine" | "baraat" | "garba" | "bells";

function Crossing({ date, day }: { date: string; day: string }) {
  return (
    <>
      <svg viewBox="0 0 320 132" aria-hidden="true">
        <path
          fill="#063d40"
          d="M0 68Q80 36 172 55T320 44V119Q210 141 120 121T0 128Z"
        />
        <g stroke="#fcd58c" fill="none" strokeWidth=".8">
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              opacity={i % 2 ? 0.24 : 0.55}
              strokeDasharray={i % 2 ? "1 3" : undefined}
              d={`M0 ${62 + i * 8}q66 -26 157 -5t163 -10`}
            />
          ))}
        </g>
        <circle cx="260" cy="38" r="24" fill="#d88a39" />
        <circle
          cx="260"
          cy="38"
          r="28"
          stroke="#bd782f"
          strokeWidth="2"
          strokeDasharray="1 3"
          fill="none"
        />
        <path
          d="M234 52h52m-47 4h40m-32 4h28m-25 4h12"
          stroke="#ffe0a2"
          strokeWidth="2"
        />
        <path
          d="M115 27q9 -3 14 5q1 -6 10 -7m8 -9q8 -1 11 4q3 -6 9 -6M182 35q6 -2 10 3q1 -5 7 -6"
          fill="none"
          stroke="#713810"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
        <path
          d="M0 74q85 -30 167 -3t153 -7"
          fill="none"
          stroke="#f3bf6b"
          opacity=".6"
          strokeDasharray="2 5"
          strokeWidth="2"
        />
      </svg>
      <span className="drWake" aria-hidden="true">
        <small>{day}</small>
        {date}
      </span>
      <svg className="drBoat" viewBox="0 0 104 76" aria-hidden="true">
        <path d="M3 60l49 12 49 -12" fill="#f1b25b" opacity=".19" />
        <path
          d="M6 62h92m-83 4h59m-45 4h60"
          stroke="#ffe0a0"
          strokeLinecap="round"
        />
        <path
          d="M2 25L52 42L102 25 81 57H22Z"
          fill="#b65b29"
          stroke="#ffd891"
        />
        <path d="M23 47L50 3 80 47" fill="#fff2c1" stroke="#f2bb73" />
        <path d="M50 3L54 49 80 47Z" fill="#dd943c" />
        <path d="M2 25L81 57H22Z" fill="#ffcb70" />
        <path d="M102 25L22 57H81Z" fill="#fff2c7" />
        <path
          d="M12 35l31 12m50 -11l-44 17"
          strokeDasharray="1 3"
          strokeWidth="2"
          stroke="#aa4b24"
        />
      </svg>
    </>
  );
}

function Casket({ date, day }: { date: string; day: string }) {
  const id = useId();
  return (
    <>
      <span aria-hidden="true" className="drLining">
        <small>{day}</small>
        {date}
      </span>
      {[-1, 1].map((side) => (
        <span key={side} className="drSilk" aria-hidden="true">
          <svg viewBox="0 0 160 128">
            <path
              d="M6 6h148v116H6zM10 10h140v108H10z"
              fill="none"
              stroke="#efbd77"
              strokeWidth=".8"
            />
            {Array.from({ length: 5 }, (_, row) =>
              Array.from({ length: 6 }, (_, col) => (
                <g
                  key={col}
                  transform={`translate(${18 + col * 23 + (row % 2) * 10} ${18 + row * 23})`}
                  fill="#ffdaa0"
                  opacity=".8"
                >
                  <path d="M0 -5q5 4 0 7q-5 -3 0 -7m-6 4q5 0 5 5q-5 0 -5 -5m12 0q-5 0 -5 5q5 0 5 -5" />
                </g>
              )),
            )}
            <path
              d="M140 0v128m3 -128v128m11 -128v128"
              stroke="#ffe392"
              strokeWidth="1"
            />
          </svg>
        </span>
      ))}
      <svg className="drKey" viewBox="0 0 110 110" aria-hidden="true">
        <defs>
          <linearGradient id={id} x2="100%" y2="100%">
            <stop stopColor="#9b5019" />
            <stop offset=".23" stopColor="#fff3ad" />
            <stop offset=".6" stopColor="#d78930" />
            <stop offset=".84" stopColor="#ffe6a3" />
            <stop offset="1" stopColor="#945020" />
          </linearGradient>
        </defs>
        <g fill={`url(#${id})`} stroke="#81481d" strokeWidth=".8">
          <circle cx="55" cy="55" r="36" />
          <circle
            cx="55"
            cy="55"
            r="32"
            fill="#713321"
            stroke="#fbd694"
            strokeWidth="2"
            strokeDasharray="1 3"
          />
          <circle cx="55" cy="55" r="27" />
          <path d="M49 70l3 -15a7 7 0 1 1 6 0l3 15Z" fill="#361310" />
          <g className="drTurn">
            <path d="M51 43h8v44h11v6h-5v4h5v5H51Z" />
            <path d="M46 45h18v5H46zm2 29h14v4H48z" />
            <path
              fillRule="evenodd"
              d="M55 4q11 0 13 11c18 0 18 24 0 24H42c-18 0-18-24 0-24Q44 4 55 4M55 11a6 6 0 1 0 .1 0M42 21a6 6 0 1 0 .1 0M68 21a6 6 0 1 0 .1 0"
            />
            <circle
              cx="55"
              cy="31"
              r="5"
              fill="#952326"
              stroke="#ffeab1"
              strokeWidth="2"
            />
          </g>
        </g>
      </svg>
    </>
  );
}

function Ticket({ date, day, hi }: { date: string; day: string; hi: boolean }) {
  return (
    <span className="drTicket" aria-hidden="true">
      <span className="drPass">
        <small>{day}</small>
        {date}
      </span>
      <span className="drPunch">
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="30" />
          <circle cx="32" cy="32" r="26" strokeDasharray="2 3" />
          <path d="M14 34l12 10 23-26" strokeWidth="4" />
        </svg>
      </span>
      <span
        className="drStub"
        style={{ backgroundImage: `url(${publicPath("/art/como-rail.webp")})` }}
      >
        <span>{hi ? "शुभ यात्रा" : "Bon voyage"}</span>
        <small>{hi ? "दो यात्री" : "ADMIT TWO"}</small>
      </span>
      <span className="drFold" />
    </span>
  );
}

function Shell({ number }: { number: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 320 156" aria-hidden="true">
      <defs>
        <linearGradient id={id + "rib"}>
          <stop stopColor="#984139" />
          <stop offset=".17" stopColor="#eb9772" />
          <stop offset=".42" stopColor="#fff1d1" />
          <stop offset=".71" stopColor="#f8b698" />
          <stop offset="1" stopColor="#bc614f" />
        </linearGradient>
        <radialGradient id={id + "gem"} cx=".35" cy=".27" r=".74">
          <stop stopColor="#fff" />
          <stop offset=".25" stopColor="#fff4e5" />
          <stop offset=".64" stopColor="#ffdbc8" />
          <stop offset=".86" stopColor="#add7d6" />
          <stop offset="1" stopColor="#fff2c1" />
        </radialGradient>
      </defs>
      <g className="drRipples" stroke="#ffe2ac" strokeWidth=".9" fill="none">
        {[1, 2, 3].map((i) => (
          <ellipse
            key={i}
            cx="160"
            cy="128"
            rx={60 + 29 * i}
            ry={4 + 6 * i}
            opacity={0.65 - i * 0.1}
          />
        ))}
      </g>
      <g className="drValve">
        {Array.from({ length: 15 }, (_, i) => (
          <path
            key={i}
            transform={`translate(160 122) rotate(${(i - 7) * 10}) scale(1 ${1 - Math.abs(i - 7) * 0.036}) translate(-160 -122)`}
            d="M160 122Q148 40 150 25Q160 9 170 25Q172 40 160 122"
            fill={`url(#${id}rib)`}
            stroke="#ffcfa5"
            strokeWidth=".7"
          />
        ))}
        <path
          d="M130 132l8 -25q22 11 44 0l8 25q-30 -9 -60 0"
          fill="#f6a685"
          stroke="#ffdfb7"
        />
      </g>
      <g className="drPearl">
        <circle cx="160" cy="73" r="41" fill={`url(#${id}gem)`} />
        <text
          x="160"
          y="87"
          fontSize="44"
          fontFamily="var(--serif)"
          fontWeight="600"
          textAnchor="middle"
          fill="#783b29"
        >
          {number}
        </text>
      </g>
      {[0, 1].map((i) => (
        <g
          key={i}
          transform={i ? "translate(320 10) scale(-1 1)" : undefined}
          fill="#ffdeb6"
        >
          <path d="M56 49q0 10 7 10q-7 0 -7 10q0 -10 -7 -10q7 0 7 -10M88 22l2 6 5 2 -5 2 -2 6 -2 -6 -5 -2 5 -2Z" />
          <circle r="1.8" cx="74" cy="89" />
          <circle r="2" cx="110" cy="13" />
        </g>
      ))}
    </svg>
  );
}

function Lanterns({
  date,
  hi,
  full,
}: {
  date: Date;
  hi: boolean;
  full: string;
}) {
  const [lit, setLit] = useState(0);
  const parts = [
    date.getUTCDate(),
    date.toLocaleDateString(hi ? "hi-IN" : "en-GB", {
      month: "short",
      timeZone: "UTC",
    }),
    date.getUTCFullYear(),
  ];
  return (
    <>
      <div
        className="drLanterns"
        style={{
          backgroundImage: `url(${publicPath("/art/roofs-across.webp")})`,
        }}
      >
        {parts.map((part, i) => {
          const on = !!(lit & (1 << i));
          return (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              aria-label={
                (hi
                  ? ["दिन", "महीना", "वर्ष"]
                  : ["Day lantern", "Month lantern", "Year lantern"])[i] +
                (on ? " · " + part : "")
              }
              onClick={() => setLit((old) => old ^ (1 << i))}
            >
              <svg viewBox="0 0 100 160" aria-hidden="true">
                <path d="M50 0V48" stroke="#ffdc93" strokeWidth="1.4" />
                <g
                  className="drLantern"
                  transform={i === 1 ? "translate(0 12)" : undefined}
                >
                  <path
                    d="M50 15l11 17 24 13v56l-35 16 -35 -16V45l24 -13Z"
                    fill="#642537"
                    stroke="#ffce75"
                    strokeWidth="2"
                  />
                  <path
                    d="M15 45h70m-70 56h70M39 31h22m-7 86v10h-8v-10"
                    fill="none"
                    stroke="#ffcf84"
                    strokeWidth="2"
                  />
                  <path
                    d="M42 140l8 -22 8 22 -8 -4Z"
                    fill="#df633c"
                    stroke="#ffcc78"
                    strokeWidth=".8"
                  />
                  <path
                    stroke="#ffc776"
                    fill="none"
                    strokeWidth="1.25"
                    d="M50 20v10M26 42l16-7h16l16 7M26 105l16 4h16l16-4M45 138l5-16 4 16M50 138v-16"
                  />
                  <path
                    d="M21 95V53Q50 32 79 53V95Q50 110 21 95"
                    fill={on ? "#ffe6a2" : "#1f203e"}
                    stroke="#edaa55"
                  />
                  {[28, 39, 50, 61, 72].map((x) => (
                    <path
                      key={x}
                      transform={`translate(${x} 0)`}
                      fill="#f6b55d"
                      d="M0 52l3 4 -3 4 -3 -4ZM0 88l3 4 -3 4 -3 -4Z"
                    />
                  ))}
                  {on ? (
                    <text
                      x="50"
                      y="81"
                      fontSize="21"
                      fill="#59230e"
                      fontFamily="var(--serif)"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {part}
                    </text>
                  ) : (
                    <path
                      d="M50 62Q51 71 62 74Q51 77 50 86Q49 77 38 74Q49 71 50 62"
                      fill="#ffd18b"
                    />
                  )}
                </g>
              </svg>
            </button>
          );
        })}
      </div>
      <span className="drHint" aria-live="polite" aria-atomic="true">
        {lit === 7
          ? full
          : hi
            ? "तीनों लालटेन छूकर जलाएँ"
            : "Tap each lantern to light the date"}
      </span>
    </>
  );
}

function Keepsake({
  scene,
  hi,
  full,
  day,
  date,
  number,
}: {
  scene: Gesture;
  hi: boolean;
  full: string;
  day: string;
  date: string;
  number: string;
}) {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const active = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
    angle: number | null;
  } | null>(null);
  const skipClick = useRef(false);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const travel = useRef(0);
  // Pointer capture tracks the hand outside the art. Browser pans cancel it.
  function cancel() {
    cancelAnimationFrame(frame.current);
    active.current = null;
    setProgress(null);
  }
  function start(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    skipClick.current = false;
    if (open) return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    const start = performance.now();
    const x = e.clientX - box.left - box.width / 2,
      y = e.clientY - box.top - box.height / 2;
    active.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      // The spindle itself has no stable starting angle. Use horizontal travel there.
      angle: Math.hypot(x, y) < 12 ? null : Math.atan2(y, x),
    };
    travel.current = 0;
    if (scene === "tide") {
      function hold() {
        if (!active.current) return;
        const p = Math.min(1, (performance.now() - start) / 650);
        travel.current = p;
        setProgress(p);
        if (p < 1) frame.current = requestAnimationFrame(hold);
      }
      frame.current = requestAnimationFrame(hold);
    }
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const a = active.current;
    if (!a || a.id !== e.pointerId || scene === "tide") return;
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y;
    if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
      travel.current = 0;
      setProgress(null);
      return;
    }
    if (Math.hypot(dx, dy) > 8) a.moved = true;
    const box = e.currentTarget.getBoundingClientRect();
    let p = dx / (box.width * 0.68);
    if (scene === "windowSeat") p = -p;
    if (scene === "register") {
      const radians =
        a.angle === null
          ? 0
          : Math.atan2(
              e.clientY - box.top - box.height / 2,
              e.clientX - box.left - box.width / 2,
            ) - a.angle;
      p = Math.max(
        (Math.abs(Math.atan2(Math.sin(radians), Math.cos(radians))) * 2) /
          Math.PI,
        Math.abs(dx) / (box.width * 0.3),
      );
    }
    travel.current = Math.min(1, Math.max(0, p));
    setProgress(travel.current);
  }
  function finish(e: PointerEvent<HTMLButtonElement>) {
    const a = active.current;
    if (!a || a.id !== e.pointerId) return;
    const dragged = a.moved || Math.hypot(e.clientX - a.x, e.clientY - a.y) > 8;
    if (dragged || (scene === "tide" && travel.current >= 0.48)) {
      // A drag may also dispatch a compatibility click after pointerup.
      skipClick.current = true;
      setOpen(travel.current >= 0.48);
    }
    cancel();
  }
  const hint = gestures[scene][Number(hi)] + (hi ? " या टैप करें" : " or tap");
  return (
    <>
      <button
        type="button"
        className="drObject"
        aria-label={open ? (hi ? "दोबारा देखें" : "Reset date reveal") : hint}
        aria-pressed={open}
        data-tracking={progress !== null}
        style={{ "--p": progress ?? Number(open) } as CSSProperties}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onClick={(e) => {
          if (e.detail === 0 || !skipClick.current) setOpen((v) => !v);
          skipClick.current = false;
        }}
      >
        {scene === "river" ? (
          <Crossing date={date} day={hi ? "शुभ विवाह" : "Our wedding"} />
        ) : scene === "register" ? (
          <Casket date={date} day={hi ? "शुभ विवाह" : "Our wedding"} />
        ) : scene === "windowSeat" ? (
          <Ticket date={date} day={hi ? "प्रथम श्रेणी" : "First class"} hi={hi} />
        ) : (
          <Shell number={number} />
        )}
      </button>
      <span aria-live="polite" aria-atomic="true" className="drHint">
        {open ? (
          scene === "tide" ? (
            full
          ) : (
            <>
              <span className="sr-only">{full}</span>
              <span aria-hidden="true">
                {hi ? day + " को मिलते हैं" : "See you on " + day}
              </span>
            </>
          )
        ) : (
          hint
        )}
      </span>
    </>
  );
}

export function DateReveal({
  date,
  scene,
  hi,
}: {
  date: string;
  scene: Setting;
  hi: boolean;
}) {
  if (scene === "bells") return <ChapelBell date={date} hi={hi} />;
  if (scene === "garba") return <GarbaRing date={date} hi={hi} />;
  if (scene === "baraat") return <PeacockDoors date={date} hi={hi} />;
  if (scene === "jasmine") return <SilkFan date={date} hi={hi} />;
  if (scene === "ivory") return <Marigold date={date} hi={hi} />;
  const civil = new Date(date + "T00:00:00Z");
  const day = civil.toLocaleDateString(hi ? "hi-IN" : "en-GB", {
    weekday: "long",
    timeZone: "UTC",
  });
  const formatted = displayDate(date, hi);
  const full = day + " · " + formatted;
  return (
    <div className="drScene">
      {scene === "rooftops" ? (
        <Lanterns date={civil} hi={hi} full={full} />
      ) : (
        <Keepsake
          scene={scene}
          hi={hi}
          date={formatted}
          full={full}
          day={day}
          number={String(civil.getUTCDate())}
        />
      )}
    </div>
  );
}
