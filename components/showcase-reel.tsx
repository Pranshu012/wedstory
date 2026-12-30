"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Play,
} from "lucide-react";
import { sample, type Design } from "@/lib/catalogue";
import { Cover } from "./invitation/covers";
import { Demo } from "./demo";

type FilterKey =
  "all" | "hindu" | "jain" | "destination" | "heritage" | "bilingual";

const filterDefs: {
  key: FilterKey;
  label: string;
  match: (design: Design) => boolean;
}[] = [
  { key: "all", label: "All", match: () => true },
  { key: "hindu", label: "Hindu", match: (d) => d.tags.includes("Hindu") },
  { key: "jain", label: "Jain", match: (d) => d.tags.includes("Jain") },
  {
    key: "destination",
    label: "Destination",
    match: (d) => d.collections.includes("Destination Weddings"),
  },
  {
    key: "heritage",
    label: "Heritage",
    match: (d) =>
      d.collections.includes("Royal Heritage") || d.tags.includes("Heritage"),
  },
  {
    key: "bilingual",
    label: "Bilingual",
    match: (d) => d.languages.includes("Hindi"),
  },
];

const pad = (value: number) => String(value).padStart(2, "0");

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type TrackMetrics = {
  centered: boolean;
  padStart: number;
  maxScroll: number;
  clientWidth: number;
  points: number[];
  starts: number[];
};

function readMetrics(track: HTMLElement): TrackMetrics {
  const slides = Array.from(track.children) as HTMLElement[];
  const centered = window.innerWidth <= 740;
  const padStart = parseFloat(getComputedStyle(track).paddingInlineStart) || 0;
  const clientWidth = track.clientWidth;
  const maxScroll = Math.max(0, track.scrollWidth - clientWidth);
  const points = slides.map((slide) =>
    centered ? slide.offsetLeft + slide.offsetWidth / 2 : slide.offsetLeft,
  );
  const starts = slides.map((slide) =>
    Math.max(
      0,
      Math.min(
        maxScroll,
        centered
          ? slide.offsetLeft - (clientWidth - slide.offsetWidth) / 2
          : slide.offsetLeft - padStart,
      ),
    ),
  );
  return { centered, padStart, maxScroll, clientWidth, points, starts };
}

function nearestFromMetrics(scrollLeft: number, metrics: TrackMetrics) {
  if (!metrics.points.length) return 0;
  const anchor = metrics.centered
    ? scrollLeft + metrics.clientWidth / 2
    : scrollLeft + metrics.padStart;
  let best = 0;
  let bestDist = Infinity;
  for (let index = 0; index < metrics.points.length; index++) {
    const dist = Math.abs(metrics.points[index] - anchor);
    if (dist < bestDist) {
      bestDist = dist;
      best = index;
    }
  }
  return best;
}

export function ShowcaseReel({ items }: { items: Design[] }) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<Design | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const trackRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const pendingRef = useRef<number | null>(null);
  const lastSettledRef = useRef(0);
  const lastRequestLeftRef = useRef<number | null>(null);
  const userInitiatedRef = useRef(false);
  const metricsRef = useRef<TrackMetrics>({
    centered: false,
    padStart: 0,
    maxScroll: 0,
    clientWidth: 0,
    points: [],
    starts: [],
  });

  const sampleMap = useMemo(
    () => new Map(items.map((design) => [design.id, sample(design)])),
    [items],
  );

  const chips = useMemo(
    () =>
      filterDefs
        .map((def) => ({
          ...def,
          count: items.filter(def.match).length,
        }))
        .filter(
          (chip) =>
            chip.key === "all" || (chip.count > 0 && chip.count < items.length),
        ),
    [items],
  );

  const filtered = useMemo(() => {
    const activeDef = filterDefs.find((def) => def.key === filter);
    return activeDef ? items.filter(activeDef.match) : items;
  }, [filter, items]);

  const safeActive = Math.min(active, Math.max(0, filtered.length - 1));
  const current = filtered[safeActive];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let rafId = 0;
    let timerId: number | undefined;

    const refreshMetrics = () => {
      metricsRef.current = readMetrics(track);
    };
    refreshMetrics();

    const resizeObserver = new ResizeObserver(refreshMetrics);
    resizeObserver.observe(track);

    const handleSettle = () => {
      if (
        lastRequestLeftRef.current !== null &&
        Math.abs(track.scrollLeft - lastRequestLeftRef.current) < 2 &&
        pendingRef.current !== null
      ) {
        return;
      }
      const next = nearestFromMetrics(track.scrollLeft, metricsRef.current);
      pendingRef.current = null;
      lastRequestLeftRef.current = null;
      setActive((prev) => (prev === next ? prev : next));
      if (userInitiatedRef.current && next !== lastSettledRef.current) {
        const chosen = filtered[next];
        if (chosen) {
          setAnnouncement(
            `Slide ${next + 1} of ${filtered.length}: ${chosen.name}`,
          );
        }
      }
      lastSettledRef.current = next;
      userInitiatedRef.current = false;
    };

    const supportsScrollEnd = "onscrollend" in window;

    const onScroll = () => {
      userInitiatedRef.current = true;
      if (pendingRef.current === null && !rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const next = nearestFromMetrics(track.scrollLeft, metricsRef.current);
          setActive((prev) => (prev === next ? prev : next));
        });
      }
      if (!supportsScrollEnd) {
        window.clearTimeout(timerId);
        timerId = window.setTimeout(handleSettle, 140);
      }
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", handleSettle);
    }

    return () => {
      resizeObserver.disconnect();
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", handleSettle);
      }
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [filtered]);

  function scrollToSlide(nextIndex: number) {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(filtered.length - 1, nextIndex));
    const left = metricsRef.current.starts[clamped];
    if (left === undefined) return;
    const focused = document.activeElement;
    userInitiatedRef.current = true;
    pendingRef.current = clamped;
    lastRequestLeftRef.current = track.scrollLeft;
    setActive(clamped);

    if (clamped === 0 && focused === prevRef.current) {
      nextRef.current?.focus({ preventScroll: true });
    } else if (clamped === filtered.length - 1 && focused === nextRef.current) {
      prevRef.current?.focus({ preventScroll: true });
    }

    track.scrollTo({
      left,
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });

    if (prefersReducedMotion()) {
      pendingRef.current = null;
      lastRequestLeftRef.current = null;
      lastSettledRef.current = clamped;
      const chosen = filtered[clamped];
      if (chosen) {
        setAnnouncement(
          `Slide ${clamped + 1} of ${filtered.length}: ${chosen.name}`,
        );
      }
    }
  }

  function step(delta: -1 | 1) {
    const base = pendingRef.current ?? safeActive;
    scrollToSlide(base + delta);
  }

  function selectFilter(nextKey: FilterKey) {
    if (nextKey === filter) return;
    setFilter(nextKey);
    pendingRef.current = null;
    lastRequestLeftRef.current = null;
    lastSettledRef.current = 0;
    userInitiatedRef.current = false;
    setActive(0);
    const nextCount = items.filter(
      filterDefs.find((def) => def.key === nextKey)!.match,
    ).length;
    const label = filterDefs.find((def) => def.key === nextKey)!.label;
    setAnnouncement(
      nextKey === "all"
        ? `Showing all ${nextCount} designs`
        : `Showing ${nextCount} ${label} designs`,
    );
    requestAnimationFrame(() => {
      trackRef.current?.scrollTo({ left: 0, behavior: "instant" });
    });
  }

  const progress = filtered.length ? (safeActive + 1) / filtered.length : 0;

  return (
    <section className="homeReel" id="cinematic" aria-labelledby="cinemaTitle">
      <div className="wrap reelHead">
        <div>
          <div className="eyebrow">
            <span className="rule" />
            Curated collection
          </div>
          <h2 id="cinemaTitle">
            Explore the <i>designs</i>
          </h2>
          <p>
            Swipe through each wedding invitation inside a mobile frame. Open a
            live preview or start personalising in seconds.
          </p>
        </div>
        <div
          className="reelFilters"
          role="group"
          aria-label="Filter collection by style"
        >
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              aria-pressed={filter === chip.key}
              onClick={() => selectFilter(chip.key)}
            >
              {chip.label} <span>{chip.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="reelCarousel"
        role="region"
        aria-roledescription="carousel"
        aria-label="Mobile wedding previews"
      >
        <div
          ref={trackRef}
          className="reelTrack"
          role="group"
          aria-label="Invitation mobile previews"
        >
          {filtered.map((design, index) => (
            <article
              key={design.id}
              className="productCard reelCard"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${filtered.length}`}
            >
              <div className="reelPhoneWrap">
                <div className="reelPhone phone" aria-hidden="true">
                  <div className="reelScreen">
                    <Cover
                      design={design}
                      data={sampleMap.get(design.id)!}
                      sizes="(max-width: 740px) 64vw, 242px"
                      loading={index < 2 ? "eager" : "lazy"}
                      fetchPriority={index < 2 ? undefined : "low"}
                      decoding={index < 2 ? "sync" : "async"}
                      thumb
                    />
                  </div>
                </div>
                <Link
                  href={"/templates/" + design.slug}
                  className="reelPhoneLink"
                  aria-label={"View " + design.name + " details"}
                />
              </div>
              <div className="reelMeta">
                <div className="reelTitleRow">
                  <div className="reelTitleText">
                    <p>{design.listing?.caption ?? design.collections[0]}</p>
                    <h3>
                      <Link href={"/templates/" + design.slug}>
                        {design.name}
                      </Link>
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="reelQuick"
                    onClick={() => setPreview(design)}
                    aria-label={"Quick view of " + design.name}
                    title="Quick view"
                  >
                    <Eye size={17} strokeWidth={1.65} aria-hidden="true" />
                  </button>
                </div>
                <div className="reelActions">
                  <Link
                    href={"/preview/" + design.slug}
                    className="reelPreview"
                  >
                    <Play size={12} fill="currentColor" aria-hidden="true" />
                    Live preview
                  </Link>
                  <Link
                    href={"/start?design=" + design.slug}
                    className="reelChoose"
                  >
                    Personalise
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="wrap reelBar">
          <div className="reelStatus" aria-hidden="true">
            <span className="reelCounter">
              {pad(safeActive + 1)} / {pad(filtered.length)}
            </span>
            <span className="reelActiveName">{current?.name}</span>
          </div>
          <div className="reelProgress" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
          <div className="reelControls">
            <button
              ref={prevRef}
              type="button"
              className="reelArrow"
              aria-label="Previous design"
              disabled={safeActive <= 0}
              onClick={() => step(-1)}
            >
              <ChevronLeft size={19} aria-hidden="true" />
            </button>
            <button
              ref={nextRef}
              type="button"
              className="reelArrow"
              aria-label="Next design"
              disabled={safeActive >= filtered.length - 1}
              onClick={() => step(1)}
            >
              <ChevronRight size={19} aria-hidden="true" />
            </button>
            <Link href="/templates" className="reelAll">
              View all {items.length}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
      </div>

      {preview && <Demo design={preview} close={() => setPreview(null)} />}
    </section>
  );
}
