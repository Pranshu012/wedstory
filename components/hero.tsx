"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "./site-image";
import { ArrowDown, MoveRight, Play } from "lucide-react";
import { catalogue, featured, sample } from "@/lib/catalogue";
import { Cover } from "./invitation/covers";
import { preloadInvitation } from "./invitation/preload";
import { Demo } from "./demo";

export function Hero() {
  const [demo, show] = useState(false);
  const design = featured[0];
  const warm = () => preloadInvitation(design);
  return (
    <section className={"hero firstLook scene-" + design.renderer}>
      <Image
        src={design.assets[1] ?? design.thumbnail}
        sizes="(max-width:740px) 900px, 100vw"
        alt=""
        className="lake"
        fill
        preload
        fetchPriority="high"
        quality={90}
      />
      <div className="wrap heroGrid">
        <div className="pitch">
          <div className="eyebrow">
            <span className="rule" />
            Digital wedding invitations
          </div>
          <h1>
            Your wedding,
            <br />
            <i>your invitation.</i>
          </h1>
          <p>
            Enter your wedding details once. Preview all {catalogue.length}{" "}
            designs inside a mobile frame, then choose your favourite.
          </p>
          <div className="actions">
            <Link className="btn" href="/start">
              Add wedding details <MoveRight size={20} />
            </Link>
          </div>
          <div className="heroExploreRow">
            <small>Free to preview · No sign-up</small>
            <a className="heroBrowse" href="#cinematic">
              Explore designs <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="showcase">
          <div className="sampleOpener">
            <div className="heroPhone phone">
              <div className="artScreen">
                <Cover data={sample(design)} design={design} priority thumb />
              </div>
            </div>
            <button
              className="sampleCaption"
              onPointerEnter={warm}
              onFocus={warm}
              onTouchStart={warm}
              onClick={() => show(true)}
            >
              <Play size={14} fill="currentColor" />
              Open sample invitation
            </button>
          </div>
        </div>
      </div>
      {demo && <Demo design={design} close={() => show(false)} />}
    </section>
  );
}
