import { useEffect, useRef } from "react";
const clamp = (n: number) => Math.max(0, Math.min(n, 1)),
  sin = Math.sin;
// All anchors use normalized coordinates in the uncropped illustration.
function paint(
  ctx: CanvasRenderingContext2D,
  i: number,
  t: number,
  choice: number,
  still: boolean,
) {
  const W = ctx.canvas.width,
    H = ctx.canvas.height,
    wished = choice > 0;

  function glow(
    x: number,
    y: number,
    r: number,
    a: number,
    c = "255,157,43",
    core = 0,
  ) {
    if (a <= 0) return;
    const X = x * W,
      Y = y * H,
      R = r * W;
    const g = ctx.createRadialGradient(X, Y, 0, X, Y, R);
    g.addColorStop(0, "rgba(" + c + "," + clamp(a) + ")");
    g.addColorStop(0.29, "rgba(" + c + "," + clamp(a * 0.55) + ")");
    g.addColorStop(1, "rgba(" + c + ",0)");
    ctx.fillStyle = g;
    ctx.fillRect(X - R, Y - R, R * 2, R * 2);
    if (core) {
      ctx.beginPath();
      ctx.arc(X, Y, core * W, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,224,144," + clamp(a * 2) + ")";
      ctx.fill();
    }
  }
  function festoon(
    x: number,
    y: number,
    u: number,
    v: number,
    sag: number,
    n: number,
    p: number,
    k: number,
  ) {
    if (p <= 0) return;
    const pos = (f: number) => [
      x + (u - x) * f,
      y + (v - y) * f + 4 * f * (1 - f) * (sag + 0.0015 * sin(k + t * 1.4)),
    ];
    ctx.strokeStyle = "rgba(255,196,121,.44)";
    ctx.lineWidth = W * 0.0017;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const [a, b] = pos((i / 60) * clamp(p * 1.4));
      ctx.lineTo(a * W, b * H);
    }
    ctx.stroke();
    for (let i = 0; i <= n; i++) {
      const f = i / n,
        [a, b] = pos(f),
        on = clamp((p - f * 0.86) * 9),
        swing = sin(k + t * 2.7 - f * 3) * 0.002;
      if (!on) continue;
      ctx.beginPath();
      ctx.moveTo(a * W, b * H);
      ctx.lineTo((a + swing) * W, (b + 0.006) * H);
      ctx.stroke();
      glow(
        a + swing,
        b + 0.006,
        0.027,
        on * (0.68 + 0.12 * sin(i + t * 3)),
        "255,145,43",
        0.0042 * on,
      );
    }
  }
  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  if (i !== 1) {
    for (let j = 1; j < 31; j++)
      glow(
        (j * 0.618) % 1,
        0.035 + ((j * 0.1377) % 0.37),
        0.005,
        0.23 + 0.19 * sin(t * 1.3 + j * 7),
        "241,212,160",
        0.0011,
      );
    if (i === 0) {
      const p = choice ? (still ? 7 : t) : 0,
        a = clamp(p * 3),
        b = clamp((p - 0.85) * 3);
      glow(0.875, 0.053, 0.079, 0.12 + 0.04 * sin(t * 1.7));
      for (const [x, y, k] of [
        [0.312, 0.559, a],
        [0.744, 0.511, b],
      ]) {
        glow(x, y, 0.053, 0.32 + 0.07 * sin(t * 3 + x * 29) + 0.6 * k);
        glow(x, y, 0.207, k * (0.32 + 0.035 * sin(t * 3)));
        glow(x, y, 0.013, k, "255,209,90", 0.005);
      }
      festoon(0.315, 0.567, 0.744, 0.52, 0.053, 14, p / 1.12, 1);
      festoon(0.719, 0.592, 0.318, 0.632, 0.035, 12, (p - 1.03) / 0.85, 3);
      festoon(0.01, 0.694, 0.999, 0.644, 0.082, 25, (p - 1.76) / 1.2, 5);
      [
        [0.452, 0.655],
        [0.475, 0.705],
        [0.67, 0.79],
        [0.197, 0.767],
        [0.343, 0.815],
        [0.86, 0.77],
      ].forEach(([x, y], j) =>
        glow(
          x,
          y,
          0.072,
          clamp(p * 2 - 3 - j * 0.33) * (0.32 + 0.04 * sin(t + j)),
        ),
      );
    } else {
      const p = wished ? (still ? 6 : t) : 0;
      for (let j = 0; j < 2; j++)
        glow(
          0.08 + j * 0.062,
          0.65,
          0.09,
          0.35 + 0.1 * sin(3.7 * t + j * 3) + 0.45 * clamp(p * 3),
        );
      for (let j = 0; j < 126; j++) {
        const x = (j * 0.61803) % 1,
          y = 0.508 + ((j * 0.0831514) % 0.137);
        if (x > 0.305 && x < 0.69) continue;
        const on = clamp((p - Math.hypot(x - 0.1, (y - 0.65) * 4) * 2) * 4);
        glow(
          x,
          y,
          0.008 + on * 0.021,
          0.11 +
            0.08 * sin(j + 2 * t) +
            on * (0.41 + 0.19 * sin(j * 3 + t * 2)),
          "255,157,52",
          0.001 + on * 0.0015,
        );
      }
      if (wished) {
        const ease = clamp((p - 1.2) / 1.55);
        for (let j = 0; j < 65; j++) {
          const f = j / 64,
            h = 1 - f;
          const x =
            h * h * h * 0.686 +
            3 * h * h * f * 0.72 +
            3 * h * f * f * 0.79 +
            0.604 * f * f * f;
          const y =
            h * h * h * 0.525 +
            3 * h * h * f * 0.427 +
            3 * h * f * f * 0.49 +
            0.361 * f * f * f;
          glow(
            x,
            y,
            0.009,
            0.12 * clamp((ease - f) * 24) +
              0.48 * Math.max(0, 1 - Math.abs(ease - f) * 18) * (1 - ease),
          );
        }
        glow(
          0.604,
          0.361,
          0.082,
          (0.44 + 0.12 * sin(t * 3)) * clamp((p - 2.5) * 3),
        );
        if (p > 2.5 && p < 3.6) {
          const a = (p - 2.5) / 1.1;
          for (let j = 0; j < 16; j++)
            glow(
              0.604 + 0.105 * Math.cos((j * Math.PI) / 8) * a,
              0.361 + 0.055 * sin((j * Math.PI) / 8) * a,
              0.011,
              (1 - a) * 0.8,
            );
        }
      }
    }
  } else {
    const hit = still ? 0 : Math.max(0, 1 - Math.abs(t - 0.86) * 1.2);
    [
      [0.018, 0.489],
      [0.337, 0.49],
      [0.36, 0.51],
      [0.58, 0.524],
      [0.607, 0.513],
      [0.674, 0.495],
      [0.71, 0.501],
      [0.947, 0.436],
      [0.988, 0.49],
    ].forEach(([x, y], j) => glow(x, y, 0.022, 0.37 + 0.09 * sin(4 * t + j)));
    [
      [0.382, 0.324],
      [0.405, 0.354],
      [0.431, 0.377],
      [0.452, 0.375],
      [0.487, 0.35],
      [0.544, 0.375],
      [0.576, 0.338],
      [0.602, 0.341],
      [0.62, 0.307],
    ].forEach(([x, y], j) =>
      glow(
        x,
        y,
        0.026,
        0.28 + 0.13 * sin(2 * t - j * 0.7) + (choice === 1 ? hit * 0.32 : 0),
        "255,100,36",
      ),
    );
    glow(0.827, 0.52, 0.027, 0.56 + 0.19 * sin(13 * t) + 0.09 * sin(22 * t));
    glow(0.827, 0.513 + 0.006 * sin(8 * t), 0.007, 0.82, "255,148,25", 0.0018);
    glow((choice + 0.5) / 3, 0.47, 0.17, 0.116 * hit);
  }
}

export function RoofLights({
  scene,
  choice,
  still,
}: {
  scene: 0 | 1 | 2;
  choice: number;
  still: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    clock = useRef({ choice, elapsed: 0 });
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const state = clock.current;
    if (state.choice !== choice) {
      state.choice = choice;
      state.elapsed = 0;
    }
    if (still) {
      state.elapsed = 8;
      paint(ctx, scene, 8, choice, true);
      return;
    }
    let frame = 0,
      last = 0,
      visible = false;
    function tick(now: number) {
      if (last && now - last < 30) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (last) state.elapsed += Math.min(0.08, (now - last) / 1000);
      last = now;
      paint(ctx!, scene, state.elapsed, choice, false);
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [choice, still, scene]);
  return (
    <canvas
      ref={ref}
      width={[690, 1554, 728][scene]}
      height={[1460, 647, 1383][scene]}
      aria-hidden="true"
    />
  );
}
