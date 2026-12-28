"use client";
import { useEffect, useRef } from "react";
import { Photo } from "./covers";

type Scene = "shore" | "sun" | "night";
type Brush = CanvasRenderingContext2D;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function glow(g: Brush, x: number, y: number, r: number, a: number) {
  const c = g.createRadialGradient(x, y, 0, x, y, r);
  c.addColorStop(0, "rgba(255,237,147," + a + ")");
  c.addColorStop(0.42, "rgba(255,165,54," + a * 0.65 + ")");
  c.addColorStop(1, "rgba(255,120,35,0)");
  g.fillStyle = c;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
// Coordinates are registered to the 510 × 1024 master. The silk, people,
// their shadows and the foreground palms remain outside the moving foam.
function surf(g: Brush, t: number) {
  g.beginPath();
  g.moveTo(0, 390);
  g.lineTo(280, 580);
  g.lineTo(360, 775);
  g.lineTo(285, 910);
  g.lineTo(240, 1024);
  g.lineTo(0, 1024);
  g.closePath();
  g.clip();
  const edge = (y: number) =>
    -7 +
    (y - 405) * 0.78 +
    11 * Math.sin(y / 36) +
    5 * Math.sin(y / 15) +
    2 * Math.sin(y / 4) +
    20 * Math.sin(t * 1.55 - y * 0.006);
  for (let j = 0; j < 13; j++) {
    g.beginPath();
    for (let y = 390; y < 1010; y += 2) {
      const x =
        edge(y) -
        j * 3 +
        Math.sin(y * 0.22 + j) * j * 0.35 +
        Math.sin(y * 1.15 + j) * 2;
      g.lineTo(x, y);
    }
    g.strokeStyle = "rgba(255,255,247," + 0.66 / (1 + j * 0.24) + ")";
    g.lineWidth = j === 0 ? 2.6 : 0.94;
    g.stroke();
    g.lineTo(0, 1024);
    g.lineTo(0, 390);
    g.fillStyle = j < 4 ? "#fff3d811" : "#009e9a02";
    g.fill();
  }
  for (let j = 0; j < 260; j++) {
    const y = 400 + j * 2;
    g.beginPath();
    g.arc(
      edge(y) - 8 + Math.sin(j * 216 + 0.7 * t) * 10,
      y,
      Math.abs(Math.sin(9 * j)) * 2,
      0,
      Math.PI * 2,
    );
    g.fillStyle = "#fffbe8ae";
    g.fill();
  }
}
const lamps = [
  [36, 400],
  [123, 441],
  [240, 475],
  [346, 492],
  [442, 491],
  [494, 482],
  [140, 836],
  [213, 859],
  [299, 831],
  [327, 776],
  [440, 804],
];
function light(g: Brush, t: number, day: boolean, progress: number) {
  g.globalCompositeOperation = "lighter";
  if (day) glow(g, 296, 534, 94, 0.14 + 0.3 * progress);
  else
    lamps.forEach(([x, y], i) =>
      glow(
        g,
        x,
        y,
        48 + (i % 3) * 6,
        (0.46 + Math.sin(t * 2.2 + i) * 0.085) *
          clamp(progress * 2.6 - i * 0.13),
      ),
    );
  for (let j = 0; j < 66; j++) {
    const x = (day ? 295 : 402) + Math.cos(22 * j + t * 0.7) * (0.3 * j + 6),
      y =
        (day ? 593 : 612) + j * (day ? 1 : 1.47) + Math.sin(t * 1.5 + j) * 1.45;
    g.fillStyle =
      "rgba(255,213,122," + (0.28 + 0.28 * Math.sin(t * 3 + j * 7)) + ")";
    g.fillRect(x, y, 1 + Math.abs(Math.cos(j * 34)) * 16, 1.3);
  }
}

export function TideArt({
  scene,
  src,
  alt,
  hour,
}: {
  scene: Scene;
  src: string;
  alt: string;
  hour?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      g = canvas.getContext("2d"),
      reader = canvas.closest(".tideScroll");
    if (!g || !reader || !window.IntersectionObserver) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      start = 0,
      frame = 0,
      last = -100;
    function draw(now: number) {
      frame = 0;
      if (!visible || motion.matches || document.hidden || !g || !reader)
        return;
      const elapsed = Math.min(4750, now - start);
      if (elapsed < 4750) frame = requestAnimationFrame(draw);
      if (now - last < 32 && frame) return;
      last = now;
      const b = canvas.getBoundingClientRect(),
        view = reader.getBoundingClientRect();
      if (!b.width || !b.height) return;
      const k = Math.max(b.width / 510, b.height / 1024),
        h = b.height / k,
        w = b.width / k;
      g.save();
      g.scale(canvas.width / w, canvas.height / h);
      g.translate(
        -(510 - w) * 0.5,
        -(1024 - h) * (scene === "sun" ? 0.53 : 0.5),
      );
      g.clearRect(0, 0, 510, 1024);
      const progress = clamp((view.bottom - b.top) / (view.height * 0.75));
      if (scene === "shore")
        surf(g, elapsed / 1000 + reader.scrollTop * 0.0025);
      else light(g, elapsed / 1000, scene === "sun", progress);
      g.restore();
    }
    function queue() {
      if (motion.matches) g?.clearRect(0, 0, canvas.width, canvas.height);
      if (visible && !frame && !motion.matches && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          if (!start) start = performance.now();
          queue();
        }
      },
      { root: reader },
    );
    observer.observe(canvas);
    const resize = new ResizeObserver(queue);
    resize.observe(canvas);
    reader.addEventListener("scroll", queue, { passive: true });
    motion.addEventListener("change", queue);
    document.addEventListener("visibilitychange", queue);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      reader.removeEventListener("scroll", queue);
      motion.removeEventListener("change", queue);
      document.removeEventListener("visibilitychange", queue);
    };
  }, [scene, hour]);
  return (
    <div
      className={"tideArt tide-" + scene}
      data-light={
        hour === undefined
          ? ""
          : hour < 17
            ? "day"
            : hour < 18
              ? "gold"
              : "dusk"
      }
    >
      <Photo priority={scene === "shore"} src={src} alt={alt} />
      <canvas
        ref={ref}
        width={510}
        height={scene === "sun" ? 454 : 1024}
        aria-hidden
      />
    </div>
  );
}
