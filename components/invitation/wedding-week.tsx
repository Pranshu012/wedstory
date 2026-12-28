"use client";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { displayDate, zoneLabel, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { saveDate } from "./guest-sections";

type Setting = "tide" | "river" | "rooftops" | "register" | "windowSeat";

// Anchor to the wedding's civil date, even when the guest lives a day ahead.
function Week({ data }: { data: WeddingContent }) {
  const hi = data.language === "Hindi";
  const centre = Date.parse(data.date + "T00:00:00Z");
  const dayName = new Intl.DateTimeFormat(hi ? "hi-IN" : "en-GB", {
    weekday: "short",
    timeZone: "UTC",
  });
  const days = Array.from(
    { length: 7 },
    (_, index) => new Date(centre + (index - 3) * 86400000),
  );
  const daysISO = days.map((date) => date.toISOString().slice(0, 10));
  const events =
    data.rooftops?.timeline === false
      ? []
      : data.events.filter((e) => daysISO.includes(e.date));
  return (
    <div className="weekInner">
      <div className="weekDates" aria-hidden="true">
        {days.map((day, i) => (
          <div
            style={{ animationDelay: i * 65 + "ms" }}
            key={daysISO[i]}
            data-wedding={i === 3}
            data-event={events.some((e) => e.date === daysISO[i])}
          >
            {dayName.format(day)}
            <b>{day.getUTCDate()}</b>
          </div>
        ))}
      </div>
      <strong>
        {days[3].toLocaleDateString(hi ? "hi-IN" : "en-GB", {
          weekday: "long",
          timeZone: "UTC",
        })}{" "}
        · {displayDate(data.date, hi)}
      </strong>
      {events.length > 0 && (
        <>
          {" "}
          <div className="weekZone">
            {hi ? "स्थानीय समय" : "Local time"} · {zoneLabel(data.timezone)}
          </div>
          <ul>
            {events.map((event, i) => (
              <li key={i}>
                <time dateTime={event.date}>
                  {new Date(event.date + "T00:00:00Z").toLocaleDateString(
                    hi ? "hi-IN" : "en-GB",
                    { day: "numeric", month: "short", timeZone: "UTC" },
                  )}{" "}
                  · {guestTime(event.time)}
                </time>
                {event.title}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Motif({ scene }: { scene: Setting }) {
  return (
    <svg
      className="dateMark"
      viewBox="0 0 180 35"
      aria-hidden="true"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {scene === "river" ? (
        <>
          <path
            d="M4 25Q15 21 25 25T46 25T67 25T88 25T109 25T130 25T151 25T176 25M22 30Q32 26 42 30T62 30T82 30T102 30T122 30T142 30T162 30"
            opacity=".6"
          />
          <g className="weekBoat">
            <path
              d="M73 17Q90 22 107 17Q102 24 97 24H82Z"
              fill="currentColor"
            />
            <path d="M90 3V17L80 15Z M93 5L101 15L93 16Z" fill="#dc9a42" />
          </g>
        </>
      ) : scene === "rooftops" ? (
        <>
          <path d="M5 4Q90 29 175 4" />
          {[20, 48, 76, 104, 132, 160].map((x, i) => (
            <g
              key={x}
              transform={
                "translate(" + x + " " + (16.5 - (x - 90) ** 2 / 578) + ")"
              }
            >
              <path d="M0 0v4M-3 4h6l1 7h-8zM0 11v3" />
              <circle
                className="weekLight"
                style={{ animationDelay: i * 110 + "ms" }}
                r="3"
                cy="8"
                fill="#ffbf41"
              />
            </g>
          ))}
        </>
      ) : scene === "register" ? (
        <>
          <path d="M9 18H171" strokeDasharray="1 5" />
          <path
            className="weekThread"
            pathLength="1"
            d="M4 21 Q13 3 23 18T43 18T63 18Q70 8 81 18L90 8L99 18Q107 28 117 18T137 18T157 18T176 15M4 14 Q13 32 23 18T43 18T63 18Q70 28 81 18L90 28L99 18Q107 8 117 18T137 18T157 18T176 20"
            strokeWidth="1.6"
          />
          <path d="M86 18L90 13L94 18L90 23Z" fill="currentColor" />
        </>
      ) : scene === "windowSeat" ? (
        <g className="weekStamp">
          <path
            d="M12 12H71M12 18H71M12 24H71M109 12H168M109 18H168M109 24H168"
            strokeDasharray="3 3"
          />
          <circle r="15" cx="90" cy="18" />
          <path d="M80 19l7 7 13-16" strokeWidth="2" />
        </g>
      ) : (
        <path
          className="weekThread"
          pathLength="1"
          d="M17 18Q25 10 33 18T49 18T65 18T81 18T97 18T113 18T129 18T145 18T161 18"
          strokeWidth="1.6"
        />
      )}
    </svg>
  );
}

export function WeddingWeek({
  data,
  scene,
  still = false,
}: {
  data: WeddingContent;
  scene: Setting;
  still?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || still || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        node.classList.add("weekIn");
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [still, data.date]);
  if (!Number.isFinite(Date.parse(data.date + "T00:00:00Z"))) return null;
  const hi = data.language === "Hindi";
  return (
    <div
      ref={ref}
      className="weddingWeek"
      data-scene={scene}
      data-still={still}
    >
      <Motif scene={scene} />
      <details>
        <summary>
          {hi ? "विवाह का सप्ताह" : "Wedding week"}
          <ChevronDown size={15} aria-hidden />
        </summary>
        <Week data={data} />
      </details>
      <button type="button" className="weekSave" onClick={() => saveDate(data)}>
        <CalendarDays size={15} aria-hidden />
        {hi ? "कैलेंडर में जोड़ें" : "Save to calendar"}
      </button>
    </div>
  );
}
