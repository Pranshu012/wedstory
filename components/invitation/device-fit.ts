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
