"use client";
import "@/app/garba.css";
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

// Coordinates on the original textile. Reflections travel between sewn mirrors.
const highlights = {
  dance: [
    [46, 412],
    [109, 430],
    [185, 411],
    [252, 368],
    [308, 367],
    [407, 352],
    [451, 342],
    [487, 256],
    [452, 235],
    [438, 197],
  ],
  pheras: [
    [310, 506],
    [289, 521],
    [328, 527],
    [303, 484],
    [333, 498],
  ],
  kites: [
    [98, 349],
    [147, 372],
    [436, 348],
    [512, 336],
    [550, 322],
  ],
};
function Textile({
  scene,
  src,
  alt,
}: {
  scene: keyof typeof highlights;
  src: string;
  alt: string;
}) {
  return (
    <div className={"gaPanel ga-" + scene}>
      <Photo src={src} alt={alt} priority={scene === "dance"} />
      <svg viewBox="0 0 623 623" preserveAspectRatio="none" aria-hidden>
        {highlights[scene].map(([x, y], i) => (
          <g key={x} transform={"translate(" + x + " " + y + ")"}>
            <path
              className="gaFlash"
              style={{ animationDelay: 0.35 + i * 0.16 + "s" }}
              fill="#fffde3"
              d="M0 -25 Q2 -2 20 0Q2 2 0 25 Q-2 2 -20 0 Q-2 -2 0 -25Z"
            />
          </g>
        ))}
        {scene === "kites" && (
          <g className="gaKite">
            <path
              d="M10 285Q97 239 144 168"
              fill="none"
              stroke="#fff9cc"
              strokeWidth="1.5"
            />
            <g transform="translate(143 148) rotate(-24)">
              <path
                d="M0 -29L26 0L0 26L-26 0Z"
                fill="#047471"
                stroke="#fcde85"
                strokeWidth="2"
              />
              <path d="M0 -29L26 0L0 26Z" fill="#f6c34d" />
              <path
                d="M-26 0Q0 -14 26 0M0 26V-29"
                stroke="#4e1b21"
                fill="none"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
export function Garba({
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
  } = useBookReader(data, "ga", { target, step, startOpen });
  useLayoutEffect(() => {
    const root = reader.current!;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) {
            target.classList.add("gaSeen");
            observer.unobserve(target);
          }
      },
      { root, threshold: 0.08 },
    );
    root
      .querySelectorAll(".gaPanel,.gaStitch,.gaVoice,.gaRing,.gaPortrait")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [reader, plan, kin, story, data.portrait]);
  const tools = (
    <div className="gaLinks">
      {plan && (
        <button type="button" onClick={() => go(".schedule")}>
          {schedule}
        </button>
      )}
      {(reply || help) && (
        <button type="button" onClick={() => go(reply ? ".rsvp" : ".gaHelp")}>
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
    <div className="invitation gaFrame">
      <div
        ref={stage}
        className="gaStage"
        style={
          {
            ...theme({ design, data }),
            "--stitch": "url(" + publicPath("/art/garba-band.webp") + ")",
          } as CSSProperties
        }
        lang={hi ? "hi" : "en"}
      >
        <GuestTools data={data} settings={settings} />
        <MarginTrail theme="garba" reader={reader} />
        <div
          ref={reader}
          className="gaScroll"
          role="region"
          aria-label={hi ? "निमंत्रण" : "Wedding invitation"}
          tabIndex={0}
        >
          <div className="gaBook">
            <section className="gaCover gaSpread" tabIndex={-1}>
              <header className="gaTitle">
                {data.blessing?.trim() && (
                  <p className="gaPrayer">{data.blessing}</p>
                )}
                <div className="gaLabel">
                  {hi ? "शुभ विवाह" : "The wedding of"}
                </div>
                <h1>
                  <Names data={data} />
                </h1>
                <strong>{displayDate(data.date, hi)}</strong>
                {tools}
              </header>
              <Textile
                scene="dance"
                src={design.assets[0]}
                alt={
                  hi
                    ? "गरबा नृत्य"
                    : "A pair in scarlet and ivory dancing garba under a mango leaf toran"
                }
              />
              <div className="gaCue" aria-hidden>
                {hi ? "नीचे देखें" : "Scroll to explore"}
                <ChevronDown size={16} />
              </div>
            </section>
            <section className="gaLetter gaSpread" tabIndex={-1}>
              <div className="gaPage gaNote">
                <h2>
                  {data.garba?.welcome?.trim() ||
                    (hi ? "स्नेह निमंत्रण" : "Together with our families")}
                </h2>
                <p>{data.message}</p>
                {data.enabled.countdown && (
                  <Countdown
                    data={data}
                    immediate={step !== undefined || !!target}
                  />
                )}
              </div>
              <WeddingWeek scene="garba" data={data} />
            </section>
            {plan && (
              <section className="gaProgram gaSpread">
                <Textile
                  scene="pheras"
                  src={design.assets[1]}
                  alt={
                    hi
                      ? "विवाह के फेरे"
                      : "Embroidered wedding couple walking around the sacred fire"
                  }
                />
                <CeremonyList
                  data={data}
                  last={target === ".schedule article:last-of-type"}
                  variant="ga"
                />
              </section>
            )}
            {(kin || story || album) && <div className="gaBand" aria-hidden />}
            {(kin || story) && (
              <section className="gaKin gaSpread" tabIndex={-1}>
                <div className="gaPeople">
                  {data.portrait && (
                    <div className="gaPortrait">
                      <Photo
                        src={data.portrait}
                        alt={data.partner1.name + " & " + data.partner2.name}
                      />
                    </div>
                  )}
                  {kin && (
                    <div className="gaPage">
                      <h2 className="gaLabel">
                        {hi ? "सप्रेम" : "With love from"}
                      </h2>
                      {[data.partner1, data.partner2].map((person, i) => (
                        <div key={i} className="gaVoice">
                          <h3>{person.name}</h3>
                          {settings?.families !== false &&
                            person.family?.trim() && <p>{person.family}</p>}
                          {person.bio?.trim() && (
                            <blockquote>“{person.bio}”</blockquote>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {story && (
                  <div className="story gaStory gaPage" tabIndex={-1}>
                    <svg aria-hidden className="gaStitch" viewBox="0 0 310 64">
                      <path
                        d="M0 42 C65 39 62 5 112 10 S185 75 219 39 S261 14 310 28"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray="5 3"
                      />
                      <g className="gaTassel">
                        <path d="M157 30V43" stroke="#822342" strokeWidth="3" />
                        {Array.from({ length: 18 }, (_, j) => (
                          <path
                            key={j}
                            d="M157 49L157 37"
                            stroke={["#b50147", "#ef2770", "#db115b"][j % 3]}
                            strokeLinecap="round"
                            strokeWidth="3"
                            transform={"rotate(" + 20 * j + " 157 49)"}
                          />
                        ))}
                        <circle
                          cx="157"
                          cy="33"
                          r="4"
                          fill="#ffc94d"
                          stroke="#953817"
                        />
                        <circle cx="157" cy="49" r="3" fill="#ffe3a1" />
                      </g>
                    </svg>
                    <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                    <p>{data.story}</p>
                  </div>
                )}
              </section>
            )}
            {album && (
              <section className="gallery gaAlbum gaPage" tabIndex={-1}>
                <GuestAlbum data={data} />
              </section>
            )}
            {(reply || help) && (
              <div className="gaHospitality gaSpread">
                {reply && (
                  <section className="rsvp gaReply gaPage" tabIndex={-1}>
                    <GuestReply data={data} />
                  </section>
                )}
                {help && (
                  <section className="gaHelp gaPage" tabIndex={-1}>
                    <h2>{hi ? "संपर्क करें" : "Get in touch"}</h2>
                    <GuestContacts data={data} />
                  </section>
                )}
              </div>
            )}
            <section className="gaEnd gaSpread">
              <Textile
                scene="kites"
                src={design.assets[2]}
                alt={
                  hi
                    ? "छत पर साथ"
                    : "The couple watching kites above the old city"
                }
              />
              <footer className="gaPage">
                <h2>
                  {data.garba?.farewell?.trim() ||
                    (hi ? "आपका इंतज़ार रहेगा" : "Join us for one more round.")}
                </h2>
                <p>
                  <Names data={data} />
                </p>
                <button
                  type="button"
                  onClick={() => go(plan ? ".schedule" : ".gaCover")}
                >
                  <ArrowUp size={16} aria-hidden />
                  {plan ? schedule : hi ? "शुरुआत" : "Back to the start"}
                </button>
              </footer>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
