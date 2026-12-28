"use client";
import { publicPath } from "@/lib/assets";
import { displayDate } from "@/lib/content";
import { usePullReveal } from "./use-pull-reveal";
import type { CSSProperties } from "react";

export function PeacockDoors({ date, hi }: { date: string; hi: boolean }) {
  const { open, progress, controls } = usePullReveal();
  const civil = new Date(date + "T00:00:00Z");
  const part = (field: "month" | "weekday") =>
    civil.toLocaleDateString(hi ? "hi-IN" : "en-GB", {
      timeZone: "UTC",
      [field]: "long",
    });
  return (
    <div className="baDoors">
      <button
        type="button"
        {...controls}
        aria-pressed={open}
        aria-label={
          open
            ? hi
              ? "झरोखा बंद करें"
              : "Close the shutters"
            : hi
              ? "तारीख के लिए झरोखा खोलें"
              : "Open the shutters for our date"
        }
        style={
          {
            "--doors": "url(" + publicPath("/art/baraat-doors.webp") + ")",
            "--swing": progress * 72 + "deg",
            "--lift": (1 - progress) * 70 + "%",
            "--shade": 0.42 * (1 - progress),
            "--ink-level": Math.max(0, (progress - 0.78) / 0.22),
          } as CSSProperties
        }
      >
        <span className="baVault" aria-hidden>
          <span className="baMoon">
            <span className="baInlay">
              <b>{civil.getUTCDate()}</b>
              {part("month")}
              <small>{civil.getUTCFullYear()}</small>
            </span>
          </span>
        </span>
        <span className="baLeaf" aria-hidden />
        <span className="baLeaf baRight" aria-hidden />
      </button>
      <span aria-live="polite">
        {open
          ? part("weekday") + " · " + displayDate(date, hi)
          : hi
            ? "तारीख देखने के लिए झरोखे को छुएँ या खिसकाएँ"
            : "Tap or slide the doors for our date"}
      </span>
    </div>
  );
}
