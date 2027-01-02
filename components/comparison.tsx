"use client";
import { Price, VisitCount } from "./market";
import { CollectionNav } from "./collection-nav";
import { SaveDesign, useFavourites } from "./favourites";
import { editFor } from "@/lib/showroom";
import { bands, bandFor } from "@/lib/brand";
import { useMemo, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FolderHeart,
  Pencil,
  Phone,
  Play,
} from "lucide-react";
import { catalogue, getDesign, type Design } from "@/lib/catalogue";
import { comparePath, personalisedView } from "@/lib/comparison";
import { contactDetails } from "@/lib/contacts";
import { displayDate } from "@/lib/content";
import { createDraft, drafts, type Draft } from "@/lib/drafts";
import { ownerKey } from "@/lib/owner";
import { Cover } from "./invitation/covers";
import { Logo } from "./ornament";

const Invitation = dynamic(
  () => import("./invitation/viewer").then((m) => m.Invitation),
  {
    loading: () => (
      <p className="loading" role="status">
        Opening your invitation…
      </p>
    ),
  },
);

export function Comparison() {
  const params = useSearchParams();
  const id = params.get("draft");
  const view = getDesign(params.get("view") || "");
  const [draft, set] = useState<Draft | null>();
  useEffect(() => {
    let active = true;
    async function load() {
      const value = id ? await drafts.find(id) : undefined;
      if (active) set(value && getDesign(value.slug) ? value : null);
    }
    void load().catch(() => {
      if (active) set(null);
    });
    return () => {
      active = false;
    };
  }, [id]);
  if (draft === undefined || (draft && draft.id !== id))
    return (
      <p role="status" className="loading">
        Preparing your designs…
      </p>
    );
  if (!draft)
    return (
      <main className="empty">
        <h1>Start with your wedding details</h1>
        <p>Open saved projects in the browser where you created them.</p>
        <Link prefetch={false} className="btn" href="/start">
          Add wedding details
        </Link>
        <Link prefetch={false} href="/dashboard" className="link">
          My Projects
        </Link>
      </main>
    );
  return <Gallery key={draft.id} draft={draft} view={view} />;
}

function Gallery({ draft, view }: { draft: Draft; view?: Design }) {
  const router = useRouter();
  const saved = useFavourites();
  const query = useSearchParams();
  const filter = query.get("edit");
  const group = editFor(filter);
  const current = group?.key ?? (filter === "saved" ? "saved" : "");
  const reviewing = query.get("review") === "1";
  const source = getDesign(draft.slug)!;
  const tier = bands.indexOf(bandFor(source.id));
  const choices = useMemo(
    () =>
      reviewing
        ? [
            source,
            ...catalogue
              .filter(
                (d) =>
                  d.slug !== source.slug &&
                  bands.indexOf(bandFor(d.id)) >= tier,
              )
              .sort((a, b) => a.price - b.price),
          ]
        : current === "saved"
          ? saved
          : (group?.items ?? catalogue),
    [current, group, reviewing, saved, source, tier],
  );
  const linkTo = (slug?: string) =>
    comparePath(draft.id, slug) +
    (reviewing ? "&review=1" : "") +
    (current ? "&edit=" + current : "");
  const [busy, wait] = useState(false),
    [error, warn] = useState("");
  const [selected, select] = useState(view?.slug);
  const [position, setSlide] = useState(() =>
    Math.max(
      0,
      choices.findIndex((d) => d.slug === view?.slug),
    ),
  );
  const slide = Math.min(position, Math.max(choices.length - 1, 0));
  const track = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const box = track.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      setOverflow(box.scrollWidth > box.clientWidth + 1);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [view, current, choices.length]);
  const main = linkTo();
  const data = draft.data;
  const editPath =
    "/create/" +
    draft.slug +
    "?draft=" +
    draft.id +
    (reviewing ? "&review=1" : "&compare=1");
  function slideTo(index: number, behavior: ScrollBehavior = "smooth") {
    const clamped = Math.max(0, Math.min(choices.length - 1, index));
    setSlide(clamped);
    const el = track.current?.children[clamped] as HTMLElement | undefined;
    if (el && track.current) {
      const target =
        el.offsetLeft - (track.current.clientWidth - el.clientWidth) / 2;
      track.current.scrollTo({ left: Math.max(0, target), behavior });
    }
  }
  function moveByOne(direction: number) {
    const box = track.current;
    const first = box?.children[0] as HTMLElement | undefined;
    const second = box?.children[1] as HTMLElement | undefined;
    if (!box || !first || !second) return;
    box.scrollBy({
      left: direction * (second.offsetLeft - first.offsetLeft),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  function onTrackScroll() {
    const box = track.current;
    if (!box) return;
    if (box.scrollLeft <= 1) return setSlide(0);
    if (box.scrollLeft + box.clientWidth >= box.scrollWidth - 1)
      return setSlide(choices.length - 1);
    const center = box.scrollLeft + box.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(box.children).forEach((child, idx) => {
      const el = child as HTMLElement;
      const dist = Math.abs(el.offsetLeft + el.clientWidth / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = idx;
      }
    });
    setSlide(best);
  }
  useEffect(() => {
    if (view) window.scrollTo({ top: 0, behavior: "instant" });
    if (!view && selected) {
      const idx = choices.findIndex((d) => d.slug === selected);
      const box = track.current;
      const el =
        idx >= 0
          ? (box?.children[idx] as HTMLElement | undefined)
          : document.getElementById("design-" + selected);
      if (el && box) {
        const target = el.offsetLeft - (box.clientWidth - el.clientWidth) / 2;
        box.scrollTo({ left: Math.max(0, target), behavior: "instant" });
      }
      el?.querySelector("a")?.focus({ preventScroll: true });
    }
  }, [view, selected, choices]);

  async function choose(design: Design) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      const current = await drafts.find(draft.id);
      if (
        !current ||
        current.updated !== draft.updated ||
        current.slug !== draft.slug
      ) {
        warn("This project changed. Reload to see the latest details.");
        wait(false);
        return;
      }
      let chosen = draft;
      if (design.slug !== draft.slug) {
        const { data, fallback } = personalisedView(draft, design);
        // A purchase binds a project to its design. Keep that project intact.
        const keepSource =
          !draft.compareFirst ||
          fallback ||
          !!localStorage.getItem(ownerKey(draft.id));
        chosen = keepSource
          ? createDraft(design, data)
          : {
              ...draft,
              slug: design.slug,
              version: design.version,
              updated: Date.now(),
              data,
            };
        await drafts.save(chosen);
      }
      router.push(
        reviewing
          ? "/finish?draft=" + chosen.id
          : "/create/" + chosen.slug + "?draft=" + chosen.id + "&review=1",
      );
    } catch {
      warn(
        "Couldn’t save your choice. Check this browser’s storage and try again.",
      );
      wait(false);
    }
  }

  const alert = error && (
    <div className="pickError" role="alert">
      {error}{" "}
      <button className="link" onClick={() => location.reload()}>
        Reload
      </button>
    </div>
  );
  if (view) {
    const next = choices[(choices.indexOf(view) + 1) % choices.length];
    const { data: details, fallback } = personalisedView(draft, view);
    return (
      <main className="fullPreview comparePreview">
        <nav aria-label="Compare your invitations" className="previewNav">
          <Link
            prefetch={false}
            className="link"
            href={main}
            replace
            onClick={() => select(view.slug)}
          >
            <ArrowLeft size={17} />
            {current ? "Back" : "All designs"}
          </Link>
          <VisitCount event="Preview" slug={view.slug} />
          <span>{view.name}</span>
          {next && next !== view && (
            <Link
              prefetch={false}
              className="link nextView"
              href={linkTo(next.slug)}
              replace
              onClick={() => select(next.slug)}
            >
              Next <ChevronRight size={16} />
            </Link>
          )}
          <button
            disabled={busy}
            className="btn small"
            onClick={() => choose(view)}
          >
            {reviewing ? "Continue to payment" : "Review & personalise"}
          </button>
        </nav>
        {fallback && (
          <p className="languageNote">
            English headings · Your wording stays as entered.
          </p>
        )}
        {alert}
        <Invitation key={view.slug} design={view} data={details} />
      </main>
    );
  }
  return (
    <main className="personalGallery">
      <header>
        <Logo />
        <Link prefetch={false} className="link" href="/dashboard">
          <FolderHeart size={18} /> My Projects
        </Link>
      </header>
      <section className="galleryIntro">
        <div className="eyebrow">Your personalised invitations</div>
        <h1>
          {data.partner1.name} <i>&amp;</i> {data.partner2.name}
        </h1>
        <p>
          {displayDate(data.date)} ·{" "}
          {data.events.find((e) => e.date === data.date)?.venue ||
            data.events[0].venue}
        </p>
        <div className="editWeddingLinks">
          <Link prefetch={false} className="link" href={editPath}>
            <Pencil size={15} /> Edit wedding details
          </Link>
          {!contactDetails(data).contacts.length && (
            <Link
              prefetch={false}
              className="link"
              href={editPath + "&focus=contacts"}
            >
              <Phone size={14} />
              Add contacts
            </Link>
          )}
        </div>
      </section>
      <div className="compareHeading">
        <h2>
          Choose your <i>favourite</i>
        </h2>
        <p>
          {reviewing
            ? "Your selected design comes first. Compare " +
              bands.slice(tier).join(" · ") +
              " with your details before payment."
            : "Preview each design with your details, then choose sections and music."}
        </p>
      </div>
      {!reviewing && (
        <CollectionNav
          current={current}
          count={saved.length}
          choose={(key) => {
            if (key === current) return;
            select(undefined);
            setSlide(0);
            router.replace(
              comparePath(draft.id) + (key ? "&edit=" + key : ""),
              {
                scroll: false,
              },
            );
          }}
        />
      )}
      {alert}
      {!choices.length ? (
        <div className="empty">
          <p>Tap the heart on a design to save it here.</p>
          <Link
            prefetch={false}
            className="link"
            href={comparePath(draft.id)}
            replace
          >
            All designs
          </Link>
        </div>
      ) : (
        <>
          <div
            key={current}
            className="compareSlider"
            data-overflow={overflow}
            role="region"
            aria-roledescription="carousel"
            aria-label="Personalised wedding invitation designs"
          >
            <button
              type="button"
              className="sliderArrow prev"
              aria-label="Previous design"
              disabled={slide <= 0}
              onClick={() => moveByOne(-1)}
            >
              <ChevronLeft size={20} />
            </button>
            <div className="personalGrid" ref={track} onScroll={onTrackScroll}>
              {choices.map((design) => {
                const { data: details, fallback } = personalisedView(
                  draft,
                  design,
                );
                return (
                  <article key={design.id} id={"design-" + design.slug}>
                    <Link
                      prefetch={false}
                      className="personalCover"
                      href={linkTo(design.slug)}
                      onClick={() => select(design.slug)}
                    >
                      <div className="personalArt">
                        <Cover design={design} data={details} />
                      </div>
                      <span className="tryCover">
                        <Play size={12} fill="currentColor" />
                        Preview{" "}
                        <span className="coverTitle">{design.name}</span>
                      </span>
                    </Link>
                    <div className="personalTitle">
                      <div>
                        {design.slug === draft.slug && reviewing && (
                          <small>Selected design</small>
                        )}
                        <h3>{design.name}</h3>
                        <Price id={design.id} />
                      </div>
                      <SaveDesign design={design} />
                    </div>
                    {fallback && (
                      <p className="languageNote">English headings</p>
                    )}
                    <button
                      disabled={busy}
                      className="btn"
                      aria-label={
                        (reviewing
                          ? "Continue to payment"
                          : "Review & personalise") +
                        " · " +
                        design.name
                      }
                      onClick={() => choose(design)}
                    >
                      {reviewing
                        ? "Continue to payment"
                        : "Review & personalise"}{" "}
                      <ArrowRight size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
            <button
              type="button"
              className="sliderArrow next"
              aria-label="Next design"
              disabled={slide >= choices.length - 1}
              onClick={() => moveByOne(1)}
            >
              <ChevronRight size={20} />
            </button>
          </div>
          <div className="sliderDots" role="group" aria-label="Choose slide">
            {choices.map((design, idx) => (
              <button
                key={design.id}
                type="button"
                className="sliderDot"
                aria-label={design.name}
                aria-pressed={slide === idx}
                onClick={() => slideTo(idx)}
              />
            ))}
            <span className="sliderCount" aria-live="polite">
              {slide + 1} / {choices.length}
            </span>
          </div>
        </>
      )}
      <p className="galleryFoot">
        Your draft is private to this browser. Find it again in{" "}
        <Link prefetch={false} href="/dashboard">
          My Projects
        </Link>
        .
      </p>
    </main>
  );
}
