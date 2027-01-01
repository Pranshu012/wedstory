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
} as const satisfies Record<
  Exclude<Theme, keyof typeof wakes>,
  readonly [string, string, number, string]
>;

function hasWake(theme: Theme): theme is keyof typeof wakes {
  return theme in wakes;
}

const pearl = <circle cx="12" cy="12" r="2.35" fill="#fff4cd" />;

function Motif({ theme, i }: { theme: keyof typeof threads; i: number }) {
  const [ink, gold] = threads[theme];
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
  }
}

function EdgeMark({ theme }: { theme: keyof typeof wakes }) {
  switch (theme) {
    case "original":
      return (
        <g stroke="#98652c" strokeWidth="1.1" strokeLinejoin="round">
          <path
            d="M12 20Q2 20 1 9Q8 10 12 16Q16 10 23 9Q22 20 12 20"
            fill="#912744"
          />
          <path d="M12 2Q21 12 12 19Q3 12 12 2Z" fill="#ffe4a1" />
          <path d="M12 10V16M8 22H16" />
        </g>
      );
    case "river":
      return (
        <>
          <path
            d="M12 12Q5 10 14 0Q14 4 16 7Q17 11 12 12"
            fill="#ffda77"
            stroke="#b4702e"
          />
          <path
            d="M2 12Q12 15 22 12Q12 25 2 12"
            fill="#963f21"
            stroke="#ebbb67"
          />
          <path
            d="M1 19Q6 17 12 19T23 19M6 22Q9 21 18 22"
            fill="none"
            stroke="#c7aa70"
            strokeWidth="1.5"
          />
        </>
      );
    case "rooftops":
      return (
        <g transform="rotate(15 12 12)" stroke="#aa6530" strokeWidth="1.1">
          <path d="M12 1 22 10 12 20 2 10Z" fill="#ffce59" />
          <path d="M12 1V20L8 23H16L12 20M2 10Q12 4 22 10" fill="#fff1bc" />
        </g>
      );
    case "cinema":
      return (
        <g fill="#9b2e20" stroke="#ffc979">
          <circle cx="12" cy="12" r="10" />
          {[0, 90, 180, 270].map((a) => (
            <circle
              key={a}
              transform={"rotate(" + a + " 12 12)"}
              cx="12"
              cy="6.5"
              r="2.4"
              fill="#ffe3a2"
            />
          ))}
        </g>
      );
    case "wild":
      return (
        <g fill="#9d411d" stroke="#ffdaa0" strokeWidth=".8">
          <path d="M4 18C3 15 8 10 12 10S22 16 20 20C18 24 15 21 12 21S5 24 4 18Z" />
          {[4, 9, 15, 20].map((x) => (
            <ellipse
              key={x}
              cx={x}
              cy={x === 4 || x === 20 ? 10 : 5}
              rx="2.6"
              ry="3.6"
            />
          ))}
        </g>
      );
    case "ocean":
      return (
        <g stroke="#a1612b" strokeWidth=".8">
          <path d="M12 21Q-6 7 12 2Q30 7 12 21Z" fill="#ffe2ac" />
          <path d="M6 7L12 21L18 7M12 21V2" fill="none" />
          <circle cx="12" cy="15" r="4" fill="#fff8ed" />
        </g>
      );
    case "sun":
      return (
        <g stroke="#8b421e" fill="#e96429">
          <path d="M9 17C8 14 3 11 3 8a9 7 0 0 1 18 0c0 3-5 6-6 9Z" />
          <path
            fill="#ffda81"
            d="M12 1Q5 5 11 17h2Q19 5 12 1M9 19h6l-1 4h-4Z"
          />
        </g>
      );
    case "rain":
      return (
        <g stroke="#f9c778" strokeWidth="1.4">
          <path
            fill="#067577"
            d="M12 1C10 7 4 10 4 15a8 8 0 0 0 16 0C20 10 14 7 12 1Z"
          />
          <path d="M8 13q-2 4 2 6" fill="none" stroke="white" />
        </g>
      );
    case "lake":
      return (
        <g stroke="#ffd577" strokeWidth="1.3" fill="#d53736">
          <path d="M12 22Q0 20 1 7Q7 9 12 15Q17 9 23 7Q24 20 12 22Z" />
          <path d="M12 22Q2 12 12 1Q22 12 12 22Z" fill="#ff827d" />
        </g>
      );
    case "stationery":
      return (
        <path d="M12 1 L19 12 12 23 5 12Z" fill="#b37c38" stroke="#fff6da" />
      );
    case "bells":
      return (
        <path
          stroke="#fff7dc"
          fill="#224769"
          d="M1 2Q10 5 12 12Q16 4 23 3Q16 10 15 15L19 23L12 18L6 23L9 15Q9 11 1 2Z"
        />
      );
    case "garba":
      return (
        <g stroke="#ffcd54">
          <path fill="#ba0841" d="M12 0L24 12L12 24L0 12Z" />
          <circle cx="12" cy="12" r="6" fill="#083835" />
          <circle cx="12" cy="12" r="3.6" fill="#fff8e9" />
        </g>
      );
    case "baraat":
      return (
        <g stroke="#fde39f" strokeWidth=".8">
          <path fill="#952046" d="M1 11L22 3L15 22L10 15Z" />
          <path fill="#19386d" d="M10 15L22 3L7 13L6 20L11 16" />
        </g>
      );
    case "jasmine":
      return (
        <g stroke="#ba7b30" strokeWidth="1">
          <path
            fill="#227453"
            d="M12 11Q2 9 3 2Q11 2 12 11Q14 3 21 2Q22 10 12 11Z"
          />
          <path
            fill="#fff6cf"
            d="M12 22C2 19 3 10 12 9Q27 13 12 22ZM12 22Q7 14 12 9Q17 14 12 22"
          />
          <circle cx="12" cy="9" r="2.5" fill="#c62d1b" />
        </g>
      );
    case "ivory":
      return (
        <g fill="#d97927" stroke="#ffe3a4" strokeWidth="1">
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 45} 12 12)`}
              d="M12 12Q5 5 12 1Q19 5 12 12Z"
            />
          ))}
          {pearl}
        </g>
      );
    case "tide":
      return (
        <path
          fill="currentColor"
          d="M7 9C7 4 16 4 16 9C16 12 13 13 14 15H9ZM9 17H14Q15 23 11 22Q7 22 9 17M6 4a2 2 0 1 1 4 0a2 2 0 1 1 -4 0M11 3a1.5 1.5 0 1 1 3 0a1.5 1.5 0 1 1 -3 0M15 4a1 1 0 1 1 2 0a1 1 0 1 1 -2 0M17 6a1 1 0 1 1 2 0a1 1 0 1 1 -2 0"
        />
      );
    case "windowSeat":
      return (
        <path
          d="M12 0 15 9 23 12 15 15 12 24 9 15 1 12 9 9Z"
          fill="#ce9140"
          stroke="#ffda85"
        />
      );
    case "register":
      return (
        <g stroke="#a97033" strokeWidth="1">
          <path
            d="M12 1 16 6 12 12 8 6ZM12 23 16 18 12 12 8 18Z"
            fill="#ffda8b"
          />
          <path
            d="M1 12Q6 5 12 12Q6 19 1 12M23 12Q18 5 12 12Q18 19 23 12"
            fill="#982d55"
          />
          {pearl}
        </g>
      );
  }
}

// A short hand-drawn wake travels with the motif. The rest of the page stays clear.
const wakes = {
  original: "M8 0V35M8 43V60M8 68V84M8 90V104",
  river: "M8 0C-3 25 19 40 8 62S5 90 8 104M12 59Q3 77 11 92",
  rooftops: "M12 0C-9 26 23 56 8 80Q2 89 8 104",
  windowSeat: "M8 0V104",
  cinema: "M6 0V104M10 0V104",
  wild: "M4 4l1 3m6 11-1 3M4 32l1 3m6 11-1 3M4 60l1 3m6 11-1 3M4 88l1 3m6 10-1 3",
  ocean: "M8 0Q0 13 8 26T8 52T8 78T8 104",
  sun: "M8 0 Q-2 26 8 44 T8 104",
  rain: "M8 0v22m0 9v30m0 14v28",
  lake: "M8 0Q-2 7 8 14T8 28T8 42T8 56T8 70T8 84T8 98",
  stationery: "M8 0V43M8 61V104",
  bells: "M8 0C-9 20 26 31 8 52S23 82 8 104",
  garba: "M8 0l6 13-12 13 12 13-12 13 12 13-12 13 12 13-6 13",
  baraat: "M8 0q-8 9 0 18t0 18t0 18t0 18t0 18L8 104",
  jasmine: "M8 0V104M8 25q-8 4 0 10q8 -6 0 -10M8 70q-8 4 0 10q8 -6 0 -10",
  ivory: "M8 0q-10 16 0 32t0 34t0 38",
  tide: "",
  register: "M6 0V104M10 0V104",
};

function EdgeDetail({ theme }: { theme: keyof typeof wakes }) {
  return (
    <i className="trailTip">
      <svg
        viewBox="0 0 16 104"
        className="edgeWake"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d={wakes[theme]}
          stroke="currentColor"
          strokeWidth=".9"
          strokeLinecap="round"
          strokeDasharray={
            theme === "windowSeat" || theme === "baraat"
              ? "2 8"
              : theme === "register"
                ? "3 4"
                : undefined
          }
        />
        {theme === "tide" &&
          [0, 1, 2, 3].map((i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (i % 2 ? 16 : 0) +
                " " +
                (12 + i * 24) +
                ") scale(" +
                (i % 2 ? -0.54 : 0.54) +
                " .65)"
              }
            >
              <EdgeMark theme="tide" />
            </g>
          ))}
        {theme === "original" &&
          [39, 64, 87].map((y) => (
            <circle key={y} cx="8" cy={y} r="1.65" fill="currentColor" />
          ))}
        {theme === "rooftops" && (
          <path d="M4 80L12 84V80L4 84Z" fill="currentColor" />
        )}
      </svg>
      <svg viewBox="0 0 24 24" className="edgeMark">
        <EdgeMark theme={theme} />
      </svg>
    </i>
  );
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
  const detail = hasWake(theme);
  const count = detail ? 0 : threads[theme][2];
  const flowing = !detail && threads[theme][3] === "vine";
  useEffect(() => {
    const rail = ref.current;
    const root = reader ? reader.current : document.scrollingElement;
    if (!rail || !root || paused) return;
    const source = reader ? root : window,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const marks = Array.from(rail.querySelectorAll<SVGElement>("[data-mark]"));
    const thread = rail.querySelector<SVGElement>(".trailThread");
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
      tip.style.top = 100 * p + "%";
      if (!thread) {
        // Translate by the same fraction of the mark's height to keep both ends inside the art.
        tip.style.transform = "translateY(" + -100 * p + "%)";
        return;
      }
      // Clip by viewport height rather than path length on curved threads.
      thread.style.clipPath = "inset(0 0 " + (100 - p * 100) + "% 0)";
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
  if (detail)
    return (
      <div
        ref={ref}
        hidden
        aria-hidden="true"
        data-trail={theme}
        className="marginTrail edgeDetail"
        style={{
          position: reader ? "absolute" : "fixed",
          display: paused ? "none" : undefined,
        }}
      >
        <EdgeDetail theme={theme} />
      </div>
    );
  const [ink, gold, , style] = threads[theme];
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
        {["pearl", "film"].includes(style) && (
          <path
            d={path}
            stroke={style === "film" ? gold : ink}
            strokeWidth="1.8"
            strokeDasharray="1 7"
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
