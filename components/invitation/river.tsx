"use client";
import { useLiveReply } from "./live-reply";
import { WeddingWeek } from "./wedding-week";
import { hasContact } from "@/lib/contacts";
import { GuestContacts } from "./guest-contacts";
import { GuestTools } from "./guest-tools";
import { MarginTrail } from "./margin-trail";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
  Maximize2,
  Menu,
  MapPin,
  Navigation,
  Mail,
  Check,
  Pause,
  Play,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import { directions, displayDate, type WeddingContent } from "@/lib/content";
import { publicPath } from "@/lib/assets";
import { guestTime } from "@/lib/palace";
import { Modal } from "../dialog";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { Plan } from "./palace";
import { Countdown } from "./inside";
import { useDeviceFit, useTourAlignment } from "./device-fit";
import { RiverWater } from "./river-water";

type Guest = { data: WeddingContent };
const initials = ({ partner1, partner2 }: WeddingContent) =>
  [partner1, partner2].map((p) => Array.from(p.name.trim())[0]).join(" · ");
function Voices({ data }: Guest) {
  const [person, choose] = useState(0);
  const [large, expand] = useState(false);
  const people = [data.partner1, data.partner2];
  const voices = people.filter((p) => p.bio?.trim() || p.family?.trim());
  const active = voices[person] || voices[0];
  return (
    <section data-stop="Meet the couple" className="rvVoices rvSilk">
      <div className="rvPair">
        <div>
          {data.portrait ? (
            <button
              type="button"
              className="rvArch"
              onClick={() => expand(true)}
            >
              <Photo src={data.portrait} alt="Couple portrait" />
              <span>
                <Maximize2 size={14} /> View larger
              </span>
            </button>
          ) : (
            <div className="rvInitials">{initials(data)}</div>
          )}
          {large && data.portrait && (
            <Modal
              label="Couple portrait"
              style="rvModal rvPhotoModal"
              close={() => expand(false)}
            >
              <div className="rvFullPhoto">
                <Photo src={data.portrait} alt="Couple portrait" sizes="90vw" />
              </div>
            </Modal>
          )}
        </div>
        <div>
          <span className="rvKicker">Two sides of the river</span>
          <h2>Meet the couple</h2>
          {voices.length === 2 ? (
            <>
              <p>Choose a name to read their introduction</p>
              <div className="rvButtons">
                {people.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    className="rvPill"
                    aria-pressed={person === i}
                    onClick={() => choose(i)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <h3>{active?.name || <Names data={data} />}</h3>
          )}
          {active && (
            <div
              key={active.name + person}
              className="rvTurn"
              aria-live="polite"
            >
              {active.bio?.trim() && <blockquote>“{active.bio}”</blockquote>}
              {active.family?.trim() && (
                <>
                  <span className="rvKicker">With the blessings of</span>
                  <h3>{active.family}</h3>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
function Programme({ data, showVenue }: Guest & { showVenue: boolean }) {
  return (
    <section className="schedule rvProgramme" data-stop="Events & maps">
      <div className="rvProgrammeInner">
        <span className="rvKicker">Our celebrations</span>
        <h2>Wedding events</h2>
        <p>Local times · {data.timezone.replaceAll("_", " ")}</p>
        <p>Tap a pearl to see the address.</p>
        {data.events.map((e, i) => (
          <article key={i} data-stop={i ? e.title : undefined}>
            <details
              open={i === 0 || (i === data.events.length - 1 && showVenue)}
            >
              <summary>
                <span className="rvBead" aria-hidden="true" />
                <span className="rvKicker">
                  {displayDate(e.date)} · {guestTime(e.time)}
                </span>
                <h3>{e.title}</h3>
                <strong>{e.venue}</strong>
                <span className="rvAddress">
                  <MapPin size={15} /> Address <span aria-hidden="true" />
                </span>
              </summary>
              <p className="rvTurn">{e.address}</p>
            </details>
            <a
              className="rvPill"
              href={directions(e)}
              target="_blank"
              rel="noreferrer"
              aria-label={"Directions to " + e.venue}
            >
              <Navigation size={15} /> Get directions
            </a>
          </article>
        ))}
        <Plan data={data} />
      </div>
    </section>
  );
}

export function Album({
  data,
  rooftops = false,
}: Guest & { rooftops?: boolean }) {
  const [page, turn] = useState(0);
  const [large, expand] = useState(false);
  const count = data.gallery.length;
  const index = Math.min(page, count - 1);
  const start = useRef<number | null>(null);
  function move(delta: number) {
    turn((index + delta + count) % count);
  }
  const gestures = {
    onPointerDown: (e: React.PointerEvent) => {
      start.current = e.clientX;
    },
    onPointerCancel: () => {
      start.current = null;
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (start.current !== null && Math.abs(e.clientX - start.current) > 38)
        move(e.clientX < start.current ? 1 : -1);
      start.current = null;
    },
  };
  const controls = count > 1 && (
    <div className="rvButtons">
      <button
        type="button"
        className="rvPill"
        onClick={() => move(-1)}
        aria-label="Previous photo"
      >
        <ArrowLeft size={16} /> Previous
      </button>
      <span aria-live="polite">
        {index + 1} / {count}
      </span>
      <button
        type="button"
        className="rvPill"
        onClick={() => move(1)}
        aria-label="Next photo"
      >
        Next <ArrowRight size={16} />
      </button>
    </div>
  );
  const photo = (
    <Photo
      src={data.gallery[index]}
      alt={"Memory " + (index + 1) + " of " + count}
      sizes={large ? "90vw" : "540px"}
    />
  );
  return (
    <section data-stop="Photographs" className="gallery rvAlbum rvSilk">
      <span className="rvKicker">Our photographs</span>
      <h2>
        {rooftops ? (
          <>
            Our <em>album</em>
          </>
        ) : (
          <>
            The river <em>remembers</em>
          </>
        )}
      </h2>
      <figure {...gestures}>
        <div className="rvPrint" key={index}>
          {photo}
        </div>
        <button className="rvPill" type="button" onClick={() => expand(true)}>
          <Maximize2 size={15} /> View larger
        </button>
      </figure>
      {controls}
      {large && (
        <Modal
          style="rvModal rvPhotoModal"
          label="Full screen photographs"
          close={() => expand(false)}
        >
          <div className="rvFullPhoto" {...gestures}>
            {photo}
          </div>
          {controls}
        </Modal>
      )}
    </section>
  );
}
export function Reply({ data }: Guest) {
  const live = useLiveReply(data.rsvp.deadline);
  const [response, show] = useState("");
  const [yes, attend] = useState(true);
  const [name, typeName] = useState("");
  const [group, size] = useState(1);
  const count = Math.min(group, data.rsvp.guestLimit);
  return (
    <section className="rsvp rvPaper" data-stop="RSVP">
      <div className="rvLetter">
        <span className="rvKicker">
          <Mail size={18} /> RSVP
        </span>
        <h2>Will you join us?</h2>
        {data.rsvp.deadline && (
          <p>Please reply by {displayDate(data.rsvp.deadline)}</p>
        )}
        {live.ended ? (
          live.notice
        ) : response ? (
          <div className="rvTurn" role="status">
            <Check size={24} />
            <h3>Thank you, {name.trim()}</h3>
            <p>{response}</p>
            <small>
              {live.live ? live.message : "Preview only · No reply was sent."}
            </small>
            <button type="button" className="rvPill" onClick={() => show("")}>
              Edit reply
            </button>
          </div>
        ) : (
          <form
            inert={live.busy}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!(await live.submit({ name, attending: yes, party: count })))
                return;
              show(
                yes
                  ? count === 1
                    ? "I’ll be there."
                    : "We’ll be there, a party of " + count + "."
                  : "I can’t attend, but I’m sending my love.",
              );
            }}
          >
            <label>
              Your name
              <input
                value={name}
                onChange={(e) => typeName(e.target.value)}
                required
                pattern={".*\\S.*"}
                maxLength={90}
                autoComplete="off"
                placeholder="Full name"
              />
            </label>
            <fieldset>
              <legend>Will you attend?</legend>
              <div className="rvButtons">
                {["I’ll be there", "Can’t attend"].map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    className="rvPill"
                    aria-pressed={yes === (i === 0)}
                    onClick={() => attend(i === 0)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            {yes && data.rsvp.guestLimit > 1 && (
              <label>
                Guests including you
                <select
                  value={count}
                  onChange={(e) => size(Number(e.target.value))}
                >
                  {Array.from({ length: data.rsvp.guestLimit }, (_, i) => (
                    <option key={i}>{i + 1}</option>
                  ))}
                </select>
              </label>
            )}
            {live.live && (
              <label>
                Note for the couple (optional)
                <input
                  maxLength={180}
                  value={live.note}
                  onChange={(e) => live.write(e.target.value)}
                />
              </label>
            )}
            <button className="rvPill" type="submit">
              {live.live ? live.label : "Preview RSVP"} <ArrowRight size={16} />
            </button>
            {live.live ? (
              live.hint
            ) : (
              <small>Demo only · Replies stay on this page.</small>
            )}
          </form>
        )}
        <div className="rvSeal">{initials(data)}</div>
      </div>
    </section>
  );
}

type Props = InviteProps & {
  step?: number;
  target?: string;
  startOpen?: boolean;
  onPage?: (open: boolean) => void;
};
export function RiverInvitation({
  design,
  data,
  target,
  step,
  startOpen,
  onPage,
}: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const initialDetails = useRef(startOpen);
  useDeviceFit(viewport);
  const reader = useRef<HTMLDivElement>(null);
  useTourAlignment(reader, target);
  const [menu, setMenu] = useState(false);
  const [paused, pause] = useState(false);
  const reduce = useReducedMotion(),
    still = paused || !!reduce;
  const [current, mark] = useState(0);
  const photos = data.enabled.gallery && data.gallery.length > 0;
  const story = data.enabled.story && !!data.story.trim();
  const couple = !!(
    data.portrait ||
    [data.partner1, data.partner2].some(
      (p) => p.family?.trim() || p.bio?.trim(),
    )
  );
  const labels = [
    "Welcome",
    "Invitation",
    ...(couple ? ["Meet the couple"] : []),
    "Events & maps",
    ...data.events.slice(1).map((e, i) => e.title || "Event " + (i + 2)),
    ...(story ? ["Our story"] : []),
    ...(photos ? ["Photographs"] : []),
    ...(data.enabled.rsvp ? ["RSVP"] : []),
    ...(hasContact(data) ? ["Get in touch"] : []),
    "With love",
  ];
  const idx = Math.min(labels.length - 1, current);
  const shape = [
    couple,
    data.events.length,
    story,
    photos,
    data.enabled.rsvp,
    hasContact(data),
  ].join("-");
  const stops = () =>
    Array.from(reader.current!.querySelectorAll<HTMLElement>("[data-stop]"));
  function go(destination: number) {
    const node = stops()[destination];
    if (!node) return;
    setMenu(false);
    const el = reader.current!;
    node.tabIndex = -1;
    if (menu) requestAnimationFrame(() => node.focus({ preventScroll: true }));
    else node.focus({ preventScroll: true });
    el.scrollTo({
      top: node.offsetTop,
      behavior: still ? "instant" : "smooth",
    });
    onPage?.(destination > 0);
  }
  // Editor steps and catalogue tour shortcuts must land on the same chapters as guest navigation.
  useLayoutEffect(() => {
    const el = reader.current!;
    const selector =
      target ||
      (step === 2
        ? ".schedule"
        : step === 3
          ? ".rvVoices,.story,.gallery"
          : step === 4
            ? ".rsvp"
            : initialDetails.current
              ? ".rvInvitation"
              : "");
    const node = selector ? el.querySelector<HTMLElement>(selector) : null;
    el.scrollTop = node?.offsetTop || 0;
  }, [target, step, shape]);
  useEffect(() => {
    const el = reader.current!,
      nodes = stops();
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = el.scrollTop,
        limit = el.scrollHeight - el.clientHeight;
      const active = nodes.findLastIndex(
        (n) => n.offsetTop <= top + Math.min(110, el.clientHeight * 0.23),
      );
      mark(top >= limit - 2 ? nodes.length - 1 : Math.max(0, active));
      el.style.setProperty(
        "--fold",
        String(Math.min(1, Math.max(0, top / el.clientHeight))),
      );
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(queue);
    observer.observe(el);
    nodes.forEach((n) => observer.observe(n));
    el.addEventListener("scroll", queue, { passive: true });
    queue();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", queue);
      cancelAnimationFrame(frame);
    };
  }, [shape]);
  const end = idx === labels.length - 1;
  return (
    <div className="invitation riverFrame">
      <div
        ref={viewport}
        className={
          "rvStage" +
          (still ? " rvStill" : "") +
          (data.palette ? " rvBlue" : "")
        }
        style={
          {
            ...theme({ design, data }),
            "--cranes": "url(" + publicPath(design.assets[0]) + ")",
            "--bank": "url(" + publicPath(design.assets[1]) + ")",
            "--spine": "url(" + publicPath(design.assets[2]) + ")",
          } as CSSProperties
        }
      >
        <GuestTools data={data} />
        <MarginTrail theme="river" reader={reader} paused={still} />
        <div className="rvBar">
          <button
            type="button"
            onClick={() => go(labels.indexOf("Events & maps"))}
          >
            <MapPin size={15} />
            Events &amp; maps
          </button>
          <button type="button" onClick={() => setMenu(true)}>
            <Menu size={16} />
            Menu
          </button>
        </div>
        {menu && (
          <Modal
            label="Invitation menu"
            style="rvModal rvMenu"
            close={() => setMenu(false)}
          >
            <h2>Where to next?</h2>
            {!reduce && (
              <button type="button" onClick={() => pause(!paused)}>
                {paused ? <Play size={15} /> : <Pause size={15} />}{" "}
                {paused ? "Resume motion" : "Pause motion"}
              </button>
            )}
            {labels.map((label, i) => (
              <button
                key={i}
                type="button"
                aria-current={i === idx}
                onClick={() => go(i)}
              >
                {label}
                <ArrowRight size={16} />
              </button>
            ))}
          </Modal>
        )}
        <div
          className="rvScroll"
          role="region"
          aria-label="Invitation details"
          tabIndex={0}
          ref={reader}
        >
          <section className="rvCover" data-stop="Welcome">
            <div className="rvShawl">
              <div
                className={
                  "rvCoverText" +
                  (data.partner1.name.length + data.partner2.name.length > 16
                    ? " rvLong"
                    : "")
                }
              >
                <span className="rvKicker">The wedding of</span>
                <h1>
                  <Names data={data} />
                </h1>
                <p>{displayDate(data.date)}</p>
              </div>
              <div className="rvUnfold">
                <button className="rvPill" type="button" onClick={() => go(1)}>
                  Open invitation <ArrowDown size={16} />
                </button>
                {data.enabled.rsvp && (
                  <button
                    type="button"
                    className="rvPill"
                    onClick={() => go(labels.lastIndexOf("RSVP"))}
                  >
                    <Mail size={15} />
                    RSVP
                  </button>
                )}
              </div>
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 400 18"
              preserveAspectRatio="none"
            >
              <path d="M0 14 Q110 -6 200 7 T400 3 V18H0Z" />
            </svg>
          </section>
          <section data-stop="Invitation" className="rvInvitation rvPaper">
            <div className="rvMessage">
              {data.blessing?.trim() && (
                <p className="rvPrayer">{data.blessing}</p>
              )}
              <h2>
                <Names data={data} />
              </h2>
              <p>{data.message}</p>
              <div className="rvDate">{displayDate(data.date)}</div>
              {data.enabled.countdown && (
                <Countdown
                  data={data}
                  immediate={step !== undefined || !!target}
                />
              )}
              <WeddingWeek scene="river" data={data} still={still} />
            </div>
            <RiverWater src={design.assets[1]} still={still} />
          </section>
          {couple && <Voices data={data} />}
          <Programme
            data={data}
            showVenue={target === ".schedule article:last-of-type"}
          />
          {story && (
            <section className="story rvPaper" data-stop="Our story">
              <div>
                <span className="rvKicker">In our words</span>
                <h2>Our story</h2>
                <p>{data.story}</p>
                <div className="rvSignature">
                  <Names data={data} />
                </div>
              </div>
            </section>
          )}
          {photos && <Album data={data} />}
          {data.enabled.rsvp && <Reply data={data} />}
          {hasContact(data) && (
            <section className="rvPaper rvHelp" data-stop="Get in touch">
              <div>
                <span className="rvKicker">Guest assistance</span>
                <h2>Get in touch</h2>
                <GuestContacts data={data} />
              </div>
            </section>
          )}
          <section data-stop="Farewell" className="rvEnd rvSilk">
            <div>
              <span className="rvKicker">With love</span>
              <h2>
                May our paths
                <br />
                <em>meet again.</em>
              </h2>
              <div className="rvInitials">{initials(data)}</div>
              <h3>
                <Names data={data} />
              </h3>
              <div className="rvButtons">
                <button
                  type="button"
                  className="rvPill"
                  onClick={() => go(labels.indexOf("Events & maps"))}
                >
                  Events &amp; maps
                </button>
                {data.enabled.rsvp && (
                  <button
                    className="rvPill"
                    type="button"
                    onClick={() => go(labels.lastIndexOf("RSVP"))}
                  >
                    RSVP
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
        <button
          className="rvNext"
          type="button"
          onClick={() => go(end ? 0 : idx + 1)}
        >
          {end ? (
            <>
              <ArrowUp size={16} /> Back to the beginning
            </>
          ) : (
            <>
              Next · {labels[idx + 1]} <ArrowDown size={16} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
