"use client";
import "@/app/tide.css";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronDown, MapPin } from "lucide-react";
import { publicPath } from "@/lib/assets";
import { hasContact } from "@/lib/contacts";
import {
  displayDate,
  directions,
  zoneLabel,
  type WeddingContent,
} from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { alignChapter, useDeviceFit, useTourAlignment } from "./device-fit";
import { GuestTools } from "./guest-tools";
import { GuestContacts } from "./guest-contacts";
import { GuestAlbum, GuestReply } from "./guest-sections";
import { Countdown } from "./inside";
import { MarginTrail } from "./margin-trail";
import { Plan } from "./palace";
import { WeddingWeek } from "./wedding-week";
import { TideArt } from "./tide-art";

function datePart(
  value: string,
  hi: boolean,
  options: Intl.DateTimeFormatOptions,
) {
  const day = new Date(value + "T00:00:00Z");
  return Number.isFinite(day.valueOf())
    ? day.toLocaleDateString(hi ? "hi-IN" : "en-GB", {
        ...options,
        timeZone: "UTC",
      })
    : "—";
}

function Celebrations({ data, design, last }: { last: boolean } & InviteProps) {
  const hi = data.language === "Hindi",
    timeline = data.rooftops?.timeline !== false,
    venue = data.rooftops?.venue !== false;
  const days = Array.from(new Set(data.events.map((e) => e.date)));
  const [choice, select] = useState<string>();
  const day =
    choice !== undefined && days.includes(choice)
      ? choice
      : last
        ? days.at(-1)
        : days.includes(data.date)
          ? data.date
          : days[0];
  const events = timeline
    ? data.events.filter((e) => e.date === day)
    : data.events.filter(
        (e, index, all) =>
          all.findIndex(
            (item) => item.venue === e.venue && item.address === e.address,
          ) === index,
      );
  const hour =
    timeline && events[0]?.time
      ? Number(events[0].time.slice(0, 2))
      : undefined;
  return (
    <section className="schedule tidePlan" tabIndex={-1}>
      <TideArt
        scene="sun"
        src={design.assets[1]}
        hour={hour}
        alt={
          hi ? "समुद्र किनारे मंडप" : "Coral silk around a mandap facing the sunset"
        }
      />
      <div className="tideInset">
        <h2>
          {timeline
            ? hi
              ? "हमारे उत्सव"
              : "Our celebrations"
            : hi
              ? "स्थान"
              : "Where to find us"}
        </h2>
        {timeline && days.length > 1 && (
          <div
            className="tideDays"
            role="group"
            aria-label={hi ? "दिन चुनें" : "Choose a day"}
          >
            {days.map((d) => (
              <button
                type="button"
                key={d}
                aria-pressed={day === d}
                onClick={() => select(d)}
              >
                {datePart(d, hi, {
                  day: "numeric",
                  month: "short",
                  weekday: "short",
                })}
              </button>
            ))}
          </div>
        )}
        <div aria-live="polite">
          {events.map((event, i) => (
            <article tabIndex={-1} key={day + "-" + i}>
              {timeline && (
                <>
                  <div className="tideLabel">
                    {displayDate(event.date, hi)} · {guestTime(event.time)} ·{" "}
                    {zoneLabel(data.timezone)}
                  </div>
                  <h3>{event.title}</h3>
                </>
              )}
              {venue && (
                <>
                  {timeline ? <p>{event.venue}</p> : <h3>{event.venue}</h3>}
                  <p>{event.address}</p>
                  {timeline &&
                    i === 0 &&
                    day === data.date &&
                    data.tide?.travel?.trim() && (
                      <p className="tideTravel">{data.tide.travel}</p>
                    )}
                  <a href={directions(event)} target="_blank" rel="noreferrer">
                    <MapPin size={15} />
                    {hi ? "रास्ता देखें" : "Get directions"}
                    <ArrowUpRight size={15} />
                  </a>
                </>
              )}
            </article>
          ))}
        </div>
        {timeline &&
          venue &&
          !days.includes(data.date) &&
          data.tide?.travel?.trim() && (
            <p className="tideTravel">{data.tide.travel}</p>
          )}
        {timeline && data.rooftops?.itinerary !== false && (
          <Plan data={data} venue={venue} />
        )}
      </div>
    </section>
  );
}

function People({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi",
    family = data.rooftops?.families !== false;
  return (
    <section className="tidePeople tideInset" tabIndex={-1}>
      <div className="tideLabel">{hi ? "सप्रेम" : "With love from"}</div>
      {data.portrait && (
        <div className="tidePortrait">
          <Photo
            src={data.portrait}
            alt={data.partner1.name + " & " + data.partner2.name}
          />
        </div>
      )}
      {[data.partner1, data.partner2].map((p, i) => (
        <div key={i}>
          <h3>{p.name}</h3>
          {family && p.family?.trim() && <p>{p.family}</p>}
          {p.bio?.trim() && <blockquote>{p.bio}</blockquote>}
        </div>
      ))}
    </section>
  );
}
type Props = InviteProps & {
  target?: string;
  step?: number;
  startOpen?: boolean;
};
export function Tide({ data, design, target, step, startOpen }: Props) {
  const stage = useRef<HTMLDivElement>(null),
    reader = useRef<HTMLDivElement>(null);
  const hi = data.language === "Hindi",
    settings = data.rooftops,
    words = data.tide;
  const venue = settings?.venue !== false,
    schedule = venue || settings?.timeline !== false;
  const story = data.enabled.story && !!data.story.trim(),
    gallery = data.enabled.gallery && data.gallery.length > 0,
    help = hasContact(data),
    rsvp = data.enabled.rsvp;
  const people =
    !!data.portrait ||
    [data.partner1, data.partner2].some(
      (p) =>
        p.bio?.trim() || (settings?.families !== false && p.family?.trim()),
    );
  const heading =
    words?.heading?.trim() || (hi ? "आपका इंतज़ार रहेगा" : "Come walk with us.");
  const closing =
    words?.farewell?.trim() ||
    (hi ? "आपके लिए एक जगह।" : "We saved\nyou a seat.");
  const names = data.partner1.name + " & " + data.partner2.name;
  const jump =
    target ||
    (startOpen
      ? step === 0
        ? ".tideCover"
        : step === 2 && schedule
          ? ".schedule"
          : step === 3 && people
            ? ".tidePeople"
            : step === 3 && story
              ? ".story"
              : step === 3 && gallery
                ? ".gallery"
                : step === 4 && rsvp
                  ? ".rsvp"
                  : ".tideNote"
      : "");
  useDeviceFit(stage);
  useTourAlignment(reader, target);
  useLayoutEffect(() => {
    const el = reader.current!,
      dest = jump && el.querySelector<HTMLElement>(jump);
    if (dest) alignChapter(el, dest);
  }, [jump]);
  useLayoutEffect(() => {
    const root = reader.current!;
    if (!window.IntersectionObserver) return;
    const o = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("tideIn");
            o.unobserve(e.target);
          }
      },
      { root, threshold: 0.1 },
    );
    root
      .querySelectorAll(".tideDay,.tidePeople,.tideStory")
      .forEach((el) => o.observe(el));
    return () => o.disconnect();
  }, [people, story]);
  function go(selector: string) {
    const el = reader.current!,
      dest = el.querySelector<HTMLElement>(selector);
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
    <div className="invitation tideFrame">
      <div
        className="tideStage"
        lang={hi ? "hi" : "en"}
        ref={stage}
        style={
          {
            ...theme({ data, design }),
            "--shore": 'url("' + publicPath(design.assets[0]) + '")',
          } as CSSProperties
        }
      >
        <GuestTools data={data} settings={settings} />
        <MarginTrail theme="tide" reader={reader} />
        <div
          className="tideScroll"
          ref={reader}
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
        >
          <div className="tideBook">
            <section className="tideCover" tabIndex={-1}>
              <header>
                <div className="tideLabel">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </div>
                <h1
                  className={/[\u0900-\u097F]/.test(names) ? "tideIndic" : ""}
                >
                  <Names data={data} />
                </h1>
                <strong>{displayDate(data.date, hi)}</strong>
                {venue && (
                  <div className="tideLabel">
                    {words?.destination?.trim() || data.events[0]?.venue}
                  </div>
                )}
                <div className="tideDirect">
                  {schedule && (
                    <button type="button" onClick={() => go(".schedule")}>
                      {label}
                    </button>
                  )}
                  {(rsvp || help) && (
                    <button
                      type="button"
                      onClick={() => go(rsvp ? ".rsvp" : ".tideHelp")}
                    >
                      {rsvp && help
                        ? hi
                          ? "RSVP और सहायता"
                          : "RSVP & help"
                        : rsvp
                          ? "RSVP"
                          : hi
                            ? "संपर्क"
                            : "Get in touch"}
                    </button>
                  )}
                </div>
              </header>
              <TideArt
                scene="shore"
                src={design.assets[0]}
                alt={
                  hi
                    ? "समुद्र तट पर एक जोड़ा"
                    : "A couple walking along the shore, trailing red silk and footprints"
                }
              />
              <div className="tideHint" aria-hidden>
                {hi ? "नीचे देखें" : "Follow our footsteps"}
                <ChevronDown size={18} />
              </div>
            </section>
            <section className="tideNote" tabIndex={-1}>
              {data.blessing?.trim() && (
                <p className="tidePrayer">{data.blessing}</p>
              )}
              <h2>{heading}</h2>
              <p>{data.message}</p>
              <div className="tideLabel">
                {hi ? "तारीख याद रखें" : "Save the date"}
              </div>
              <div className="tideDay" aria-label={displayDate(data.date, hi)}>
                <span>{datePart(data.date, hi, { weekday: "long" })}</span>
                <b>{datePart(data.date, hi, { day: "numeric" })}</b>
                <span>
                  {datePart(data.date, hi, { month: "short", year: "numeric" })}
                </span>
              </div>
              <WeddingWeek scene="tide" data={data} />
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
            </section>
            {people && <People data={data} />}
            {schedule && (
              <Celebrations
                design={design}
                data={data}
                last={target === ".schedule article:last-of-type"}
              />
            )}
            {story && (
              <section className="story tideStory tideInset" tabIndex={-1}>
                <div className="tideLabel">{names}</div>
                <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                <p>{data.story}</p>
              </section>
            )}
            {gallery && (
              <section className="gallery tideAlbum tideInset" tabIndex={-1}>
                <GuestAlbum data={data} />
              </section>
            )}
            {rsvp && (
              <section className="rsvp tideReply tideInset" tabIndex={-1}>
                <GuestReply data={data} />
              </section>
            )}
            {help && (
              <section className="tideHelp tideInset" tabIndex={-1}>
                <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                <GuestContacts data={data} />
              </section>
            )}
            <section className="tideClose">
              <div className="tideFare">
                <div className="tideLabel">
                  {hi ? "सप्रेम" : "With all our love"}
                </div>
                <h2>{closing}</h2>
                <p>{names}</p>
              </div>
              <TideArt
                scene="night"
                src={design.assets[2]}
                alt={
                  hi
                    ? "दीपों से सजा रात्रिभोज"
                    : "A lantern-lit table by the moonlit sea"
                }
              />
              {schedule && (
                <button
                  className="tideReturn"
                  type="button"
                  onClick={() => go(".schedule")}
                >
                  {label}
                </button>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
