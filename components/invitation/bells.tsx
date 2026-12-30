"use client";
import "@/app/bells.css";
import { useLayoutEffect, type CSSProperties } from "react";
import { ArrowUp, ChevronDown } from "lucide-react";
import { publicPath } from "@/lib/assets";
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

// Each point is a lamp on the two strands painted into the willow.
const lamps = [
  [12, 344],
  [67, 360],
  [105, 370],
  [134, 378],
  [165, 374],
  [210, 407],
  [249, 390],
  [270, 273],
  [309, 295],
  [339, 324],
  [370, 302],
  [415, 271],
  [465, 313],
  [510, 337],
  [557, 357],
  [613, 370],
];

function Swallows() {
  return (
    <svg className="blBirds" viewBox="0 0 400 90" aria-hidden>
      {[0, 1].map((i) => (
        <g className="blFlight" key={i}>
          <g
            transform={i ? "translate(168 41) scale(.72)" : "translate(125 29)"}
          >
            <path d="M-18 -2L-3 0Q4 -4 10 -1L15 0L5 2L-4 3L-15 7L-9 2Z" />
            <path
              className="blWing"
              d="M3 0Q-6 -14 -19 -12L-5 2Q-4 12 -19 15Q1 12 3 0"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}
export function Bells({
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
  } = useBookReader(data, "bl", { target, step, startOpen });
  useLayoutEffect(() => {
    const root = reader.current!;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (target.classList.contains("blEnd")) {
            target.classList.toggle("blSeen", isIntersecting);
            root.parentElement?.classList.toggle("blDusk", isIntersecting);
          } else if (isIntersecting) {
            target.classList.add("blSeen");
            observer.unobserve(target);
          }
      },
      { root, threshold: 0.08 },
    );
    root
      .querySelectorAll(".blBell,.blNave,.blVoice,.blEnd,.blPortrait")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [reader, plan, kin, story, data.portrait, data.date]);
  const tools = (
    <div className="blLinks">
      {plan && (
        <button type="button" onClick={() => go(".schedule")}>
          {schedule}
        </button>
      )}
      {(reply || help) && (
        <button type="button" onClick={() => go(reply ? ".rsvp" : ".blHelp")}>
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
    <div className="invitation blFrame">
      <div
        ref={stage}
        className="blStage"
        style={
          {
            ...theme({ design, data }),
            "--morning": "url(" + publicPath(design.assets[0]) + ")",
            "--evening": "url(" + publicPath(design.assets[2]) + ")",
          } as CSSProperties
        }
        lang={hi ? "hi" : "en"}
      >
        <GuestTools data={data} settings={settings} />
        <MarginTrail theme="bells" reader={reader} />
        <div
          ref={reader}
          className="blScroll"
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
        >
          <div className="blBook">
            <section className="blCover" tabIndex={-1}>
              <div className="blTitle">
                <div className="blLabel">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </div>
                <h1>
                  <Names data={data} />
                </h1>
                <strong>{displayDate(data.date, hi)}</strong>
                {tools}
              </div>
              <div className="blMeadow">
                <Photo
                  src={design.assets[0]}
                  alt={
                    hi
                      ? "चर्च की ओर जाते दूल्हा और दुल्हन"
                      : "A bride and groom taking the meadow path to a country chapel"
                  }
                  priority
                />
                <Swallows />
                <div className="blCue" aria-hidden>
                  {hi ? "नीचे देखें" : "Scroll to explore"}
                  <ChevronDown size={17} />
                </div>
              </div>
            </section>
            <section className="blLetter" tabIndex={-1}>
              <div className="blPage">
                {data.blessing?.trim() && (
                  <p className="blPrayer">{data.blessing}</p>
                )}
                <h2>
                  {data.bells?.welcome?.trim() ||
                    (hi ? "स्नेह निमंत्रण" : "Together with our families")}
                </h2>
                <p>{data.message}</p>
              </div>
              <WeddingWeek scene="bells" data={data} />
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
            </section>
            {kin && (
              <section className="blKin blPage" tabIndex={-1}>
                {data.portrait && (
                  <div className="blPortrait">
                    <Photo
                      src={data.portrait}
                      alt={data.partner1.name + " & " + data.partner2.name}
                    />
                  </div>
                )}
                <h2 className="blLabel">{hi ? "सप्रेम" : "With love from"}</h2>
                {[data.partner1, data.partner2].map((person, i) => (
                  <div key={i} className="blVoice">
                    <h3>{person.name}</h3>
                    {settings?.families !== false && person.family?.trim() && (
                      <p>{person.family}</p>
                    )}
                    {person.bio?.trim() && (
                      <blockquote>“{person.bio}”</blockquote>
                    )}
                  </div>
                ))}
              </section>
            )}
            {story && (
              <section className="story blStory blPage" tabIndex={-1}>
                <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                <p>{data.story}</p>
              </section>
            )}
            {album && (
              <section className="gallery blAlbum blPage" tabIndex={-1}>
                <GuestAlbum data={data} />
              </section>
            )}
            {plan && (
              <section className="blProgram">
                <div className="blNave">
                  <Photo
                    src={design.assets[1]}
                    alt={
                      hi
                        ? "चर्च का प्रार्थना स्थल"
                        : "Sunlight falling through stained glass onto the chapel aisle"
                    }
                  />
                </div>
                <CeremonyList
                  data={data}
                  last={target === ".schedule article:last-of-type"}
                  variant="bl"
                />
              </section>
            )}
            {(reply || help) && (
              <div className="blHospitality">
                {reply && (
                  <section className="rsvp blReply blPage" tabIndex={-1}>
                    <GuestReply data={data} />
                  </section>
                )}
                {help && (
                  <section className="blHelp blPage" tabIndex={-1}>
                    <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                    <GuestContacts data={data} />
                  </section>
                )}
              </div>
            )}

            <section className="blEnd">
              <div className="blWaltz">
                <Photo
                  src={design.assets[2]}
                  alt={
                    hi
                      ? "झिलमिलाती रोशनी में पहला नृत्य"
                      : "A first dance beneath lights strung through a willow tree"
                  }
                />
                <svg aria-hidden viewBox="0 0 623 1250">
                  {lamps.map(([x, y], i) => (
                    <circle
                      key={x}
                      cx={x}
                      cy={y}
                      r="7"
                      style={{ animationDelay: 0.3 + i * 0.085 + "s" }}
                    />
                  ))}
                </svg>
              </div>
              <div className="blSign blPage">
                <h2>
                  {data.bells?.farewell?.trim() ||
                    (hi ? "आपका इंतज़ार रहेगा" : "We can’t wait to see you.")}
                </h2>
                <p>
                  <Names data={data} />
                </p>
                <button
                  type="button"
                  onClick={() => go(plan ? ".schedule" : ".blCover")}
                >
                  <ArrowUp size={16} aria-hidden />
                  {plan ? schedule : hi ? "शुरुआत" : "Back to the start"}
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
