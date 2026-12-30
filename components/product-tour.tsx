"use client";
import { useState } from "react";
import { sample, type Design } from "@/lib/catalogue";
import { DirectDevice } from "./invitation/direct";

const views = [
  { label: "Cover", target: "" },
  { label: "Events", target: ".schedule" },
  { label: "Story", target: ".story" },
  { label: "Venue", target: ".schedule article:last-of-type" },
  { label: "RSVP", target: ".rsvp" },
];

export function ProductTour({ product }: { product: Design }) {
  const [view, choose] = useState(views[0]);
  const [revision, reset] = useState(0);
  const data = sample(product);
  return (
    <div className={"productMedia media-" + product.renderer}>
      <DirectDevice
        revision={revision}
        design={product}
        data={data}
        target={view.target}
        onReturn={() => choose(views[0])}
      />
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
              onClick={() => {
                choose(v);
                reset(revision + 1);
              }}
            >
              {v.label}
            </button>
          ))}
      </div>
    </div>
  );
}
