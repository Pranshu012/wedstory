"use client";
import { useEffect, useRef, type RefObject } from "react";
import type { Design } from "../../lib/catalogue";

type Theme = Design["renderer"];
// Pigment, highlight, number of motifs and the thread between them.
const threads = {
  royal: ["#881d3e", "#ffdd85", 8, "pearl"],
  bloom: ["#ac4263", "#ffc5bf", 9, "vine"],
  editorial: ["#232121", "#fff4da", 7, "film"],
  hours: ["#a54a19", "#ffca66", 8, "light"],
  palace: ["#18645b", "#a9e0ab", 8, "vine"],
  classic: ["#953441", "#ffdf90", 7, "pearl"],
  original: ["#821b36", "#ffd578", 9, "pearl"],
  river: ["#046073", "#ffbe48", 7, "water"],
  rooftops: ["#9a340f", "#ffdb50", 6, "wind"],
  register: ["#b12048", "#ffce6b", 10, "stitch"],
} as const satisfies Record<Theme, readonly [string, string, number, string]>;

function Motif({ theme, i }: { theme: Theme; i: number }) {
  const [ink, gold] = threads[theme];
  const pearl = <circle cx="12" cy="12" r="2.35" fill="#fff4cd" />;
  switch (theme) {
    case "royal":
      return (
        <>
          <path d="M12 1 21 11 12 23 3 11Z" fill={gold} />
          <path d="M12 5 17.5 11 12 19 6.5 11Z" fill={ink} />
          {pearl}
        </>
      );
    case "bloom":
      return (
        <>
          <path
            d="M12 17Q2 21 1 12Q9 11 12 17Q17 10 23 12Q21 20 12 17"
            fill="#47714e"
          />
          {Array.from({ length: 5 }, (_, n) => (
            <ellipse
              key={n}
              cx="12"
              cy="7"
              rx="4"
              ry="5.6"
              transform={"rotate(" + n * 72 + " 12 12)"}
              fill={n % 2 ? ink : gold}
            />
          ))}
          {pearl}
        </>
      );
    case "editorial":
      return (
        <>
          <rect x="3" y="3" width="18" height="18" rx="1" fill={ink} />
          <path
            d="M6 9V6H9M15 6H18V9M18 15V18H15M9 18H6V15"
            stroke={gold}
            fill="none"
            strokeWidth="1.5"
          />
          <circle cx="12" cy="12" r={i % 2 ? 3 : 1.7} fill={gold} />
        </>
      );
    case "hours":
      return (
        <>
          <g transform={"rotate(" + i * 22.5 + " 12 12)"}>
            {Array.from({ length: 8 }, (_, n) => (
              <path
                key={n}
                d="M10.5 5 12 0 13.5 5Z"
                fill={ink}
                transform={"rotate(" + n * 45 + " 12 12)"}
              />
            ))}
          </g>
          <circle cx="12" cy="12" r="6" fill={gold} />
          <circle
            cx={8 + i * 1.2}
            cy="11"
            r="4.5"
            fill={i < 4 ? "#fff2af" : "#514064"}
          />
        </>
      );
    case "palace":
      return (
        <>
          <path
            d="M12 23C8 18-1 12 6 5Q12-2 18 5C25 12 16 18 12 23"
            fill={ink}
          />
          <path d="M12 18C-2 4 26 4 12 18" fill={gold} />
          <circle cx="12" cy="12" r="3" fill="#1f3462" />
          <path d="M12 22V16" stroke={gold} />
        </>
      );
    case "classic":
      return (
        <>
          <path
            d="M3 20V10Q3 7 6 7Q5 4 9 4L12 1L15 4Q19 4 18 7Q21 7 21 10V20Z"
            fill={ink}
          />
          <path
            d="M7 19V11Q7 8 12 6Q17 8 17 11V19M2 22H22"
            fill={gold}
            stroke={gold}
            strokeWidth="1.5"
          />
        </>
      );
    case "original":
      return (
        <>
          <path
            d="M2 10Q12 11 12 20Q2 20 2 10M22 10Q12 11 12 20Q22 20 22 10"
            fill={ink}
          />
          <path d="M12 2Q21 10 12 18Q3 10 12 2" fill={gold} stroke={ink} />
          <path d="M6 22H18" stroke={ink} />
        </>
      );
    case "river":
      return (
        <>
          <path d="M12 12Q5 10 13 0Q19 11 12 12" fill={gold} stroke="#c66b19" />
          <path d="M2 12Q12 15 22 12Q12 25 2 12" fill="#bb5220" />
          <path
            d="M1 19Q6 17 12 19T23 19M6 22Q9 21 18 22"
            fill="none"
            stroke={ink}
            strokeWidth="1.7"
          />
        </>
      );
    case "rooftops":
      return (
        <g transform={"rotate(" + (i % 2 ? 12 : -12) + " 12 12)"}>
          <path d="M12 1 22 9 12 19 2 9Z" fill={gold} stroke={ink} />
          <path
            d="M12 1V19L8 23H16L12 19M2 9Q12 4 22 9"
            stroke={ink}
            fill={gold}
          />
        </g>
      );
    case "register":
      return (
        <>
          <path
            d="M12 1 16 6 12 12 8 6ZM12 23 16 18 12 12 8 18Z"
            fill={gold}
            stroke="#995213"
          />
          <path
            d="M1 12Q6 5 12 12Q6 19 1 12M23 12Q18 5 12 12Q18 19 23 12"
            fill={ink}
          />
          {pearl}
        </>
      );
  }
}

// An omitted reader means the standalone Palace Garden document inside its iframe.
export function MarginTrail({
  theme,
  reader,
  paused = false,
}: {
  theme: Theme;
  reader?: RefObject<HTMLElement | null>;
  paused?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ink, gold, count, style] = threads[theme];
  const flowing = style === "vine" || style === "water" || style === "wind";
  useEffect(() => {
    const rail = ref.current;
    const root = reader ? reader.current : document.scrollingElement;
    if (!rail || !root || paused) return;
    const source = reader ? root : window,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const marks = Array.from(rail.querySelectorAll<SVGElement>("[data-mark]"));
    const thread = rail.querySelector<SVGElement>(".trailThread")!;
    const tip = rail.querySelector<HTMLElement>(".trailTip")!;
    root.setAttribute("data-illustrated-scroll", "");
    let frame = 0;
    function paint() {
      frame = 0;
      if (!root || !rail) return;
      const range = root.scrollHeight - root.clientHeight;
      const p =
        range > 0 ? Math.max(0, Math.min(1, root.scrollTop / range)) : 0;
      rail.hidden = range <= 1;
      if (rail.hidden) return;
      // Clip by viewport height rather than path length on curved threads.
      thread.style.clipPath = "inset(0 0 " + (100 - p * 100) + "% 0)";
      tip.style.top = 100 * p + "%";
      const corner = Math.max(0, 1 - Math.min(p, 1 - p) * 50);
      tip.style.setProperty(
        "--tip-shift",
        -50 + (p < 0.5 ? 50 : -50) * corner + "%",
      );
      const q = Math.max(0, Math.min(1, (p - 0.02) / 0.96)) * count,
        t = q % 1;
      const bend = flowing
        ? (Math.floor(q) % 2 ? 1 : -1) * 100 * t * (1 - t)
        : 0;
      tip.style.left = 50 + bend + 26 * corner + "%";
      marks.forEach((el, i) => {
        const reach = Math.min(1, Math.max(0, (q - i - 0.35) * 2));
        const eased = 1 - (1 - reach) ** 3;
        el.style.opacity = String(eased * 0.94);
        el.style.transform =
          "scale(" +
          (0.42 + 0.58 * eased) +
          ") rotate(" +
          (1 - eased) * (i % 2 ? -32 : 32) +
          "deg)";
      });
    }
    const queue = () => {
      if (!frame && !motion.matches) frame = requestAnimationFrame(paint);
    };
    const resize = new ResizeObserver(queue);
    const watch = () => {
      resize.disconnect();
      resize.observe(root);
      for (const child of root.children) resize.observe(child);
      queue();
    };
    const changes = new MutationObserver(watch);
    changes.observe(root, { childList: true });
    watch();
    source.addEventListener("scroll", queue, { passive: true });
    motion.addEventListener("change", queue);
    return () => {
      root.removeAttribute("data-illustrated-scroll");
      source.removeEventListener("scroll", queue);
      motion.removeEventListener("change", queue);
      changes.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reader, theme, paused, count, flowing]);
  // Taper the two ends into the right corners, leaving the motifs inside the edge.
  const height = count * 40;
  const path =
    "M23 0 L12 " +
    height * 0.02 +
    (flowing
      ? Array.from(
          { length: count },
          (_, i) => "q" + (i % 2 ? 12 : -12) + " 19.2 0 38.4",
        ).join("")
      : "V" + height * 0.98) +
    " L23 " +
    height;
  return (
    <div
      aria-hidden="true"
      data-trail={theme}
      className="marginTrail"
      hidden
      ref={ref}
      style={{
        position: reader ? "absolute" : "fixed",
        display: paused ? "none" : undefined,
      }}
    >
      <svg
        className="trailThread"
        viewBox={"0 0 24 " + count * 40}
        style={{ clipPath: "inset(0 0 100% 0)" }}
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          className="trailInk"
          d={path}
          stroke={style === "film" ? ink : gold}
          strokeWidth="1.6"
        />
        {["stitch", "pearl", "film"].includes(style) && (
          <path
            d={path}
            stroke={style === "film" ? gold : ink}
            strokeWidth="1.8"
            strokeDasharray={style === "stitch" ? "2 4" : "1 7"}
            strokeLinecap="round"
            className="trailBeads"
          />
        )}
      </svg>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{
            top: 2 + ((i + 0.5) / count) * 96 + "%",
            ...(flowing ? { left: i % 2 ? "68%" : "32%", width: "72%" } : {}),
          }}
        >
          <svg data-mark="" viewBox="0 0 24 24">
            <Motif theme={theme} i={i} />
          </svg>
        </span>
      ))}
      <i className="trailTip" style={{ background: gold, borderColor: ink }} />
    </div>
  );
}
