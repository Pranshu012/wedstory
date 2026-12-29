"use client";
import type { CSSProperties } from "react";
import { displayDate } from "@/lib/content";
import { Photo } from "./covers";
import { usePullReveal } from "./use-pull-reveal";

export function ChapelBell({ date, hi }: { date: string; hi: boolean }) {
  const { open, progress, direction, controls } = usePullReveal("swing");
  const day = new Date(date + "T00:00:00Z").toLocaleDateString(
    hi ? "hi-IN" : "en-GB",
    { weekday: "long", timeZone: "UTC" },
  );
  const hint = hi
    ? "तारीख के लिए घंटी छुएँ या झुलाएँ"
    : "Tap or swing the bell for our date";
  const angle = direction * 34;
  return (
    <div className="blBell">
      <button
        type="button"
        {...controls}
        onPointerUp={(event) => {
          // Continue the swing from the release angle when dragged.
          event.currentTarget.style.setProperty(
            "--release",
            event.currentTarget.style.getPropertyValue("--tilt"),
          );
          controls.onPointerUp?.(event);
        }}
        onClick={(event) => {
          if (event.detail === 0)
            event.currentTarget.style.removeProperty("--release");
          controls.onClick?.(event);
        }}
        aria-pressed={open}
        aria-label={
          open ? (hi ? "घंटी फिर से तैयार करें" : "Reset the chapel bell") : hint
        }
        style={
          {
            "--swing": angle + "deg",
            "--tilt": (open ? 1 - progress : progress) * angle + "deg",
          } as CSSProperties
        }
      >
        <span aria-hidden className="blPendulum">
          <i />
          <Photo src="/art/bells-bell.webp" alt="" />
        </span>
        <svg
          viewBox="0 0 260 170"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${73 - i * 16} 69q-19 24 0 48 M${187 + i * 16} 69q19 24 0 48`}
            />
          ))}
        </svg>
      </button>
      <span aria-live="polite">
        {open ? (
          <strong>
            {day} · {displayDate(date, hi)}
          </strong>
        ) : (
          hint
        )}
      </span>
    </div>
  );
}
