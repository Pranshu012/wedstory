"use client";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  Music2,
  Navigation,
  Pause,
  Play,
} from "lucide-react";
import { directions, displayDate, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { publicPath } from "@/lib/assets";
import { Modal } from "../dialog";
import SiteImage from "../site-image";
import { Names, Photo, theme, type InviteProps } from "./covers";
import { Countdown } from "./inside";
import { Plan } from "./palace";
import { useDeviceFit, useTourAlignment } from "./device-fit";

type Props = InviteProps & {
  step?: number;
  target?: string;
  startOpen?: boolean;
  onPage?: (open: boolean) => void;
};

const stampAssets = (assets: string[]) => [
  assets[2] || "/art/register-stamp-a.webp",
  assets[3] || "/art/register-stamp-b.webp",
  assets[4] || "/art/register-stamp-c.webp",
];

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

function shortDay(value: string, hi: boolean) {
  const d = new Date(value + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(hi ? "hi-IN" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(d);
}

function dayNumber(value: string) {
  const m = /^\d{4}-\d{2}-(\d{2})$/.exec(value);
  return m ? String(Number(m[1])) : value;
}

function monthYear(value: string, hi: boolean) {
  const d = new Date(value + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(hi ? "hi-IN" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

function firstName(value: string) {
  return value.trim().split(/\s+/)[0] || value;
}

function hasIndic(value: string) {
  return /[\u0900-\u097F]/.test(value);
}

function RegisterPlayer({ hi }: { hi: boolean }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) ref.current?.pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  return (
    <>
      <audio
        ref={ref}
        preload="none"
        loop
        src={publicPath("/audio/two-banks.mp3")}
        onPlaying={() => {
          setPlaying(true);
          setFailed(false);
        }}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        className="rgChip"
        aria-pressed={playing}
        onClick={() => {
          const a = ref.current;
          if (!a) return;
          if (!a.paused) {
            a.pause();
            return;
          }
          a.volume = 0.52;
          void a.play().catch(() => setFailed(true));
        }}
      >
        {playing ? <Pause size={14} /> : <Music2 size={14} />}
        <span>
          {failed
            ? hi
              ? "ध्वनि अनुपलब्ध"
              : "No audio"
            : playing
              ? hi
                ? "रोकें"
                : "Pause music"
              : hi
                ? "संगीत"
                : "Play music"}
        </span>
      </button>
    </>
  );
}

function RegisterVoices({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi";
  const people = [data.partner1, data.partner2].filter(
    (p) => p.bio?.trim() || p.family?.trim(),
  );
  const [selected, setSelected] = useState(0);
  const [large, setLarge] = useState(false);
  const index = Math.min(selected, Math.max(0, people.length - 1));
  const active = people[index];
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
      <div className="rgVoiceText">
        <div className="rgKicker">
          {hi ? "दो मुद्रण पट्टियाँ" : "Two printing blocks"}
        </div>
        {people.length === 2 && (
          <div
            className="rgTabs"
            role="group"
            aria-label={hi ? "परिचय चुनें" : "Choose whose note to read"}
          >
            {people.map((person, i) => (
              <button
                key={i}
                type="button"
                className={i === 1 ? "rgTabMadder" : "rgTabIndigo"}
                aria-pressed={index === i}
                onClick={() => setSelected(i)}
              >
                {firstName(person.name)}
                {" · "}
                {i === 0 ? (hi ? "नील" : "Indigo") : hi ? "मजीठ" : "Madder"}
              </button>
            ))}
          </div>
        )}
        {active && (
          <div
            key={index}
            className={"rgQuote " + (index === 1 ? "madder" : "indigo")}
            aria-live="polite"
          >
            {active.bio?.trim() && <blockquote>“{active.bio}”</blockquote>}
            {active.family?.trim() && (
              <div className="rgFamily">{active.family}</div>
            )}
            {people.length === 1 && (
              <div className="rgSingleName">{active.name}</div>
            )}
          </div>
        )}
      </div>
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
      <div className="rgKicker">{hi ? "हमारी तस्वीरें" : "Proof strip"}</div>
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

export function RegisterInvitation({
  design,
  data,
  target,
  step,
  startOpen = false,
  onPage,
}: Props) {
  const hi = data.language === "Hindi";
  const stage = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const arrivalHeading = useRef<HTMLHeadingElement>(null);
  useDeviceFit(stage);
  useTourAlignment(reader, target);

  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const still = !!reduce || paused;

  const [menu, setMenu] = useState(false);
  const [phase, setPhase] = useState<"proof" | "pressing" | "open">(
    startOpen ? "open" : "proof",
  );
  const [datePulled, setDatePulled] = useState(false);

  const stamps = stampAssets(design.assets);
  const uniqueDays = Array.from(new Set(data.events.map((e) => e.date)));
  const [selectedDay, setSelectedDay] = useState(uniqueDays[0] || data.date);
  const activeDay = uniqueDays.includes(selectedDay)
    ? selectedDay
    : uniqueDays[0] || data.date;

  const hasCouple = Boolean(
    data.portrait ||
    [data.partner1, data.partner2].some(
      (p) => p.bio?.trim() || p.family?.trim(),
    ),
  );
  const hasStory = data.enabled.story && Boolean(data.story.trim());
  const hasGallery = data.enabled.gallery && data.gallery.length > 0;
  const hasHelp = Boolean(data.contact?.trim());

  const labels = {
    welcome: hi ? "स्वागत" : "Welcome",
    invite: hi ? "निमंत्रण" : "Invitation",
    couple: hi ? "वर और वधू" : "Meet the couple",
    events: hi ? "कार्यक्रम और नक्शे" : "Events & maps",
    story: hi ? "हमारी कहानी" : "Our story",
    gallery: hi ? "तस्वीरें" : "Photographs",
    rsvp: hi ? "आरएसवीपी" : "RSVP",
    colophon: hi ? "समापन" : "Colophon",
  };

  const chapters = [
    labels.welcome,
    labels.invite,
    ...(hasCouple ? [labels.couple] : []),
    labels.events,
    ...(hasStory ? [labels.story] : []),
    ...(hasGallery ? [labels.gallery] : []),
    ...(data.enabled.rsvp ? [labels.rsvp] : []),
    labels.colophon,
  ];

  const venueJump = target === ".schedule article:last-of-type";
  const firstOpen = useRef(startOpen);

  useEffect(() => {
    if (phase !== "pressing") return;
    const timer = window.setTimeout(() => {
      setPhase("open");
      onPage?.(true);
      requestAnimationFrame(() =>
        arrivalHeading.current?.focus({ preventScroll: true }),
      );
    }, 720);
    return () => clearTimeout(timer);
  }, [phase, onPage]);

  const shape = chapters.join("|");
  useLayoutEffect(() => {
    const el = reader.current;
    if (!el) return;
    if (phase !== "open" && !startOpen) return;
    const selector = venueJump
      ? ".schedule article:last-of-type"
      : target ||
        (firstOpen.current
          ? step === 2
            ? ".schedule"
            : step === 3
              ? ".rgVoices,.story,.gallery"
              : step === 4
                ? ".rsvp"
                : ".rgInvite"
          : "");
    const node = selector ? el.querySelector<HTMLElement>(selector) : null;
    if (node) {
      const section = node.closest<HTMLElement>("[data-reg]") ?? node;
      el.scrollTop = section.offsetTop;
      if (venueJump && data.events.length) {
        setSelectedDay(data.events[data.events.length - 1].date);
      }
    }
    firstOpen.current = false;
  }, [step, target, shape, venueJump, phase, startOpen, data.events]);

  function scrollToChapter(label: string) {
    setMenu(false);
    setPhase("open");
    onPage?.(label !== labels.welcome);
    requestAnimationFrame(() => {
      const el = reader.current;
      if (!el) return;
      const node = Array.from(
        el.querySelectorAll<HTMLElement>("[data-reg]"),
      ).find((section) => section.dataset.reg === label);
      if (!node) return;
      el.scrollTo({
        top: node.offsetTop,
        behavior: still ? "instant" : "smooth",
      });
      node.focus({ preventScroll: true });
    });
  }

  function pressToOpen() {
    if (still) {
      setPhase("open");
      onPage?.(true);
      requestAnimationFrame(() => {
        scrollToChapter(labels.invite);
      });
      return;
    }
    setPhase("pressing");
  }

  function selectDay(day: string, focusEvent = false) {
    setSelectedDay(day);
    if (!focusEvent) return;
    const idx = data.events.findIndex((e) => e.date === day);
    const el =
      reader.current?.querySelectorAll<HTMLElement>(".schedule article")[idx];
    if (el) {
      el.scrollIntoView({
        block: "nearest",
        behavior: still ? "instant" : "smooth",
      });
      el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    }
  }

  function nextLink(currentLabel: string) {
    const idx = chapters.indexOf(currentLabel);
    const dest = chapters[idx + 1];
    if (!dest) return null;
    return (
      <button
        type="button"
        className="rgNext"
        onClick={() => scrollToChapter(dest)}
      >
        <span>
          {hi ? "आगे" : "Next"} · {dest}
        </span>
        <ArrowDown size={15} />
      </button>
    );
  }

  function section(
    label: string,
    className: string,
    body: ReactNode,
    showNext = true,
  ) {
    return (
      <section
        tabIndex={-1}
        data-reg={label}
        aria-label={label}
        className={"rgChapter " + className}
      >
        <div className="rgSelvedge" aria-hidden="true" />
        <div className="rgSelvedgeFill" aria-hidden="true" />
        <div className="rgChapterBody">
          {body}
          {showNext && nextLink(label)}
        </div>
      </section>
    );
  }

  const nameText = data.partner1.name + data.partner2.name;
  const indicNames = hasIndic(nameText);

  return (
    <div className="invitation registerFrame">
      <div
        ref={stage}
        lang={hi ? "hi" : "en"}
        className={
          "rgStage" +
          (data.palette === 1 ? " rgMadder" : "") +
          (still ? " rgStill" : "") +
          (phase !== "open" ? " rgUnaligned" : "")
        }
        style={
          {
            ...theme({ design, data }),
            "--cloth": "url(" + publicPath(design.assets[0]) + ")",
            "--table": "url(" + publicPath(design.assets[1]) + ")",
          } as CSSProperties
        }
      >
        <div className="rgBar">
          <button
            type="button"
            className="rgChip"
            onClick={() => setMenu(true)}
          >
            <Menu size={14} />
            <span>{hi ? "सूची" : "Menu"}</span>
          </button>
          <button
            type="button"
            className="rgBarLink"
            onClick={() => scrollToChapter(labels.events)}
          >
            <MapPin size={14} />
            <span>{labels.events}</span>
          </button>
          <RegisterPlayer hi={hi} />
        </div>

        {menu && (
          <Modal
            label={hi ? "निमंत्रण सूची" : "Invitation menu"}
            style="rgModal rgMenu"
            close={() => setMenu(false)}
          >
            <h2>{hi ? "कहाँ जाना चाहेंगे?" : "Where to next?"}</h2>
            {!reduce && (
              <button type="button" onClick={() => setPaused(!paused)}>
                {paused ? <Play size={15} /> : <Pause size={15} />}
                <span>
                  {paused
                    ? hi
                      ? "गति फिर से चालू करें"
                      : "Resume motion"
                    : hi
                      ? "गति रोकें"
                      : "Pause motion"}
                </span>
              </button>
            )}
            {chapters.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => scrollToChapter(ch)}
              >
                <span>{ch}</span>
                <ArrowRight size={15} />
              </button>
            ))}
          </Modal>
        )}

        <div
          ref={reader}
          className="rgScroll"
          tabIndex={0}
          role="region"
          aria-label={hi ? "निमंत्रण विवरण" : "Invitation details"}
        >
          {/* S1–S3 COVER */}
          <section
            tabIndex={-1}
            data-reg={labels.welcome}
            aria-label={labels.welcome}
            className={
              "rgCover" +
              (phase === "pressing" ? " rgPressing" : "") +
              (phase === "open" ? " rgRegistered" : "")
            }
          >
            <div className="rgClothBg" aria-hidden="true" />
            <div className="rgProofLine left" aria-hidden="true" />
            <div className="rgProofLine right" aria-hidden="true" />
            <div className="rgCoverSafe">
              <div className="rgTopTicks">
                <span className="rgTick" aria-hidden="true" />
                <span className="rgProofPill">
                  {phase === "open" || still
                    ? hi
                      ? "पृष्ठ 01 · मुद्रित"
                      : "Proof 01 · Registered"
                    : hi
                      ? "पृष्ठ 01 · अमिलित"
                      : "Proof 01 · Unaligned"}
                </span>
                <span className="rgTick" aria-hidden="true" />
              </div>

              <div className="rgCoverCore">
                <span className="rgKicker">
                  {hi ? "शुभ विवाह निमंत्रण" : "The wedding of"}
                </span>
                <h1 className={indicNames ? "rgNames hi" : "rgNames"}>
                  <span>{data.partner1.name || "…"}</span>
                  <em>&amp;</em>
                  <span>{data.partner2.name || "…"}</span>
                </h1>
                <div className="rgStampCenter">
                  <span className="rgRule" aria-hidden="true" />
                  <SiteImage
                    className="rgStamp"
                    src={stamps[0]}
                    alt=""
                    width={64}
                    height={64}
                    unoptimized
                  />
                  <span className="rgRule" aria-hidden="true" />
                </div>
                <div className="rgDayNum">{dayNumber(data.date)}</div>
                <div className="rgMonthLine">{monthYear(data.date, hi)}</div>
              </div>

              <div className="rgCoverActions">
                {phase === "pressing" ? (
                  <button
                    type="button"
                    className="rgPrimary"
                    onClick={() => {
                      setPhase("open");
                      onPage?.(true);
                      scrollToChapter(labels.invite);
                    }}
                  >
                    {hi ? "आगे बढ़ें" : "Skip opening"}
                    <ArrowRight size={16} />
                  </button>
                ) : phase === "open" ? (
                  <button
                    type="button"
                    className="rgPrimary"
                    onClick={() => scrollToChapter(labels.invite)}
                  >
                    {hi ? "निमंत्रण देखें" : "Open invitation"}
                    <ArrowDown size={16} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="rgPrimary"
                    onClick={pressToOpen}
                  >
                    {hi ? "मुद्रण मिलाएँ" : "Press into register"}
                    <ArrowRight size={16} />
                  </button>
                )}
                <div className="rgQuickRow">
                  <button
                    type="button"
                    className="rgOutline"
                    onClick={() => scrollToChapter(labels.events)}
                  >
                    <MapPin size={14} />
                    {labels.events}
                  </button>
                  {data.enabled.rsvp && (
                    <button
                      type="button"
                      className="rgOutline"
                      onClick={() => scrollToChapter(labels.rsvp)}
                    >
                      <Mail size={14} />
                      {labels.rsvp}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* S4–S5 INVITATION + DATE PROOF STAMP */}
          {section(
            labels.invite,
            "rgInvite",
            <div className="rgInviteGrid">
              <div className="rgInviteHeader">
                {data.blessing?.trim() && (
                  <p className="rgBlessing">{data.blessing}</p>
                )}
                <div className="rgKicker">
                  {hi ? "सस्नेह निमंत्रण" : "With our families"}
                </div>
                <h2
                  ref={arrivalHeading}
                  tabIndex={-1}
                  className={indicNames ? "hi" : undefined}
                >
                  <Names data={data} />
                </h2>
                <p className="rgMessage">{data.message}</p>
              </div>

              <div className="rgDateCard">
                <div className="rgDateText">
                  <div className="rgKicker teal">
                    {datePulled || still
                      ? hi
                        ? "विवाह की तारीख · मुद्रित"
                        : "Wedding date · Proof pulled"
                      : hi
                        ? "विवाह की तारीख"
                        : "Wedding date"}
                  </div>
                  <div className="rgFullDate">{displayDate(data.date, hi)}</div>
                  {data.enabled.countdown && (
                    <Countdown
                      data={data}
                      immediate={step !== undefined || !!target || startOpen}
                    />
                  )}
                </div>
                <button
                  type="button"
                  className={
                    "rgDateStampBtn" + (datePulled || still ? " pulled" : "")
                  }
                  aria-pressed={datePulled || still}
                  aria-label={
                    datePulled || still
                      ? displayDate(data.date, hi)
                      : hi
                        ? "तारीख की मुहर लगाएँ"
                        : "Pull date proof stamp"
                  }
                  onClick={() => setDatePulled(!datePulled)}
                >
                  <SiteImage
                    className="rgStamp"
                    src={stamps[2]}
                    alt=""
                    width={62}
                    height={62}
                    unoptimized
                  />
                  <span>
                    {datePulled || still
                      ? hi
                        ? "मुद्रित ✓"
                        : "Printed ✓"
                      : hi
                        ? "मुहर लगाएँ"
                        : "Pull stamp"}
                  </span>
                </button>
              </div>
            </div>,
          )}

          {/* TWO PRINTING BLOCKS (COUPLE & FAMILIES) */}
          {hasCouple &&
            section(labels.couple, "rgCouple", <RegisterVoices data={data} />)}

          {/* S6 DAY-REGISTER SCHEDULE */}
          {section(
            labels.events,
            "schedule rgSchedule",
            <div className="rgEventsInner">
              <div className="rgEventsHead">
                <div className="rgKicker">
                  {hi ? "दिन-वार मुद्रण सूची" : "Day-register schedule"}
                </div>
                <h2>
                  {hi ? "हर दिन अपनी छाप छोड़ता है" : "Every day leaves a mark"}
                </h2>
                <p className="rgMuted">
                  {hi ? "स्थानीय समय" : "Local times"} ·{" "}
                  {data.timezone.replaceAll("_", " ")}
                </p>
              </div>

              {uniqueDays.length > 1 && uniqueDays.length <= 5 && (
                <div
                  className="rgStampRail"
                  role="group"
                  aria-label={hi ? "दिन चुनें" : "Choose a celebration day"}
                >
                  {uniqueDays.map((day, i) => (
                    <button
                      key={day}
                      type="button"
                      className={
                        "rgStampPick" + (activeDay === day ? " active" : "")
                      }
                      aria-pressed={activeDay === day}
                      onClick={() => selectDay(day, true)}
                    >
                      <SiteImage
                        className="rgStamp"
                        src={stamps[i % stamps.length]}
                        alt=""
                        width={46}
                        height={46}
                        unoptimized
                      />
                      <span>
                        {shortDay(day, hi)}
                        {activeDay === day ? " ✓" : ""}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {uniqueDays.length > 5 && (
                <label className="rgDaySelect">
                  <span>{hi ? "दिन चुनें" : "Jump to day"}</span>
                  <select
                    value={activeDay}
                    onChange={(e) => selectDay(e.target.value, true)}
                  >
                    {uniqueDays.map((day, i) => (
                      <option key={day} value={day}>
                        {i + 1}. {displayDate(day, hi)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="rgEventList">
                {data.events.map((event, i) => {
                  const dayIdx = Math.max(0, uniqueDays.indexOf(event.date));
                  const isActive = event.date === activeDay;
                  return (
                    <article
                      key={i}
                      className={"rgEventRow" + (isActive ? " active" : "")}
                      onClick={() => setSelectedDay(event.date)}
                    >
                      <SiteImage
                        className="rgStamp"
                        src={stamps[dayIdx % stamps.length]}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
                      />
                      <div>
                        <h3 tabIndex={-1}>{event.title}</h3>
                        <div className="rgEventTime">
                          {displayDate(event.date, hi)} ·{" "}
                          {hi ? event.time : guestTime(event.time)}
                        </div>
                        <div className="rgEventVenue">{event.venue}</div>
                        <div className="rgEventAddr">{event.address}</div>
                        <a
                          href={directions(event)}
                          target="_blank"
                          rel="noreferrer"
                          className="rgMapLink"
                        >
                          <Navigation size={14} />
                          {hi ? "रास्ता देखें" : "Get directions"}
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="rgPlanWrap">
                <Plan data={data} />
              </div>
            </div>,
          )}

          {/* STORY */}
          {hasStory &&
            section(
              labels.story,
              "story rgStory",
              <div className="rgStoryInner">
                <div className="rgKicker">
                  {hi ? "हमारे शब्दों में" : "In our words"}
                </div>
                <h2>{hi ? "हमारी कहानी" : "Our story"}</h2>
                <p>{data.story}</p>
                <div className="rgSignature">
                  <Names data={data} />
                </div>
              </div>,
            )}

          {/* S7 PROOF-STRIP ALBUM */}
          {hasGallery &&
            section(
              labels.gallery,
              "gallery rgAlbum",
              <RegisterAlbum data={data} />,
            )}

          {/* RSVP */}
          {data.enabled.rsvp &&
            section(labels.rsvp, "rsvp rgReply", <RegisterReply data={data} />)}

          {/* S8 CLOSING COLOPHON */}
          <section
            tabIndex={-1}
            data-reg={labels.colophon}
            aria-label={labels.colophon}
            className="rgChapter rgColophon"
          >
            <div className="rgTableHero" aria-hidden="true" />
            <div className="rgSelvedge" aria-hidden="true" />
            <div className="rgSelvedgeFill" aria-hidden="true" />
            <div className="rgChapterBody rgColophonBody">
              <div className="rgColophonCard">
                <div className="rgKicker teal">
                  {uniqueDays.length === 1
                    ? hi
                      ? "संपूर्ण मुद्रण"
                      : "Finished print"
                    : hi
                      ? `संपूर्ण मुद्रण · सभी ${uniqueDays.length} दिन संरेखित`
                      : `Finished print · All ${uniqueDays.length} days aligned`}
                </div>
                <div className="rgColophonStamps">
                  {uniqueDays.slice(0, 6).map((day, i) => (
                    <SiteImage
                      key={day}
                      className="rgStamp"
                      src={stamps[i % stamps.length]}
                      alt={shortDay(day, hi)}
                      width={52}
                      height={52}
                      unoptimized
                    />
                  ))}
                </div>
                <h2 className={indicNames ? "hi" : undefined}>
                  <Names data={data} />
                </h2>
                <div className="rgColophonDate">
                  {displayDate(data.date, hi)}
                </div>
              </div>

              {hasHelp && (
                <div className="rgHelp">
                  <div className="rgKicker teal">
                    {hi ? "अतिथि सहायता" : "Guest assistance"}
                  </div>
                  <p>{data.contact}</p>
                </div>
              )}

              <div className="rgQuickRow rgFootRow">
                <button
                  type="button"
                  className="rgOutline"
                  onClick={() => scrollToChapter(labels.events)}
                >
                  <MapPin size={14} />
                  {labels.events}
                </button>
                <button
                  type="button"
                  className="rgOutline"
                  onClick={() => {
                    scrollToChapter(labels.welcome);
                    setDatePulled(false);
                  }}
                >
                  <ArrowUp size={14} />
                  {hi ? "फिर से देखें" : "Back to cover"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
