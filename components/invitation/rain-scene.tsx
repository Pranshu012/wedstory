"use client";
import { useEffect, useRef } from "react";
import { publicPath } from "@/lib/assets";

// Coordinates are registered to the 863 × 1823 lake illustration. The handle
// is held in front of the couple, so their shoulders and turban occlude it.
const W = 863,
  H = 1823;
type Brush = CanvasRenderingContext2D;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function ease(t: number, start: number, end: number) {
  const n = clamp((t - start) / (end - start));
  return n * n * (3 - 2 * n);
}

function parasol(c: Brush, t: number) {
  const lift = ease(t, 1.05, 2.24);
  if (!lift) return;
  const spread = ease(t, 1.95, 3.23);
  const settle =
    Math.sin((t - 3.23) * 9) * Math.exp(-Math.max(0, t - 3.23) * 4) * spread;
  const angle = 0.085 + spread * 1.025 + 0.045 * settle;
  // Ribs swing away from the shaft; the hem rises as the ribs extend.
  const radius = 246 * Math.sin(angle),
    drop = 246 * Math.cos(angle);
  const top = 1280 - 314 * lift + 5 * settle;
  const bow = spread * 33;
  const rim = radius * 0.119;
  c.save();
  c.clip(
    new Path2D(
      "M0 0H863V1180L547 1194L506 1170L500 1150Q518 1124 498 1108Q477 1088 452 1105Q427 1126 462 1171L446 1186Q451 1146 419 1151Q405 1150 398 1166L354 1200H0Z",
    ),
  );
  c.translate(438, 1230);
  c.rotate((1 - ease(t, 1.48, 3.55)) * 0.29 - 0.038 + settle * 0.034);
  c.translate(0, top - 1230);
  c.fillStyle = "#593018";
  c.fillRect(-4, 0, 8, 360);
  c.fillStyle = "#eead4e";
  c.fillRect(0, 0, 2.6, 360);
  const gold = "#ffda83";
  // Inner lining seen below the near edge.
  const lining = c.createLinearGradient(0, drop - rim, 0, drop + rim);
  lining.addColorStop(0, "#4c0b06");
  lining.addColorStop(1, "#dc5714");
  c.fillStyle = lining;
  c.beginPath();
  c.ellipse(0, drop, radius, rim, 0, 0, Math.PI * 2);
  c.fill();
  // Shadowed spokes under the silk and tiny bells on the far hem.
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI * (i / 18 - 0.5);
    const x = radius * Math.sin(a),
      y = drop + rim * Math.cos(a);
    c.strokeStyle = "#67171199";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, drop - rim);
    c.lineTo(x, y);
    c.stroke();
    c.fillStyle = "#d6892a";
    c.fillRect(x - 1, y - 2, 2, 9);
    c.beginPath();
    c.ellipse(x, y + 8 + 4 * settle, 2.6, 4, 0, 0, Math.PI * 2);
    c.fill();
  }
  const panels = 10;
  for (let i = 0; i < panels; i++) {
    const a = Math.PI * (i / panels - 0.5),
      b = a + Math.PI / panels;
    const x = radius * Math.sin(a),
      y = drop - rim * Math.cos(a);
    const u = radius * Math.sin(b),
      v = drop - rim * Math.cos(b);
    const silk = c.createLinearGradient(x, y, u, v);
    silk.addColorStop(0, "#8e160e");
    silk.addColorStop(0.27, "#c0290f");
    silk.addColorStop(0.81, "#ae1c0b");
    silk.addColorStop(1, "#7b1008");
    c.fillStyle = silk;
    c.lineWidth = 1.6;
    c.strokeStyle = "#eaa451";
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(x * 0.68, y * 0.5 - bow, x, y);
    c.quadraticCurveTo((x + u) / 2, (y + v) / 2 - 4, u, v);
    c.quadraticCurveTo(u * 0.68, v * 0.5 - bow, 0, 0);
    c.fill();
    c.stroke();
    // Gilt embroidery follows the changing panel width, including the folds.
    c.save();
    c.translate(x, y);
    c.transform((u - x) / 60, (v - y) / 60, 0, 1, 0, 0);
    c.fillStyle = gold;
    c.strokeStyle = gold;
    c.lineWidth = 1.6;
    c.fillRect(1, -5, 58, 2);
    c.fillRect(5, -21, 50, 1.5);
    for (const j of [13, 30, 47]) {
      c.beginPath();
      c.moveTo(j, -19);
      c.lineTo(j + 7, -13);
      c.lineTo(j, -7);
      c.lineTo(j - 7, -13);
      c.closePath();
      c.stroke();
      c.fillRect(j - 1.5, -14.5, 3, 3);
      c.fillRect(j, -1, 1.5, 7);
      c.beginPath();
      c.ellipse(j, 8 + 3 * settle, 2.3, 3.6, 0, 0, 2 * Math.PI);
      c.fill();
    }
    c.restore();
    for (const f of [0.39, 0.58, 0.74]) {
      const bend = f + 0.36 * f * (1 - f);
      c.save();
      c.translate(
        (x + u) * 0.5 * bend,
        (y + v) * 0.5 * f - 2 * bow * f * (1 - f),
      );
      c.fillStyle = gold;
      for (let k = 0; k < 6; k++) {
        c.rotate(Math.PI / 3);
        c.beginPath();
        c.ellipse(0, 4 * f, 1.35 * f, 3.6 * f, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  }
  // Impacts rebound off the curved silk and run from the two low points.
  c.save();
  c.globalAlpha = ease(t, 2.95, 3.4) * (1 - ease(t, 6, 8.4));
  c.fillStyle = "#fff6d8";
  for (let i = 0; i < 17; i++) {
    const f = (i * 0.618) % 1;
    const side = i % 2 ? 1 : -1;
    const p = (t * 3.4 + i * 0.417) % 1;
    const x = side * (radius * (f + 0.36 * f * (1 - f)) + p * 19);
    const y = drop * f - 2 * bow * f * (1 - f) - 46 * p + 53 * p * p;
    c.beginPath();
    c.arc(x, y, 2.9 * (1 - p), 0, Math.PI * 2);
    c.fill();
  }
  for (const side of [-1, 1]) {
    const p = (t * 1.95 + side * 0.17) % 1;
    c.beginPath();
    c.ellipse(
      side * (radius + 4 * p),
      drop + 9 + 108 * p * p,
      2.6,
      4 + 6 * p,
      0,
      0,
      2 * Math.PI,
    );
    c.fill();
  }
  c.restore();
  c.fillStyle = gold;
  c.strokeStyle = "#7a310a";
  for (const [r, y] of [
    [11, -1],
    [6, -9],
    [3, -17],
  ]) {
    c.beginPath();
    c.ellipse(0, y, r, 4, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
}

function weather(c: Brush, t: number) {
  const intensity = ease(t, 0, 1.15) * (1 - ease(t, 6, 9));
  c.fillStyle = "rgba(20,55,70," + 0.23 * intensity + ")";
  c.fillRect(0, 0, W, H);
  // Distant showers and two staggered bands of near drops.
  for (let layer = 0; layer < 3; layer++) {
    const streak = c.createLinearGradient(0, 420, 0, 860);
    streak.addColorStop(0, "#fffbe024");
    streak.addColorStop(1, "#fffbe0");
    c.strokeStyle = streak;
    c.globalAlpha = intensity * (0.38 + layer * 0.16);
    c.lineWidth = 1.7 + layer * 0.8;
    c.beginPath();
    for (let i = 0; i < 145 - layer * 43; i++) {
      const y = (i * 743 + t * (740 + layer * 445 + (i % 7) * 49)) % H;
      const x = (i * 397 + layer * 127 + W - y * 0.145) % W;
      if (y > 1090 && layer < 2 && Math.abs(x - 422) < 193) continue;
      const len = 14 + layer * 15;
      c.moveTo(x, y);
      c.lineTo(x - (6 * len) / 40, y + len);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 18; i++) {
    const p = (t * 1.15 + i * 0.317) % 1;
    const x = (i % 2 ? 625 : 118) + ((i * 37) % 112),
      y = 1160 + ((i * 79) % 326);
    c.strokeStyle = "rgba(255,251,213," + intensity * (1 - p) + ")";
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(x, y, 45 * p, 7 * p, 0, 0, Math.PI * 2);
    c.stroke();
  }
}

// Leave the original completed illustration underneath for first paint,
// reduced motion, failed media and browsers without a canvas context.
export function RainScene({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current!;
    const c = node.getContext("2d");
    if (!c || !window.IntersectionObserver) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const plate = new Image();
    let frame = 0,
      elapsed = 0,
      last = 0,
      visible = false,
      loaded = false;
    const render = (now: number) => {
      if (now - last < 32) {
        frame = requestAnimationFrame(render);
        return;
      }
      elapsed = Math.min(9, elapsed + (now - last) / 1000);
      last = now;
      c.drawImage(plate, 0, 0, W, H);
      weather(c, elapsed);
      parasol(c, elapsed);
      node.dataset.scene =
        elapsed < 1.05 ? "shower" : elapsed < 3.23 ? "raising" : "shelter";
      if (elapsed < 9) frame = requestAnimationFrame(render);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (reduce.matches) {
        elapsed = 0;
        c.clearRect(0, 0, W, H);
        delete node.dataset.scene;
        return;
      }
      if (!loaded) {
        if (!plate.src) plate.src = publicPath("/art/rain-lake.webp");
        return;
      }
      if (!elapsed) c.drawImage(plate, 0, 0, W, H);
      if (active && visible && !document.hidden && elapsed < 9) {
        last = performance.now();
        frame = requestAnimationFrame(render);
      }
    };
    plate.onload = () => {
      loaded = true;
      sync();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      plate.onload = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active]);
  return (
    <canvas
      ref={ref}
      className="rainScene"
      width={W}
      height={H}
      aria-hidden="true"
    />
  );
}
