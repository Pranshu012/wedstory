"use client";
import { useRef, useEffect, useLayoutEffect, useState } from "react";
import { useVisibleDelay } from "./use-visible-delay";
import type { useBookReader } from "./use-book-reader";

// Art direction lives in each renderer. Share the visible timer, direct route,
// focus transfer and replay so the schedule never depends on animation events.
export function usePremiumEntry(
  { reader, go, plan }: ReturnType<typeof useBookReader>,
  duration: number,
  bypass: boolean,
) {
  const [phase, setPhase] = useState<"ready" | "rolling" | "playing">("ready");

  const gate = useRef<HTMLDivElement>(null),
    destination = useRef("");

  const locked = !bypass && phase !== "playing";

  function enter(direct = false) {
    destination.current = direct && plan ? ".schedule" : ".lkCover";
    setPhase(
      direct || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "playing"
        : "rolling",
    );
  }
  useVisibleDelay(gate, 15000, locked && phase === "ready", () => enter());
  useEffect(() => {
    if (phase !== "rolling") return;
    const id = setTimeout(() => setPhase("playing"), duration * 1000);
    return () => clearTimeout(id);
  }, [phase, duration]);
  useLayoutEffect(() => {
    if (!locked && destination.current) {
      go(destination.current);
      destination.current = "";
    }
  }, [locked, go]);

  function replay() {
    reader.current?.scrollTo(0, 0);
    if (bypass) go(".lkCover");
    else {
      setPhase("ready");
      requestAnimationFrame(() =>
        gate.current?.querySelector("button")?.focus({ preventScroll: true }),
      );
    }
  }
  return { phase, locked, gate, enter, replay };
}
