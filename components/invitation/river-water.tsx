"use client";
import { useEffect, useRef, useState } from "react";
import Image from "../site-image";
import { Flame, Sun } from "lucide-react";

type Water = {
  art: HTMLImageElement;
  ctx: CanvasRenderingContext2D;
  a: HTMLElement;
  evening: number;
  target: number;
  x: number;
  rings: [number, number][];
};

// The offsets and reflection mask belong to the lower half of river-shore.webp.
export function RiverWater({ still, src }: { still: boolean; src: string }) {
  const lake = useRef<HTMLDivElement>(null);
  const light = useRef<(x: number, lit: boolean) => void>(() => {});
  const [lit, setLit] = useState(false);
  const spot = useRef({ target: 0, x: 0.68, evening: 0 });
  useEffect(() => {
    const a = lake.current!;
    const art = a.querySelector("img")!,
      ctx = a.querySelector("canvas")!.getContext("2d");
    const state = spot.current;
    let frame = 0,
      last = 0,
      active = false;
    if (!ctx) {
      light.current = (_, lit) =>
        a.style.setProperty("--night", lit ? "1" : "0");
      return;
    }
    const surface: Water = { art, ctx, a, ...state, rings: [] };
    function draw(t: number) {
      frame = 0;
      if (!active || document.hidden || !art.naturalWidth) return;
      if (t - last >= 32 || still || !last) {
        paintWater(surface, t, still);
        state.evening = surface.evening;
        last = t;
      }
      if (!still) frame = requestAnimationFrame(draw);
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    light.current = (x, lit) => {
      surface.x = state.x = Math.max(0.48, Math.min(0.76, x));
      surface.target = state.target = Number(lit);
      if (!still) surface.rings = [[surface.x, performance.now()]];
      queue();
    };
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) queue();
    });
    observer.observe(a);
    art.addEventListener("load", queue);
    document.addEventListener("visibilitychange", queue);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      art.removeEventListener("load", queue);
      document.removeEventListener("visibilitychange", queue);
    };
  }, [still]);
  function shine(x: number, lightOn: boolean) {
    setLit(lightOn);
    light.current(x, lightOn);
  }
  return (
    <div className="rvWater" ref={lake}>
      <Image
        src={src}
        fill
        sizes="540px"
        alt="Cranes fly above a palace on the riverbank"
      />
      <canvas
        aria-hidden="true"
        width={640}
        height={600}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          shine((e.clientX - box.left) / box.width, true);
        }}
      />
      <button
        type="button"
        onClick={() => shine(0.68, !lit)}
        className="rvPill"
        aria-pressed={lit}
      >
        {lit ? <Sun size={17} /> : <Flame size={17} />}
        {lit ? "Show daylight" : "Light a diya"}
      </button>
    </div>
  );
}
function glimmer(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  const fill = g.createRadialGradient(x, y, 0, x, y, r);
  fill.addColorStop(0, color);
  fill.addColorStop(1, "rgba(255,142,23,0)");
  g.fillStyle = fill;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
function paintWater(s: Water, t: number, still: boolean) {
  const { art, ctx: g } = s;
  if (!art.naturalWidth) return;
  const { sin, cos } = Math,
    b = still ? 0 : t / 1000;
  s.evening = still ? s.target : s.evening + 0.15 * (s.target - s.evening);
  const night = s.evening;
  s.a.style.setProperty("--night", night.toFixed(3));
  g.clearRect(0, 0, 640, 600);
  // Canvas spans the lower half of the cloth. Only sample the diagonal waterline.
  g.save();
  g.beginPath();
  g.moveTo(36, 514);
  g.lineTo(375, 417);
  g.lineTo(625, 356);
  g.lineTo(632, 415);
  g.lineTo(504, 512);
  g.lineTo(300, 563);
  g.lineTo(125, 566);
  g.closePath();
  g.clip();
  for (let j = 350; j < 570; j += 2) {
    const y = 0.5 + j / 1200;
    const dx = 2.6 * sin(j * 0.19 + b * 1.9) + 1.7 * sin(j * 0.41 - b * 2.4);
    g.drawImage(
      art,
      0,
      y * art.naturalHeight,
      art.naturalWidth,
      art.naturalHeight / 600,
      dx - 4,
      j,
      648,
      2,
    );
  }
  if (night > 0.001) {
    g.fillStyle = "rgba(4,26,57," + 0.76 * night + ")";
    g.fillRect(0, 0, 640, 600);
  }
  g.globalCompositeOperation = "screen";
  for (let i = 0; i < 115; i++) {
    const y = 395 + i * 1.43,
      x = 345 + sin(i * 451.15) * i * 0.98 + 6 * sin(b * 1.8 + i * 0.54);
    g.fillStyle =
      "rgba(255,207,90," + (0.27 + 0.25 * cos(b * 2.4 + i * 8.751)) + ")";
    g.fillRect(x, y, 5 + 14 * sin(i * 51), 1.65);
  }
  for (const [x, start] of s.rings) {
    const k = (t - start) / 2400;
    if (k < 0 || k > 1 || still) continue;
    g.strokeStyle = "rgba(255,223,145," + (1 - k) * 0.76 + ")";
    g.lineWidth = 1.6;
    for (let n = 0; n < 3; n++) {
      const radius = Math.max(0, 205 * Math.sqrt(k) - n * 15);
      g.beginPath();
      g.ellipse(x * 640, 488, radius, radius * 0.23, -0.09, 0, Math.PI * 2);
      g.stroke();
    }
  }
  s.rings = s.rings.filter((r) => t - r[1] < 2450);
  g.restore();
  if (night < 0.01) return;
  g.globalAlpha = night;
  for (const [x, y] of [
    [19, 281],
    [57, 270],
    [92, 284],
    [126, 315],
    [220, 300],
    [256, 324],
    [304, 334],
    [412, 346],
    [471, 345],
    [510, 337],
    [540, 327],
    [584, 340],
  ]) {
    glimmer(g, x, y, 16 + sin(3 * b + x) * 3, "rgba(255,163,48,.85)");
    g.fillStyle = "#ffeaad";
    g.fillRect(x - 1, y, 3, 5);
  }
  // The flame, rim, hull and reflected streak use the same bobbing anchor.
  const X = s.x * 640 + sin(0.43 * b) * 26,
    Y = 489 + sin(1.27 * b) * 4;
  g.save();
  g.translate(X, Y);
  for (let i = 0; i < 20; i++) {
    g.fillStyle = "rgba(255,185,60," + (0.58 - i * 0.026) + ")";
    g.fillRect(
      sin(i * 76 + b * 2) * 7 - 9,
      7 + i * 2.7,
      21 + 8 * sin(i * 3 + b),
      1.65,
    );
  }
  glimmer(g, 0, -12, 76, "rgba(255,154,18,.84)");
  g.rotate(0.04 * sin(b * 2.1));
  g.beginPath();
  g.moveTo(-29, -5);
  g.quadraticCurveTo(0, 21, 29, -5);
  g.closePath();
  const brass = g.createLinearGradient(-27, 0, 27, 0);
  ["#7c390d", "#b37020", "#ffca61", "#a55406", "#6d3206"].forEach((c, i) =>
    brass.addColorStop(i * 0.25, c),
  );
  g.fillStyle = brass;
  g.fill();
  g.beginPath();
  g.ellipse(0, -5, 29, 4, 0, 0, 2 * Math.PI);
  g.fillStyle = "#743117";
  g.fill();
  g.strokeStyle = "#ffdf74";
  g.lineWidth = 2;
  g.stroke();
  glimmer(g, 0, -16, 31, "#ffcc49");
  g.beginPath();
  g.moveTo(2 * sin(4 * b), -33 + 2 * cos(b * 4));
  g.bezierCurveTo(16, -6, 0, -4, 0, -6);
  g.bezierCurveTo(-11, -8, -4, -19, 2 * sin(b * 4), -33 + 2 * cos(b * 4));
  g.fillStyle = "#fff6ce";
  g.fill();
  g.restore();
  g.globalAlpha = 1;
}
