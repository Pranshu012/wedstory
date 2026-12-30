import { useEffect, useRef, type RefObject } from "react";
// Count only time spent looking at the object. Keep elapsed time on short interruptions.
export function useVisibleDelay(
  ref: RefObject<HTMLElement | null>,
  ms: number,
  active: boolean,
  done: () => void,
) {
  const callback = useRef(done);
  useEffect(() => {
    callback.current = done;
  }, [done]);
  useEffect(() => {
    const node = ref.current;
    if (!node || !active) return;
    let visible = false,
      left = ms,
      start = 0,
      timer: number | undefined;
    function sync() {
      if (timer !== undefined) {
        clearTimeout(timer);
        left -= performance.now() - start;
        timer = undefined;
      }
      if (visible && !document.hidden) {
        start = performance.now();
        timer = window.setTimeout(() => callback.current(), Math.max(0, left));
      }
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              visible = entry.intersectionRatio >= 0.45;
              sync();
            },
            { threshold: [0, 0.45] },
          );
    if (observer) observer.observe(node);
    else {
      visible = true;
      sync();
    }
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer?.disconnect();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active, ms, ref]);
}
