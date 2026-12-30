"use client";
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

// Pull the tassel, tap the sign or press Enter. The calendar is always usable.
function Marquee({ data, active }: { data: WeddingContent; active: boolean }) {
  const ref = useRef<HTMLButtonElement>(null),
    start = useRef<number | null>(null);
  const [lit, light] = useState(false);
  const hi = data.language === "Hindi";
  useVisibleDelay(ref, 10000, active && !lit, () => light(true));
  return (
    <button
      type="button"
      ref={ref}
      className="cinBoard"
      aria-expanded={lit}
      onClick={() => light(true)}
    >
      <span className="cinBulbs" aria-hidden>
        {Array.from({ length: 20 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      <span className="cinSign" aria-live="polite">
        <span className="cinLabel">
          {lit
            ? hi
              ? "शुभ विवाह"
              : "Now showing"
            : hi
              ? "विवाह की तारीख"
              : "Our wedding date"}
        </span>
        {lit ? (
          <strong className="cinTiles">{displayDate(data.date, hi)}</strong>
        ) : (
          <span>
            {hi
              ? "तारीख देखने के लिए छुएँ या डोरी खींचें"
              : "Tap or pull the cord to light it up"}
          </span>
        )}
      </span>
      <span
        className="cinCord"
        aria-hidden
        onPointerDown={(e) => {
          if (lit || !e.isPrimary || e.button !== 0) return;
          start.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (
            start.current === null ||
            !e.currentTarget.hasPointerCapture(e.pointerId)
          )
            return;
          const distance = Math.max(0, e.clientY - start.current);
          if (distance > 28) {
            light(true);
            start.current = null;
            e.currentTarget.style.removeProperty("--pull");
          } else if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
            e.currentTarget.style.setProperty("--pull", distance + "px");
        }}
        onLostPointerCapture={(e) => {
          start.current = null;
          e.currentTarget.style.removeProperty("--pull");
        }}
      >
        <i />
      </span>
    </button>
  );
}
function Drive({ assets }: { assets: string[] }) {
  return (
    <div className="cinDrive" aria-hidden>
      <Photo src={assets[1]} alt="" loading="eager" />
      <span className="cinRipple" />
      <div className="cinCar">
        <Photo src={assets[2]} alt="" loading="eager" />
        {[23.3, 83.8].map((left) => (
          <span className="cinWheel" key={left} style={{ left: left + "%" }}>
            <Photo src={assets[2]} alt="" loading="eager" />
          </span>
        ))}
        <i />
      </div>
      <svg className="cinLamp" viewBox="0 0 60 410" fill="#14242a">
        <path d="M27 46h6l3 292 5 7v30l8 10v25H11v-25l8-10v-30l5-7Z" />
        <path d="M2 26 25 9 30 0 35 9 58 26 42 66H18Z" />
        <path fill="#fff1b2" d="M9 28h18v31h-6zm42 0H33v31h6Z" />
      </svg>
    </div>
  );
}
export function Cinema({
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
  const [phase, setPhase] = useState<"ready" | "rolling" | "playing">("ready");
  const [evening, changeLight] = useState(false);
  const gate = useRef<HTMLDivElement>(null),
    destination = useRef("");
  const bypass = !!(target || startOpen);
  const locked = !bypass && phase !== "playing";
  const assets = design.assets;
  function enter(direct = false) {
    destination.current = direct && plan ? ".schedule" : ".lkCover";
    setPhase(
      direct || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "playing"
        : "rolling",
    );
  }
  useVisibleDelay(gate, 15000, locked && phase === "ready", () => enter());
  useEffect(() => {
    if (phase !== "rolling") return;
    const id = setTimeout(
      () => setPhase("playing"),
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
      ".cinMemory,.cinReturn,.cinRoute,.cinFamily,.cinStrip",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("cinSeen");
            observer.unobserve(e.target);
          }
      },
      { root, threshold: 0.12 },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => {
      observer.disconnect();
      nodes.forEach((n) => n.classList.remove("cinSeen"));
    };
  }, [reader, locked, kin, plan, story, album]);

  const opening = hi ? "फ़िल्म शुरू करने के लिए छुएँ" : "Tap to start the film";
  const showStory =
    story ||
    data.portrait ||
    data.partner1.bio?.trim() ||
    data.partner2.bio?.trim();
  const total = data.partner1.name.length + data.partner2.name.length;
  return (
    <div className="invitation lkFrame">
      <div
        ref={stage}
        className="lkStage cinStage"
        data-film={bypass ? "still" : phase}
        style={theme({ design, data })}
        lang={hi ? "hi" : "en"}
      >
        <div className="cinBackdrop" aria-hidden>
          <Photo src={assets[0]} alt="" priority sizes="100vw" />
        </div>
        {locked ? (
          <div
            ref={gate}
            className="cinGate"
            onKeyDown={(e) => {
              if (e.key === "Escape") enter(true);
            }}
          >
            <Photo src={assets[0]} alt="" priority />
            <button
              className="cinOpen"
              type="button"
              onClick={() => {
                if (phase === "ready") enter();
              }}
            >
              <span
                className="cinSlate"
                data-long={total > 40 ? "very" : total > 19 ? "yes" : "no"}
              >
                <span className="cinArm" aria-hidden />
                <span className="cinHinge" aria-hidden />
                <span className="cinLabel">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </span>
                <span className="cinCast">
                  <Names data={data} />
                </span>
                <span className="cinTake" aria-hidden>
                  35 MM <i>✦</i> TAKE 01
                </span>
              </span>
              <span className="cinPrompt">
                <span aria-hidden>▶</span>
                {opening}
              </span>
            </button>
            {plan && (
              <button
                type="button"
                className="cinDirect"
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
            <MarginTrail theme="cinema" reader={reader} />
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
            <section tabIndex={-1} className="lkCover cinCover">
              <Drive assets={assets} />
              <header data-long={total > 24}>
                <div className="cinLabel">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </div>
                <h1>
                  <Names data={data} />
                </h1>
                <strong>{displayDate(data.date, hi)}</strong>
                <div className="cinLinks">
                  {plan && (
                    <button onClick={() => go(".cinRoute")}>{schedule}</button>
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

              <span className="cinDown">
                <ArrowDown size={14} />
                {hi ? "नीचे देखें" : "Scroll to explore"}
              </span>
            </section>
            <div className="lkJournal">
              <section className="lkLetter" tabIndex={-1}>
                <div className="lkPage">
                  {data.blessing?.trim() && (
                    <div className="lkPrayer">{data.blessing}</div>
                  )}
                  <h2>
                    {data.cinema?.welcome?.trim() ||
                      (hi ? "स्नेह निमंत्रण" : "Together with our families")}
                  </h2>
                  <p>{data.message}</p>
                </div>
                <WeddingWeek scene="cinema" data={data}>
                  <Marquee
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
                  className="lkProgram cinRoute"
                  tabIndex={-1}
                  data-evening={evening}
                >
                  <div className="cinTicket" aria-hidden>
                    <span>★</span>
                    <span>★</span>
                  </div>
                  <CeremonyList
                    data={data}
                    last={target === ".schedule article:last-of-type"}
                    variant="lk"
                    onSelect={(hour) => changeLight(hour >= 17 || hour < 6)}
                  />
                  {settings?.timeline !== false &&
                    settings?.itinerary !== false && (
                      <IllustratedProgramme data={data} cinema />
                    )}
                </section>
              )}

              {(showStory || kin) && (
                <section className="lkKin cinVoices" tabIndex={-1}>
                  {(story || data.portrait) && (
                    <div className="cinMemory">
                      <Photo
                        src={data.portrait || assets[3]}
                        alt={data.partner1.name + " & " + data.partner2.name}
                      />
                    </div>
                  )}
                  {story && (
                    <div className="story cinStory" tabIndex={-1}>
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

                  {settings?.families !== false &&
                    [data.partner1, data.partner2].some((p) =>
                      p.family?.trim(),
                    ) && (
                      <div className="cinFamily">
                        <h2>{hi ? "हमारे परिवार" : "Our families"}</h2>
                        {[data.partner1, data.partner2].map(
                          (p, i) =>
                            p.family?.trim() && (
                              <p key={i}>
                                <b>{p.name}</b>
                                {p.family}
                              </p>
                            ),
                        )}
                      </div>
                    )}
                </section>
              )}
              {album && (
                <section
                  className="gallery lkAlbum lkPage cinStrip"
                  tabIndex={-1}
                >
                  <GuestAlbum data={data} />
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
              <section className="cinReturn">
                <Photo src={assets[4]} alt="" />
                <div className="cinClosing">
                  <h2>
                    {data.cinema?.farewell?.trim() ||
                      (hi
                        ? "आपका इंतज़ार रहेगा"
                        : "Thank you for being part of our story.")}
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
                        setPhase("ready");
                        requestAnimationFrame(() =>
                          gate.current
                            ?.querySelector("button")
                            ?.focus({ preventScroll: true }),
                        );
                      }
                    }}
                  >
                    <RotateCcw size={14} />
                    {hi ? "फिर से देखें" : "Play again"}
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
