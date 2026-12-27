"use client";
import { hasContact } from "@/lib/contacts";
import { GuestContacts } from "./guest-contacts";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  CalendarDays,
  ArrowUpRight,
  ChevronDown,
  MapPin,
  MoveRight,
} from "lucide-react";
import { directions, displayDate, type WeddingContent } from "@/lib/content";
import { publicPath } from "@/lib/assets";
import { Modal } from "../dialog";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { Countdown } from "./inside";
import { Plan } from "./palace";
import { GuestAlbum, GuestReply, saveDate } from "./guest-sections";
import { GuestTools } from "./guest-tools";
import { MarginTrail } from "./margin-trail";
import { alignChapter, useDeviceFit, useTourAlignment } from "./device-fit";

type Props = InviteProps & {
  startOpen?: boolean;
  step?: number;
  target?: string;
};
function Line({ text }: { text: string }) {
  const [first, ...rest] = text.split("\n");
  return (
    <>
      {first}
      {rest.length > 0 && <em>{rest.join("\n")}</em>}
    </>
  );
}

function Timetable({ data, design, last }: { last: boolean } & InviteProps) {
  const hi = data.language === "Hindi",
    settings = data.rooftops;
  const timeline = settings?.timeline !== false,
    venue = settings?.venue !== false;
  const initial = data.events.findIndex((e) =>
    /wedding|pheras?|विवाह|शादी/i.test(e.title),
  );
  const [choice, select] = useState(
    last ? data.events.length - 1 : Math.max(0, initial),
  );
  const active = Math.min(choice, data.events.length - 1);
  const hour = Number(data.events[active].time.slice(0, 2));
  const light =
    hour >= 18 || hour < 6 ? "evening" : hour >= 15 ? "golden" : "day";
  const glider = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = list.current!,
      pin = glider.current!;
    const update = () => {
      const node = box.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (node)
        pin.style.transform = "translateY(" + (node.offsetTop + 22) + "px)";
    };
    const resize = new ResizeObserver(update);
    for (const child of box.children) resize.observe(child);
    update();
    return () => resize.disconnect();
  }, [active, data.events, timeline]);
  const places = data.events.filter(
    (event, i, events) =>
      events.findIndex(
        (other) =>
          event.address === other.address && event.venue === other.venue,
      ) === i,
  );
  return (
    <section className="schedule wsStops" tabIndex={-1}>
      <header>
        <div className="wsLabel">
          {(venue && data.windowSeat?.destination?.trim()) ||
            (hi ? "आपका निमंत्रण" : "Your invitation")}
        </div>
        <h2>
          {timeline
            ? hi
              ? "हमारे उत्सव"
              : "The celebrations"
            : hi
              ? "स्थान"
              : "Where to find us"}
        </h2>
      </header>
      <div
        data-light={timeline ? light : "day"}
        className={
          "wsScene" + (data.windowSeat?.mandap === false ? " wsView" : "")
        }
      >
        <Photo
          src={design.assets[data.windowSeat?.mandap === false ? 1 : 2]}
          alt=""
          sizes="(min-width: 800px) 60vw, 100vw"
        />
      </div>
      <div className="wsSheet">
        <div ref={list} className="wsList">
          <div
            className="wsPin"
            aria-hidden="true"
            hidden={!timeline}
            ref={glider}
          />
          {(timeline ? data.events : places).map((e, i) => {
            const current = active === i,
              open = !timeline || current;
            return (
              <article key={i} tabIndex={-1}>
                {timeline &&
                  (i === 0 || data.events[i - 1]?.date !== e.date) && (
                    <div className="wsDay">
                      <h3 className="wsLabel">{displayDate(e.date, hi)}</h3>
                      <p>
                        {hi ? "स्थानीय समय" : "Local time"} ·{" "}
                        {data.timezone.replaceAll("_", " ")}
                      </p>
                    </div>
                  )}
                {timeline ? (
                  <button
                    type="button"
                    className="wsStation"
                    aria-pressed={current}
                    onClick={() => select(i)}
                  >
                    <time>{e.time}</time>
                    <span>
                      {e.title}
                      {venue && <small>{e.venue}</small>}
                    </span>
                  </button>
                ) : (
                  <h3>{e.venue}</h3>
                )}
                {venue && open && (
                  <div className="wsMap">
                    <p>{e.address}</p>
                    <a href={directions(e)} target="_blank" rel="noreferrer">
                      <MapPin size={15} />
                      {hi ? "रास्ता देखें" : "Get directions"}
                      <ArrowUpRight size={15} />
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </div>
        {timeline && settings?.itinerary !== false && (
          <Plan data={data} venue={venue} />
        )}
      </div>
    </section>
  );
}

function Memories({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi",
    [voice, choose] = useState(0),
    [large, zoom] = useState(false);
  const people = [data.partner1, data.partner2],
    notes = people.filter((p) => p.bio?.trim());
  const families =
    data.rooftops?.families !== false && people.some((p) => p.family?.trim());
  const index = Math.min(voice, notes.length - 1);
  return (
    <section className="wsPeople" tabIndex={-1}>
      <div className="wsLabel">{hi ? "हम दोनों" : "The two of us"}</div>
      {data.portrait ? (
        <button type="button" className="wsPortrait" onClick={() => zoom(true)}>
          <Photo
            src={data.portrait}
            alt={hi ? "युगल की तस्वीर" : "Couple portrait"}
          />
        </button>
      ) : (
        <div className="wsInitials" aria-hidden="true">
          {people.map((p) => Array.from(p.name.trim())[0]).join(" · ")}
        </div>
      )}
      {large && data.portrait && (
        <Modal
          label={hi ? "तस्वीर" : "Couple portrait"}
          style="rgModal rgPhotoModal"
          close={() => zoom(false)}
        >
          <div className="rgFullPhoto">
            <Photo src={data.portrait} alt={hi ? "तस्वीर" : "Couple portrait"} />
          </div>
        </Modal>
      )}
      {families && (
        <div className="wsFamilies">
          {people.map(
            (p, i) =>
              p.family?.trim() && (
                <div key={i}>
                  <h3>{p.name}</h3>
                  <p>{p.family}</p>
                </div>
              ),
          )}
        </div>
      )}
      {notes.length > 0 && (
        <>
          <div className="wsVoices">
            {notes.map((p, i) =>
              notes.length > 1 ? (
                <button
                  type="button"
                  key={i}
                  aria-pressed={i === index}
                  onClick={() => choose(i)}
                >
                  {p.name}
                </button>
              ) : (
                <h3 key={i}>{p.name}</h3>
              ),
            )}
          </div>
          <blockquote aria-live="polite">“{notes[index].bio}”</blockquote>
        </>
      )}
    </section>
  );
}

// Positions in the approved night print, expressed in its original pixel grid.
const lights = [
  [43, 932],
  [83, 964],
  [134, 986],
  [216, 1005],
  [317, 1018],
  [408, 1013],
  [519, 983],
  [612, 946],
  [168, 1020],
  [247, 1049],
  [357, 1062],
  [474, 1036],
  [356, 1265],
  [414, 1264],
  [433, 1287],
  [380, 1316],
];

export function WindowSeat({ data, design, startOpen, step, target }: Props) {
  const stage = useRef<HTMLDivElement>(null),
    reader = useRef<HTMLDivElement>(null);
  const [menu, show] = useState(false);
  const hi = data.language === "Hindi";
  const settings = data.rooftops,
    words = data.windowSeat;
  const schedule = settings?.timeline !== false || settings?.venue !== false;
  const story = data.enabled.story && !!data.story.trim(),
    gallery = data.enabled.gallery && data.gallery.length > 0;
  const people =
    !!data.portrait ||
    [data.partner1, data.partner2].some(
      (p) =>
        p.bio?.trim() || (settings?.families !== false && p.family?.trim()),
    );
  const names = [data.partner1.name, data.partner2.name].join(" & ");
  const jump =
    target ||
    (startOpen
      ? step === 2 && schedule
        ? ".schedule"
        : step === 3
          ? people
            ? ".wsPeople"
            : story
              ? ".story"
              : gallery
                ? ".gallery"
                : ".wsArrival"
          : step === 4 && data.enabled.rsvp
            ? ".rsvp"
            : step === 0
              ? ".wsPoster"
              : ".wsArrival"
      : "");
  const title =
    words?.heading?.trim() ||
    (hi ? "आपके लिए रखी है\nखिड़की वाली सीट।" : "We saved you\nthe window seat.");
  const end =
    words?.farewell?.trim() ||
    (hi ? "आपका इंतज़ार रहेगा" : "See you\nat the wedding.");
  const destination = words?.destination ?? data.events[0]?.venue;
  const choices = [
    ...(schedule
      ? settings?.timeline === false
        ? [[".schedule", hi ? "स्थान" : "Venues"]]
        : data.events.map((event, i) => [
            ".wsList article:nth-of-type(" + (i + 1) + ") .wsStation",
            displayDate(event.date, hi) +
              " · " +
              event.time +
              " · " +
              event.title,
          ])
      : []),
    [".wsArrival", hi ? "निमंत्रण" : "Invitation"],
    ...(people ? [[".wsPeople", hi ? "हम दोनों" : "The two of us"]] : []),
    ...(story ? [[".story", hi ? "हमारी कहानी" : "Our story"]] : []),
    ...(gallery ? [[".gallery", hi ? "तस्वीरें" : "Album"]] : []),
    ...(hasContact(data) ? [[".wsHelp", hi ? "संपर्क करें" : "Get in touch"]] : []),
    ...(data.enabled.rsvp ? [[".rsvp", "RSVP"]] : []),
  ];
  useDeviceFit(stage);
  useTourAlignment(reader, target);
  useLayoutEffect(() => {
    const el = reader.current!;
    const node = jump && el.querySelector<HTMLElement>(jump);
    if (node) alignChapter(el, node);
  }, [jump]);
  useLayoutEffect(() => {
    const el = reader.current!;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("wsSeen");
            observer.unobserve(entry.target);
          }
      },
      { root: el, threshold: 0.17 },
    );
    el.querySelectorAll(
      ".wsRail,.wsWindow,.wsFamilies,.wsNight,.wsDate,.wsLetter",
    ).forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [people, schedule]);
  function go(selector: string) {
    show(false);
    const el = reader.current!,
      node = el.querySelector<HTMLElement>(selector);
    if (node) {
      if (node.matches(".wsStation")) node.click();
      requestAnimationFrame(() => {
        alignChapter(el, node);
        node.focus({ preventScroll: true });
      });
    }
  }
  const label =
    schedule && settings?.timeline !== false
      ? hi
        ? "कार्यक्रम"
        : "Schedule"
      : hi
        ? "विवरण"
        : "Details";
  return (
    <div className="invitation wsFrame">
      <div
        ref={stage}
        lang={hi ? "hi" : "en"}
        className="wsStage"
        style={
          {
            ...theme({ design, data }),
            "--wsPaper": 'url("' + publicPath("/art/como-paper.webp") + '")',
          } as CSSProperties
        }
      >
        <MarginTrail theme="windowSeat" reader={reader} />
        <GuestTools data={data} settings={settings} />
        {menu && (
          <Modal label={label} style="wsMenu" close={() => show(false)}>
            <h2>{label}</h2>
            {choices.map(([selector, name]) => (
              <button type="button" key={selector} onClick={() => go(selector)}>
                {name}
                <MoveRight size={18} />
              </button>
            ))}
          </Modal>
        )}
        <div
          className="wsScroll"
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
          ref={reader}
        >
          <div className="wsBook">
            <section className="wsPoster" tabIndex={-1}>
              <div className="wsRail">
                <div className="wsFlight" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <svg key={i} viewBox="0 0 48 22">
                      <path d="M24 16Q13 1 0 6Q13 6 24 20Z" />
                      <path d="M24 16Q33 2 48 5Q33 7 24 20Z" />
                    </svg>
                  ))}
                </div>
                <Photo
                  priority
                  src={design.assets[0]}
                  alt=""
                  sizes="(min-width:760px) 55vw, 100vw"
                />
              </div>
              <button
                type="button"
                aria-haspopup="dialog"
                className="wsSchedule"
                onClick={() => show(true)}
              >
                <CalendarDays size={15} />
                {label}
              </button>
              <div className="wsTitle">
                <div className="wsLabel">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </div>
                <h1
                  style={
                    {
                      "--nameSize":
                        Math.min(
                          15.9,
                          Math.max(7, 188 / Math.max(names.length, 1)),
                        ) + "cqw",
                    } as CSSProperties
                  }
                >
                  <Names data={data} />
                </h1>
                <div className="wsStar" aria-hidden="true">
                  ✦
                </div>
                <strong>{displayDate(data.date, hi)}</strong>
                {settings?.venue !== false && destination?.trim() && (
                  <div className="wsLabel wsPlace">{destination}</div>
                )}
              </div>
              <div className="wsHint" aria-hidden="true">
                {hi ? "नीचे देखें" : "Scroll to explore"}
                <ChevronDown size={14} />
              </div>
            </section>
            <section className="wsArrival" tabIndex={-1}>
              <div className="wsArrivalMarker wsLabel">
                {hi ? "खिड़की से झील का नज़ारा" : "A view from the carriage"}
              </div>
              <div className="wsWindow">
                <Photo
                  src={design.assets[1]}
                  alt=""
                  sizes="(min-width:760px) 55vw, 100vw"
                />
              </div>
              <div className="wsLetter">
                <div className="wsLabel">
                  {hi ? "सप्रेम" : "A note from"} {names}
                </div>
                <h2>
                  <Line text={title} />
                </h2>
                {data.blessing?.trim() && <p>{data.blessing}</p>}
                <p>{data.message}</p>
              </div>
            </section>
            <section className="wsDate">
              <div className="wsPostmark" aria-hidden="true">
                <svg viewBox="0 0 120 56" fill="none" stroke="currentColor">
                  <circle cx="60" cy="28" r="26" />
                  <circle cx="60" cy="28" r="22" strokeDasharray="1 2" />
                  {[21, 28, 35].map((y) => (
                    <path
                      key={y}
                      d={`M0 ${y} q8 -5 16 0 t16 0 M88 ${y} q8 -5 16 0 t16 0`}
                    />
                  ))}
                  <path
                    d="M47 31h26l-4-7H49zM46 35h28M53 24v7m6-7v7m6-7v7M55 21h8"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="wsLabel">{hi ? "हमारी शादी" : "Our wedding"}</div>
              <h2>{displayDate(data.date, hi)}</h2>
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
              {data.date && (
                <button type="button" onClick={() => saveDate(data)}>
                  <CalendarDays size={16} />
                  {hi ? "कैलेंडर में जोड़ें" : "Save to calendar"}
                </button>
              )}
            </section>
            {schedule && (
              <Timetable
                data={data}
                design={design}
                last={target === ".schedule article:last-of-type"}
              />
            )}
            {people && <Memories data={data} />}
            {story && (
              <section tabIndex={-1} className="story wsStory">
                <div className="wsLabel">{names}</div>
                <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                <p>{data.story}</p>
              </section>
            )}
            {gallery && (
              <section tabIndex={-1} className="gallery wsGallery">
                <GuestAlbum data={data} />
              </section>
            )}
            {hasContact(data) && (
              <section className="wsHelp" tabIndex={-1}>
                <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                <GuestContacts data={data} />
              </section>
            )}
            {data.enabled.rsvp && (
              <section tabIndex={-1} className="rsvp wsReply">
                <GuestReply data={data} />
              </section>
            )}
            <section className="wsClose">
              <div className="wsNight">
                <div className="wsNightArt">
                  <Photo
                    src={design.assets[3]}
                    alt=""
                    sizes="(min-width:760px) 55vw, 100vw"
                  />
                  {lights.map(([x, y], i) => (
                    <i
                      key={i}
                      style={{
                        left: (x / 887) * 100 + "%",
                        top: (y / 1774) * 100 + "%",
                        animationDelay: i * 80 + "ms",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="wsFare">
                <div className="wsLabel">
                  {hi ? "सप्रेम" : "With love,"} {names}
                </div>
                <h2>
                  <Line text={end} />
                </h2>
                {words?.dedication?.trim() && <p>{words.dedication}</p>}
                {data.enabled.rsvp && (
                  <button type="button" onClick={() => go(".rsvp")}>
                    RSVP
                    {data.rsvp.deadline &&
                      " · " + displayDate(data.rsvp.deadline, hi)}
                    <MoveRight size={19} />
                  </button>
                )}
                <button type="button" onClick={() => show(true)}>
                  {label}
                  <CalendarDays size={14} />
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
