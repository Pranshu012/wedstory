"use client";
import { bandFor } from "@/lib/brand";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { Price, useCouple, trySample } from "./market";
import { type Design } from "@/lib/catalogue";
import { type WeddingContent } from "@/lib/content";
import { thumbPath } from "@/lib/thumbs";
import Image from "./site-image";
import { Cover } from "./invitation/covers";
import { preloadInvitation } from "./invitation/preload";
import { SaveDesign } from "./favourites";
import { Demo } from "./demo";

export function ProductCard({
  design: d,
  data,
  listing = false,
  slideLabel,
  onQuickView,
  loading = "lazy",
  fetchPriority,
  decoding = "async",
  sizes = "(max-width: 519px) 272px, (max-width: 740px) 44vw, (max-width: 1119px) 30vw, 260px",
}: {
  design: Design;
  data?: WeddingContent;
  listing?: boolean;
  slideLabel?: string;
  onQuickView?: (design: Design) => void;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  decoding?: "async" | "sync" | "auto";
  sizes?: string;
}) {
  const [open, setOpen] = useState(false);

  const couple = useCouple();
  const warm = () => preloadInvitation(d);
  const handleQuickView = () => {
    if (onQuickView) onQuickView(d);
    else setOpen(true);
  };
  if (listing)
    return (
      <article className="productCard galleryCard">
        <div className={couple ? "galleryArt bfTall" : "galleryArt"}>
          <button
            type="button"
            aria-label={"Quick view of " + d.name}
            onClick={handleQuickView}
            onPointerEnter={warm}
            onFocus={warm}
          >
            {couple ? (
              <Cover
                design={d}
                data={trySample(d, couple)}
                thumb
                sizes="(max-width:680px) 44vw, 246px"
              />
            ) : (
              <Image
                src={thumbPath(d.listing?.image ?? d.thumbnail)}
                alt={d.listing?.alt ?? ""}
                fill
                loading={loading}
                sizes="(max-width:680px) 44vw, 246px"
              />
            )}
            <span>
              <Play size={12} fill="currentColor" />
              Quick view
            </span>
          </button>
          <SaveDesign design={d} />
        </div>
        <h3>
          <Link prefetch={false} href={"/templates/" + d.slug}>
            {d.name}
          </Link>
        </h3>
        <Price id={d.id} />
        <p>
          {couple
            ? couple.first +
              " & " +
              couple.second +
              " · " +
              new Date(couple.date + "T12:00").toLocaleDateString("en-IN", {
                dateStyle: "medium",
              })
            : (d.listing?.caption ?? d.opening.name)}
        </p>
        <Link
          prefetch={false}
          className="makeMine"
          href={"/start?design=" + d.slug}
        >
          Personalise <ArrowUpRight size={15} />
        </Link>
        {open && <Demo design={d} close={() => setOpen(false)} />}
      </article>
    );
  const previewData = couple ? trySample(d, couple) : (data ?? trySample(d));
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
        <button
          type="button"
          className="reelPhoneLink"
          onClick={handleQuickView}
          aria-label={"Quick view of " + d.name}
        />
      </div>
      <div className="reelMeta">
        <div className="reelTitleRow">
          <div className="reelTitleText">
            <p>
              {bandFor(d.id)} · {d.listing?.caption ?? d.collections[0]}
            </p>
            <h3>
              <Link prefetch={false} href={"/templates/" + d.slug}>
                {d.name}
              </Link>
            </h3>
          </div>
          <SaveDesign design={d} />
        </div>
        <div className="reelActions">
          <Link
            prefetch={false}
            href={"/preview/" + d.slug}
            className="reelPreview"
          >
            <Play size={12} fill="currentColor" aria-hidden="true" />
            Live preview
          </Link>
          <Link
            prefetch={false}
            href={"/start?design=" + d.slug}
            className="reelChoose"
          >
            Personalise
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
      {!onQuickView && open && <Demo design={d} close={() => setOpen(false)} />}
    </article>
  );
}
