"use client";
import { GuestTools } from "./guest-tools";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { MarginTrail } from "./margin-trail";
import { SilkMotion } from "./silk-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Mail,
  Maximize2,
  Navigation,
} from "lucide-react";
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

function saveDate(data: WeddingContent) {
  const day = data.date.replaceAll("-", "");
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const names = [data.partner1.name, data.partner2.name]
    .join(" & ")
    .replace(/[\\,;]/g, "\\$&")
    .replace(/[\r\n]/g, " ");
  const summary = data.language === "Hindi" ? "विवाह" : "Wedding";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vowra//Wedding//EN",
    "BEGIN:VEVENT",
    "UID:" + crypto.randomUUID() + "@vowra",
    "DTSTAMP:" + stamp,
    "DTSTART;VALUE=DATE:" + day,
    "SUMMARY:" + summary + " · " + names,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }),
  );
  a.download = "Wedding-" + day + ".ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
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

function RegisterAlbum({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi";
  const count = data.gallery.length;
  const [page, setPage] = useState(0);
  const [large, setLarge] = useState(false);
  const index = Math.min(page, count - 1);
  const start = useRef<number | null>(null);
  const move = (delta: number) => setPage((index + delta + count) % count);
  const gestures = {
    onPointerDown: (e: React.PointerEvent) => {
      start.current = e.clientX;
    },
    onPointerCancel: () => {
      start.current = null;
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (start.current !== null && Math.abs(e.clientX - start.current) > 38) {
        move(e.clientX < start.current ? 1 : -1);
      }
      start.current = null;
    },
  };
  const controls = count > 1 && (
    <div className="rgAlbumNav">
      <button
        type="button"
        className="rgOutline"
        onClick={() => move(-1)}
        aria-label={hi ? "पिछली तस्वीर" : "Previous photo"}
      >
        <ArrowLeft size={15} />
        {hi ? "पिछली" : "Previous"}
      </button>
      <span aria-live="polite" className="rgCount">
        {index + 1} / {count}
      </span>
      <button
        type="button"
        className="rgOutline"
        onClick={() => move(1)}
        aria-label={hi ? "अगली तस्वीर" : "Next photo"}
      >
        {hi ? "अगली" : "Next"}
        <ArrowRight size={15} />
      </button>
    </div>
  );
  const image = (
    <Photo
      src={data.gallery[index]}
      alt={
        (hi ? "विवाह स्मृति " : "Wedding photograph ") +
        (index + 1) +
        (hi ? " / " : " of ") +
        count
      }
      sizes={large ? "90vw" : "560px"}
    />
  );
  return (
    <div className="rgAlbumInner">
      <div className="rgKicker">{hi ? "हमारी तस्वीरें" : "Our album"}</div>
      <h2>{hi ? "चुनिंदा झलकियाँ" : "Captured moments"}</h2>
      <figure
        {...gestures}
        tabIndex={0}
        onKeyDown={(e) => {
          if (count <= 1) return;
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div className="rgPrint" key={index}>
          {image}
        </div>
        <button
          type="button"
          className="rgOutline rgZoomTrigger"
          onClick={() => setLarge(true)}
        >
          <Maximize2 size={15} />
          {hi ? "बड़ा देखें" : "View larger"}
        </button>
      </figure>
      {controls}
      {large && (
        <Modal
          style="rgModal rgPhotoModal"
          label={hi ? "तस्वीरें" : "Photographs"}
          close={() => setLarge(false)}
        >
          <div className="rgFullPhoto" {...gestures}>
            {image}
          </div>
          {controls}
        </Modal>
      )}
    </div>
  );
}

function RegisterReply({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi";
  const [reply, setReply] = useState("");
  const [attending, setAttending] = useState(true);
  const [name, setName] = useState("");
  const [party, setParty] = useState(1);
  const count = Math.min(party, data.rsvp.guestLimit);
  return (
    <div className="rgReplyCard">
      <div className="rgKicker">
        <Mail size={15} />
        {hi ? "आरएसवीपी पूर्वावलोकन · केवल डेमो" : "RSVP preview · Demo only"}
      </div>
      <h2>{hi ? "क्या आप शामिल होंगे?" : "Will you join us?"}</h2>
      {data.rsvp.deadline && (
        <p className="rgMuted">
          {hi ? "कृपया जवाब दें:" : "Please reply by"}{" "}
          {displayDate(data.rsvp.deadline, hi)}
        </p>
      )}
      {reply ? (
        <div className="rgReplyDone" role="status">
          <Check size={22} />
          <h3>
            {hi ? "धन्यवाद, " : "Thank you, "}
            {name.trim()}
          </h3>
          <p>{reply}</p>
          <small>
            {hi
              ? "केवल पूर्वावलोकन · कोई जवाब नहीं भेजा गया।"
              : "Preview only · No reply was sent."}
          </small>
          <button
            type="button"
            className="rgOutline"
            onClick={() => setReply("")}
          >
            {hi ? "जवाब बदलें" : "Edit reply"}
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (hi) {
              setReply(
                attending
                  ? count === 1
                    ? "मैं शामिल होऊँगा/होऊँगी।"
                    : `हम ${count} मेहमान शामिल होंगे।`
                  : "मैं उपस्थित नहीं हो सकूँगा/सकूँगी, शुभकामनाएँ।",
              );
            } else {
              setReply(
                attending
                  ? count === 1
                    ? "I’ll be there."
                    : `We’ll be there, a party of ${count}.`
                  : "Unable to attend, sending our warmest wishes.",
              );
            }
          }}
        >
          <label>
            {hi ? "आपका नाम" : "Your name"}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              pattern={".*\\S.*"}
              maxLength={90}
              autoComplete="off"
              placeholder={hi ? "पूरा नाम लिखें" : "Full name"}
            />
          </label>
          <fieldset>
            <legend>{hi ? "उपस्थिति" : "Will you attend?"}</legend>
            <div className="rgReplyChoice">
              {[
                hi ? "शामिल होंगे" : "I’ll be there",
                hi ? "नहीं आ सकेंगे" : "Can’t attend",
              ].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  className={
                    attending === (i === 0) ? "rgTabIndigo" : "rgOutline"
                  }
                  aria-pressed={attending === (i === 0)}
                  onClick={() => setAttending(i === 0)}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          {attending && data.rsvp.guestLimit > 1 && (
            <label>
              {hi ? "मेहमानों की संख्या" : "Guests including you"}
              <select
                value={count}
                onChange={(e) => setParty(Number(e.target.value))}
              >
                {Array.from({ length: data.rsvp.guestLimit }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button type="submit" className="rgPrimary">
            {hi ? "जवाब का पूर्वावलोकन" : "Preview RSVP"}
            <ArrowRight size={16} />
          </button>
          <small className="rgMuted">
            {hi
              ? "केवल डेमो · जवाब इस पृष्ठ तक सीमित हैं।"
              : "Demo only · Replies stay on this page."}
          </small>
        </form>
      )}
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
            {data.contact?.trim() && (
              <button type="button" onClick={() => go(".rgHelp")}>
                {hi ? "अतिथि सहायता" : "Guest assistance"}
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
            {(itinerary || !!data.contact?.trim()) && (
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
                {data.contact?.trim() && (
                  <div tabIndex={-1} className="rgHelp">
                    <h3>{hi ? "अतिथि सहायता" : "Guest assistance"}</h3>
                    <p>{data.contact}</p>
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
                <RegisterAlbum data={data} />
              </section>
            )}
            {data.enabled.rsvp && (
              <section tabIndex={-1} className="rgReply rsvp rgPaper">
                <RegisterReply data={data} />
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
