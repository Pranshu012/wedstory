"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play, Eye } from "lucide-react";
import { sample, type Design } from "@/lib/catalogue";
import { type WeddingContent } from "@/lib/content";
import { Cover } from "./invitation/covers";
import { preloadInvitation } from "./invitation/preload";
import { Demo } from "./demo";

export function ProductCard({
  design: d,
  data,
  slideLabel,
  onQuickView,
  loading = "lazy",
  fetchPriority,
  decoding = "async",
  sizes = "(max-width: 519px) 272px, (max-width: 740px) 44vw, (max-width: 1119px) 30vw, 260px",
}: {
  design: Design;
  data?: WeddingContent;
  slideLabel?: string;
  onQuickView?: (design: Design) => void;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  decoding?: "async" | "sync" | "auto";
  sizes?: string;
}) {
  const [open, setOpen] = useState(false);
  const previewData = data ?? sample(d);
  const warm = () => preloadInvitation(d);
  const handleQuickView = () => {
    if (onQuickView) onQuickView(d);
    else setOpen(true);
  };
  return (
    <article
      className="productCard reelCard"
      role={slideLabel ? "group" : undefined}
      aria-roledescription={slideLabel ? "slide" : undefined}
      aria-label={slideLabel}
      onPointerEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
    >
      <div className="reelPhoneWrap">
        <div className="reelPhone phone" aria-hidden="true">
          <div className="reelScreen">
            <Cover
              design={d}
              data={previewData}
              sizes={sizes}
              loading={loading}
              fetchPriority={fetchPriority}
              decoding={decoding}
              thumb
            />
          </div>
        </div>
        <Link
          href={"/templates/" + d.slug}
          className="reelPhoneLink"
          aria-label={"View " + d.name + " details"}
        />
      </div>
      <div className="reelMeta">
        <div className="reelTitleRow">
          <div className="reelTitleText">
            <p>{d.listing?.caption ?? d.collections[0]}</p>
            <h3>
              <Link href={"/templates/" + d.slug}>{d.name}</Link>
            </h3>
          </div>
          <button
            type="button"
            className="reelQuick"
            onClick={handleQuickView}
            aria-label={"Quick view of " + d.name}
            title="Quick view"
          >
            <Eye size={17} strokeWidth={1.65} aria-hidden="true" />
          </button>
        </div>
        <div className="reelActions">
          <Link href={"/preview/" + d.slug} className="reelPreview">
            <Play size={12} fill="currentColor" aria-hidden="true" />
            Live preview
          </Link>
          <Link href={"/start?design=" + d.slug} className="reelChoose">
            Personalise
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
      {!onQuickView && open && <Demo design={d} close={() => setOpen(false)} />}
    </article>
  );
}
