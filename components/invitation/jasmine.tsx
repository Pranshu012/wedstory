"use client";
import { useLayoutEffect, useRef } from "react";
import { ArrowUp, ChevronDown, MapPin } from "lucide-react";
import {
  displayDate,
  directions,
  zoneLabel,
  type WeddingContent,
} from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { hasContact } from "@/lib/contacts";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { useDeviceFit, useTourAlignment, alignChapter } from "./device-fit";
import { GuestTools } from "./guest-tools";
import { GuestAlbum, GuestReply } from "./guest-sections";
import { GuestContacts } from "./guest-contacts";
import { Plan } from "./palace";
import { Countdown } from "./inside";
import { MarginTrail } from "./margin-trail";
import { WeddingWeek } from "./wedding-week";

function Kolam() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 142 46"
      className="jsKolam"
      fill="none"
      stroke="currentColor"
    >
      <path
        pathLength="1"
        d="M1 23H19Q31 3 41 23T61 23T81 23T101 23Q111 43 123 23H141 M123 23Q111 3 101 23T81 23T61 23T41 23Q31 43 19 23 M51 23L66 8Q71 3 76 8L91 23L76 38Q71 43 66 38Z"
      />
      {[31, 51, 71, 91, 111].map((x) => (
        <circle key={x} cx={x} cy="23" r="2.3" fill="currentColor" />
      ))}
    </svg>
  );
}

function Mandapam({ data, design, last }: InviteProps & { last: boolean }) {
  const hi = data.language === "Hindi",
    timeline = data.rooftops?.timeline !== false,
    places = data.rooftops?.venue !== false;
  const list = timeline
    ? data.events
    : data.events.filter(
        (e, i, all) =>
          all.findIndex(
            (item) => item.address === e.address && item.venue === e.venue,
          ) === i,
      );
  return (
    <section className="schedule jsProgram" tabIndex={-1}>
      <div className="jsHall">
        <Photo
          src={design.assets[1]}
          alt={
            hi
              ? "दीपों से सजा मंडप"
              : "Sunlight falling across brass lamps and the wedding mandapam"
          }
        />
        <i aria-hidden />
      </div>
      <div className="jsPage">
        <h2>
          {timeline
            ? hi
              ? "विवाह के उत्सव"
              : "The celebrations"
            : hi
              ? "समारोह स्थल"
              : "Our venues"}
        </h2>
        {timeline && (
          <p className="jsSmall">
            {hi ? "स्थानीय समय" : "Local time"} · {zoneLabel(data.timezone)}
          </p>
        )}
        {list.map((e, i) => {
          const title = timeline ? (
            <>
              <small>
                {displayDate(e.date, hi)} · {guestTime(e.time)}
              </small>
              {e.title}
            </>
          ) : (
            e.venue
          );
          return (
            <article key={i} tabIndex={-1}>
              {places ? (
                <details open={i === (last ? list.length - 1 : 0)}>
                  <summary>
                    <span>{title}</span>
                    <ChevronDown size={19} aria-hidden />
                  </summary>
                  <div>
                    {timeline && <strong>{e.venue}</strong>}
                    <p>{e.address}</p>
                    <a href={directions(e)} target="_blank" rel="noreferrer">
                      <MapPin size={15} aria-hidden />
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

function Voices({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi";
  const voice = (p: WeddingContent["partner1"]) => (
    <div className="jsVoice">
      <h3>{p.name}</h3>
      {data.rooftops?.families !== false && p.family?.trim() && (
        <p>{p.family}</p>
      )}
      {p.bio?.trim() && <blockquote>{p.bio}</blockquote>}
    </div>
  );
  return (
    <section className="jsKin jsPage" tabIndex={-1}>
      <h2 className="jsSmall">{hi ? "सप्रेम" : "With love from"}</h2>
      {voice(data.partner1)}
      {data.portrait ? (
        <div className="jsPortrait">
          <Photo
            src={data.portrait}
            alt={data.partner1.name + " & " + data.partner2.name}
          />
        </div>
      ) : (
        <Kolam />
      )}
      {voice(data.partner2)}
    </section>
  );
}

function Swing({ src, night = false }: { src: string; night?: boolean }) {
  return (
    <div className="jsPainting" aria-hidden>
      <Photo src={src} alt="" priority={!night} />
      {night ? (
        <>
          <i className="jsWick" />
          <i className="jsWick right" />
          <i className="jsWater" />
        </>
      ) : (
        <i className="jsCrest" />
      )}
    </div>
  );
}

export function Jasmine({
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
        ? ".jsCover"
        : step === 2 && plan
          ? ".schedule"
          : step === 3 && kin
            ? ".jsKin"
            : step === 3 && story
              ? ".story"
              : step === 3 && album
                ? ".gallery"
                : step === 4 && reply
                  ? ".rsvp"
                  : ".jsLetter"
      : "");
  useDeviceFit(stage);
  useTourAlignment(reader, target);
  useLayoutEffect(() => {
    const root = reader.current!,
      dest = jump && root.querySelector<HTMLElement>(jump);
    if (dest) alignChapter(root, dest);
  }, [jump]);
  useLayoutEffect(() => {
    const root = reader.current!;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("jsSeen");
            observer.unobserve(target);
          }
        }),
      { root, threshold: 0.07 },
    );
    root
      .querySelectorAll(".jsHall,.jsVoice,.jsPortrait,.jsKolam,.jsEnd")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [kin, plan, story, album, reply, help, data.portrait]);
  function go(selector: string) {
    const root = reader.current!,
      dest = root.querySelector<HTMLElement>(selector);
    if (dest) {
      alignChapter(root, dest);
      dest.focus({ preventScroll: true });
    }
  }
  const schedule =
    settings?.timeline === false
      ? hi
        ? "स्थान"
        : "Venues"
      : hi
        ? "कार्यक्रम"
        : "View schedule";
  return (
    <div className="invitation jsFrame">
      <div
        ref={stage}
        className="jsStage"
        style={theme({ design, data })}
        lang={hi ? "hi" : "en"}
      >
        <GuestTools data={data} settings={settings} />
        <MarginTrail theme="jasmine" reader={reader} />
        <div
          className="jsScroll"
          ref={reader}
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
        >
          <div className="jsBook">
            <section className="jsCover" tabIndex={-1}>
              <header>
                {data.blessing?.trim() ? (
                  <p className="jsPrayer">{data.blessing}</p>
                ) : (
                  <p className="jsSmall">
                    {hi ? "शुभ विवाह" : "The wedding of"}
                  </p>
                )}
                <h1>
                  <Names data={data} />
                </h1>
                <strong className="jsSmall">
                  {displayDate(data.date, hi)}
                </strong>
                <div className="jsLinks">
                  {plan && (
                    <button type="button" onClick={() => go(".schedule")}>
                      {schedule}
                    </button>
                  )}
                  {(reply || help) && (
                    <button
                      type="button"
                      onClick={() => go(reply ? ".rsvp" : ".jsHelp")}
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
              <Swing src={design.assets[0]} />
              <div className="jsFollow" aria-hidden>
                {hi ? "नीचे देखें" : "Scroll to explore"}
                <ChevronDown size={16} />
              </div>
            </section>
            <section className="jsLetter jsPage" tabIndex={-1}>
              <Kolam />
              <h2>
                {data.jasmine?.welcome?.trim() ||
                  (hi ? "स्नेह निमंत्रण" : "Our invitation")}
              </h2>
              <p>{data.message}</p>
              <WeddingWeek scene="jasmine" data={data} />
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
            </section>
            {plan && (
              <Mandapam
                data={data}
                design={design}
                last={target === ".schedule article:last-of-type"}
              />
            )}
            {kin && <Voices data={data} />}
            {story && (
              <section className="story jsStory jsPage" tabIndex={-1}>
                <Kolam />
                <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                <p>{data.story}</p>
              </section>
            )}
            {album && (
              <section className="gallery jsAlbum jsPage" tabIndex={-1}>
                <GuestAlbum data={data} />
              </section>
            )}
            {reply && (
              <section className="rsvp jsReply jsPage" tabIndex={-1}>
                <Kolam />
                <GuestReply data={data} />
              </section>
            )}
            {help && (
              <section className="jsHelp jsPage" tabIndex={-1}>
                <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                <GuestContacts data={data} />
              </section>
            )}
            <section className="jsEnd">
              <header>
                <h2>
                  {data.jasmine?.farewell?.trim() ||
                    (hi
                      ? "आपका इंतज़ार रहेगा"
                      : "There’s a place for you beside us.")}
                </h2>
                <p>
                  <Names data={data} />
                </p>
                <button
                  type="button"
                  onClick={() => go(plan ? ".schedule" : ".jsCover")}
                >
                  <ArrowUp size={16} aria-hidden />
                  {plan ? schedule : hi ? "शुरुआत" : "Back to the start"}
                </button>
              </header>
              <Swing src={design.assets[2]} night />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
