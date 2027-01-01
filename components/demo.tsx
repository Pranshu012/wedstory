"use client";
import { Suspense, lazy, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCouple, trySample, Family, Price, VisitCount } from "./market";
import { type Design } from "@/lib/catalogue";
import { Cover } from "./invitation/covers";
import { preloadRenderer } from "./invitation/preload";
import { SaveDesign } from "./favourites";
import { Modal } from "./dialog";

const Device = lazy(() =>
  import("./invitation/viewer").then((mod) => ({ default: mod.Device })),
);

export function Demo({ design, close }: { design: Design; close: () => void }) {
  const couple = useCouple(),
    data = trySample(design, couple);
  useEffect(() => {
    preloadRenderer(design);
  }, [design]);
  return (
    <Modal
      label="Live invitation demo"
      close={close}
      style="demoModal sampleDemo"
    >
      <div className="demoHead">
        <h2>{design.name}</h2>
        <VisitCount event="Preview" slug={design.slug} />
        <p>
          <Price id={design.id} /> ·{" "}
          {couple ? "Sample details" : "Sample wedding"}
        </p>
        <Link className="expandSample" href={"/preview/" + design.slug}>
          Open full screen <ArrowUpRight size={16} />
        </Link>
      </div>
      <Suspense
        fallback={
          <div className="device">
            <div className="deviceTools" aria-hidden="true">
              <span className="demoBootLabel">Opening preview…</span>
            </div>
            <div className="screen phone">
              <div className="previewBoot" role="status" aria-live="polite">
                <Cover
                  design={design}
                  data={data}
                  thumb
                  priority
                  sizes="340px"
                />
                <span className="previewBootPill">Opening preview…</span>
              </div>
            </div>
          </div>
        }
      >
        <Device design={design} data={data} />
      </Suspense>
      {couple && <Family key={design.id} d={design} c={couple} />}
      <div className="demoChoices">
        <SaveDesign design={design} text />
        <Link className="link" href={"/start?design=" + design.slug}>
          Personalise this design <ArrowUpRight size={16} />
        </Link>
      </div>
    </Modal>
  );
}
