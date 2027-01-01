"use client";
import { CalendarDays, ChevronDown } from "lucide-react";
import { RainDate } from "./rain";
import { LakeCamera } from "./lake-camera";
import { DateReveal, type Setting } from "./date-reveal";
import { displayDate, zoneLabel, type WeddingContent } from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { saveDate } from "./guest-sections";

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

export function WeddingWeek({
  data,
  scene,
  still = false,
  active = true,
  children,
}: {
  data: WeddingContent;
  scene:
    | Setting
    | "stationery"
    | "lake"
    | "rain"
    | "sun"
    | "cinema"
    | "ocean"
    | "wild";
  children?: React.ReactNode;
  active?: boolean;
  still?: boolean;
}) {
  if (!Number.isFinite(Date.parse(data.date + "T00:00:00Z"))) return null;
  const hi = data.language === "Hindi";
  return (
    <div className="weddingWeek" data-scene={scene} data-still={still}>
      {scene === "stationery" ||
      scene === "wild" ||
      scene === "ocean" ||
      scene === "cinema" ||
      scene === "sun" ? (
        children
      ) : scene === "rain" ? (
        <RainDate active={active} data={data} key={data.date} />
      ) : scene === "lake" ? (
        <LakeCamera active={active} key={data.date} data={data} />
      ) : (
        <DateReveal
          key={data.date + scene}
          scene={scene}
          date={data.date}
          hi={hi}
        />
      )}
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
