import { useLayoutEffect, type RefObject } from "react";

// Only scale the miniature in a Device. A full guest view uses the real viewport.
export function useDeviceFit(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const guest = ref.current,
      viewport = guest?.parentElement,
      screen = viewport?.closest(".screen");
    if (!guest || !viewport || !screen) return;
    const fit = (width: number, height: number) => {
      if (!width || !height) return;
      const scale = Math.min(
        1,
        width / (screen.classList.contains("wide") ? 1280 : 390),
      );
      guest.style.width = Math.round(width / scale) + "px";
      guest.style.height = Math.round(height / scale) + "px";
      guest.style.transform = "scale(" + scale + ")";
    };
    fit(viewport.clientWidth, viewport.clientHeight);
    const observer = new ResizeObserver(([{ contentRect }]) =>
      fit(contentRect.width, contentRect.height),
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [ref]);
}

// Nested sections can have a positioned ancestor inside a scaled preview.
export function alignChapter(reader: HTMLElement, chapter: HTMLElement) {
  const view = reader.getBoundingClientRect();
  if (view.height)
    reader.scrollTop +=
      ((chapter.getBoundingClientRect().top - view.top) * reader.offsetHeight) /
      view.height;
}

// The catalogue mounts a fresh miniature for each shortcut. Its column can
// reflow after the initial layout when the device is scaled and fonts arrive.
export function useTourAlignment(
  ref: RefObject<HTMLElement | null>,
  target?: string,
) {
  useLayoutEffect(() => {
    const reader = ref.current;
    if (!target || !reader) return;
    const screen = reader.closest<HTMLElement>(".productMedia .screen");
    const match = reader.querySelector<HTMLElement>(target);
    if (!screen || !match) return;
    const chapter = match.closest<HTMLElement>("[data-roof]") ?? match;
    const align = () => {
      alignChapter(reader, chapter);
    };
    const observer = new ResizeObserver(align);
    const events = [
      "wheel",
      "pointerdown",
      "keydown",
      "touchstart",
      "focusin",
    ] as const;
    function release() {
      observer.disconnect();
      for (const event of events)
        screen!.removeEventListener(event, release, true);
    }
    observer.observe(reader);
    for (const child of reader.children) observer.observe(child);
    for (const event of events)
      screen.addEventListener(event, release, { capture: true, passive: true });
    screen.scrollIntoView({ block: "nearest", behavior: "instant" });
    align();
    return release;
  }, [ref, target]);
}
