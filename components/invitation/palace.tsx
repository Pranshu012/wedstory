"use client";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowDown,
  ArrowUp,
  MapPin,
  Download,
  Music2,
  Menu,
  Share2,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { directions, displayDate, type WeddingContent } from "@/lib/content";
import { ClassicScenes } from "./classic/scenes";
import { greetings, guestTime } from "@/lib/palace";
import { publicPath } from "@/lib/assets";
import { Names, Photo, type InviteProps } from "./covers";
import { Flourish, Lotus } from "../ornament";
import { Modal } from "../dialog";

function background(src: string) {
  return { backgroundImage: "url(" + publicPath(src) + ")" };
}
export function PalaceCover({
  data,
  design,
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
  const label = hi ? "निमंत्रण खोलें" : "Open invitation";
  const time = design.opening.duration;
  const monogram = [data.partner1.name, data.partner2.name].map((n) =>
    typeof Intl.Segmenter === "undefined"
      ? Array.from(n.trim())[0]
      : Array.from(
          new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
            n.trim(),
          ),
        )[0]?.segment,
  );
  const length = Math.max(
    ...[data.partner1.name, data.partner2.name].map((n) => n.length),
  );
  return (
    <div className="pgStage" lang={hi ? "hi" : "en"}>
      {[3, 2].map((asset, i) => (
        <div
          key={asset}
          className={"pgCloth " + (i ? "velvet" : "silk")}
          aria-hidden="true"
        >
          {[-1, 1].map((side) => (
            <motion.div
              key={side}
              initial={false}
              animate={
                opening
                  ? { scaleX: 0.03, x: side * 3 + "%" }
                  : { scaleX: 1, x: 0 }
              }
              transition={{
                duration: time * 0.63,
                delay: i ? 0.14 : time * 0.37,
                ease: [0.37, 0.02, 0.22, 1],
              }}
              style={{
                ...background(design.assets[asset]),
                transformOrigin: side < 0 ? "left center" : "right center",
                backgroundPosition: side < 0 ? "left center" : "right center",
              }}
              onAnimationComplete={
                !i && side === 1 && opening ? onSkip : undefined
              }
            />
          ))}
        </div>
      ))}
      <motion.div
        className={"pgPendant" + (length > 16 ? " pgLong" : "")}
        animate={opening ? { y: "-120%", opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.48 }}
      >
        <button
          className="unseal pgOpen"
          onClick={onOpen}
          type="button"
          aria-label={label}
          disabled={opening}
        >
          <Photo src={design.assets[4]} alt="" priority />
          <span className="pgSealText">
            <span className="pgMark" aria-hidden="true">
              {monogram[0]}
              <i>{monogram[1]}</i>
            </span>
            <span className="pgAccent" aria-hidden="true">
              ✧
            </span>
            <span
              className="pgPair"
              style={
                {
                  "--pair":
                    length > 20 ? "4.2cqw" : length > 9 ? "5.2cqw" : "7.8cqw",
                } as CSSProperties
              }
            >
              <Names data={data} />
            </span>
            <span className="pgDate">{displayDate(data.date, hi)}</span>
            <span className="pgButton">
              {label} <ArrowRight size={17} />
            </span>
          </span>
        </button>
      </motion.div>
      {opening ? (
        <button
          className="pgFast"
          type="button"
          ref={(el) => {
            el?.focus({ preventScroll: true });
          }}
          onClick={onSkip}
        >
          {hi ? "आगे बढ़ें" : "Skip opening"}
        </button>
      ) : (
        <button className="pgFast" type="button" onClick={onEvents}>
          <MapPin size={17} />
          {hi ? "सीधे कार्यक्रम और नक्शे देखें" : "Go straight to events & maps"}
        </button>
      )}
    </div>
  );
}
function Medallion({ design, data }: InviteProps) {
  const hi = data.language === "Hindi",
    [shown, reveal] = useState(false);
  const film = useRef<HTMLCanvasElement>(null),
    previous = useRef<[number, number] | null>(null);
  useEffect(() => {
    const canvas = film.current,
      ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    ctx.globalCompositeOperation = "source-over";
    const gold = ctx.createLinearGradient(0, 0, 300, 280);
    ["#ac6f1a", "#f6da95", "#fce6ae", "#d4a14a", "#9e650f"].forEach((c, i) =>
      gold.addColorStop(i / 4, c),
    );
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, 300, 300);
    ctx.globalCompositeOperation = "destination-out";
  }, []);
  return (
    <div className="pgReveal">
      <h3>{hi ? "विवाह की तारीख" : "A date to remember"}</h3>
      <button
        type="button"
        className={"pgMedal" + (shown ? " discovered" : "")}
        aria-label={
          shown
            ? displayDate(data.date, hi)
            : hi
              ? "तारीख देखें"
              : "Reveal wedding date"
        }
        aria-pressed={shown}
        onClick={() => reveal(true)}
      >
        <Photo src={design.assets[5]} alt="" />
        <strong aria-hidden={!shown}>{displayDate(data.date, hi)}</strong>
        <canvas
          ref={film}
          width="300"
          height="300"
          aria-hidden="true"
          onPointerDown={(e) => {
            previous.current = null;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const rect = e.currentTarget.getBoundingClientRect(),
              x = ((e.clientX - rect.left) * 300) / rect.width,
              y = ((e.clientY - rect.top) * 300) / rect.height;
            const c = e.currentTarget.getContext("2d");
            if (!c) return;
            c.lineCap = "round";
            c.lineWidth = 62;
            c.beginPath();
            c.moveTo(...(previous.current ?? [x, y]));
            c.lineTo(x, y);
            c.stroke();
            previous.current = [x, y];
          }}
          onPointerUp={() => reveal(true)}
        />
        {!shown && (
          <span>
            {hi ? "तारीख देखने के लिए छुएँ" : "Tap or rub to reveal the date"}
          </span>
        )}
      </button>
      <div role="status">
        {shown && (hi ? "विवाह की तारीख · " : "Wedding day · ")}
        {shown && displayDate(data.date, hi)}
      </div>
    </div>
  );
}
function Families({ data }: { data: WeddingContent }) {
  const people = [data.partner1, data.partner2].filter((p) => p.family?.trim());
  const [side, setSide] = useState(0),
    hi = data.language === "Hindi";
  return (
    <>
      <h3>{hi ? "हमारे परिवार" : "Meet our families"}</h3>
      {people.length > 1 && (
        <p>
          {hi
            ? "एक परिवार देखने के लिए नाम चुनें।"
            : "Choose a name to see one family."}
        </p>
      )}
      {people.length > 1 && (
        <div className="pgTabs">
          {[hi ? "दोनों" : "Both families", ...people.map((p) => p.name)].map(
            (n, i) => (
              <button
                key={i}
                aria-pressed={side === i}
                type="button"
                onClick={() => setSide(i)}
              >
                {n}
              </button>
            ),
          )}
        </div>
      )}
      <div aria-live="polite" className="pgKin">
        {people.map((p, i) =>
          side && side <= people.length && side !== i + 1 ? null : (
            <div key={i}>
              <Lotus />
              <h4>{p.name}</h4>
              <p>{p.family}</p>
            </div>
          ),
        )}
      </div>
    </>
  );
}
function Album({ data }: { data: WeddingContent }) {
  const [position, turn] = useState(0),
    [large, enlarge] = useState(false);
  const hi = data.language === "Hindi",
    n = data.gallery.length,
    i = position % n,
    start = useRef(0);
  const label = hi ? "हमारी तस्वीरें" : "Our photographs";
  const buttons = n > 1 && (
    <div className="pgTabs">
      <button type="button" onClick={() => turn((i + n - 1) % n)}>
        <ChevronLeft size={17} />
        {hi ? "पिछली" : "Previous"}
      </button>
      <span aria-live="polite">
        {i + 1} / {n}
      </span>
      <button type="button" onClick={() => turn((i + 1) % n)}>
        {hi ? "अगली तस्वीर" : "Next photo"}
        <ChevronRight size={17} />
      </button>
    </div>
  );
  const image = (
    <Photo
      src={data.gallery[i]}
      alt={(hi ? "तस्वीर " : "Wedding photograph ") + (i + 1)}
    />
  );
  return (
    <>
      <h3>{label}</h3>
      <button
        className="pgPrint"
        key={i}
        type="button"
        onPointerDown={(e) => {
          start.current = e.clientX;
        }}
        onClick={(e) => {
          const drag = e.clientX - start.current;
          if (e.detail && Math.abs(drag) > 40 && n > 1)
            turn((i + n + (drag < 0 ? 1 : -1)) % n);
          else enlarge(true);
        }}
      >
        {image}
        <span>{hi ? "बड़ा देखें" : "View larger"}</span>
      </button>
      {buttons}
      {large && (
        <Modal label={label} close={() => enlarge(false)} style="pgModal">
          <div className="pgLarge">{image}</div>
          {buttons}
        </Modal>
      )}
    </>
  );
}
export function Plan({
  data,
  venue = true,
}: {
  data: WeddingContent;
  venue?: boolean;
}) {
  const hi = data.language === "Hindi",
    [sharing, show] = useState(false);
  const text = [
    data.partner1.name + " & " + data.partner2.name,
    displayDate(data.date, hi) + " · " + data.timezone,
    ...data.events.map((e) =>
      [
        e.title,
        displayDate(e.date, hi) + " · " + guestTime(e.time),
        ...(venue ? [e.venue, e.address, directions(e)] : []),
      ].join("\n"),
    ),
    data.contact,
  ]
    .filter(Boolean)
    .join("\n\n");
  const printItinerary = () => {
    const frame = document.createElement("iframe");
    frame.title = "Wedding itinerary";
    frame.style.cssText =
      "position:fixed;bottom:0;right:0;border:0;width:1px;height:1px";
    document.body.append(frame);
    const doc = frame.contentDocument;
    if (!doc || !frame.contentWindow) {
      frame.remove();
      return;
    }
    doc.title = "Wedding itinerary";
    doc.documentElement.lang = hi ? "hi" : "en";
    doc.body.style.cssText =
      "margin:28px;font:16px/1.5 system-ui;color:#3e2622;overflow-wrap:anywhere";
    text.split("\n\n").forEach((line, i) => {
      const block = doc.createElement(i === 0 ? "h1" : "p");
      block.style.cssText = "white-space:pre-wrap;break-inside:avoid";
      block.textContent = line;
      doc.body.append(block);
    });
    frame.contentWindow.addEventListener("afterprint", () => frame.remove(), {
      once: true,
    });
    frame.contentWindow.print();
    window.setTimeout(() => frame.remove(), 120000);
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "Wedding-itinerary.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  return (
    <div className="pgPlan">
      <button type="button" onClick={printItinerary}>
        {hi ? "प्रिंट या PDF सहेजें" : "Print or save as PDF"}
      </button>
      <button type="button" onClick={download}>
        <Download size={17} />
        {hi ? "कार्यक्रम डाउनलोड करें" : "Download itinerary"}
      </button>
      <button type="button" onClick={() => show(true)}>
        <Share2 size={16} />
        {hi ? "कार्यक्रम साझा करें" : "Share schedule"}
      </button>
      {sharing && (
        <Modal
          label={hi ? "कार्यक्रम" : "Share schedule"}
          close={() => show(false)}
          style="pgModal"
        >
          <p>
            {hi
              ? "साझा करने से पहले विवरण जाँचें।"
              : "Review the details before sharing."}
          </p>
          <textarea
            aria-label={hi ? "कार्यक्रम" : "Itinerary"}
            readOnly
            value={text}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button
            type="button"
            className="pgButton"
            onClick={async () => {
              try {
                await navigator.share({ text });
              } catch (error) {
                if ((error as Error).name !== "AbortError")
                  document
                    .querySelector<HTMLTextAreaElement>(".pgModal textarea")
                    ?.focus();
              }
            }}
          >
            {typeof navigator.share === "function"
              ? hi
                ? "साझा करें"
                : "Share"
              : hi
                ? "कॉपी करने के लिए चुनें"
                : "Select text to copy"}
          </button>
        </Modal>
      )}
    </div>
  );
}
export function Player({ hi }: { hi: boolean }) {
  const track = useRef<HTMLAudioElement>(null),
    [playing, setPlaying] = useState(false),
    [failed, fail] = useState(false);
  useEffect(() => {
    function hide() {
      if (document.hidden) track.current?.pause();
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  return (
    <>
      <audio
        preload="none"
        loop
        ref={track}
        src={publicPath("/audio/two-banks.mp3")}
        onPlaying={() => {
          setPlaying(true);
          fail(false);
        }}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        aria-pressed={playing}
        onClick={() => {
          const a = track.current;
          if (!a) return;
          if (!a.paused) a.pause();
          else {
            a.volume = 0.55;
            void a.play().catch(() => fail(true));
          }
        }}
      >
        <Music2 size={15} />
        {failed
          ? hi
            ? "ध्वनि अनुपलब्ध"
            : "No audio"
          : playing
            ? hi
              ? "रोकें"
              : "Mute"
            : hi
              ? "संगीत"
              : "Play music"}
      </button>
    </>
  );
}
type Props = InviteProps & {
  children: ReactNode;
  reply: ReactNode;
  countdown: ReactNode;
  schedule: ReactNode;
  story: ReactNode;
};
export function PalaceInside({
  design,
  data,
  children,
  reply,
  countdown,
  schedule,
  story,
}: Props) {
  const hi = data.language === "Hindi",
    root = useRef<HTMLDivElement>(null),
    reduce = useReducedMotion();
  const [menu, toggle] = useState(false),
    [current, choose] = useState(0);
  const families = !!(
    data.partner1.family?.trim() || data.partner2.family?.trim()
  );
  const photos = data.enabled.gallery && data.gallery.length > 0;
  const classic = design.renderer === "classic";
  const storyEntries =
    data.enabled.story && data.story
      ? [["story", hi ? "कहानी" : "Our story"]]
      : [];
  const chapters = [
    ["date", hi ? "तारीख" : "Wedding date"],
    ...(classic ? storyEntries : []),
    ...(families ? [["family", hi ? "परिवार" : "Meet the families"]] : []),
    ["events", hi ? "कार्यक्रम और नक्शे" : "Events & maps"],
    ...data.events
      .slice(1)
      .map((e, i) => [
        "event" + (i + 1),
        e.title || (hi ? "कार्यक्रम" : "Event"),
      ]),
    ...(!classic ? storyEntries : []),
    ...(photos ? [["pictures", hi ? "तस्वीरें" : "Photographs"]] : []),
    ...(classic && data.events.length ? [["venue", "Wedding venue"]] : []),
    ...(data.enabled.rsvp ? [["reply", hi ? "जवाब दें" : "RSVP"]] : []),
    [
      "end",
      data.contact ? (hi ? "संपर्क" : "Guest help") : hi ? "समापन" : "With love",
    ],
  ];
  const keys = chapters.map(([key]) => key).join(",");
  useEffect(() => {
    const node = root.current,
      reader = node?.closest<HTMLElement>(".reader");
    if (!node || !reader) return;
    const blocks = Array.from(
      node.querySelectorAll<HTMLElement>("[data-chapter]"),
    );
    let frame = 0;
    function update() {
      if (!reader || !node) return;
      const threshold =
        node.querySelector(".pgBar")!.getBoundingClientRect().bottom + 30;
      let next = 0;
      blocks.forEach((block, i) => {
        if (block.getBoundingClientRect().top <= threshold) next = i;
      });
      if (reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 2)
        next = blocks.length - 1;
      choose(next);
    }
    function scroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(scroll);
    observer.observe(node);
    observer.observe(reader);
    reader.addEventListener("scroll", scroll);
    scroll();
    return () => {
      observer.disconnect();
      reader.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, [keys]);
  function jump(id: string) {
    toggle(false);
    requestAnimationFrame(() => {
      const el = root.current?.querySelector<HTMLElement>(
          '[data-chapter="' + id + '"]',
        ),
        reader = el?.closest<HTMLElement>(".reader");
      if (!el || !reader) return;
      const bar = reader.querySelector<HTMLElement>(".pgBar")!;
      const scale = reader.offsetHeight / reader.getBoundingClientRect().height;
      el.focus({ preventScroll: true });
      reader.scrollTo({
        top:
          reader.scrollTop +
          (el.getBoundingClientRect().top -
            bar.getBoundingClientRect().bottom) *
            scale,
        behavior: reduce ? "instant" : "smooth",
      });
    });
  }
  const next = chapters[current + 1];
  return (
    <div
      className={classic ? "classicFlow" : "inside pgInside"}
      ref={root}
      lang={hi ? "hi" : "en"}
      style={
        {
          "--palace-art": background(design.assets[0]).backgroundImage,
          "--palace-wide": background(design.assets[1]).backgroundImage,
          "--palace-paper": background(design.assets[6]).backgroundImage,
        } as CSSProperties
      }
    >
      <div className="pgBar">
        <button type="button" onClick={() => toggle(true)}>
          <Menu size={18} />
          {hi ? "सूची" : "Menu"}
        </button>
        <button type="button" onClick={() => jump("events")}>
          <MapPin size={16} />
          {hi ? "कार्यक्रम" : "Events & maps"}
        </button>
        <Player hi={hi} />
      </div>
      {menu && (
        <Modal
          style="pgModal"
          label={hi ? "निमंत्रण" : "Explore invitation"}
          close={() => toggle(false)}
        >
          <h3>{hi ? "क्या देखना चाहेंगे?" : "Where would you like to go?"}</h3>
          {chapters.map(([id, name], i) =>
            /^event[0-9]/.test(id) ? null : (
              <button
                key={id}
                type="button"
                aria-current={
                  current === i ||
                  (id === "events" &&
                    chapters[current]?.[0].startsWith("event"))
                }
                className="pgChoice"
                onClick={() => jump(id)}
              >
                {id === "events"
                  ? hi
                    ? "सभी कार्यक्रम और नक्शे"
                    : "All events & maps"
                  : name}
                <ChevronRight size={18} />
              </button>
            ),
          )}
        </Modal>
      )}
      {classic ? (
        <ClassicScenes
          data={data}
          date={
            <>
              <Medallion design={design} data={data} />
              {countdown}
              <button
                type="button"
                className="pgButton"
                onClick={() => jump("events")}
              >
                See all wedding events <ArrowDown size={17} />
              </button>
            </>
          }
          plan={<Plan data={data} />}
        />
      ) : (
        <>
          {" "}
          <div className="pgWelcome" data-chapter="date" tabIndex={-1}>
            {data.blessing && <p className="pgPrayer">{data.blessing}</p>}
            {data.blessing === greetings.Jain ? (
              <div className="pgJain">
                <Photo src={design.assets[7]} alt="" />
              </div>
            ) : data.blessing === greetings.Hindu ? (
              <div className="pgOm">ॐ</div>
            ) : (
              <Lotus />
            )}
            <h2>
              <Names data={data} />
            </h2>
            <p>{data.message}</p>
            <Flourish />
            <Medallion design={design} data={data} />
            {countdown}
            <button
              type="button"
              className="pgButton"
              onClick={() => jump("events")}
            >
              {hi ? "सभी कार्यक्रम देखें" : "See all wedding events"}{" "}
              <ArrowDown size={17} />
            </button>
          </div>
          {families && (
            <section data-chapter="family" tabIndex={-1}>
              <Families data={data} />
            </section>
          )}
          <div data-chapter="events" tabIndex={-1}>
            {schedule}
            <Plan data={data} />
          </div>
          {data.enabled.story && data.story && (
            <div data-chapter="story" tabIndex={-1}>
              {story}
            </div>
          )}
          {photos && (
            <section
              className="gallery pgAlbum"
              data-chapter="pictures"
              tabIndex={-1}
            >
              <Album data={data} />
            </section>
          )}
        </>
      )}
      <div className={classic ? "inside pgInside" : undefined}>
        {" "}
        {reply && (
          <div data-chapter="reply" tabIndex={-1}>
            {reply}
          </div>
        )}
        <div data-chapter="end" tabIndex={-1} className="closing">
          {data.contact && (
            <>
              <h3>{hi ? "संपर्क" : "Guest help"}</h3>
              <p>{data.contact}</p>
            </>
          )}
          <Lotus />
          <p>
            {hi ? "स्नेह सहित" : "With love"},<br />
            <Names data={data} />
          </p>
          {children}
        </div>
      </div>
      <button
        type="button"
        className="pgNext"
        onClick={() => jump(next?.[0] ?? "date")}
      >
        {next ? (
          <>
            {hi ? "आगे" : "Next"} · {next[1]}
            <ArrowDown size={19} />
          </>
        ) : (
          <>
            {hi ? "ऊपर जाएँ" : "Back to the top"}
            <ArrowUp size={18} />
          </>
        )}
      </button>
    </div>
  );
}
