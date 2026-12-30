"use client";
import "@/app/rooftops.css";
import { WeddingWeek } from "./wedding-week";
import { hasContact } from "@/lib/contacts";
import { GuestContacts } from "./guest-contacts";
import { GuestTools } from "./guest-tools";
import { MarginTrail } from "./margin-trail";
import {
  useState,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  MapPin,
  Menu,
  Sparkles,
  RotateCcw,
  Mail,
  Navigation,
  Pause,
  Play,
  Maximize2,
} from "lucide-react";
import { displayDate, directions, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { publicPath } from "@/lib/assets";
import { Modal } from "../dialog";
import { Photo, Names, theme, type InviteProps } from "./covers";
import { Plan } from "./palace";
import { Countdown } from "./inside";
import { Album, Reply } from "./river";
import { RoofLights } from "./roof-lights";
import { useDeviceFit, useTourAlignment } from "./device-fit";

type Props = InviteProps & {
  step?: number;
  target?: string;
  startOpen?: boolean;
  onPage?: (opened: boolean) => void;
};
const word = (value: string) => value.trim().split(/\s+/)[0];
function Households({ data }: { data: WeddingContent }) {
  const [index, choose] = useState(0),
    [large, zoom] = useState(false);
  const people = [data.partner1, data.partner2],
    person = people[index];
  const portrait = data.portrait;
  return (
    <div className="rtHouse">
      <div>
        {portrait ? (
          <button
            className="rtPortrait"
            type="button"
            onClick={() => zoom(true)}
          >
            <Photo src={portrait} alt="Couple portrait" />
            <span>
              <Maximize2 size={15} /> View portrait
            </span>
          </button>
        ) : (
          <div className="rtMonogram">
            {people.map((p) => Array.from(p.name)[0]).join(" · ")}
          </div>
        )}
        {large && portrait && (
          <Modal
            label="Couple portrait"
            style="rvModal rvPhotoModal"
            close={() => zoom(false)}
          >
            <div className="rvFullPhoto">
              <Photo src={portrait} alt="Couple portrait" sizes="90vw" />
            </div>
          </Modal>
        )}
      </div>
      <div>
        <div className="rtLabel">Meet the couple</div>
        <h2>
          Two <em>terraces</em>
        </h2>
        <p>Choose a name to meet us</p>
        <div className="rtSelect">
          {people.map((p, i) => (
            <button
              type="button"
              aria-pressed={index === i}
              key={i}
              onClick={() => choose(i)}
            >
              {p.name || "…"}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <div key={index} className="rtUnfold">
            {person.bio?.trim() && <blockquote>“{person.bio}”</blockquote>}
            {data.rooftops?.families !== false && person.family?.trim() && (
              <>
                <div className="rtLabel">With the blessings of</div>
                <h3>{person.family}</h3>
              </>
            )}
            {!person.bio?.trim() &&
              !(data.rooftops?.families !== false && person.family?.trim()) && (
                <h3>{person.name}</h3>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
function Terraces({
  design,
  data,
  still,
  venueJump,
}: { still: boolean; venueJump: boolean } & InviteProps) {
  const prefs = data.rooftops,
    timeline = prefs?.timeline !== false,
    venue = prefs?.venue !== false;
  const wedding = Math.max(
    0,
    data.events.findIndex((e) => e.date === data.date),
  );
  const [selected, pick] = useState(venueJump || !timeline ? wedding : 0);
  const index = timeline ? Math.min(selected, data.events.length - 1) : wedding;
  const e = data.events[index];
  if (!e) return null;
  const roof = /haldi|pithi|meh[en]*di|हल्दी/i.test(e.title)
    ? 0
    : /sangeet|music|reception|संगीत/i.test(e.title)
      ? 1
      : /wedding|vivah|phera|शादी|विवाह/i.test(e.title)
        ? 2
        : index % 3;
  const many =
    timeline &&
    (data.events.length > 3 ||
      (data.events.length > 1 && data.events.some((e) => e.title.length > 13)));
  return (
    <>
      <div className="rtEventsHead">
        <div className="rtLabel">
          {timeline ? "Our celebrations" : "Wedding venue"}
        </div>
        <h2>
          {timeline && data.events.length === 3
            ? "Three rooftops"
            : timeline
              ? "On the rooftops"
              : "Find us here"}
        </h2>
        {timeline && data.events.length > 1 && (
          <>
            <p>Choose a celebration for details</p>
            {many ? (
              <select
                aria-label="Choose a celebration"
                value={index}
                onChange={(e) => pick(Number(e.target.value))}
              >
                {data.events.map((event, i) => (
                  <option key={i} value={i}>
                    {i + 1}. {event.title}
                  </option>
                ))}
              </select>
            ) : (
              <div className="rtSelect" role="group" aria-label="Celebrations">
                {data.events.map((event, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={index === i}
                    onClick={() => pick(i)}
                  >
                    {event.title || "Event " + (i + 1)}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <div className="rtPan">
        <div
          className="rtTrack"
          style={{ transform: "translateX(" + (-roof * 100) / 3 + "%)" }}
        >
          <Photo
            src={design.assets[1]}
            alt={
              [
                "Marigolds on the first roof",
                "Paper lanterns on the second terrace",
                "An ivory wedding mandap",
              ][roof]
            }
            sizes="1600px"
          />
          <RoofLights scene={1} choice={roof} still={still} />
        </div>
      </div>
      <article className="rtDetails" aria-live="polite" aria-atomic="true">
        {(many || data.events.length === 1) && <h3>{e.title}</h3>}
        {timeline && (
          <>
            <h3>
              {displayDate(e.date)} · {guestTime(e.time)}
            </h3>
            <small>Local time · {data.timezone.replaceAll("_", " ")}</small>
          </>
        )}
        {venue && (
          <>
            <strong>{e.venue}</strong>
            <p>{e.address}</p>
            <a
              className="rtGold"
              href={directions(e)}
              target="_blank"
              rel="noreferrer"
            >
              <Navigation size={17} />
              Get directions
            </a>
          </>
        )}
      </article>
      {timeline && (
        <details className="rtPlan">
          <summary>
            Full schedule{prefs?.itinerary !== false ? " · Save" : ""}
          </summary>
          <ol>
            {data.events.map((event, i) => (
              <li key={i}>
                <strong>{event.title}</strong> · {displayDate(event.date)} ·{" "}
                {guestTime(event.time)}
                {venue && (
                  <>
                    <br />
                    {event.venue}, {event.address}
                    <a
                      href={directions(event)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Map <MapPin size={15} />
                    </a>
                  </>
                )}
              </li>
            ))}
          </ol>
          {prefs?.itinerary !== false && <Plan data={data} venue={venue} />}
        </details>
      )}
    </>
  );
}
function Kite() {
  return (
    <svg
      className="rtKite"
      aria-hidden="true"
      viewBox="0 0 128 90"
      fill="none"
      stroke="currentColor"
    >
      <path d="M76 39Q126 87 66 70T9 87" />
      <g>
        <path d="M76 39 55 27 67 4 88 16Z" fill="currentColor" />
        <path d="M67 4 76 39M55 27Q67 12 88 16" stroke="var(--ink)" />
        <path d="M76 39 73 48 81 44Z" fill="currentColor" />
      </g>
    </svg>
  );
}
export function Rooftops({
  design,
  data,
  target,
  step,
  startOpen,
  onPage,
}: Props) {
  const stage = useRef<HTMLDivElement>(null),
    reader = useRef<HTMLDivElement>(null);
  useDeviceFit(stage);
  useTourAlignment(reader, target);
  const [menu, toggle] = useState(false),
    [paused, pause] = useState(false),
    [signal, light] = useState(0),
    [wish, send] = useState(false);
  const reduce = useReducedMotion(),
    still = !!reduce || paused;
  const prefs = data.rooftops;
  const timeline = prefs?.timeline !== false,
    venue = prefs?.venue !== false,
    events = timeline || venue;
  const story = data.enabled.story && !!data.story.trim(),
    album = data.enabled.gallery && !!data.gallery.length;
  const couple =
    !!data.portrait ||
    [data.partner1, data.partner2].some(
      (p) => p.bio?.trim() || (prefs?.families !== false && p.family?.trim()),
    );
  const route = timeline ? (venue ? "Events & maps" : "Events") : "Venue & map";
  const labels = [
    "Welcome",
    "Invitation",
    ...(couple ? ["Meet the couple"] : []),
    ...(events ? [route] : []),
    ...(story ? ["Our story"] : []),
    ...(album ? ["Photographs"] : []),
    ...(data.enabled.rsvp ? ["RSVP"] : []),
    ...(hasContact(data) ? ["Guest help"] : []),
    "Wedding wish",
  ];
  const first = useRef(startOpen);
  const shape = labels.join("|");
  const venueJump = target === ".schedule article:last-of-type";
  useLayoutEffect(() => {
    const root = reader.current!;
    const selector = venueJump
      ? ".schedule"
      : target ||
        (first.current
          ? step === 2
            ? ".schedule"
            : step === 3
              ? ".rtCouple,.story,.gallery"
              : step === 4
                ? ".rsvp"
                : ".rtInvite"
          : "");
    const node = selector ? root.querySelector<HTMLElement>(selector) : null;
    root.scrollTop = node?.closest<HTMLElement>("[data-roof]")?.offsetTop || 0;
  }, [step, target, shape, venueJump]);
  function go(label: string) {
    const node = Array.from(
      reader.current!.querySelectorAll<HTMLElement>("[data-roof]"),
    ).find((el) => el.dataset.roof === label);
    if (!node) return;
    toggle(false);
    reader.current!.scrollTo({
      top: node.offsetTop,
      behavior: still ? "instant" : "smooth",
    });
    requestAnimationFrame(() => node.focus({ preventScroll: true }));
    onPage?.(label !== "Welcome");
  }
  function next(label: string) {
    const to = labels[labels.indexOf(label) + 1];
    return (
      <button type="button" className="rtNext" onClick={() => go(to)}>
        Next · {to}
        <ArrowDown size={16} />
      </button>
    );
  }
  function chapter(label: string, css: string, body: ReactNode) {
    return (
      <section
        tabIndex={-1}
        className={"rtChapter " + css}
        data-roof={label}
        aria-label={label}
      >
        {body}
        {next(label)}
      </section>
    );
  }
  function art(scene: 0 | 2) {
    return (
      <div className="rtPaint">
        <Photo
          src={design.assets[scene]}
          priority={!scene}
          sizes="(min-width:740px) 620px,100vw"
          alt={
            scene
              ? "Two lanterns and the couple together under a yellow kite"
              : "A couple on opposite terraces at twilight"
          }
        />
        <RoofLights
          scene={scene}
          choice={scene ? Number(wish) : signal}
          still={still}
        />
      </div>
    );
  }
  const city = prefs?.city?.trim();
  const memory = signal ? prefs?.answer : prefs?.signal;
  const long = data.partner1.name.length + data.partner2.name.length > 16;
  return (
    <div className="invitation roofFrame">
      <div
        ref={stage}
        className={"rtStage" + (still ? " rtStill" : "")}
        style={
          {
            ...theme({ design, data }),
            "--sky": "url(" + publicPath(design.assets[0]) + ")",
          } as CSSProperties
        }
      >
        <GuestTools data={data} settings={data.rooftops} />
        <MarginTrail theme="rooftops" reader={reader} paused={still} />
        <div className="rtBar">
          {events && (
            <button type="button" onClick={() => go(route)}>
              <MapPin size={15} />
              {route}
            </button>
          )}
          <button type="button" onClick={() => toggle(true)}>
            <Menu size={16} />
            Menu
          </button>
        </div>
        {menu && (
          <Modal
            label="Invitation menu"
            style="rtMenu"
            close={() => toggle(false)}
          >
            <h2>Where to next?</h2>
            {!reduce && (
              <button type="button" onClick={() => pause(!paused)}>
                {paused ? <Play size={16} /> : <Pause size={16} />}
                {paused ? "Resume motion" : "Pause motion"}
              </button>
            )}
            {labels.map((label) => (
              <button type="button" key={label} onClick={() => go(label)}>
                {label}
                <ArrowRight size={16} />
              </button>
            ))}
          </Modal>
        )}
        <div
          ref={reader}
          className="rtScroll"
          tabIndex={0}
          role="region"
          aria-label="Invitation details"
        >
          <section className="rtScene" tabIndex={-1} data-roof="Welcome">
            <div className="rtWords">
              <div className="rtLabel">The wedding of</div>
              <h1 className={long ? "rtLong" : ""}>
                <Names data={data} />
              </h1>
              <div aria-hidden="true" className="rtStar">
                ✦
              </div>
              <p className="rtDate">
                {displayDate(data.date)}
                {city && " · " + city}
              </p>
              <div aria-live="polite" className="rtMemory">
                {story && memory && (
                  <p key={signal} className={signal ? "rtUnfold" : ""}>
                    {memory}
                  </p>
                )}
              </div>
            </div>
            {art(0)}
            <div className="rtActions">
              <button
                type="button"
                className="rtGold"
                onClick={() => (signal ? go("Invitation") : light(1))}
              >
                {signal ? (
                  <>
                    Open invitation <ArrowDown size={17} />
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Light the rooftops
                  </>
                )}
              </button>
              <div>
                {signal ? (
                  <button type="button" onClick={() => light(signal + 1)}>
                    <RotateCcw size={15} />
                    Replay lights
                  </button>
                ) : (
                  <button type="button" onClick={() => go("Invitation")}>
                    Invitation <ArrowDown size={15} />
                  </button>
                )}
                {data.enabled.rsvp && (
                  <button type="button" onClick={() => go("RSVP")}>
                    <Mail size={15} />
                    RSVP
                  </button>
                )}
              </div>
            </div>
          </section>
          {chapter(
            "Invitation",
            "rtInvite",
            <div className="rtLetter">
              {data.blessing?.trim() && (
                <p className="rtBlessing">{data.blessing}</p>
              )}
              <div className="rtLabel">You’re invited</div>
              <h2>
                <Names data={data} />
              </h2>
              <p>{data.message}</p>
              <h3>{displayDate(data.date)}</h3>
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
              <WeddingWeek scene="rooftops" data={data} still={still} />
            </div>,
          )}
          {couple &&
            chapter("Meet the couple", "rtCouple", <Households data={data} />)}
          {events &&
            chapter(
              route,
              "schedule rtEvents",
              <Terraces
                design={design}
                data={data}
                venueJump={venueJump}
                still={still}
              />,
            )}
          {story &&
            chapter(
              "Our story",
              "story rtStory",
              <div>
                <Kite />
                <div className="rtLabel">Our story</div>
                <h2>
                  How it <em>began</em>
                </h2>
                <p>{data.story}</p>
                <div className="rtSignature">
                  {word(data.partner1.name)} &amp; {word(data.partner2.name)}
                </div>
              </div>,
            )}
          {album &&
            chapter("Photographs", "rtAlbum", <Album data={data} rooftops />)}
          {data.enabled.rsvp &&
            chapter("RSVP", "rtReply", <Reply data={data} />)}
          {hasContact(data) &&
            chapter(
              "Guest help",
              "rtHelp",
              <div>
                <div className="rtLabel">Guest assistance</div>
                <h2>Get in touch</h2>
                <GuestContacts data={data} />
                {events && (
                  <button
                    type="button"
                    className="rtGold"
                    onClick={() => go(route)}
                  >
                    <MapPin size={17} />
                    {route}
                  </button>
                )}
              </div>,
            )}
          <section
            tabIndex={-1}
            data-roof="Wedding wish"
            className="rtScene rtEnd"
          >
            <div className="rtWords">
              <div className="rtLabel">{displayDate(data.date)}</div>
              <h2>{prefs?.farewell?.trim() || "Together at last."}</h2>
              <div className="rtMemory">
                <p>{prefs?.wish?.trim() || "Will you come upstairs too?"}</p>
              </div>
            </div>
            {art(2)}
            <div className="rtActions">
              <button
                type="button"
                className="rtGold"
                aria-pressed={wish}
                onClick={() => send(!wish)}
              >
                <Sparkles size={18} />
                {wish
                  ? "You lit up our sky ♡"
                  : "Light up " + (city || "the city")}
              </button>
              <button
                type="button"
                onClick={() => {
                  go("Welcome");
                  light(0);
                  send(false);
                }}
              >
                <ArrowUp size={15} />
                Back to the beginning
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
