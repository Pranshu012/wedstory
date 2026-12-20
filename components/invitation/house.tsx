"use client";
import { useState, useRef, useEffect, useId, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  MapPin,
  MoonStar,
  Sun,
  Sunrise,
  Sunset,
  Check,
  MailOpen,
} from "lucide-react";
import Image from "@/components/site-image";
import { publicPath } from "@/lib/assets";
import { directions, displayDate } from "@/lib/content";
import { lightAt } from "@/lib/hours";
import { Names, Photo, type InviteProps } from "./covers";

type Light = ReturnType<typeof lightAt>;
const lights = {
  morning: [0, "Morning", "सुबह", Sunrise],
  noon: [2, "Afternoon", "दोपहर", Sun],
  gold: [3, "Golden hour", "सुनहरी शाम", Sunset],
  night: [4, "Evening", "रात", MoonStar],
  neutral: [0, "Courtyard", "आँगन", Sun],
} as const;

export function scrollReader(el: HTMLElement, to: Element) {
  const scene = el.querySelector<HTMLElement>(".hoursStage");
  const offset =
    scene &&
    getComputedStyle(scene).position === "sticky" &&
    scene.offsetWidth >= el.clientWidth - 1
      ? scene.offsetHeight
      : 0;
  el.scrollTop +=
    ((to.getBoundingClientRect().top - el.getBoundingClientRect().top) *
      el.offsetHeight) /
      el.getBoundingClientRect().height -
    offset;
}

function Mark() {
  return (
    <svg
      className="hoursMark"
      viewBox="0 0 152 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      <path d="M2 51h148M34 56h84M60 61h32M53 51a23 23 0 0 1 46 0" />
      {Array.from({ length: 17 }, (_, i) => (
        <path
          key={i}
          d={i % 2 ? "M76 23V15" : "M76 24V8l-2-3 2-3 2 3-2 3"}
          transform={"rotate(" + (i - 8) * 10 + " 76 51)"}
        />
      ))}
      <path d="M24 51q0-12-13-14 1 10 13 14Zm104 0q0-12 13-14-1 10-13 14Z" />
    </svg>
  );
}
function Courtyard({
  design,
  light,
  cover = false,
}: Pick<InviteProps, "design"> & { light: Light; cover?: boolean }) {
  const lamp = useId();
  return (
    <div className="hoursArt" data-light={light} aria-hidden="true">
      {(["morning", "noon", "gold", "night"] as const).map((band, i) => {
        if (cover && i) return null;
        const src = design.assets[lights[band][0]];
        return (
          <picture key={band} className={!i || light === band ? "lit" : ""}>
            <source
              media="(max-width:740px)"
              srcSet={publicPath(src.replace(".webp", "-small.webp"))}
            />
            <Image
              fill
              unoptimized
              loading="eager"
              fetchPriority={i ? "low" : "high"}
              src={src}
              alt=""
              onError={(e) => {
                e.currentTarget.hidden = true;
              }}
            />
          </picture>
        );
      })}
      <svg viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={lamp}>
            <stop stopColor="#fff3aa" stopOpacity=".85" />
            <stop offset="1" stopColor="#ffa346" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="hoursRays" fill="#fff8c6">
          <path d="M1220 0h116L120 1024H0V942Z M1365 0h30L280 1024h-90Z" />
        </g>
        <g className="hoursLamps" fill={"url(#" + lamp + ")"}>
          {[
            [568, 479],
            [946, 481],
            [1258, 491],
            [1494, 488],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="74" />
          ))}
        </g>
      </svg>
      {[0, 1, 2, 3, 4].map((i) => (
        <i
          key={i}
          style={{
            backgroundImage: "url(" + publicPath("/art/house-petal.webp") + ")",
          }}
        />
      ))}
    </div>
  );
}

export function HouseCover({
  design,
  data,
  opening,
  onOpen,
  onSkip,
  onEvents,
}: InviteProps & {
  opening: boolean;
  onOpen: () => void;
  onSkip: () => void;
  onEvents: () => void;
}) {
  const hi = data.language === "Hindi";
  const skip = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!opening) return;
    skip.current?.focus({ preventScroll: true });
    const timer = setTimeout(onSkip, design.opening.duration * 1000);
    return () => clearTimeout(timer);
  }, [opening, onSkip, design.opening.duration]);
  return (
    <div
      className={"unseal hoursCover" + (opening ? " entering" : "")}
      lang={hi ? "hi" : "en"}
    >
      <div className="hoursPainting">
        <Courtyard design={design} light="morning" cover />
      </div>
      <div className="hoursPaper">
        <div className="hoursFace">
          <Mark />
          <span className="hoursKicker">
            {hi ? "शुभ विवाह" : "The wedding of"}
          </span>
          <div className="hoursNames">
            <Names data={data} />
          </div>
          <div className="hoursDate">{displayDate(data.date, hi)}</div>
          <div className="hoursActions">
            {opening ? (
              <button
                type="button"
                ref={skip}
                className="hoursOpen"
                onClick={onSkip}
              >
                {hi ? "आगे बढ़ें" : "Skip opening"}
              </button>
            ) : (
              <button type="button" className="hoursOpen" onClick={onOpen}>
                <MailOpen size={17} />
                {hi ? "निमंत्रण खोलें" : "Open invitation"}
              </button>
            )}
            <button type="button" className="hoursJump" onClick={onEvents}>
              {hi ? "कार्यक्रम देखें" : "View events"} <ArrowDown size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HouseInside({
  data,
  design,
  children,
  countdown,
  initialEvent = 0,
  reply,
}: InviteProps & {
  children?: ReactNode;
  initialEvent?: number;
  countdown: ReactNode;
  reply: ReactNode;
}) {
  const hi = data.language === "Hindi",
    t = (en: string, hindi: string) => (hi ? hindi : en);
  const [choice, choose] = useState(initialEvent);
  const selected = data.events[choice] ? choice : 0;
  const event = data.events[selected],
    light = lightAt(event?.time || "");
  const [, label, hindi, Icon] = lights[light];
  const schedule = useRef<HTMLElement>(null);
  const days = Array.from(new Set(data.events.map((e) => e.date)));
  function jump(day?: string, slot?: number) {
    const section = schedule.current,
      reader = section?.closest<HTMLElement>(".reader");
    if (!section || !reader) return;
    const index =
      slot ?? (day ? data.events.findIndex((e) => e.date === day) : -1);
    if (index >= 0) choose(index);
    const row = section.querySelectorAll("article")[index];
    const target = row || section;
    scrollReader(reader, target);
    if (row)
      reader.scrollTop -=
        section.querySelector<HTMLElement>(".hoursDial")?.offsetHeight || 0;
    if (slot !== undefined) return;
    target
      .querySelector<HTMLElement>(row ? "button" : "h3")
      ?.focus({ preventScroll: true });
  }
  return (
    <div className="inside hours" lang={hi ? "hi" : "en"}>
      <div className="hoursStage">
        <Courtyard design={design} light={light} />
        <div className="hoursClock" aria-live="polite" aria-atomic="true">
          <Icon size={18} />
          {t(label, hindi)} {event?.time && " · " + event.time}
          <span className="sr-only">{event?.title}</span>
        </div>
      </div>
      <div className="hoursBook">
        <section className="hoursWelcome">
          <Mark />
          {data.blessing && <p className="hoursBlessing">{data.blessing}</p>}
          <h2>
            <Names data={data} />
          </h2>
          <p>{data.message}</p>
          {(data.partner1.family || data.partner2.family) && (
            <div className="hoursFamily">
              <span className="hoursKicker">
                {t("Together with", "परिवार सहित")}
              </span>
              {[data.partner1.family, data.partner2.family].map(
                (family, i) => family && <div key={i}>{family}</div>,
              )}
            </div>
          )}
          <div className="hoursDate">{displayDate(data.date, hi)}</div>
          {countdown}
          <button type="button" className="hoursJump" onClick={() => jump()}>
            {t("View events", "कार्यक्रम देखें")} <ArrowDown size={16} />
          </button>
        </section>
        <section className="schedule" ref={schedule}>
          <span className="hoursKicker">
            {t("In the courtyard", "हमारे आँगन में")}
          </span>
          <h3 tabIndex={-1}>{t("The celebrations", "विवाह कार्यक्रम")}</h3>
          <p>
            {t(
              "Choose a time to change the light.",
              "आँगन की रोशनी बदलने के लिए समय चुनें।",
            )}
          </p>
          <small>
            {t("Local time", "स्थानीय समय")} ·{" "}
            {data.timezone.replaceAll("_", " ")}
          </small>
          {days.length > 1 && (
            <div className="hoursDays">
              {days.map((day) => (
                <button type="button" key={day} onClick={() => jump(day)}>
                  {displayDate(day, hi)} <ArrowDown size={14} />
                </button>
              ))}
            </div>
          )}
          {data.events.length > 1 && data.events.length <= 5 && (
            <div
              className="hoursDial"
              role="group"
              aria-label={t("Jump to ceremony", "समारोह चुनें")}
            >
              {data.events.map((e, i) => {
                const Glyph = lights[lightAt(e.time)][3];
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={selected === i}
                    onClick={() => jump(undefined, i)}
                    aria-label={[e.time, e.title, displayDate(e.date, hi)].join(
                      " · ",
                    )}
                  >
                    <Glyph size={20} />
                    {e.time || "—"}
                  </button>
                );
              })}
            </div>
          )}
          {data.events.map((e, i) => {
            const [, en, hin, Symbol] = lights[lightAt(e.time)];
            return (
              <article key={i}>
                <div className="hoursRow">
                  <button
                    type="button"
                    aria-pressed={selected === i}
                    onClick={() => choose(i)}
                    aria-label={[e.time, e.title, t(en, hin)].join(" · ")}
                  >
                    <Symbol size={18} />
                    {e.time || "—"}
                    {selected === i && <Check size={15} />}
                  </button>
                  <strong>{displayDate(e.date, hi)}</strong>
                </div>
                <h4>{e.title}</h4>
                <p>
                  <b>{e.venue}</b>
                  <br />
                  {e.address}
                </p>
                <a href={directions(e)} target="_blank" rel="noreferrer">
                  <MapPin size={16} />
                  {t("Get directions", "रास्ता देखें")}
                </a>
              </article>
            );
          })}
        </section>
        {data.enabled.story && data.story && (
          <section className="story">
            <Mark />
            <h3>{t("Our story", "हमारी कहानी")}</h3>
            <p>{data.story}</p>
          </section>
        )}
        {data.enabled.gallery && !!data.gallery.length && (
          <section className="gallery">
            <h3>{t("Our photographs", "हमारी तस्वीरें")}</h3>
            {data.gallery.map((src, i) => (
              <figure key={i}>
                <Photo
                  src={src}
                  alt={t("Wedding photograph ", "विवाह की तस्वीर ") + (i + 1)}
                />
              </figure>
            ))}
          </section>
        )}
        {data.contact && (
          <section className="hoursHelp">
            <span className="hoursKicker">
              {t("Guest assistance", "अतिथि सहायता")}
            </span>
            <p>{data.contact}</p>
          </section>
        )}
        {reply}
        <div className="closing">
          <svg
            className="hoursLantern"
            viewBox="0 0 128 115"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            aria-hidden="true"
          >
            <path d="M64 0v22m0 9a4.5 4.5 0 1 0-.1 0L44 48h40L64 31Zm-20 17 5 38h30l5-38M54 48l3 38m17-38-3 38m-24 0h34v5H47zM56 91l8 10 8-10m-8 10v12M43 37l-8-9m-1 20-10-4m9 21H18m18 16-11 5m60-49 8-9m1 20 10-4M95 65h15M92 81l11 5" />
            <path fill="currentColor" d="M64 61q-9 17 0 17 9 0 0-17" />
          </svg>
          <div className="hoursKicker">{t("With love", "स्नेह सहित")}</div>
          <p>
            <Names data={data} />
          </p>
          <button className="hoursJump" type="button" onClick={() => jump()}>
            {t("Back to events", "कार्यक्रम पर लौटें")} <ArrowUp size={15} />
          </button>
          {children}
        </div>
      </div>
    </div>
  );
}
