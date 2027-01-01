"use client";
import { thumbPath } from "@/lib/thumbs";
import { useMemo, useState, useRef, useEffect } from "react";
import {
  MoveRight,
  MailOpen,
  CalendarDays,
  MapPin,
  BookHeart,
  MailCheck,
} from "lucide-react";
import Link from "next/link";
import { trySample, useCouple } from "./market";
import { featured, type Design } from "@/lib/catalogue";
import { Cover } from "./invitation/covers";
import { Device } from "./invitation/viewer";
import { preloadInvitation } from "./invitation/preload";

const views = [
  { label: "Cover", title: "Open the invitation", target: "", icon: MailOpen },
  {
    label: "Events",
    title: "Follow the ceremonies",
    target: ".schedule",
    icon: CalendarDays,
  },
  {
    label: "Story",
    title: "Read the couple’s story",
    target: ".story",
    icon: BookHeart,
  },
  {
    label: "Venue",
    title: "Find the venue",
    target: ".schedule article:last-of-type",
    icon: MapPin,
  },
  {
    label: "RSVP",
    title: "Try the RSVP form",
    target: ".rsvp",
    icon: MailCheck,
  },
];

export function Tour({ product }: { product?: Design }) {
  const design =
    product ??
    featured.find((item) => item.renderer === "windowSeat") ??
    featured[0];
  const compact = useMemo(
    () => ({ ...design, assets: design.assets.map(thumbPath) }),
    [design],
  );
  const [view, choose] = useState(product ? views[0] : views[1]);
  const [revision, reset] = useState(0);
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(!!product);
  const warm = () => preloadInvitation(compact);
  useEffect(() => {
    const node = container.current;
    if (!node || ready) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          preloadInvitation(compact);
          setReady(true);
        }
      },
      { rootMargin: "180px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [compact, ready]);
  const data = trySample(design, useCouple());
  const controls = (
    <div
      className="tourOptions"
      role="group"
      aria-label="Explore invitation sections"
    >
      {views
        .filter((v) => v.target !== ".story" || data.enabled.story)
        .filter((v) => v.target !== ".rsvp" || data.enabled.rsvp)
        .map((v) => (
          <button
            key={v.label}
            aria-pressed={view === v}
            onPointerEnter={warm}
            onFocus={warm}
            onClick={() => {
              warm();
              setReady(true);
              choose(v);
              reset(revision + 1);
            }}
          >
            {!product && <v.icon size={19} strokeWidth={1.5} />}
            {product ? (
              v.label
            ) : (
              <>
                <span className="longLabel">{v.title}</span>
                <span className="shortLabel">{v.label}</span>
              </>
            )}
            {!product && <MoveRight size={18} />}
          </button>
        ))}
    </div>
  );
  const media = (
    <Device
      revision={revision}
      design={compact}
      data={data}
      target={view.target}
      onReturn={() => choose(views[0])}
    />
  );
  if (product)
    return (
      <div className={"productMedia media-" + design.renderer}>
        {media}
        {controls}
      </div>
    );
  return (
    <section className="tour">
      <div className="wrap">
        <div className="tourCopy">
          <div className="eyebrow">Interactive invitation</div>
          <h2>
            See it through <br />
            <i>your guests’ eyes.</i>
          </h2>
          <p>
            Step inside {[data.partner1.name, data.partner2.name].join(" and ")}
            ’s sample wedding. Choose a moment to see it in the invitation.
          </p>
          {controls}
          <Link
            prefetch={false}
            href={"/preview/" + design.slug}
            className="link"
          >
            Open full preview <MoveRight size={20} />
          </Link>
        </div>
        <div ref={container} className={"tourMedia media-" + design.renderer}>
          {ready ? (
            media
          ) : (
            <div className="device loading" role="status">
              <div className="tourPlaceholderBar">Loading live preview…</div>
              <div className="tourPlaceholderPhone phone">
                <div className="reelScreen">
                  <Cover
                    design={design}
                    data={data}
                    sizes="(max-width: 740px) 60vw, 280px"
                    decoding="async"
                    thumb
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
