"use client";
// These editions share the journal layout and illustrated itinerary.
import "@/app/lake.css";
import "@/app/rain.css";
import "@/app/sun.css";
import { useEffect, useRef, useLayoutEffect, useState } from "react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { displayDate, type WeddingContent } from "@/lib/content";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { useBookReader, type BookOptions } from "./use-book-reader";
import { useVisibleDelay } from "./use-visible-delay";
import { GuestTools } from "./guest-tools";
import { GuestAlbum, GuestReply } from "./guest-sections";
import { GuestContacts } from "./guest-contacts";
import { CeremonyList } from "./ceremony-list";
import { Countdown } from "./inside";
import { MarginTrail } from "./margin-trail";
import { WeddingWeek } from "./wedding-week";
import { IllustratedProgramme } from "./illustrated-programme";

function Departures({
  data,
  active,
}: {
  data: WeddingContent;
  active: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [revealed, reveal] = useState(false);
  const hi = data.language === "Hindi",
    date = displayDate(data.date, hi);
  useVisibleDelay(ref, 10000, active && !revealed, () => reveal(true));
  const parts = date.split(" ");
  return (
    <button
      type="button"
      ref={ref}
      className="sunBoard"
      onClick={() => reveal(true)}
      aria-expanded={revealed}
    >
      <span className="sunLabel" aria-live="polite">
        {revealed
          ? hi
            ? "विवाह की तारीख"
            : "Our wedding day"
          : hi
            ? "तारीख देखने के लिए छुएँ"
            : "Tap to reveal the date"}
      </span>
      <span className="sunTiles" aria-hidden>
        {parts.map((word, i) => (
          <span key={i}>
            <b>{revealed ? word : "✧"}</b>
            {revealed && <i style={{ animationDelay: i * 0.16 + "s" }}>✧</i>}
          </span>
        ))}
      </span>
      {revealed && <span className="sunSr">{date}</span>}
    </button>
  );
}

function Sky({ assets, hi }: { assets: string[]; hi: boolean }) {
  return (
    <div className="sunSky">
      <Photo src={assets[1]} alt="" />
      <div className="sunDisc" />
      <div className="sunBalloon">
        <Photo
          src={assets[2]}
          alt={
            hi
              ? "जयपुर के ऊपर गुब्बारे में दूल्हा और दुल्हन"
              : "The couple rising over Jaipur in a saffron balloon"
          }
        />
        <i />
      </div>
      <svg viewBox="0 0 100 40" aria-hidden="true" className="sunSwifts">
        {[0, 1, 2].map((n) => (
          <g
            key={n}
            transform={"translate(" + n * 29 + " " + [17, 3, 24][n] + ")"}
          >
            <path d="M0 0Q8 0 11 7Q15 2 24 4Q16 4 11 11Q6 2 0 0" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Sun({
  design,
  data,
  target,
  step,
  startOpen,
}: InviteProps & BookOptions) {
  const {
    stage,
    reader,
    hi,
    settings,
    plan,
    reply,
    help,
    kin,
    story,
    album,
    go,
    schedule,
  } = useBookReader(data, "lk", { target, step, startOpen });
  const [phase, setPhase] = useState<"night" | "turn" | "day">("night");
  const [evening, changeLight] = useState(false);
  const gate = useRef<HTMLDivElement>(null),
    destination = useRef("");
  const bypass = !!(target || startOpen);
  const locked = !bypass && phase !== "day";
  const assets = design.assets;
  function enter(direct = false) {
    destination.current = direct && plan ? ".schedule" : ".lkCover";
    setPhase(
      direct || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "day"
        : "turn",
    );
  }
  useVisibleDelay(gate, 15000, locked && phase === "night", () => enter());
  useEffect(() => {
    if (phase !== "turn") return;
    const id = setTimeout(
      () => setPhase("day"),
      design.opening.duration * 1000,
    );
    return () => clearTimeout(id);
  }, [phase, design.opening.duration]);
  useLayoutEffect(() => {
    if (!locked && destination.current) {
      go(destination.current);
      destination.current = "";
    }
  }, [locked, go]);
  useEffect(() => {
    if (locked || !window.IntersectionObserver) return;
    const root = reader.current!;
    const nodes = root.querySelectorAll(
      ".sunMemory,.sunReturn,.sunRoute,.sunVoices",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("sunSeen");
            observer.unobserve(e.target);
          }
      },
      { root, threshold: 0.12 },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => {
      observer.disconnect();
      nodes.forEach((n) => n.classList.remove("sunSeen"));
    };
  }, [reader, locked, kin, plan, story]);
  // Follow a fingertip around the engraved rim, even across the angle wrap.
  // A tap anywhere or keyboard activation still opens the entire cover.
  const pivot = useRef<{ x: number; y: number; angle: number } | null>(null);
  const opening = hi ? "खोलने के लिए सूर्य को छुएँ" : "Tap the sun to open";
  return (
    <div className="invitation lkFrame">
      <div
        ref={stage}
        className="lkStage sunStage"
        data-light={bypass ? "still" : phase}
        style={theme({ design, data })}
        lang={hi ? "hi" : "en"}
      >
        <div className="sunBackdrop" aria-hidden>
          <Photo src={assets[0]} alt="" sizes="100vw" />
        </div>
        {locked ? (
          <div
            ref={gate}
            className="sunGate"
            onKeyDown={(e) => {
              if (e.key === "Escape") enter(true);
            }}
          >
            <button
              className="sunOpen"
              aria-label={opening}
              type="button"
              onClick={() => {
                if (phase === "night") enter();
              }}
            >
              <span className="sunLabel">
                {hi ? "शुभ विवाह" : "A wedding invitation"}
              </span>
              <span
                className="sunDial"
                onPointerDown={(e) => {
                  if (
                    !e.isPrimary ||
                    e.button !== 0 ||
                    phase !== "night" ||
                    matchMedia("(prefers-reduced-motion: reduce)").matches
                  )
                    return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = rect.left + rect.width / 2,
                    y = rect.top + rect.height / 2;
                  if (
                    Math.hypot(e.clientY - y, e.clientX - x) <
                    rect.width * 0.13
                  )
                    return;
                  pivot.current = {
                    x,
                    y,
                    angle: Math.atan2(e.clientY - y, e.clientX - x),
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const c = pivot.current;
                  if (
                    !c ||
                    !e.currentTarget.hasPointerCapture(e.pointerId) ||
                    phase !== "night"
                  )
                    return;
                  const angle =
                    Math.atan2(e.clientY - c.y, e.clientX - c.x) - c.angle;
                  e.currentTarget.style.rotate =
                    Math.atan2(Math.sin(angle), Math.cos(angle)) + "rad";
                }}
                onPointerCancel={(e) => {
                  pivot.current = null;
                  e.currentTarget.style.rotate = "";
                }}
                onLostPointerCapture={() => {
                  pivot.current = null;
                }}
              >
                <Photo src={assets[3]} alt="" priority />
                <span>
                  <Photo src={assets[3]} alt="" />
                </span>
              </span>
              <span className="sunPrompt">{opening}</span>
            </button>
            {plan && (
              <button
                type="button"
                className="sunDirect"
                onClick={() => enter(true)}
              >
                {schedule}
                <ArrowDown size={14} />
              </button>
            )}
          </div>
        ) : (
          <>
            <GuestTools data={data} settings={settings} />
            <MarginTrail theme="sun" reader={reader} />
          </>
        )}
        <div
          className="lkScroll"
          inert={locked}
          ref={reader}
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
          style={locked ? { overflow: "clip" } : undefined}
        >
          <div className="lkBook">
            <section tabIndex={-1} className="lkCover sunCover">
              <Sky assets={assets} hi={hi} />
              <header>
                <div className="sunLabel">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </div>
                <h1>
                  <Names data={data} />
                </h1>
                <strong>{displayDate(data.date, hi)}</strong>
                <div className="sunLinks">
                  {plan && (
                    <button onClick={() => go(".sunRoute")}>{schedule}</button>
                  )}
                  {(reply || help) && (
                    <button onClick={() => go(reply ? ".rsvp" : ".lkHelp")}>
                      {reply
                        ? hi
                          ? "आरएसवीपी"
                          : "RSVP"
                        : hi
                          ? "संपर्क"
                          : "Get in touch"}
                    </button>
                  )}
                </div>
              </header>
              <span className="sunDown">
                <ArrowDown size={14} />
                {hi ? "नीचे देखें" : "Scroll to explore"}
              </span>
            </section>
            <div className="lkJournal">
              {data.blessing?.trim() && (
                <div className="sunBlessing">{data.blessing}</div>
              )}
              {(story ||
                data.portrait ||
                data.partner1.bio?.trim() ||
                data.partner2.bio?.trim()) && (
                <section className="lkKin sunVoices" tabIndex={-1}>
                  <div className="sunLabel">
                    {hi ? "हम दोनों" : "The two of us"}
                  </div>
                  {(data.portrait || story) && (
                    <div className="sunMemory">
                      <Photo
                        src={data.portrait || assets[4]}
                        alt={data.partner1.name + " & " + data.partner2.name}
                      />
                    </div>
                  )}
                  {story && (
                    <div className="story sunStory" tabIndex={-1}>
                      <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                      <p>{data.story}</p>
                    </div>
                  )}
                  {[data.partner1, data.partner2].map(
                    (person, i) =>
                      person.bio?.trim() && (
                        <blockquote key={i}>
                          “{person.bio}”<cite>{person.name}</cite>
                        </blockquote>
                      ),
                  )}
                </section>
              )}
              {album && (
                <section className="gallery lkAlbum lkPage" tabIndex={-1}>
                  <GuestAlbum data={data} />
                </section>
              )}
              <section className="lkLetter" tabIndex={-1}>
                <div className="sunMeridian" aria-hidden>
                  <Photo src={assets[3]} alt="" />
                </div>
                <div className="lkPage">
                  <h2>
                    {data.sun?.welcome?.trim() ||
                      (hi ? "स्नेह निमंत्रण" : "Together with our families")}
                  </h2>
                  {settings?.families !== false &&
                    [data.partner1, data.partner2].map(
                      (p, i) =>
                        p.family?.trim() && (
                          <div key={i} className="sunFamily">
                            <b>{p.name}</b>
                            {p.family}
                          </div>
                        ),
                    )}
                  <p>{data.message}</p>
                </div>
                <WeddingWeek scene="sun" data={data}>
                  <Departures
                    key={data.date + String(locked)}
                    data={data}
                    active={!locked}
                  />
                </WeddingWeek>
                {data.enabled.countdown && (
                  <Countdown
                    data={data}
                    immediate={step !== undefined || !!target}
                  />
                )}
              </section>
              {plan && (
                <section
                  className="lkProgram sunRoute"
                  tabIndex={-1}
                  data-evening={evening}
                >
                  <div className="sunHorizon" aria-hidden>
                    <Photo src={assets[1]} alt="" />
                    <Photo src={assets[0]} alt="" />
                    <svg viewBox="0 0 300 80">
                      <path
                        d="M0 75 Q150 -58 300 75"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeDasharray="3 5"
                      />
                    </svg>
                    <i />
                  </div>
                  <CeremonyList
                    data={data}
                    last={target === ".schedule article:last-of-type"}
                    variant="lk"
                    onSelect={(hour) => changeLight(hour >= 17 || hour < 6)}
                  />
                  {settings?.timeline !== false &&
                    settings?.itinerary !== false && (
                      <IllustratedProgramme data={data} sky />
                    )}
                </section>
              )}
              {reply && (
                <section className="rsvp lkReply lkPage" tabIndex={-1}>
                  <GuestReply data={data} />
                </section>
              )}
              {help && (
                <section className="lkHelp lkPage" tabIndex={-1}>
                  <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                  <GuestContacts data={data} />
                </section>
              )}
              <section className="sunReturn">
                <Photo src={assets[0]} alt="" />
                <div className="sunClosing">
                  <h2>
                    {data.sun?.farewell?.trim() ||
                      (hi
                        ? "आपका इंतज़ार रहेगा"
                        : "We’ll see you under the stars.")}
                  </h2>
                  <p>
                    <Names data={data} />
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      reader.current?.scrollTo(0, 0);
                      if (bypass) go(".lkCover");
                      else {
                        setPhase("night");
                        requestAnimationFrame(() =>
                          gate.current
                            ?.querySelector("button")
                            ?.focus({ preventScroll: true }),
                        );
                      }
                    }}
                  >
                    <RotateCcw size={14} />
                    {hi ? "फिर से देखें" : "Watch the sunrise again"}
                  </button>
                </div>
                <div className="sunLanding">
                  <Photo src={assets[2]} alt="" />
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
