"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "@/components/site-image";
import {
  MoveRight,
  Play,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { catalogue, sample } from "@/lib/catalogue";
import { Cover } from "./invitation/covers";
import dynamic from "next/dynamic";
import { Modal } from "./dialog";
const Device = dynamic(
  () => import("./invitation/viewer").then((mod) => mod.Device),
  {
    loading: () => (
      <div className="loading" role="status">
        Opening invitation…
      </div>
    ),
  },
);
const picks = catalogue.filter((d) => d.featured).slice(0, 3);
export function Hero() {
  const [index, select] = useState(0),
    [demo, show] = useState(false);
  const design = picks[index],
    data = sample(design);
  return (
    <section className="hero">
      <Image
        src="/art/lake.webp"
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
            <span className="rule" /> Digital wedding invitations
          </div>
          <h1>
            Beautiful beginnings
            <br />
            deserve{" "}
            <i>
              beautiful
              <br />
              invitations.
            </i>
          </h1>
          <p>
            Thoughtfully crafted digital wedding invitations, personalised for
            your celebration.
          </p>
          <div className="actions">
            <Link className="btn" href="/templates">
              Explore invitations <MoveRight size={21} />
            </Link>
            <button className="play" onClick={() => show(true)}>
              <span>
                <Play size={13} fill="currentColor" />
              </span>{" "}
              Experience a live demo
            </button>
          </div>
        </div>
        <div className="showcase">
          <button className="heroPhone phone" onClick={() => show(true)}>
            <span className="sr-only">Experience {design.name} live demo</span>
            <div className="artScreen" key={design.id}>
              <Cover data={data} design={design} priority />
            </div>
          </button>
          <div
            className="slider"
            role="group"
            aria-label="Featured invitations"
          >
            <button
              aria-label="Previous design"
              onClick={() => select((index + picks.length - 1) % picks.length)}
            >
              <ChevronLeft size={18} />
            </button>
            {picks.map((p, i) => (
              <button
                aria-label={p.name}
                key={p.id}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                <span />
              </button>
            ))}
            <button
              aria-label="Next design"
              onClick={() => select((index + 1) % picks.length)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
      {demo && (
        <Modal
          label="Live invitation demo"
          close={() => show(false)}
          style="demoModal"
        >
          <div className="demoHead">
            <h2>{design.name}</h2>
            <p>Fictional wedding · Interactive demo</p>
          </div>
          <Device design={design} data={data} />
          <Link className="link" href={"/create/" + design.slug}>
            Personalise this design <ArrowUpRight size={16} />
          </Link>
        </Modal>
      )}
    </section>
  );
}
