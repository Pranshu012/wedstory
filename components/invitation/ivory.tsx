"use client";
import "@/app/ivory.css";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronDown, MapPin, ArrowUp } from "lucide-react";
import {
  displayDate,
  directions,
  zoneLabel,
  type WeddingContent,
} from "@/lib/content";
import { publicPath } from "@/lib/assets";
import { hasContact } from "@/lib/contacts";
import { guestTime } from "@/lib/palace";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { useDeviceFit, useTourAlignment, alignChapter } from "./device-fit";
import { GuestTools } from "./guest-tools";
import { GuestAlbum, GuestReply } from "./guest-sections";
import { GuestContacts } from "./guest-contacts";
import { Plan } from "./palace";
import { Countdown } from "./inside";
import { MarginTrail } from "./margin-trail";
import { WeddingWeek } from "./wedding-week";

function Ascent({ src, night = false }: { src: string; night?: boolean }) {
  return (
    <div className="ivPicture" aria-hidden>
      <Photo src={src} alt="" priority={!night} />
      <svg viewBox="0 0 508 1024">
        {night ? (
          [
            [157, 859],
            [232, 872],
            [193, 719],
            [227, 699],
            [260, 690],
            [283, 721],
            [307, 740],
            [315, 669],
            [299, 621],
            [267, 600],
            [240, 589],
            [252, 576],
            [282, 568],
          ].map(([x, y], i) => (
            <circle
              key={i}
              className="ivLight"
              cx={x}
              cy={y}
              r={i < 2 ? 9 : 4}
              style={{ transitionDelay: (12 - i) * 75 + "ms" }}
            />
          ))
        ) : (
          <>
            <circle className="ivSun" cx="292" cy="451" r="60" />
            <path
              className="ivThread"
              pathLength="1"
              d="M230 709Q145 670 282 643C423 619 344 602 280 584Q231 569 277 547"
            />
            <g
              className="ivFlight"
              fill="none"
              stroke="#77421b"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M63 402q12 -3 20 6q7 -12 18 -11M111 381q9 -3 14 5q4 -9 14 -9M133 417q7 -1 11 5q3 -7 10 -6" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}

function Programme({ data, design, last }: InviteProps & { last: boolean }) {
  const timeline = data.rooftops?.timeline !== false,
    venue = data.rooftops?.venue !== false,
    hi = data.language === "Hindi";
  const events = timeline
    ? data.events
    : data.events.filter(
        (e, i, a) =>
          a.findIndex(
            (item) => item.venue === e.venue && item.address === e.address,
          ) === i,
      );
  const [choice, select] = useState<number>();
  const index = Math.min(
    choice ?? (last ? events.length - 1 : 0),
    events.length - 1,
  );
  const hour = timeline ? Number(events[index]?.time.slice(0, 2)) : 12;
  return (
    <section className="schedule ivProgram" tabIndex={-1}>
      <div
        className="ivCanopy"
        data-hour={hour < 10 ? "morning" : hour < 16 ? "day" : "amber"}
      >
        <Photo
          src={design.assets[1]}
          alt={
            hi
              ? "संगमरमर के आँगन में मंडप"
              : "Saffron canopy in a carved marble courtyard"
          }
        />
      </div>
      <div className="ivPage">
        <h2>
          {timeline
            ? hi
              ? "विवाह के उत्सव"
              : "Join the celebrations"
            : hi
              ? "समारोह स्थल"
              : "Our venues"}
        </h2>
        {timeline && (
          <div className="ivZone">
            {hi ? "स्थानीय समय" : "Local time"} · {zoneLabel(data.timezone)}
          </div>
        )}
        {events.map((event, i) => (
          <article key={i} className={i === index ? "ivSelected" : ""}>
            <h3>
              <button
                type="button"
                aria-expanded={i === index}
                onClick={() => select(index === i ? -1 : i)}
              >
                <span>
                  {timeline ? (
                    <>
                      <small>
                        {displayDate(event.date, hi)} · {guestTime(event.time)}
                      </small>
                      {event.title}
                    </>
                  ) : (
                    event.venue
                  )}
                </span>
                <ChevronDown size={19} aria-hidden />
              </button>
            </h3>
            {i === index && (
              <div className="ivStop">
                {venue ? (
                  <>
                    {timeline && <strong>{event.venue}</strong>}
                    <p>{event.address}</p>
                    <a
                      href={directions(event)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={15} />
                      {hi ? "रास्ता देखें" : "Get directions"}
                    </a>
                  </>
                ) : (
                  <p>
                    {displayDate(event.date, hi)} · {guestTime(event.time)} ·{" "}
                    {zoneLabel(data.timezone)}
                  </p>
                )}
              </div>
            )}
          </article>
        ))}
        {timeline && data.rooftops?.itinerary !== false && (
          <Plan data={data} venue={venue} />
        )}
      </div>
    </section>
  );
}

function Households({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi",
    names = [data.partner1, data.partner2];
  return (
    <section className="ivKin ivPage" tabIndex={-1}>
      <div className="ivLabel">{hi ? "सप्रेम" : "With love from"}</div>
      {data.portrait ? (
        <div className="ivPortrait">
          <Photo
            src={data.portrait}
            alt={names.map((p) => p.name).join(" & ")}
          />
        </div>
      ) : (
        <div className="ivInitials" aria-hidden>
          {names.map((p) => Array.from(p.name.trim())[0]).join(" · ")}
        </div>
      )}
      {names.map((p, i) => (
        <div className="ivHouse" key={i}>
          <h3>{p.name}</h3>
          {data.rooftops?.families !== false && p.family?.trim() && (
            <p>{p.family}</p>
          )}
          {p.bio?.trim() && <blockquote>{p.bio}</blockquote>}
        </div>
      ))}
    </section>
  );
}

export function Ivory({
  design,
  data,
  target,
  step,
  startOpen,
}: InviteProps & { target?: string; step?: number; startOpen?: boolean }) {
  const stage = useRef<HTMLDivElement>(null),
    reader = useRef<HTMLDivElement>(null);
  const hi = data.language === "Hindi",
    settings = data.rooftops;
  const plan = settings?.timeline !== false || settings?.venue !== false,
    reply = data.enabled.rsvp,
    help = hasContact(data);
  const kin =
    !!data.portrait ||
    [data.partner1, data.partner2].some(
      (p) =>
        p.bio?.trim() || (settings?.families !== false && p.family?.trim()),
    );
  const story = data.enabled.story && !!data.story.trim(),
    album = data.enabled.gallery && !!data.gallery.length;
  const jump =
    target ||
    (startOpen
      ? step === 0
        ? ".ivCover"
        : step === 2 && plan
          ? ".schedule"
          : step === 3 && kin
            ? ".ivKin"
            : step === 3 && story
              ? ".story"
              : step === 3 && album
                ? ".gallery"
                : step === 4 && reply
                  ? ".rsvp"
                  : ".ivLetter"
      : "");
  useDeviceFit(stage);
  useTourAlignment(reader, target);
  useLayoutEffect(() => {
    const root = reader.current!,
      dest = jump && root.querySelector<HTMLElement>(jump);
    if (dest) alignChapter(root, dest);
  }, [jump]);
  useLayoutEffect(() => {
    const el = reader.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const travel = media.matches
        ? 1
        : Math.min(
            1,
            Math.max(0, el.scrollTop / (el.clientHeight * 0.58 || 1)),
          );
      el.style.setProperty("--climb", String(travel));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", queue, { passive: true });
    media.addEventListener("change", queue);
    const observer = window.IntersectionObserver
      ? new IntersectionObserver(
          (entries) =>
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("ivSeen");
                observer?.unobserve(entry.target);
              }
            }),
          { root: el, threshold: 0.08 },
        )
      : null;
    el.querySelectorAll(".ivHouse,.ivEnd,.ivStory,.ivCanopy").forEach((node) =>
      observer?.observe(node),
    );
    return () => {
      el.removeEventListener("scroll", queue);
      media.removeEventListener("change", queue);
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [kin, story, plan]);
  function go(sel: string) {
    const el = reader.current!,
      dest = el.querySelector<HTMLElement>(sel);
    if (dest) {
      alignChapter(el, dest);
      dest.focus({ preventScroll: true });
    }
  }
  const label =
    settings?.timeline === false
      ? hi
        ? "स्थान"
        : "Venues"
      : hi
        ? "कार्यक्रम"
        : "View schedule";
  return (
    <div className="invitation ivFrame">
      <div
        ref={stage}
        className="ivStage"
        style={
          {
            ...theme({ data, design }),
            "--sketch": "url(" + publicPath("/art/ivory-book.webp") + ")",
          } as CSSProperties
        }
        lang={hi ? "hi" : "en"}
      >
        <GuestTools data={data} settings={settings} />
        <MarginTrail theme="ivory" reader={reader} />
        <div
          className="ivScroll"
          ref={reader}
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
        >
          <div className="ivBook">
            <section className="ivCover" tabIndex={-1}>
              <header>
                {data.blessing?.trim() ? (
                  <p className="ivPrayer">{data.blessing}</p>
                ) : (
                  <div className="ivLabel">
                    {hi ? "शुभ विवाह" : "The wedding of"}
                  </div>
                )}
                <h1>
                  <Names data={data} />
                </h1>
                <strong>{displayDate(data.date, hi)}</strong>
                <div className="ivLinks">
                  {plan && (
                    <button type="button" onClick={() => go(".schedule")}>
                      {label}
                    </button>
                  )}
                  {(reply || help) && (
                    <button
                      type="button"
                      onClick={() => go(reply ? ".rsvp" : ".ivHelp")}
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
              <Ascent src={design.assets[0]} />
              <div className="ivFollow" aria-hidden>
                {hi ? "नीचे देखें" : "Follow the path"}
                <ChevronDown size={17} />
              </div>
            </section>
            <section className="ivLetter ivPage" tabIndex={-1}>
              <h2>
                {data.ivory?.welcome?.trim() ||
                  (hi ? "स्नेह निमंत्रण" : "Our invitation")}
              </h2>
              <p>{data.message}</p>
              <WeddingWeek data={data} scene="ivory" />
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
            </section>
            {kin && <Households data={data} />}
            {story && (
              <section className="story ivStory ivPage" tabIndex={-1}>
                <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                <p>{data.story}</p>
              </section>
            )}
            {album && (
              <section className="gallery ivAlbum ivPage" tabIndex={-1}>
                <GuestAlbum data={data} />
              </section>
            )}
            {plan && (
              <Programme
                data={data}
                design={design}
                last={target === ".schedule article:last-of-type"}
              />
            )}
            {reply && (
              <section className="rsvp ivPage ivReply" tabIndex={-1}>
                <GuestReply data={data} />
              </section>
            )}
            {help && (
              <section className="ivHelp ivPage" tabIndex={-1}>
                <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                <GuestContacts data={data} />
              </section>
            )}
            <section className="ivEnd">
              <header>
                <h2>
                  {data.ivory?.farewell?.trim() ||
                    (hi ? "आपका इंतज़ार रहेगा" : "We look forward to seeing you.")}
                </h2>
                <p>
                  <Names data={data} />
                </p>
                <button
                  type="button"
                  onClick={() => go(plan ? ".schedule" : ".ivCover")}
                >
                  <ArrowUp size={15} />
                  {plan ? label : hi ? "शुरुआत" : "Back to the start"}
                </button>
              </header>
              <Ascent src={design.assets[2]} night />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
