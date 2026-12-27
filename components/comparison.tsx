"use client";
import { fullPreview } from "@/lib/full-preview";
import { useEffect, useRef, useState } from "react";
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
        <Link className="btn" href="/start">
          Add wedding details
        </Link>
        <Link href="/dashboard" className="link">
          My Projects
        </Link>
      </main>
    );
  return <Gallery key={draft.id} draft={draft} view={view} />;
}

function Gallery({ draft, view }: { draft: Draft; view?: Design }) {
  const router = useRouter();
  const [busy, wait] = useState(false),
    [error, warn] = useState("");
  const [selected, select] = useState(view?.slug);
  const [slide, setSlide] = useState(() =>
    Math.max(
      0,
      catalogue.findIndex((d) => d.slug === view?.slug),
    ),
  );
  const track = useRef<HTMLDivElement>(null);
  const main = comparePath(draft.id);
  const data = draft.data;
  const editPath =
    "/create/" + draft.slug + "?draft=" + draft.id + "&compare=1";
  function slideTo(index: number, behavior: ScrollBehavior = "smooth") {
    const clamped = Math.max(0, Math.min(catalogue.length - 1, index));
    setSlide(clamped);
    const el = track.current?.children[clamped] as HTMLElement | undefined;
    if (el && track.current) {
      const target =
        el.offsetLeft - (track.current.clientWidth - el.clientWidth) / 2;
      track.current.scrollTo({ left: Math.max(0, target), behavior });
    }
  }
  function onTrackScroll() {
    const box = track.current;
    if (!box) return;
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
      const idx = catalogue.findIndex((d) => d.slug === selected);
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
  }, [view, selected]);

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
      router.push("/finish?draft=" + chosen.id);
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
    const next = catalogue[(catalogue.indexOf(view) + 1) % catalogue.length];
    const { data: details, fallback } = personalisedView(draft, view);
    return (
      <main className="fullPreview comparePreview">
        <nav aria-label="Compare your invitations" className="previewNav">
          <Link
            className="link"
            href={main}
            replace
            onClick={() => select(view.slug)}
          >
            <ArrowLeft size={17} />
            All designs
          </Link>
          <span>{view.name}</span>
          <Link
            className="link nextView"
            href={comparePath(draft.id, next.slug)}
            replace
            onClick={() => select(next.slug)}
          >
            Next <ChevronRight size={16} />
          </Link>
          <button
            disabled={busy}
            className="btn small"
            onClick={() => choose(view)}
          >
            Make it yours
          </button>
        </nav>
        {fallback && (
          <p className="languageNote">
            English headings · Your wording stays as entered.
          </p>
        )}
        {alert}
        <Invitation
          key={view.slug}
          design={view}
          data={fullPreview(details, view)}
        />
      </main>
    );
  }
  return (
    <main className="personalGallery">
      <header>
        <Logo />
        <Link className="link" href="/dashboard">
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
          <Link className="link" href={editPath}>
            <Pencil size={15} /> Edit wedding details
          </Link>
          {!contactDetails(data).contacts.length && (
            <Link className="link" href={editPath + "&focus=contacts"}>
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
          Preview every design with your details and samples for missing
          sections.
        </p>
      </div>
      {alert}
      <div
        className="compareSlider"
        role="region"
        aria-roledescription="carousel"
        aria-label="Personalised wedding invitation designs"
      >
        <button
          type="button"
          className="sliderArrow prev"
          aria-label="Previous design"
          disabled={slide <= 0}
          onClick={() => slideTo(slide - 1)}
        >
          <ChevronLeft size={20} />
        </button>
        <div className="personalGrid" ref={track} onScroll={onTrackScroll}>
          {catalogue.map((design) => {
            const { data: details, fallback } = personalisedView(draft, design);
            return (
              <article key={design.id} id={"design-" + design.slug}>
                <Link
                  className="personalCover"
                  href={comparePath(draft.id, design.slug)}
                  onClick={() => select(design.slug)}
                >
                  <div className="personalArt">
                    <Cover design={design} data={details} />
                  </div>
                  <span className="tryCover">
                    <Play size={12} fill="currentColor" />
                    Preview <span className="coverTitle">{design.name}</span>
                  </span>
                </Link>
                <h3>{design.name}</h3>
                {fallback && <p className="languageNote">English headings</p>}
                <button
                  disabled={busy}
                  className="btn"
                  aria-label={"Make it yours · " + design.name}
                  onClick={() => choose(design)}
                >
                  Make it yours <ArrowRight size={16} />
                </button>
              </article>
            );
          })}
        </div>
        <button
          type="button"
          className="sliderArrow next"
          aria-label="Next design"
          disabled={slide >= catalogue.length - 1}
          onClick={() => slideTo(slide + 1)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="sliderDots" role="group" aria-label="Choose slide">
        {catalogue.map((design, idx) => (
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
          {slide + 1} / {catalogue.length}
        </span>
      </div>
      <p className="galleryFoot">
        Your draft is private to this browser. Find it again in{" "}
        <Link href="/dashboard">My Projects</Link>.
      </p>
    </main>
  );
}
