"use client";
// These editions share the journal layout and illustrated itinerary.
import "@/app/lake.css";
import "@/app/rain.css";
import "@/app/ocean.css";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { displayDate, type WeddingContent } from "@/lib/content";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { useBookReader, type BookOptions } from "./use-book-reader";
import { usePremiumEntry } from "./use-premium-entry";
import { useVisibleDelay } from "./use-visible-delay";
import { GuestTools } from "./guest-tools";
import { GuestAlbum, GuestReply } from "./guest-sections";
import { GuestContacts } from "./guest-contacts";
import { CeremonyList } from "./ceremony-list";
import { Countdown } from "./inside";
import { MarginTrail } from "./margin-trail";
import { WeddingWeek } from "./wedding-week";
import { IllustratedProgramme } from "./illustrated-programme";

// Shoal geometry is deterministic so previews and hydration agree. Each fish
// takes its own course to the edge as the guest parts the water.
function Shoal({ data, active }: { data: WeddingContent; active: boolean }) {
  const ref = useRef<HTMLButtonElement>(null),
    start = useRef<number | null>(null);
  const [open, reveal] = useState(false);
  const hi = data.language === "Hindi";
  useVisibleDelay(ref, 10000, active && !open, () => reveal(true));
  return (
    <button
      ref={ref}
      type="button"
      className="ocBoard"
      aria-expanded={open}
      onClick={() => reveal(true)}
      onPointerDown={(e) => {
        if (!open && e.isPrimary && e.button === 0) {
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onLostPointerCapture={() => {
        start.current = null;
        ref.current?.style.removeProperty("--drift");
      }}
      onPointerMove={(e) => {
        if (
          open ||
          start.current === null ||
          !e.currentTarget.hasPointerCapture(e.pointerId)
        )
          return;
        const dx = e.clientX - start.current;
        if (Math.abs(dx) > 36) {
          reveal(true);
          start.current = null;
        } else if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          e.currentTarget.style.setProperty("--drift", dx * 0.6 + "px");
      }}
    >
      <span className="ocLabel">
        {hi ? "विवाह की तारीख" : "Our wedding date"}
      </span>
      <span className="ocPool" aria-hidden>
        {Array.from({ length: 26 }, (_, i) => {
          const side = i % 2 ? 1 : -1,
            row = Math.floor(i / 2) % 5,
            col = Math.floor(i / 10);
          const edge = 10 + col * 13 + (row % 2) * 5;
          return (
            <svg
              key={i}
              viewBox="0 0 48 22"
              style={{
                left: 50 + side * edge + "%",
                top: 20 + row * 15 + col * 3 + "%",
                width: 6 + ((i * 7) % 5) + "%",
                transform:
                  "translate(-50%,-50%) translateX(" +
                  (open ? side * (64 - edge) + "cqw" : "0px") +
                  ") rotate(" +
                  side * (row - 2) * 9 +
                  "deg) scaleX(" +
                  side +
                  ")",
                transitionDelay:
                  (open ? 0.08 * (2 - col) + 0.04 * row : 0) + "s",
              }}
            >
              <path
                fill="currentColor"
                d="M0 3Q8 3 12 10Q22 0 32 5Q41 5 47 11Q33 24 12 12Q5 20 0 19L4 11Z"
              />
              <path fill="#fffbcb" d="M13 10Q31 6 42 11Q25 9 13 12L17 16Z" />
              <circle cx="38" cy="10" r="1.35" fill="#063349" />
            </svg>
          );
        })}
      </span>
      <span className="ocTiles" aria-live="polite">
        {open && displayDate(data.date, hi)}
      </span>
      <span className="ocInstruction">
        {open
          ? hi
            ? "आपका इंतज़ार रहेगा"
            : "Save the date"
          : hi
            ? "मछलियों को छुएँ या सरकाएँ"
            : "Tap or swipe the fish to see the date"}
      </span>
    </button>
  );
}

function OceanScene({ assets }: { assets: string[] }) {
  return (
    <div className="ocSea" aria-hidden>
      <Photo src={assets[1]} alt="" loading="eager" />
      <div className="ocRays" />
      <div className="ocPair">
        {[0, 1].map((i) => (
          <div className={i ? "ocWhale ocEast" : "ocWhale ocWest"} key={i}>
            <div>
              <Photo src={assets[2]} alt="" loading="eager" />
            </div>
          </div>
        ))}
        <svg className="ocStars" viewBox="0 0 160 100" fill="none">
          <path
            pathLength="1"
            d="M80 91 C69 69 9 56 26 24 C39 1 67 12 80 32 C93 12 121 1 134 24 C151 56 91 69 80 91Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray=".001 .022"
          />
          <path
            fill="currentColor"
            d="m80 42 3 11 10 3-10 3-3 12-3-12-10-3 10-3Z"
          />
        </svg>
      </div>
    </div>
  );
}
export function Ocean({
  design,
  data,
  target,
  step,
  startOpen,
}: InviteProps & BookOptions) {
  const book = useBookReader(data, "lk", { target, step, startOpen });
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
  } = book;
  const [evening, changeLight] = useState(false);
  const assets = design.assets,
    bypass = !!(target || startOpen);
  const { phase, locked, gate, enter, replay } = usePremiumEntry(
    book,
    design.opening.duration,
    bypass,
  );
  useEffect(() => {
    if (locked || !window.IntersectionObserver) return;
    const root = reader.current!;
    const nodes = root.querySelectorAll(
      ".ocMemory,.ocReturn,.ocRoute,.ocFamily,.ocAlbum",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("ocSeen");
            observer.unobserve(e.target);
          }
      },
      { root, threshold: 0.12 },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => {
      observer.disconnect();
      nodes.forEach((n) => n.classList.remove("ocSeen"));
    };
  }, [reader, locked, kin, plan, story, album]);

  const total = data.partner1.name.length + data.partner2.name.length;
  const showStory = story || kin;
  return (
    <div className="invitation lkFrame">
      <div
        ref={stage}
        className="lkStage ocStage"
        data-dive={bypass ? "still" : phase}
        style={theme({ design, data })}
        lang={hi ? "hi" : "en"}
      >
        <div className="ocBackdrop" aria-hidden>
          <Photo src={assets[0]} alt="" priority sizes="100vw" />
        </div>
        {locked && <div className="ocCrest" aria-hidden />}
        {locked ? (
          <div
            ref={gate}
            className="ocGate"
            onKeyDown={(e) => {
              if (e.key === "Escape") enter(true);
            }}
          >
            <button
              type="button"
              className="ocOpen"
              onClick={() => {
                if (phase === "ready") enter();
              }}
            >
              <span className="ocShell">
                <Photo src={assets[0]} alt="" priority />
                <span className="ocDedication" data-long={total > 23}>
                  <span className="ocLabel">
                    {hi ? "शुभ विवाह" : "A wedding invitation"}
                  </span>
                  <span>
                    <Names data={data} />
                  </span>
                </span>
                <span className="ocPearl" aria-hidden>
                  <span />
                </span>
                <span className="ocPrompt">
                  {hi ? "खोलने के लिए मोती छुएँ" : "Tap the pearl to open"}
                </span>
              </span>
            </button>
            {plan && (
              <button
                type="button"
                className="ocDirect"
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
            <MarginTrail theme="ocean" reader={reader} />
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
            <section tabIndex={-1} className="lkCover ocCover">
              <OceanScene assets={assets} />
              <header data-long={total > 24}>
                <div className="ocLabel">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </div>
                <h1>
                  <Names data={data} />
                </h1>
                <strong>{displayDate(data.date, hi)}</strong>
                <div className="ocLinks">
                  {plan && (
                    <button onClick={() => go(".ocRoute")}>{schedule}</button>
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

              <span className="ocDown">
                <ArrowDown size={14} />
                {hi ? "नीचे देखें" : "Scroll to explore"}
              </span>
            </section>
            <div className="lkJournal">
              {data.blessing?.trim() && (
                <div className="ocPrayer">{data.blessing}</div>
              )}
              {showStory && (
                <section className="lkKin ocVoices" tabIndex={-1}>
                  {(story || data.portrait) && (
                    <div className="ocMemory">
                      <Photo
                        src={data.portrait || assets[3]}
                        alt={data.partner1.name + " & " + data.partner2.name}
                      />
                    </div>
                  )}
                  {story && (
                    <div className="story ocStory" tabIndex={-1}>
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
                      <div className="ocFamily">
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
              <section className="lkLetter" tabIndex={-1}>
                <div className="lkPage">
                  <h2>
                    {data.ocean?.welcome?.trim() ||
                      (hi ? "स्नेह निमंत्रण" : "Together with our families")}
                  </h2>
                  <p>{data.message}</p>
                </div>
                <WeddingWeek scene="ocean" data={data}>
                  <Shoal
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
                  className="lkProgram ocRoute"
                  tabIndex={-1}
                  data-evening={evening}
                >
                  <div className="ocHorizon" aria-hidden>
                    <Photo src={assets[4]} alt="" />
                    <i />
                    <span />
                  </div>
                  <CeremonyList
                    data={data}
                    last={target === ".schedule article:last-of-type"}
                    variant="lk"
                    onSelect={(hour) => changeLight(hour >= 17 || hour < 6)}
                  />
                  {settings?.timeline !== false &&
                    settings?.itinerary !== false && (
                      <IllustratedProgramme data={data} ocean />
                    )}
                </section>
              )}

              {album && (
                <section
                  className="gallery lkAlbum lkPage ocAlbum"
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
              <section className="ocReturn">
                <Photo src={assets[4]} alt="" />
                <div className="ocClosing">
                  <h2>
                    {data.ocean?.farewell?.trim() ||
                      (hi
                        ? "आपका इंतज़ार रहेगा"
                        : "Thank you for being part of our story.")}
                  </h2>
                  <p>
                    <Names data={data} />
                  </p>
                  <button type="button" onClick={replay}>
                    <RotateCcw size={14} />
                    {hi ? "फिर से देखें" : "Return to the pearl"}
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
