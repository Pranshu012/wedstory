"use client";
import "@/app/lake.css";
import { thumbPath } from "@/lib/thumbs";
import "@/app/rain.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RainScene } from "./rain-scene";
import { IllustratedProgramme } from "./illustrated-programme";
import { RainGate } from "./rain";
import { ArrowRight, ArrowUp, ChevronDown } from "lucide-react";

import { displayDate } from "@/lib/content";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { useBookReader, type BookOptions } from "./use-book-reader";
import { GuestTools } from "./guest-tools";
import { GuestAlbum, GuestReply } from "./guest-sections";
import { GuestContacts } from "./guest-contacts";
import { CeremonyList } from "./ceremony-list";
import { Countdown } from "./inside";
import { MarginTrail } from "./margin-trail";
import { WeddingWeek } from "./wedding-week";

// Coordinates on the 623px night print, from the far bank to the pier.
const lights = [
  [221, 358],
  [452, 357],
  [148, 388],
  [417, 382],
  [186, 425],
  [468, 407],
  [38, 454],
  [233, 449],
  [431, 449],
  [211, 481],
  [462, 483],
  [164, 525],
  [506, 525],
];
function Reflection() {
  return (
    <svg aria-hidden viewBox="0 0 1024 1536" className="lkReflection">
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          fill="none"
          stroke="#ffdda1"
          strokeWidth={3 + (i % 3)}
          strokeLinecap="round"
          d={`M${502 + (i % 3) * 46} ${1105 + 15 * i}q24 -6 50 0t49 0`}
          style={{ animationDelay: i * 0.13 + "s" }}
        />
      ))}
    </svg>
  );
}

export function Lake({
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

  // Editor chapters and product shortcuts always enter the book directly.
  const [phase, setPhase] = useState<"sealed" | "opening" | "open">("sealed");
  const rain = design.renderer === "rain";
  const arrival = !startOpen && !target && phase !== "open";
  useLayoutEffect(() => {
    const root = reader.current!;
    if (!window.IntersectionObserver) return;
    const watched = root.querySelectorAll(
      rain
        ? ".lkPortrait, .lkVoice, .lkStory, .rainEnd > div, .lkProgram"
        : ".lkPortrait, .lkDeck, .lkNight, .lkVoice",
    );
    if (rain && arrival) {
      watched.forEach((node) => node.classList.remove("lkSeen"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("lkSeen");
            io.unobserve(entry.target);
          }
      },
      { root, threshold: 0.12 },
    );
    watched.forEach((node) => io.observe(node));
    return () => io.disconnect();
  }, [reader, kin, plan, data.portrait, rain, arrival, story]);
  // Keep the release clock independent of resize and editor rerenders.
  useEffect(() => {
    if (!rain || !arrival || phase !== "opening") return;
    const id = setTimeout(
      () => setPhase("open"),
      design.opening.duration * 1000,
    );
    return () => clearTimeout(id);
  }, [rain, arrival, phase, design.opening.duration]);
  const sealed = arrival && phase === "sealed";
  const destination = useRef<string | null>(null);
  function enter(selector: string) {
    if (!sealed) return go(selector);
    destination.current = selector;
    const animate =
      selector === ".lkCover" &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    setPhase(animate ? "opening" : "open");
  }
  useLayoutEffect(() => {
    // Wait until React has removed inert before moving keyboard focus.
    if (!sealed && (!rain || !arrival) && destination.current) {
      go(destination.current);
      destination.current = null;
    }
  }, [sealed, go, rain, arrival]);

  const tools = (
    <div className="lkLinks">
      {plan && (
        <button type="button" onClick={() => enter(".schedule")}>
          {schedule}
        </button>
      )}
      {(reply || help) && (
        <button
          type="button"
          onClick={() => enter(reply ? ".rsvp" : ".lkHelp")}
        >
          {reply && help
            ? hi
              ? "RSVP और सहायता"
              : "RSVP & help"
            : reply
              ? "RSVP"
              : hi
                ? "संपर्क"
                : "Get in touch"}
        </button>
      )}
    </div>
  );
  return (
    <div className="invitation lkFrame">
      <div
        ref={stage}
        className={rain ? "lkStage rainStage" : "lkStage"}
        data-rain-phase={rain && !startOpen && !target ? phase : undefined}
        style={theme({ design, data })}
        lang={hi ? "hi" : "en"}
      >
        {rain && (
          <div className="rainWings" aria-hidden="true">
            <Photo src="/art/rain-wide.webp" alt="" sizes="100vw" />
          </div>
        )}
        {rain && arrival ? (
          <RainGate
            data={data}
            opening={!sealed}
            enter={() => enter(".lkCover")}
            finish={() => setPhase("open")}
            details={
              plan
                ? () => {
                    destination.current = ".schedule";
                    setPhase("open");
                  }
                : undefined
            }
          />
        ) : (
          <GuestTools data={data} settings={settings} />
        )}
        {(!rain || !arrival) && (
          <MarginTrail theme={rain ? "rain" : "lake"} reader={reader} />
        )}
        <div
          ref={reader}
          className="lkScroll"
          inert={rain && arrival}
          style={rain && arrival ? { overflow: "clip" } : undefined}
          onScroll={
            arrival && !rain
              ? (event) => {
                  if (event.currentTarget.scrollTop > 5) setPhase("open");
                }
              : undefined
          }
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
        >
          {arrival && !rain && (
            <div
              className="lkArrival"
              inert={!sealed}
              onAnimationEnd={(event) => {
                if (event.target === event.currentTarget) setPhase("open");
              }}
            >
              <div className="lkStationery">
                <div className="lkAddress">
                  <div className="lkLabel">
                    {hi ? "स्नेह निमंत्रण" : "A wedding invitation"}
                  </div>
                  <h1>
                    <Names data={data} />
                  </h1>
                  <strong>{displayDate(data.date, hi)}</strong>
                </div>
                <button
                  type="button"
                  className="lkOpen"
                  onClick={() => enter(".lkCover")}
                >
                  <span className="lkEnvelope" aria-hidden>
                    <span className="lkFlap">
                      <Photo
                        src={thumbPath("/art/lake-envelope.webp")}
                        priority
                        alt=""
                      />
                    </span>
                    <span className="lkInsert">
                      <Photo src={design.assets[0]} alt="" />
                    </span>
                    <span className="lkSleeve">
                      <Photo
                        src={thumbPath("/art/lake-envelope.webp")}
                        priority
                        alt=""
                      />
                    </span>
                  </span>
                  <span className="lkOpenLabel">
                    {hi ? "खोलने के लिए छुएँ" : "Tap to Open"}{" "}
                    <ArrowRight size={19} aria-hidden />
                  </span>
                </button>
                {tools}
              </div>
            </div>
          )}
          <div className="lkBook" inert={sealed}>
            <section className="lkCover" tabIndex={-1}>
              {rain ? (
                <div className="rainVista">
                  <div className="rainTitle">
                    <div className="lkLabel">
                      {hi ? "शुभ विवाह" : "The wedding of"}
                    </div>
                    <h1>
                      <Names data={data} />
                    </h1>
                    <strong>{displayDate(data.date, hi)}</strong>
                    {tools}
                  </div>
                  <div className="rainWater">
                    <Photo
                      src={design.assets[1]}
                      priority={!sealed}
                      alt={
                        hi
                          ? "झील के किनारे एक छतरी में युगल"
                          : "A couple under a red parasol by the lake"
                      }
                    />
                    <RainScene active={!arrival} />
                  </div>
                </div>
              ) : (
                <>
                  <div className="lkPrint">
                    <div className="lkTitle">
                      <div className="lkLabel">
                        {hi ? "शुभ विवाह" : "The wedding of"}
                      </div>
                      <h1>
                        <Names data={data} />
                      </h1>
                      <strong>{displayDate(data.date, hi)}</strong>
                      {tools}
                    </div>
                    <div className="lkArt">
                      <div className="lkScene">
                        <Photo
                          src={design.assets[0]}
                          priority={!sealed}
                          alt={
                            hi
                              ? "पहाड़ों के बीच शिकारे में दूल्हा और दुल्हन"
                              : "The couple in a red and gold shikara beneath the snowy mountains of Kashmir"
                          }
                        />
                        <div className="lkWaterline" aria-hidden>
                          <Photo src={design.assets[0]} alt="" />
                          <Reflection />
                        </div>
                        <div className="lkFoil" aria-hidden />
                      </div>
                    </div>
                  </div>
                  <div className="lkCue" aria-hidden>
                    {hi ? "नीचे देखें" : "Scroll to explore"}
                    <ChevronDown size={16} />
                  </div>
                </>
              )}{" "}
            </section>
            <div className="lkJournal">
              <section className="lkLetter" tabIndex={-1}>
                <div className="lkPage">
                  {data.blessing?.trim() && (
                    <p className="lkPrayer">{data.blessing}</p>
                  )}
                  <h2>
                    {(rain ? data.rain : data.lake)?.welcome?.trim() ||
                      (hi ? "स्नेह निमंत्रण" : "Together with our families")}
                  </h2>
                  <p>{data.message}</p>
                </div>
                {/* Reserve the calendar's height while the envelope is closed. */}
                <WeddingWeek
                  active={rain ? !arrival : !sealed}
                  scene={rain ? "rain" : "lake"}
                  data={data}
                />
                {data.enabled.countdown && (
                  <Countdown
                    data={data}
                    immediate={step !== undefined || !!target}
                  />
                )}
              </section>
              {story && (
                <section className="story lkStory lkPage" tabIndex={-1}>
                  {rain && (
                    <svg
                      className="rainSilk"
                      aria-hidden="true"
                      viewBox="0 0 160 72"
                    >
                      <path
                        d="M80 6v58q0 10 7 1"
                        stroke="#a57228"
                        fill="none"
                        strokeWidth="2"
                      />
                      <g fill="#a3311a" stroke="#d69c45" strokeWidth="1.5">
                        <path d="M15 46Q30 17 80 10Q130 17 145 46Q130 38 116 46Q98 38 80 46Q62 38 44 46Q30 38 15 46Z" />
                        <path
                          fill="none"
                          d="M44 46Q50 22 80 10Q110 22 116 46M80 10V46M20 39Q80 24 140 39M15 46v6M145 46v6M44 46v5M116 46v5"
                        />
                      </g>
                    </svg>
                  )}
                  <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                  <p>{data.story}</p>
                </section>
              )}
              {kin && (
                <section className="lkKin lkPage" tabIndex={-1}>
                  {data.portrait && (
                    <div className="lkPortrait">
                      {(rain || !sealed) && (
                        <Photo
                          src={data.portrait}
                          alt={data.partner1.name + " & " + data.partner2.name}
                        />
                      )}
                    </div>
                  )}
                  <h2 className="lkLabel">{hi ? "सप्रेम" : "With love from"}</h2>
                  {[data.partner1, data.partner2].map((person, i) => (
                    <div key={i} className="lkVoice">
                      <h3>{person.name}</h3>
                      {settings?.families !== false &&
                        person.family?.trim() && <p>{person.family}</p>}
                      {person.bio?.trim() && (
                        <blockquote>“{person.bio}”</blockquote>
                      )}
                    </div>
                  ))}
                </section>
              )}
              {plan && (
                <section className="lkProgram">
                  {!rain && (
                    <div className="lkDeck">
                      {!sealed && (
                        <Photo
                          src={design.assets[1]}
                          alt={
                            hi
                              ? "झील के किनारे मंडप"
                              : "Marigolds frame a mandap above the lake"
                          }
                        />
                      )}
                    </div>
                  )}
                  <CeremonyList
                    data={data}
                    last={target === ".schedule article:last-of-type"}
                    variant="lk"
                  />
                  {rain &&
                    settings?.timeline !== false &&
                    settings?.itinerary !== false && (
                      <IllustratedProgramme data={data} />
                    )}
                </section>
              )}
              {album && (
                <section className="gallery lkAlbum lkPage" tabIndex={-1}>
                  <GuestAlbum data={data} />
                </section>
              )}
              {(reply || help) && (
                <div className="lkHospitality">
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
                </div>
              )}

              {rain ? (
                <section className="rainEnd">
                  <h2>
                    {data.rain?.farewell?.trim() ||
                      (hi
                        ? "आपका इंतज़ार रहेगा"
                        : "We look forward to seeing you.")}
                  </h2>
                  <p>
                    <Names data={data} />
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      reader.current?.scrollTo(0, 0);
                      if (startOpen || target) go(".lkCover");
                      else setPhase("sealed");
                    }}
                  >
                    <ArrowUp size={16} />
                    {hi ? "फिर से खोलें" : "Open again"}
                  </button>
                  <div>
                    <Photo
                      src={design.assets[2]}
                      alt={
                        hi
                          ? "झील पर नाव"
                          : "Two seats under a red canopy at dusk"
                      }
                    />
                    <span className="rainLamp" aria-hidden="true" />
                  </div>
                </section>
              ) : (
                <section className="lkEnd">
                  <div className="lkNight">
                    <Photo
                      src={design.assets[2]}
                      alt={
                        hi
                          ? "दीपों से सजी झील पर नवविवाहित जोड़ा"
                          : "Newlyweds by the water as lanterns glow across Dal Lake"
                      }
                    />
                    <svg viewBox="0 0 623 623" aria-hidden>
                      {lights.map(([cx, cy], i) => (
                        <circle
                          key={cx}
                          cx={cx}
                          cy={cy}
                          r={i > 10 ? 9 : 6}
                          style={{ animationDelay: 0.2 + i * 0.12 + "s" }}
                        />
                      ))}
                    </svg>
                  </div>
                  <div className="lkPage">
                    <h2>
                      {data.lake?.farewell?.trim() ||
                        (hi ? "आपका इंतज़ार रहेगा" : "See you in the mountains.")}
                    </h2>
                    <p>
                      <Names data={data} />
                    </p>
                    <button
                      type="button"
                      onClick={() => go(plan ? ".schedule" : ".lkCover")}
                    >
                      <ArrowUp size={16} aria-hidden />
                      {plan ? schedule : hi ? "शुरुआत" : "Back to the start"}
                    </button>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
