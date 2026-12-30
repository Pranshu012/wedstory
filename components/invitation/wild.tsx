"use client";
// These editions share the journal layout and illustrated itinerary.
import "@/app/lake.css";
import "@/app/rain.css";
import "@/app/wild.css";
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
import { monogram } from "./rain";

function Track() {
  return (
    <svg viewBox="0 0 65 55" aria-hidden fill="currentColor">
      <path d="M32 24C40 23 42 31 48 35C58 43 54 55 43 52Q32 48 22 52C10 56 5 44 15 35C22 30 23 24 32 24" />
      {[9, 24, 41, 56].map((x, i) => (
        <ellipse
          key={x}
          cx={x}
          cy={i === 0 || i === 3 ? 24 : 11}
          rx="6.6"
          ry="9.8"
          transform={
            "rotate(" +
            [-23, -9, 9, 23][i] +
            " " +
            x +
            " " +
            (i === 0 || i === 3 ? 24 : 11) +
            ")"
          }
        />
      ))}
    </svg>
  );
}

function Stamp({ data, active }: { data: WeddingContent; active: boolean }) {
  const hi = data.language === "Hindi",
    ref = useRef<HTMLButtonElement>(null);
  const [pressed, press] = useState(false);
  useVisibleDelay(ref, 10000, active && !pressed, () => press(true));
  return (
    <button
      ref={ref}
      type="button"
      className="wiStamp"
      aria-expanded={pressed}
      onClick={() => press(true)}
    >
      <span className="wiInk" aria-hidden={!pressed}>
        <Track />
        <b>{displayDate(data.date, hi)}</b>
        <span>{monogram(data)}</span>
      </span>
      <span className="wiHandle" aria-hidden>
        <i>
          <Track />
        </i>
      </span>
      <span aria-live="polite">
        {pressed
          ? hi
            ? "विवाह की तारीख"
            : "Our wedding date"
          : hi
            ? "तारीख के लिए मुहर दबाएँ"
            : "Press the stamp for our date"}
      </span>
    </button>
  );
}

// Both wings hinge at the body. The flight path and eyelid use the
// original 1024 × 1536 coordinates, independently of the reader's scale.
function Visitor() {
  return (
    <div className="wiFly" aria-hidden>
      {[0, 1].map((n) => (
        <svg key={n} viewBox="0 0 56 73">
          <path
            fill="#072e39"
            stroke="#ffeacf"
            d="M55 66C20 80 9 59 24 44Q-2 29 3 3C36 1 51 26 55 48Z"
          />
          <path
            fill="#20dadd"
            d="M50 47Q18 36 12 12Q43 19 50 47M47 51Q22 41 26 56Q30 67 47 51"
          />
          <path
            stroke="#082835"
            strokeWidth="1.4"
            fill="none"
            d="M56 60L18 16M53 55L31 55M42 41L39 24"
          />
          <path
            stroke="#c1fff6"
            strokeDasharray="2 5"
            strokeWidth="2"
            fill="none"
            d="M43 23 Q23 5 7 7 Q10 32 29 42 Q7 59 40 67"
          />
        </svg>
      ))}
    </div>
  );
}

export function Wild({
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
  const { phase, locked, gate, enter, replay } = usePremiumEntry(
    book,
    design.opening.duration,
    !!(target || startOpen),
  );
  const { assets } = design,
    couple = [data.partner1, data.partner2];
  const long = couple.some(
      (p) => p.name.length > 10 || /\s/.test(p.name.trim()),
    ),
    family =
      settings?.families !== false && couple.some((p) => p.family?.trim());
  const [hour, setHour] = useState<number>();
  const light =
    hour ??
    Number(
      data.events[
        target === ".schedule article:last-of-type" ? data.events.length - 1 : 0
      ]?.time.slice(0, 2) ?? 10,
    );
  useEffect(() => {
    if (locked || !window.IntersectionObserver) return;
    const root = reader.current!;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("wiSeen");
            observer.unobserve(e.target);
          }
      },
      { root, threshold: 0.08 },
    );
    const scenes = root.querySelectorAll(
      ".wiTracks,.wiFamily,.wiPortrait,.wiEnd,.wiCamp,.wiQuotes",
    );
    scenes.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      scenes.forEach((el) => el.classList.remove("wiSeen"));
    };
  }, [locked, reader, kin, story, plan, family]);
  return (
    <div className="invitation lkFrame">
      <div
        ref={stage}
        className="lkStage wiStage"
        data-phase={locked ? phase : "inside"}
        style={theme({ design, data })}
        lang={hi ? "hi" : "en"}
      >
        <div className="wiGround" aria-hidden>
          <Photo src={assets[0]} alt="" loading="eager" />
        </div>
        {locked ? (
          <div
            ref={gate}
            className="wiGate"
            onKeyDown={(e) => {
              if (e.key === "Escape") enter(true);
            }}
          >
            <button
              type="button"
              className="wiOpen"
              onClick={() => {
                if (phase === "ready") enter();
              }}
            >
              {["wiLeft", "wiRight"].map((side) => (
                <span key={side} aria-hidden className={"wiFlap " + side}>
                  <span className="wiScenery">
                    <Photo src={assets[0]} alt="" loading="eager" />
                  </span>
                  <span className="wiCloth">
                    <Photo
                      src={assets[0]}
                      alt=""
                      loading="eager"
                      fetchPriority="high"
                    />
                  </span>
                </span>
              ))}
              <span className="wiZip" aria-hidden>
                <span>
                  <i>{monogram(data)}</i>
                </span>
              </span>
              <span className="wiAddress" data-long={long}>
                <span className="wiSmall">
                  {hi ? "शुभ विवाह" : "Wedding invitation"}
                </span>
                <strong>{long ? monogram(data) : <Names data={data} />}</strong>
                <span className="wiPrompt">
                  {hi ? "खोलने के लिए छुएँ" : "Tap to unzip"}
                </span>
              </span>
            </button>
            {plan && (
              <button
                type="button"
                className="wiDirect"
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
            <MarginTrail reader={reader} theme="wild" />
          </>
        )}
        <div
          className="lkScroll"
          ref={reader}
          inert={locked}
          tabIndex={0}
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          style={locked ? { overflow: "clip" } : undefined}
        >
          <div className="lkBook">
            <section className="lkCover wiCover" tabIndex={-1}>
              <div className="wiCanopy" aria-hidden>
                <Photo src={assets[1]} alt="" loading="eager" />
              </div>
              <div className="wiDawn">
                <Photo src={assets[1]} alt="" loading="eager" />
                <div className="wiRay" />
                <svg className="wiBlink" viewBox="0 0 1024 1536" aria-hidden>
                  <path
                    d="M568 773 Q588 745 610 773L619 775Q593 794 567 777Z"
                    fill="#e5973a"
                  />
                  <path
                    d="M566 772Q586 791 618 774"
                    stroke="#301e15"
                    strokeWidth="6"
                    fill="none"
                  />
                </svg>
                <Visitor />
              </div>
              <header data-long={long}>
                <span className="wiSmall">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </span>
                <h1>
                  <Names data={data} />
                </h1>
                <time dateTime={data.date}>{displayDate(data.date, hi)}</time>
                <div className="wiLinks">
                  {plan && (
                    <button type="button" onClick={() => go(".schedule")}>
                      {schedule}
                    </button>
                  )}
                  {(reply || help) && (
                    <button
                      type="button"
                      onClick={() => go(reply ? ".rsvp" : ".lkHelp")}
                    >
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
              <div className="wiCue">
                <ArrowDown size={15} />
                {hi ? "नीचे देखें" : "Scroll to explore"}
              </div>
            </section>
            <div className="lkJournal">
              <section className="lkLetter" tabIndex={-1}>
                <div className="lkPage">
                  {data.blessing?.trim() && (
                    <p className="lkPrayer">{data.blessing}</p>
                  )}
                  <h2>
                    {data.wild?.welcome?.trim() ||
                      (hi ? "स्नेह निमंत्रण" : "Join us for our wedding")}
                  </h2>
                  <p>{data.message}</p>
                  <div className="wiTracks" aria-hidden>
                    <Track />
                    <Track />
                    <Track />
                  </div>
                </div>
                <WeddingWeek scene="wild" data={data}>
                  <Stamp
                    data={data}
                    key={data.date + String(locked)}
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
              {(kin || story) && (
                <section tabIndex={-1} className="lkKin wiKin">
                  {family && (
                    <div className="wiFamily lkPage">
                      <h2>{hi ? "हमारे परिवार" : "Our families"}</h2>
                      {couple.map(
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
                  {(story || data.portrait) && (
                    <div className="wiPortrait" data-upload={!!data.portrait}>
                      <Photo
                        alt={data.partner1.name + " & " + data.partner2.name}
                        src={data.portrait || assets[2]}
                      />
                    </div>
                  )}
                  {story && (
                    <div className="wiStory story lkPage" tabIndex={-1}>
                      <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                      <p>{data.story}</p>
                    </div>
                  )}
                  {couple.some((p) => p.bio?.trim()) && (
                    <div className="wiQuotes">
                      {couple.map(
                        (p, i) =>
                          p.bio?.trim() && (
                            <blockquote key={i}>
                              “{p.bio}”<cite>{p.name}</cite>
                            </blockquote>
                          ),
                      )}
                    </div>
                  )}
                </section>
              )}
              {album && (
                <section
                  className="gallery lkAlbum lkPage wiAlbum"
                  tabIndex={-1}
                >
                  <GuestAlbum data={data} />
                </section>
              )}
              {plan && (
                <section
                  className="lkProgram wiPlan"
                  tabIndex={-1}
                  data-night={light >= 17 || light < 6}
                >
                  <div className="wiCamp" aria-hidden>
                    <Photo src={assets[3]} alt="" />
                    <Photo src={assets[4]} alt="" />
                  </div>
                  <CeremonyList
                    data={data}
                    last={target === ".schedule article:last-of-type"}
                    variant="lk"
                    onSelect={setHour}
                  />
                  {settings?.timeline !== false &&
                    settings?.itinerary !== false && (
                      <IllustratedProgramme data={data} wild />
                    )}
                </section>
              )}
              {help && (
                <section className="lkHelp lkPage" tabIndex={-1}>
                  <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                  <GuestContacts data={data} />
                </section>
              )}
              {reply && (
                <section className="rsvp lkReply lkPage" tabIndex={-1}>
                  <GuestReply data={data} />
                </section>
              )}
              <section className="wiEnd">
                <h2>
                  {data.wild?.farewell?.trim() ||
                    (hi ? "आपका इंतज़ार रहेगा" : "We can’t wait to see you.")}
                </h2>
                <p>
                  <Names data={data} />
                </p>
                <div className="wiLanterns">
                  <Photo src={assets[4]} alt="" />
                  <i />
                  <i />
                  <i />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHour(undefined);
                    replay();
                  }}
                >
                  <RotateCcw size={14} />
                  {hi ? "फिर से देखें" : "Back to the tent"}
                </button>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
