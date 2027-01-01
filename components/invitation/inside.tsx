"use client";
import { guestTime } from "@/lib/palace";
import { PalaceInside } from "./palace";
import { HouseInside } from "./house";
import { useState, useEffect, type ReactNode } from "react";
import { MapPin, Check } from "lucide-react";
import { Names, Photo, type InviteProps } from "./covers";
import { Lotus, Flourish } from "../ornament";
import {
  directions,
  displayDate,
  midnight,
  type WeddingContent,
} from "@/lib/content";
export function Countdown({
  data,
  immediate = false,
}: {
  data: WeddingContent;
  immediate?: boolean;
}) {
  // Client-only House reader needs the final letter height before an agenda jump.
  const [now, setNow] = useState<number>(() => (immediate ? Date.now() : 0));
  useEffect(() => {
    const start = window.setTimeout(() => setNow(Date.now()), 0);
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(start);
      clearInterval(tick);
    };
  }, []);
  if (!now || !data.date) return null;
  const hi = data.language === "Hindi";
  const seconds = Math.max(
    0,
    Math.floor((midnight(data.date, data.timezone) - now) / 1000),
  );
  if (!seconds) return null;
  return (
    <div className="countdown">
      {[
        Math.floor(seconds / 86400),
        Math.floor(seconds / 3600) % 24,
        Math.floor(seconds / 60) % 60,
        seconds % 60,
      ].map((n, i) => (
        <span key={i}>
          {String(n).padStart(2, "0")}
          <small>
            {
              (hi
                ? ["दिन", "घंटे", "मिनट", "सेकंड"]
                : ["Days", "Hours", "Mins", "Secs"])[i]
            }
          </small>
        </span>
      ))}
    </div>
  );
}
function RSVP({ data }: { data: WeddingContent }) {
  const [sent, send] = useState(false);
  const hi = data.language === "Hindi";
  return (
    <section className="rsvp">
      <h3>{hi ? "क्या आप आएंगे?" : "Will you join us?"}</h3>
      {data.rsvp.deadline && (
        <p>
          {hi ? "कृपया जवाब दें" : "Please reply by"}{" "}
          {displayDate(data.rsvp.deadline, hi)}
        </p>
      )}
      {sent ? (
        <div role="status">
          <Check className="mx-auto" />
          {hi
            ? "धन्यवाद! यह सिर्फ़ एक डेमो है।"
            : "Thank you! This was a preview. No reply was sent."}
          <button type="button" onClick={() => send(false)}>
            {hi ? "दोबारा" : "Try again"}
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(true);
          }}
        >
          <label>
            {hi ? "आपका नाम" : "Your name"}
            <input required pattern={".*\\S.*"} maxLength={90} name="guest" />
          </label>
          <label>
            {hi ? "उपस्थिति" : "Attendance"}
            <select>
              {Array.from({ length: data.rsvp.guestLimit }, (_, i) => (
                <option key={i}>
                  {hi ? "आएंगे" : "Attending"} · {i + 1}
                </option>
              ))}
              <option>{hi ? "नहीं आ सकेंगे" : "Unable to attend"}</option>
            </select>
          </label>
          <button type="submit">
            {hi ? "जवाब का पूर्वावलोकन" : "Preview RSVP"}
          </button>
          <small>
            {hi
              ? "डेमो · कोई जवाब नहीं भेजा जाएगा"
              : "Demo only · Replies are not collected"}
          </small>
        </form>
      )}
    </section>
  );
}
function Letter({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi";
  return (
    <div className="letter">
      {data.blessing && <p>{data.blessing}</p>}
      <h2
        className={
          /[\u0900-\u097F]/.test(data.partner1.name + data.partner2.name)
            ? "indicNames"
            : undefined
        }
      >
        <Names data={data} />
      </h2>
      {(data.partner1.family || data.partner2.family) && (
        <p>
          {[data.partner1.family, data.partner2.family]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      <p>{data.message}</p>
      <strong>{displayDate(data.date, hi)}</strong>
      {data.enabled.countdown && <Countdown data={data} />}
    </div>
  );
}
function Schedule({
  data,
  guided = false,
}: {
  data: WeddingContent;
  guided?: boolean;
}) {
  const hi = data.language === "Hindi";
  return (
    <section className="schedule">
      <h3>{hi ? "विवाह कार्यक्रम" : "The celebrations"}</h3>
      <small>
        {hi ? "स्थानीय समय" : "Local time"} · {data.timezone.replace("_", " ")}
      </small>
      {data.events.map((e, index) => {
        const url = directions(e);
        return (
          <article
            key={index}
            data-chapter={guided && index ? "event" + index : undefined}
            tabIndex={guided ? -1 : undefined}
          >
            <h4>{e.title}</h4>
            <strong>
              {displayDate(e.date, hi)} · {guided ? guestTime(e.time) : e.time}
            </strong>
            <p>
              {e.venue}
              <br />
              {e.address}
            </p>
            <a href={url} target="_blank" rel="noreferrer">
              <MapPin size={15} />
              {hi ? "रास्ता देखें" : "Get directions"}
            </a>
          </article>
        );
      })}
    </section>
  );
}
function Story({ data }: { data: WeddingContent }) {
  return data.enabled.story && data.story ? (
    <section className="story">
      <h3>{data.language === "Hindi" ? "हमारी कहानी" : "Our story"}</h3>
      <p>{data.story}</p>
    </section>
  ) : null;
}
function Gallery({ data }: { data: WeddingContent }) {
  return data.enabled.gallery && data.gallery.length ? (
    <div className="gallery">
      {data.gallery.map((src, i) => (
        <div key={i}>
          <Photo
            src={src}
            alt={
              src.startsWith("data:")
                ? "Wedding photograph " + (i + 1)
                : [
                    "Newlyweds walking through palace arches",
                    "Embroidered bridal sleeves and clasped hands",
                    "The palace lit up at dusk",
                  ][
                    [
                      "/art/arches.webp",
                      "/art/hands.webp",
                      "/art/night.webp",
                    ].indexOf(src)
                  ] || "Wedding memory"
            }
          />
        </div>
      ))}
    </div>
  ) : null;
}
function Royal({ design, data }: InviteProps) {
  return (
    <>
      <div className="royalScene">
        <div className="royalLetter">
          <Lotus />
          <Letter data={data} />
          <Flourish />
        </div>
      </div>
      <div className="panorama">
        <Photo
          src={design.assets[1]}
          sizes="100vw"
          alt="A painted lakeside palace"
        />
      </div>
      <Schedule data={data} />
      <Story data={data} />
      <Gallery data={data} />
    </>
  );
}
function Bloom({ design, data }: InviteProps) {
  return (
    <>
      <div className="garden">
        <Photo src={design.assets[0]} sizes="100vw" alt="" />
        <Letter data={data} />
      </div>
      <Story data={data} />
      <Gallery data={data} />
      <Flourish />
      <Schedule data={data} />
    </>
  );
}
function Editorial({ design, data }: InviteProps) {
  return (
    <>
      <div className="magazine">
        <div>
          <Photo
            src={data.portrait || design.assets[0]}
            alt="Couple portrait"
          />
        </div>
        <Letter data={data} />
      </div>
      <Story data={data} />
      <Schedule data={data} />
      <Gallery data={data} />
    </>
  );
}
const interiors = { royal: Royal, bloom: Bloom, editorial: Editorial };
export function Inside({
  design,
  data,
  children,
  initialEvent,
}: InviteProps & { children?: ReactNode; initialEvent?: number }) {
  if (
    design.renderer === "original" ||
    design.renderer === "river" ||
    design.renderer === "rooftops" ||
    design.renderer === "cinema" ||
    design.renderer === "ocean" ||
    design.renderer === "wild" ||
    design.renderer === "sun" ||
    design.renderer === "rain" ||
    design.renderer === "lake" ||
    design.renderer === "stationery" ||
    design.renderer === "bells" ||
    design.renderer === "garba" ||
    design.renderer === "baraat" ||
    design.renderer === "jasmine" ||
    design.renderer === "ivory" ||
    design.renderer === "tide" ||
    design.renderer === "windowSeat" ||
    design.renderer === "register"
  )
    return null;
  if (design.renderer === "palace" || design.renderer === "classic")
    return (
      <PalaceInside
        design={design}
        data={data}
        countdown={
          data.enabled.countdown && <Countdown data={data} immediate />
        }
        schedule={<Schedule guided data={data} />}
        story={<Story data={data} />}
        reply={data.enabled.rsvp && <RSVP data={data} />}
      >
        {children}
      </PalaceInside>
    );
  if (design.renderer === "hours")
    return (
      <HouseInside
        initialEvent={initialEvent}
        design={design}
        data={data}
        countdown={
          data.enabled.countdown && <Countdown data={data} immediate />
        }
        reply={data.enabled.rsvp && <RSVP data={data} />}
      >
        {children}
      </HouseInside>
    );
  const Content = interiors[design.renderer];
  const hi = data.language === "Hindi";
  return (
    <div className={"inside " + design.renderer} lang={hi ? "hi" : "en"}>
      <Content design={design} data={data} />
      {data.enabled.rsvp && <RSVP data={data} />}
      <div className="closing">
        <Lotus />
        <h3>{hi ? "स्नेह सहित" : "With love"}</h3>
        <p>
          <Names data={data} />
        </p>
        {data.contact && <p>{data.contact}</p>}
        {children}
      </div>
    </div>
  );
}
