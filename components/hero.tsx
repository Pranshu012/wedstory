"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "@/components/site-image";
import { MoveRight, Play, ChevronLeft, ChevronRight } from "lucide-react";
import { featured, sample } from "@/lib/catalogue";
import { Cover } from "./invitation/covers";
import { Demo } from "./demo";

export function Hero() {
  const [index, select] = useState(0);
  const [demo, show] = useState(false);
  const design = featured[index];
  const move = (direction: number) =>
    select((index + direction + featured.length) % featured.length);
  return (
    <section className={"hero scene-" + design.renderer}>
      <Image
        key={design.id}
        src={design.assets[1] ?? design.thumbnail}
        sizes="(max-width: 740px) 1150px, 100vw"
        alt=""
        className="lake"
        fill
        preload
        quality={90}
      />
      <div className="wrap heroGrid">
        <div className="pitch">
          <div className="eyebrow">
            <span className="rule" />
            Animated wedding websites
          </div>
          <h1>
            Create your
            <br />
            <i>wedding invitation.</i>
          </h1>
          <p>
            Add your names, photos and music. Preview your invitation for free.
          </p>
          <div className="actions">
            <Link className="btn" href="#cinematic">
              Choose a design <MoveRight size={21} />
            </Link>
            <button className="play" onClick={() => show(true)}>
              <span>
                <Play size={13} fill="currentColor" />
              </span>
              Experience a live demo
            </button>
          </div>
        </div>
        <div className="showcase">
          <button className="heroPhone phone" onClick={() => show(true)}>
            <span className="sr-only">Experience {design.name} live demo</span>
            <div className="artScreen" key={design.id}>
              <Cover data={sample(design)} design={design} priority />
            </div>
          </button>
          <button className="phoneDemo" onClick={() => show(true)}>
            <Play size={14} fill="currentColor" /> Try a live invitation
          </button>
          <span className="annotation" aria-hidden="true">
            Tap to open
            <svg
              viewBox="0 0 105 45"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 6Q24 47 94 14m-14-3 15 3-10 12" />
            </svg>
          </span>
        </div>
        {featured.length > 1 && (
          <div
            className="switcher"
            role="group"
            aria-label="Featured invitations"
          >
            <div className="swatches">
              {featured.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => select(i)}
                  aria-label={item.name}
                  title={item.name}
                  aria-pressed={index === i}
                >
                  <Image
                    src={item.listing?.image ?? item.swatch ?? item.thumbnail}
                    alt=""
                    width={48}
                    height={48}
                  />
                </button>
              ))}
            </div>
            <span className="selectedDesign" aria-live="polite">
              {design.name}
            </span>
            <button
              className="icon"
              aria-label="Previous design"
              onClick={() => move(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              className="icon"
              aria-label="Next design"
              onClick={() => move(1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
      {demo && <Demo design={design} close={() => show(false)} />}
    </section>
  );
}
