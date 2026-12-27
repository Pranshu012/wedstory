"use client";
import { hasContact } from "@/lib/contacts";
import { GuestContacts } from "./guest-contacts";
import { saveDate, GuestAlbum, GuestReply } from "./guest-sections";
import { GuestTools } from "./guest-tools";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { MarginTrail } from "./margin-trail";
import { SilkMotion } from "./silk-motion";
import { ArrowDown, CalendarDays, Maximize2, Navigation } from "lucide-react";
import { directions, displayDate, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";

import { publicPath } from "@/lib/assets";
import { Modal } from "../dialog";
import SiteImage from "../site-image";
import { Photo, theme, type InviteProps } from "./covers";
import { Countdown } from "./inside";
import { Plan } from "./palace";
import { alignChapter, useDeviceFit, useTourAlignment } from "./device-fit";

type Props = InviteProps & {
  step?: number;
  target?: string;
  startOpen?: boolean;
};

const initials = (data: WeddingContent) =>
  [data.partner1, data.partner2]
    .map((p) => {
      const text = p.name.trim();
      if (!text) return "·";
      return typeof Intl.Segmenter === "undefined"
        ? Array.from(text)[0]
        : (Array.from(
            new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
              text,
            ),
          )[0]?.segment ?? "·");
    })
    .join(" · ");

function firstName(value: string) {
  return value.trim().split(/\s+/)[0] || value;
}

function hasIndic(value: string) {
  return /[\u0900-\u097F]/.test(value);
}

function RegisterVoices({
  data,
  people,
}: {
  data: WeddingContent;
  people: WeddingContent["partner1"][];
}) {
  const hi = data.language === "Hindi";
  const [large, setLarge] = useState(false);
  const portrait = data.portrait;
  return (
    <div className="rgVoices">
      <div className="rgPortraitCol">
        {portrait ? (
          <button
            type="button"
            className="rgPortraitBtn"
            onClick={() => setLarge(true)}
          >
            <Photo
              src={portrait}
              alt={hi ? "वर और वधू की तस्वीर" : "Couple portrait"}
              sizes="(min-width: 760px) 320px, 90vw"
            />
            <span className="rgZoomBadge">
              <Maximize2 size={13} />
              {hi ? "बड़ा देखें" : "View larger"}
            </span>
          </button>
        ) : (
          <div className="rgInitialsBox" aria-hidden="true">
            {initials(data)}
          </div>
        )}
        {large && portrait && (
          <Modal
            label={hi ? "तस्वीर" : "Couple portrait"}
            style="rgModal rgPhotoModal"
            close={() => setLarge(false)}
          >
            <div className="rgFullPhoto">
              <Photo
                src={portrait}
                alt={hi ? "वर और वधू की तस्वीर" : "Couple portrait"}
                sizes="90vw"
              />
            </div>
          </Modal>
        )}
      </div>
      {people.map((person, i) => (
        <div key={i} className="rgQuote">
          <h3>{person.name}</h3>
          {person.family?.trim() && (
            <div className="rgFamily">{person.family}</div>
          )}
          {person.bio?.trim() && <blockquote>“{person.bio}”</blockquote>}
        </div>
      ))}
    </div>
  );
}

// Assign each painting once. Preserve the host's order, even for a one-day wedding.
function paintings(data: WeddingContent) {
  const { events } = data;
  const vows = events.findIndex((e) =>
    /\b(wedding|pheras?|vivah|shaadi)\b|विवाह|फेरे|शादी/i.test(e.title),
  );
  const wedding =
    vows >= 0 ? vows : events.findIndex((e) => e.date === data.date);
  const night = events.findIndex(
    (e, i) => i !== wedding && /sangeet|संगीत|music|dance/i.test(e.title),
  );
  const evening =
    night >= 0
      ? night
      : events.findIndex((e, i) => i !== wedding && e.time >= "17:00");
  const tea = events.findIndex(
    (e, i) => i !== wedding && i !== evening && /chai|tea|चाय/i.test(e.title),
  );
  const day =
    tea >= 0 ? tea : events.findIndex((_, i) => i !== wedding && i !== evening);
  return events.map((_, i) =>
    i === wedding ? 3 : i === evening ? 2 : i === day ? 1 : 0,
  );
}

function EventScene({
  data,
  design,
  index,
  scene,
}: InviteProps & { index: number; scene: number }) {
  const e = data.events[index],
    hi = data.language === "Hindi";
  const dense = e.title.length > 15 || hasIndic(e.title);
  const venue = data.rooftops?.venue !== false;
  const timeline = data.rooftops?.timeline !== false;
  const extended = dense || (venue && e.address.length + e.venue.length > 50);
  return (
    <article
      tabIndex={-1}
      className={
        scene
          ? "rgPainting rgEventRow rgScene" +
            scene +
            (extended ? " rgExtended" : "")
          : "rgEventRow rgExtra"
      }
    >
      {scene > 0 && (
        <SiteImage
          className="rgPicture"
          src={design.assets[scene]}
          alt=""
          fill
          unoptimized
        />
      )}
      <div className="rgHead">
        {timeline ? (
          <>
            <div className="rgKicker">
              {hi ? "समारोह" : "Celebration"} ·{" "}
              {String(index + 1).padStart(2, "0")}
            </div>
            <h2 className={dense ? "rgDense" : undefined}>{e.title}</h2>
            <div className="rgWhen">
              {displayDate(e.date, hi)} · {hi ? e.time : guestTime(e.time)}
            </div>
          </>
        ) : (
          <h2>{hi ? "विवाह स्थल" : "Wedding venue"}</h2>
        )}
        {venue && (
          <p className="rgVenue">
            {e.venue}
            <br />
            {e.address}
          </p>
        )}
      </div>
      {scene === 1 && (
        <div className="rgMonogram" aria-hidden="true">
          {initials(data).replace(" · ", " & ")}
        </div>
      )}
      {scene > 0 && <SilkMotion scene={scene} />}
      {venue && (
        <a
          className="rgDirections"
          href={directions(e)}
          target="_blank"
          rel="noreferrer"
        >
          <Navigation size={15} />
          {hi ? "रास्ता देखें" : "Get directions"}
        </a>
      )}
    </article>
  );
}

export function RegisterInvitation({
  design,
  data,
  step,
  target,
  startOpen = false,
}: Props) {
  const hi = data.language === "Hindi",
    stage = useRef<HTMLDivElement>(null),
    reader = useRef<HTMLDivElement>(null);
  const [menu, show] = useState(false);
  const couple = [data.partner1, data.partner2];
  const names = couple.map((p) => firstName(p.name));
  const long = Math.max(...names.map((n) => n.length));
  const settings = data.rooftops;
  const timeline = settings?.timeline !== false,
    venue = settings?.venue !== false;
  const itinerary = timeline && settings?.itinerary !== false;
  const people = couple
    .map((person) =>
      settings?.families === false ? { ...person, family: undefined } : person,
    )
    .filter((p) => p.family?.trim() || p.bio?.trim());
  const hasCouple = !!data.portrait || people.length > 0;
  const hasStory = data.enabled.story && !!data.story.trim(),
    hasGallery = data.enabled.gallery && data.gallery.length > 0;
  const artworks = paintings(data);
  const weddingIndex = Math.max(0, artworks.indexOf(3));
  const jump =
    target ||
    (startOpen
      ? step === 2 && (timeline || venue)
        ? ".schedule"
        : step === 3
          ? hasStory
            ? ".story"
            : hasGallery
              ? ".gallery"
              : ".rgInvite"
          : step === 4 && data.enabled.rsvp
            ? ".rsvp"
            : ".rgInvite"
      : "");
  useDeviceFit(stage);
  useTourAlignment(reader, target);
  useLayoutEffect(() => {
    const el = reader.current!;
    const section = jump && el.querySelector<HTMLElement>(jump);
    if (section) alignChapter(el, section);
  }, [jump]);
  const go = (selector: string) => {
    show(false);
    const el = reader.current!,
      section = el.querySelector<HTMLElement>(selector);
    if (section) {
      alignChapter(el, section);
      requestAnimationFrame(() => section.focus({ preventScroll: true }));
    }
  };
  const label = timeline
    ? hi
      ? "कार्यक्रम"
      : "Schedule"
    : hi
      ? "विवरण"
      : "Details";
  return (
    <div className="invitation registerFrame">
      <div
        className={"rgStage" + (data.palette ? " rgMadder" : "")}
        lang={hi ? "hi" : "en"}
        ref={stage}
        style={
          {
            ...theme({ design, data }),
            "--rgCloth": "url(" + publicPath(design.assets[1]) + ")",
            "--rgLandscape": "url(" + publicPath(design.assets[0]) + ")",
          } as CSSProperties
        }
      >
        <div className="rgBar">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => show(true)}
          >
            <CalendarDays size={16} />
            {label}
          </button>
        </div>
        {menu && (
          <Modal label={label} style="rgMenu" close={() => show(false)}>
            <h2>{label}</h2>
            {timeline ? (
              <>
                {" "}
                <p>
                  {hi ? "स्थानीय समय" : "Local time"} ·{" "}
                  {data.timezone.replaceAll("_", " ")}
                </p>
                {data.events.map((event, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() =>
                      go(".rgEventRow:nth-of-type(" + (i + 1) + ")")
                    }
                  >
                    <small>
                      {displayDate(event.date, hi)} ·{" "}
                      {hi ? event.time : guestTime(event.time)}
                    </small>
                    <strong>{event.title}</strong>
                    {venue && <span>{event.venue}</span>}
                  </button>
                ))}
              </>
            ) : (
              <>
                <button type="button" onClick={() => go(".rgInvite")}>
                  {displayDate(data.date, hi)}
                </button>
                {venue && (
                  <button type="button" onClick={() => go(".rgEventRow")}>
                    {data.events[weddingIndex]?.venue}
                  </button>
                )}
              </>
            )}
            {itinerary && (
              <button type="button" onClick={() => go(".rgPlan")}>
                {hi ? "यात्रा कार्यक्रम" : "Itinerary"}
              </button>
            )}
            {hasContact(data) && (
              <button type="button" onClick={() => go(".rgHelp")}>
                {hi ? "संपर्क करें" : "Get in touch"}
              </button>
            )}
            {data.enabled.rsvp && (
              <button type="button" onClick={() => go(".rsvp")}>
                {hi ? "जवाब दें" : "RSVP"}
              </button>
            )}
          </Modal>
        )}
        <GuestTools data={data} settings={data.rooftops} />
        <MarginTrail reader={reader} theme="register" />
        <div
          className="rgScroll"
          role="region"
          aria-label={hi ? "निमंत्रण" : "Invitation details"}
          tabIndex={0}
          ref={reader}
        >
          <div className="rgRoll">
            <section
              className={"rgCover rgPainting" + (long > 18 ? " rgLong" : "")}
            >
              <SiteImage
                className="rgPicture"
                src={design.assets[0]}
                fill
                alt=""
                unoptimized
                preload
              />
              <div className="rgHead">
                <div className="rgKicker">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </div>
                <h1
                  aria-label={couple.map((p) => p.name).join(" & ")}
                  style={
                    {
                      "--rg-name":
                        Math.max(
                          7,
                          Math.min(
                            hasIndic(names.join("")) ? 10 : 17.5,
                            100 / long,
                          ),
                        ) + "cqw",
                    } as CSSProperties
                  }
                >
                  <span>{names[0]}</span>
                  <em>&amp;</em>
                  <span>{names[1]}</span>
                </h1>
                <div className="rgWhen">{displayDate(data.date, hi)}</div>
              </div>
              <p className="rgHint">
                {hi ? "नीचे स्क्रॉल करें" : "Scroll to join the celebrations"}
                <ArrowDown size={18} />
              </p>
              <SilkMotion scene={0} />
            </section>
            <section tabIndex={-1} className="rgInvite rgPaper">
              {data.blessing?.trim() && (
                <p className="rgBlessing">{data.blessing}</p>
              )}
              <div className="rgKicker">
                {hi ? "सस्नेह निमंत्रण" : "With our families"}
              </div>
              <h2>
                {data.partner1.name}
                <em> &amp; </em>
                {data.partner2.name}
              </h2>
              <p className="rgMessage">{data.message}</p>
              <div className="rgWhen">{displayDate(data.date, hi)}</div>
              {data.enabled.countdown && <Countdown data={data} />}
              <button
                className="rgOutline"
                type="button"
                onClick={() => saveDate(data)}
              >
                <CalendarDays size={16} />
                {hi ? "कैलेंडर में जोड़ें" : "Save to calendar"}
              </button>
            </section>
            {(timeline || venue) && (
              <section className="schedule rgSchedule" aria-label={label}>
                {artworks.map(
                  (scene, i) =>
                    (timeline || i === weddingIndex) && (
                      <EventScene
                        key={i}
                        {...{ design, data, scene, index: i }}
                      />
                    ),
                )}
              </section>
            )}
            {(itinerary || hasContact(data)) && (
              <section tabIndex={-1} className="rgPlan rgPaper">
                {itinerary && (
                  <>
                    {" "}
                    <div className="rgKicker">
                      {hi ? "स्थानीय समय" : "Local time"} ·{" "}
                      {data.timezone.replaceAll("_", " ")}
                    </div>
                    <h2>{hi ? "यात्रा कार्यक्रम" : "Your itinerary"}</h2>
                    <Plan data={data} venue={venue} />
                  </>
                )}{" "}
                {hasContact(data) && (
                  <div tabIndex={-1} className="rgHelp">
                    <h3>{hi ? "संपर्क करें" : "Get in touch"}</h3>
                    <GuestContacts data={data} />
                  </div>
                )}
              </section>
            )}
            {hasCouple && (
              <section className="rgCouple rgPaper">
                <div className="rgKicker">
                  {hi ? "वर और वधू" : "The two of us"}
                </div>
                <RegisterVoices data={data} people={people} />
              </section>
            )}
            {hasStory && (
              <section className="rgStory story rgPaper">
                <div className="rgKicker">
                  {hi ? "हमारे शब्दों में" : "In our words"}
                </div>
                <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                <p>{data.story}</p>
              </section>
            )}
            {hasGallery && (
              <section className="rgAlbum gallery rgPaper">
                <GuestAlbum data={data} />
              </section>
            )}
            {data.enabled.rsvp && (
              <section tabIndex={-1} className="rgReply rsvp rgPaper">
                <GuestReply data={data} />
              </section>
            )}
            <section className="rgColophon">
              <SiteImage src={design.assets[3]} alt="" fill unoptimized />
              <div>
                <p>{hi ? "सप्रेम" : "With love,"}</p>
                <h2>{names.join(" & ")}</h2>
                <p>{displayDate(data.date, hi)}</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
