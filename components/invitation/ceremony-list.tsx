"use client";
import { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import {
  displayDate,
  directions,
  zoneLabel,
  type WeddingContent,
} from "@/lib/content";
import { guestTime } from "@/lib/palace";
import { Plan } from "./palace";

export function CeremonyList({
  data,
  last,
  variant,
  onSelect,
}: {
  data: WeddingContent;
  last: boolean;
  onSelect?: (hour: number) => void;
  variant: "lk" | "bl" | "ba" | "ga";
}) {
  const hi = data.language === "Hindi",
    timeline = data.rooftops?.timeline !== false,
    places = data.rooftops?.venue !== false;
  const dates = Array.from(new Set(data.events.map((e) => e.date)));
  const [day, setDay] = useState("");
  const active = timeline && dates.length > 1 && dates.includes(day) ? day : "";
  const events = timeline
    ? data.events.filter((e) => !active || e.date === active)
    : data.events.filter(
        (e, i, all) =>
          all.findIndex(
            (a) => a.venue === e.venue && a.address === e.address,
          ) === i,
      );
  return (
    <div className={"schedule " + variant + "Page"} tabIndex={-1}>
      <h2>
        {timeline
          ? hi
            ? "विवाह के उत्सव"
            : variant === "lk"
              ? "The celebrations"
              : variant === "bl"
                ? "Order of the day"
                : "The festivities"
          : hi
            ? "समारोह स्थल"
            : "Our venues"}
      </h2>
      {timeline && (
        <p className={variant + "Label"}>
          {hi ? "स्थानीय समय" : "Local time"} · {zoneLabel(data.timezone)}
        </p>
      )}
      {timeline && dates.length > 1 && (
        <div
          className={variant + "Days"}
          role="group"
          aria-label={hi ? "तारीख चुनें" : "Filter by day"}
        >
          {["", ...dates].map((date) => (
            <button
              type="button"
              key={date}
              aria-pressed={date === active}
              onClick={() => {
                setDay(date);
                onSelect?.(
                  Number(
                    data.events
                      .find((e) => !date || e.date === date)
                      ?.time.slice(0, 2),
                  ),
                );
              }}
            >
              {date ? displayDate(date, hi) : hi ? "सभी दिन" : "All days"}
            </button>
          ))}
        </div>
      )}
      {events.map((e, i) => {
        const title = (
          <span>
            {timeline && (
              <small>
                {displayDate(e.date, hi)} · {guestTime(e.time)}
              </small>
            )}
            {timeline ? e.title : e.venue}
          </span>
        );
        return (
          <article key={active + ":" + i} tabIndex={-1}>
            {places ? (
              <details open={i === (last ? events.length - 1 : 0)}>
                <summary
                  onClick={(event) => {
                    // Measure after the native disclosure opens. Only move the
                    // invitation reader, leaving the surrounding editor in place.
                    const panel = event.currentTarget.closest("details");
                    if (!panel || panel.open) return;
                    onSelect?.(Number(e.time.slice(0, 2)));
                    requestAnimationFrame(() => {
                      const root = panel.closest<HTMLElement>("[role=region]");
                      if (!root || !panel.open) return;
                      const view = root.getBoundingClientRect(),
                        rect = panel.getBoundingClientRect();
                      if (!view.height) return;
                      const scale = root.clientHeight / view.height;
                      const overflow = (rect.bottom - view.bottom) * scale + 78;
                      const shift = Math.min(
                        overflow,
                        (rect.top - view.top) * scale,
                      );
                      if (shift > 0)
                        root.scrollBy({
                          top: shift,
                          behavior: matchMedia(
                            "(prefers-reduced-motion: reduce)",
                          ).matches
                            ? "instant"
                            : "smooth",
                        });
                    });
                  }}
                >
                  {title}
                  <ChevronDown aria-hidden size={20} />
                </summary>
                <div>
                  {timeline && <strong>{e.venue}</strong>}
                  <p>{e.address}</p>
                  <a href={directions(e)} target="_blank" rel="noreferrer">
                    <MapPin size={16} aria-hidden />
                    {hi ? "रास्ता देखें" : "Get directions"}
                  </a>
                </div>
              </details>
            ) : (
              <h3>{title}</h3>
            )}
          </article>
        );
      })}
      {timeline && data.rooftops?.itinerary !== false && (
        <Plan data={data} venue={places} />
      )}
    </div>
  );
}
