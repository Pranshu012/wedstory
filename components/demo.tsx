"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { sample, type Design } from "@/lib/catalogue";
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

export function Demo({ design, close }: { design: Design; close: () => void }) {
  return (
    <Modal
      label="Live invitation demo"
      close={close}
      style="demoModal sampleDemo"
    >
      <div className="demoHead">
        <h2>{design.name}</h2>
        <p>Sample wedding · Try the invitation</p>
        <Link className="expandSample" href={"/preview/" + design.slug}>
          Open full screen <ArrowUpRight size={16} />
        </Link>
      </div>
      <Device design={design} data={sample(design)} />
      <Link className="link" href={"/start?design=" + design.slug}>
        Personalise this design <ArrowUpRight size={16} />
      </Link>
    </Modal>
  );
}
