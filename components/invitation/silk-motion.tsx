import { useEffect, useRef } from "react";

// Coordinates are registered to the four fixed paintings in the phone study.
function bloom(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
const sparks = Array.from({ length: 58 }, (_, k) => [
  k * 2.39996,
  Math.sqrt(Math.random()) * 0.124 + 0.038,
  0.9 + Math.random() * 0.32,
]);
const petals = Array.from({ length: 40 }, (_, i) => ({
  delay: Math.random() * 1250,
  x: Math.random(),
  k: Math.random() * 6,
  s: 0.49 + Math.random() * 0.76,
  c: ["#cb123b", "#f9663d", "#eb2863", "#b60047", "#fd9634"][i % 5],
}));
function accent(
  s: { ctx: CanvasRenderingContext2D; w: number; h: number; cut: number },
  i: number,
  time: number,
) {
  const { ctx: c, w, h, cut } = s;
  c.clearRect(0, 0, w, h);
  c.save();
  if (i === 0) {
    c.globalCompositeOperation = "lighter";
    for (const [x, y] of [
      [0.047, 0.143],
      [0.934, 0.067],
      [0.975, 0.137],
    ]) {
      c.globalAlpha =
        (0.28 + 0.14 * Math.sin(time * 0.004 + x * 45)) *
        Math.min(1, (3700 - time) / 700);
      bloom(c, w * x, h * y, w * 0.08, "#ff9301");
    }
  }
  if (i === 1) {
    c.filter = "blur(1px)";
    for (let k = 0; k < 3; k++) {
      const f = (time * 0.00057 + k * 0.3) % 1;
      c.globalAlpha =
        Math.sin(f * Math.PI) * 0.5 * Math.min(1, (3700 - time) / 700);
      const x = w * ((k % 2 ? 0.345 : 0.43) + 0.009 * Math.sin(6 * f)),
        y = h * ((k % 2 ? 0.61 : 0.582) - 0.05 * f);
      c.lineWidth = 1.6;
      c.strokeStyle = "#fffdec";
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x - 11, y - 10, x + 13, y - 17, x + 1, y - 28);
      c.stroke();
    }
  }
  if (i === 2) {
    c.globalCompositeOperation = "lighter";
    c.beginPath();
    c.rect(0, cut, w, h * 0.53 - cut);
    c.clip();
    for (const [X, Y, at, colour] of [
      [0.22, 0.388, 410, "#ffd575"],
      [0.78, 0.39, 930, "#f8a9ad"],
      [0.49, 0.411, 1420, "#ffd575"],
    ] as const) {
      const a = (time - at) / 1000;
      if (a < -0.41 || a > 1.72) continue;
      const x = X * w,
        y = Y * h;
      if (a < 0) {
        const launch = y + ((h * 0.51 - y) * a * a) / 0.1681;
        bloom(c, x, launch, 5, "#ffeaaa");
        continue;
      }
      c.globalAlpha = 0.37 * Math.exp(-a * 4);
      bloom(c, x, y, w * 0.26, colour);
      for (const [ang, v, l] of sparks) {
        if (a > l * 1.36) continue;
        const pos = (z: number): [number, number] => [
          x + w * Math.cos(ang) * v * (1 - Math.exp(-3.7 * z)),
          y +
            w * (Math.sin(ang) * v * (1 - Math.exp(-3.7 * z)) + 0.055 * z * z),
        ];
        c.globalAlpha =
          Math.max(0, 1 - a / (1.38 * l)) *
          (0.73 + 0.17 * Math.sin(ang + 31 * a));
        const [xx, yy] = pos(a);
        c.lineWidth = 1.1;
        c.strokeStyle = colour;
        c.beginPath();
        c.moveTo(...pos(Math.max(0, a - 0.093)));
        c.lineTo(xx, yy);
        c.stroke();
        c.fillStyle = "#ffdc88";
        c.fillRect(xx - 1, yy - 1, 1.9, 1.9);
      }
    }
  }
  if (i === 3) {
    for (const p of petals) {
      const a = (time - p.delay) * 0.001;
      if (a < 0 || a > 2.4) continue;
      const x = w * (p.x + Math.sin(a * 4 + p.k) * 0.05),
        y = h * (0.362 + 0.084 * a + 0.099 * a * a) * (0.94 + p.s * 0.06);
      if (y < cut || y > h * 0.879) continue;
      c.save();
      c.translate(x, y);
      c.rotate(a * 3 + p.k);
      c.scale(p.s, p.s * (0.1 + 0.87 * Math.abs(Math.cos(6 * a + p.k))));
      c.globalAlpha =
        Math.min(1, 4 * a, (0.88 - y / h) * 9) *
        (y / h > 0.53 && y / h < 0.66 && x / w > 0.32 && x / w < 0.67
          ? 0.05
          : 0.9);
      c.fillStyle = p.c;
      c.beginPath();
      c.moveTo(-6, -2);
      c.bezierCurveTo(-5, -7, 5, -5, 7, 1);
      c.quadraticCurveTo(-3, 8, -6, -2);
      c.fill();
      c.fillStyle = "#fff4b851";
      c.beginPath();
      c.ellipse(-1, -2, 4, 1, -0.1, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }
  c.restore();
}
export function SilkMotion({ scene }: { scene: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    const leaf = canvas.parentElement!,
      reader = leaf.closest<HTMLElement>(".rgScroll")!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const monogram = leaf.querySelector<HTMLElement>(".rgMonogram");
    let raf = 0,
      started: number | undefined,
      done = false,
      w = 0,
      h = 0,
      cut = 0;
    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    function clear() {
      canvas.width = canvas.height = 0;
      done = true;
    }
    function draw(t: number) {
      raf = 0;
      if (media.matches) {
        monogram?.style.setProperty("--reveal", "0%");
        clear();
        return;
      }
      if (done && !monogram) return;
      const bounds = canvas.getBoundingClientRect(),
        view = reader.getBoundingClientRect();
      const seen = (view.bottom - bounds.top) / bounds.height;
      if (monogram)
        monogram.style.setProperty(
          "--reveal",
          100 * Math.min(1, Math.max(0, (0.91 - seen) / 0.21)) + "%",
        );
      if (!ctx || done) return;
      // Start when the actual animated area enters, including short landscape views.
      const threshold = scene === 0 ? 0.14 : scene === 1 ? 0.59 : 0.42;
      if (!bounds.height || seen < threshold || bounds.bottom < view.top) {
        if (started !== undefined) clear();
        return;
      }
      if (started === undefined) {
        started = t;
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        const d = Math.min(2, devicePixelRatio);
        canvas.width = w * d;
        canvas.height = h * d;
        ctx.setTransform(d, 0, 0, d, 0, 0);
        cut =
          leaf.querySelector<HTMLElement>(".rgHead")!.offsetHeight +
          10 -
          (leaf.clientHeight - h);
      }
      const time = t - started;
      if (time >= 3700) {
        clear();
        return;
      }
      accent({ ctx, w, h, cut }, scene, time);
      request();
    }
    const resize = new ResizeObserver(request);
    resize.observe(leaf);
    resize.observe(reader);
    reader.addEventListener("scroll", request, { passive: true });
    media.addEventListener("change", request);
    request();
    return () => {
      resize.disconnect();
      reader.removeEventListener("scroll", request);
      media.removeEventListener("change", request);
      cancelAnimationFrame(raf);
      canvas.width = canvas.height = 0;
    };
  }, [scene]);
  return <canvas ref={ref} aria-hidden="true" />;
}
