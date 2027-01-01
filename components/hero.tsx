"use client";
import { trySample, useCouple } from "./market";
import { useState } from "react";
import Link from "next/link";
import Image from "./site-image";
import { ArrowDown, MoveRight, Play } from "lucide-react";
import { featured, type Design } from "@/lib/catalogue";
import { edits } from "@/lib/showroom";
import { thumbPath } from "@/lib/thumbs";
import { Cover } from "./invitation/covers";
import { preloadInvitation } from "./invitation/preload";
import { Demo } from "./demo";
export function Hero() {
  const [demo, show] = useState<Design | null>(null);
  const design = featured[0];
  const couple = useCouple();
  const sides = edits
    .filter((g) => g.key === "grand" || g.key === "escapes")
    .map((g) => g.items[0]);
  return (
    <section className="hero firstLook salon">
      <Image
        src={design.assets[1] ?? design.thumbnail}
        sizes="100vw"
        alt=""
        className="lake"
        fill
        preload
        fetchPriority="high"
        quality={90}
      />
      <div className="wrap salonLayout">
        <div className="salonCopy">
          <div className="eyebrow">
            <span className="rule" />
            Digital wedding invitations
          </div>
          <h1>
            Your wedding story,
            <br />
            <i>brought to life.</i>
          </h1>
          <p>
            See your names in 17 illustrated invitations. Try the music, explore
            the ceremonies and preview for free.
          </p>
          <div className="salonActions">
            <a className="btn" href="#personal">
              Try your names <ArrowDown size={18} />
            </a>
            <Link prefetch={false} className="link" href="#collections">
              Explore designs <MoveRight size={18} />
            </Link>
          </div>
        </div>
        <div className="sampleFan">
          {sides.map((d, i) => (
            <button
              type="button"
              key={d.id}
              aria-label={"Try " + d.name}
              className={"sideSample phone " + (i ? "rightWing" : "leftWing")}
              onClick={() => show(d)}
              onFocus={() => preloadInvitation(d)}
              onPointerEnter={() => preloadInvitation(d)}
            >
              <span className="artScreen">
                <Image
                  alt=""
                  src={thumbPath(d.listing?.image ?? d.thumbnail)}
                  fill
                  sizes="(max-width:740px) 29vw, 210px"
                  loading="eager"
                />
              </span>
            </button>
          ))}
          <div className="sampleOpener">
            <div className="heroPhone phone">
              <div className="artScreen">
                <Cover
                  data={trySample(design, couple)}
                  design={design}
                  priority
                  thumb
                />
              </div>
            </div>
            <button
              className="sampleCaption"
              aria-label="Open sample invitation"
              onPointerEnter={() => preloadInvitation(design)}
              onFocus={() => preloadInvitation(design)}
              onClick={() => show(design)}
            >
              <Play size={13} fill="currentColor" />
              Open sample invitation
            </button>
          </div>
        </div>
      </div>
      {demo && <Demo design={demo} close={() => show(null)} />}
    </section>
  );
}
