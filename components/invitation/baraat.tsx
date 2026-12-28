"use client";
import { useLayoutEffect, useState } from "react";
import { ArrowUp, ChevronDown, MapPin } from "lucide-react";
import {
  displayDate,
  directions,
  zoneLabel,
  type WeddingContent,
} from "@/lib/content";
import { guestTime } from "@/lib/palace";

import { Names, Photo, theme, type InviteProps } from "./covers";
import { useBookReader, type BookOptions } from "./use-book-reader";
import { GuestTools } from "./guest-tools";
import { GuestAlbum, GuestReply } from "./guest-sections";
import { GuestContacts } from "./guest-contacts";
import { Plan } from "./palace";
import { Countdown } from "./inside";
import { MarginTrail } from "./margin-trail";
import { WeddingWeek } from "./wedding-week";

function PaperBird() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 60 40"
      className="baBird"
      stroke="#f6cb70"
      strokeWidth="1"
    >
      <path fill="#1d3571" d="M0 19L19 8L30 29L56 23L22 35L17 14Z" />
      <path fill="#6383c1" d="M18 13L41 1L34 22L56 23L29 28Z" />
      <path fill="#263873" d="M19 14L46 11L32 27L23 34Z" />
      <path fill="#f7ce78" d="M1 18L11 17L10 13Z" />
    </svg>
  );
}

function Arrival({ src }: { src: string }) {
  return (
    <div className="baPlate baArrival" aria-hidden>
      <Photo src={src} alt="" priority />
      <div className="baFlight">
        <PaperBird />
      </div>
      <svg viewBox="0 0 508 1024" className="baLayer">
        {[
          [379, 409],
          [349, 447],
          [374, 486],
          [328, 405],
          [308, 445],
          [293, 420],
          [261, 476],
        ].map(([x, y], i) => (
          <g key={x} transform={"translate(" + x + " " + y + ")"}>
            <path
              className="baRose"
              style={{ animationDelay: 0.28 * i + "s" }}
              fill={i % 2 ? "#d8164e" : "#fc8b85"}
              d="M0 0Q-6 -8 4 -9Q11 -7 10 -2Q4 4 0 0"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function Terrace({ src }: { src: string }) {
  return (
    <div className="baPlate baTerrace" aria-hidden>
      <Photo src={src} alt="" />
      <svg viewBox="0 0 508 1024" className="baLayer">
        {[
          [61, 339],
          [439, 302],
          [386, 365],
        ].map(([x, y], i) => (
          <g transform={"translate(" + x + " " + y + ")"} key={x}>
            {Array.from({ length: 24 }, (_, j) => (
              <path
                key={j}
                className="baSpark"
                pathLength="1"
                fill="none"
                stroke={j % 3 ? "#fac66e" : "#ffe8cd"}
                strokeWidth={j % 2 ? 1.5 : 2}
                strokeLinecap="round"
                style={{ animationDelay: i * 0.65 + "s" }}
                transform={"rotate(" + 15 * j + ")"}
                d={"M0 0q4 -29 0 -" + (j % 2 ? 42 : 60)}
              />
            ))}
          </g>
        ))}
        {[
          [21, 790],
          [471, 775],
          [92, 583],
          [374, 582],
          [460, 582],
          [454, 963],
          [47, 917],
        ].map(([x, y], i) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r="9"
            className="baLamp"
            style={{ animationDelay: i * 0.2 + "s" }}
          />
        ))}
      </svg>
    </div>
  );
}

function Celebrations({ data, design, last }: InviteProps & { last: boolean }) {
  const hi = data.language === "Hindi",
    timeline = data.rooftops?.timeline !== false,
    places = data.rooftops?.venue !== false;
  const dates = Array.from(new Set(data.events.map((e) => e.date)));
  const [day, setDay] = useState("");
  const active = timeline && dates.length > 1 && dates.includes(day) ? day : "";
  const events = timeline
    ? data.events.filter((e) => !active || e.date === active)
    : data.events.filter(
        (e, i, all) =>
          all.findIndex(
            (a) => a.venue === e.venue && a.address === e.address,
          ) === i,
      );
  return (
    <section className="baProgram">
      <div className="baHall">
        <Photo
          src={design.assets[1]}
          alt={
            hi
              ? "दीपों से सजा विवाह मंडप"
              : "A rose-coloured mandap framed by peacocks and palace lamps"
          }
        />
        <svg viewBox="0 0 508 1024" className="baLayer" aria-hidden>
          {[
            [121, 775],
            [383, 775],
            [148, 751],
            [357, 751],
            [162, 737],
            [342, 737],
            [175, 719],
            [328, 719],
            [253, 643],
          ].map(([x, y], i) => (
            <circle
              key={i}
              className="baLamp"
              cx={x}
              cy={y}
              r={i === 8 ? 22 : 10}
              style={{ animationDelay: i * 0.13 + "s" }}
            />
          ))}
        </svg>
      </div>
      <div className="schedule baPage" tabIndex={-1}>
        <h2>
          {timeline
            ? hi
              ? "विवाह के उत्सव"
              : "The festivities"
            : hi
              ? "समारोह स्थल"
              : "Our venues"}
        </h2>
        {timeline && (
          <p className="baLabel">
            {hi ? "स्थानीय समय" : "Local time"} · {zoneLabel(data.timezone)}
          </p>
        )}
        {timeline && dates.length > 1 && (
          <div
            className="baDays"
            role="group"
            aria-label={hi ? "तारीख चुनें" : "Filter by day"}
          >
            {["", ...dates].map((date) => (
              <button
                type="button"
                key={date}
                aria-pressed={date === active}
                onClick={() => setDay(date)}
              >
                {date ? displayDate(date, hi) : hi ? "सभी दिन" : "All days"}
              </button>
            ))}
          </div>
        )}
        {events.map((e, i) => {
          const title = (
            <span>
              {timeline && (
                <small>
                  {displayDate(e.date, hi)} · {guestTime(e.time)}
                </small>
              )}
              {timeline ? e.title : e.venue}
            </span>
          );
          return (
            <article key={active + ":" + i} tabIndex={-1}>
              {places ? (
                <details open={i === (last ? events.length - 1 : 0)}>
                  <summary
                    onClick={(event) => {
                      // Measure after the native disclosure opens. Only move the
                      // invitation reader, leaving the surrounding editor in place.
                      const panel = event.currentTarget.closest("details");
                      if (!panel || panel.open) return;
                      requestAnimationFrame(() => {
                        const root = panel.closest<HTMLElement>(".baScroll");
                        if (!root || !panel.open) return;
                        const view = root.getBoundingClientRect(),
                          rect = panel.getBoundingClientRect();
                        if (!view.height) return;
                        const scale = root.clientHeight / view.height;
                        const overflow =
                          (rect.bottom - view.bottom) * scale + 78;
                        const shift = Math.min(
                          overflow,
                          (rect.top - view.top) * scale,
                        );
                        if (shift > 0)
                          root.scrollBy({
                            top: shift,
                            behavior: matchMedia(
                              "(prefers-reduced-motion: reduce)",
                            ).matches
                              ? "instant"
                              : "smooth",
                          });
                      });
                    }}
                  >
                    {title}
                    <ChevronDown aria-hidden size={20} />
                  </summary>
                  <div>
                    {timeline && <strong>{e.venue}</strong>}
                    <p>{e.address}</p>
                    <a href={directions(e)} target="_blank" rel="noreferrer">
                      <MapPin size={16} aria-hidden />
                      {hi ? "रास्ता देखें" : "Get directions"}
                    </a>
                  </div>
                </details>
              ) : (
                <h3>{title}</h3>
              )}
            </article>
          );
        })}
        {timeline && data.rooftops?.itinerary !== false && (
          <Plan data={data} venue={places} />
        )}
      </div>
    </section>
  );
}

function Families({ data }: { data: WeddingContent }) {
  return (
    <section className="baKin" tabIndex={-1}>
      {data.portrait && (
        <div className="baPortrait">
          <Photo
            src={data.portrait}
            alt={data.partner1.name + " & " + data.partner2.name}
          />
        </div>
      )}
      <div className="baPage">
        <h2 className="baLabel">
          {data.language === "Hindi" ? "सप्रेम" : "With love from"}
        </h2>
        {[data.partner1, data.partner2].map((p, i) => (
          <div className="baVoice" key={i}>
            <h3>{p.name}</h3>
            {data.rooftops?.families !== false && p.family?.trim() && (
              <p>{p.family}</p>
            )}
            {p.bio?.trim() && <blockquote>{p.bio}</blockquote>}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Baraat({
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
  } = useBookReader(data, "ba", { target, step, startOpen });
  useLayoutEffect(() => {
    const root = reader.current!;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("baSeen");
            observer.unobserve(target);
          }
        }),
      { root, threshold: 0.16 },
    );
    root
      .querySelectorAll(".baPortrait,.baVoice,.baStory,.baHall,.baEnd")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [reader, plan, kin, story, data.portrait]);
  return (
    <div className="invitation baFrame">
      <div
        ref={stage}
        className="baStage"
        style={theme({ design, data })}
        lang={hi ? "hi" : "en"}
      >
        <GuestTools data={data} settings={settings} />
        <MarginTrail theme="baraat" reader={reader} />
        <div
          ref={reader}
          className="baScroll"
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
        >
          <div className="baBook">
            <section className="baCover" tabIndex={-1}>
              <header>
                {data.blessing?.trim() ? (
                  <p className="baPrayer">{data.blessing}</p>
                ) : (
                  <p className="baLabel">
                    {hi ? "शुभ विवाह" : "The wedding of"}
                  </p>
                )}
                <h1>
                  <Names data={data} />
                </h1>
                <strong className="baLabel">
                  {displayDate(data.date, hi)}
                </strong>
                <div className="baLinks">
                  {plan && (
                    <button type="button" onClick={() => go(".schedule")}>
                      {schedule}
                    </button>
                  )}
                  {(reply || help) && (
                    <button
                      type="button"
                      onClick={() => go(reply ? ".rsvp" : ".baHelp")}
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
              </header>
              <Arrival src={design.assets[0]} />
              <div aria-hidden className="baScrollCue">
                {hi ? "नीचे देखें" : "Scroll to explore"}
                <ChevronDown size={16} />
              </div>
            </section>
            <section className="baLetter baPage" tabIndex={-1}>
              <h2>
                {data.baraat?.welcome?.trim() ||
                  (hi ? "स्नेह निमंत्रण" : "Our invitation")}
              </h2>
              <p>{data.message}</p>
              <WeddingWeek scene="baraat" data={data} />
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
            </section>
            {kin && <Families data={data} />}
            {story && (
              <section className="story baStory baPage" tabIndex={-1}>
                <PaperBird />
                <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                <p>{data.story}</p>
              </section>
            )}
            {album && (
              <section className="gallery baAlbum baPage" tabIndex={-1}>
                <GuestAlbum data={data} />
              </section>
            )}
            {plan && (
              <Celebrations
                data={data}
                design={design}
                last={target === ".schedule article:last-of-type"}
              />
            )}
            {reply && (
              <section className="rsvp baReply baPage" tabIndex={-1}>
                <GuestReply data={data} />
              </section>
            )}
            {help && (
              <section className="baHelp baPage" tabIndex={-1}>
                <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                <GuestContacts data={data} />
              </section>
            )}
            <section className="baEnd">
              <header>
                <div className="baOrb" aria-hidden />
                <h2>
                  {data.baraat?.farewell?.trim() ||
                    (hi ? "आपका इंतज़ार रहेगा" : "Meet us under the moon.")}
                </h2>
                <p>
                  <Names data={data} />
                </p>
                <button
                  type="button"
                  onClick={() => go(plan ? ".schedule" : ".baCover")}
                >
                  <ArrowUp size={16} aria-hidden />
                  {plan ? schedule : hi ? "शुरुआत" : "Back to the start"}
                </button>
              </header>
              <Terrace src={design.assets[2]} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
