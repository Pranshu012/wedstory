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
    <Modal label="Live invitation demo" close={close} style="demoModal">
      <div className="demoHead">
        <h2>{design.name}</h2>
        <p>Sample wedding · Try the invitation</p>
      </div>
      <Device design={design} data={sample(design)} />
      <Link className="link" href={"/start?design=" + design.slug}>
        Personalise this design <ArrowUpRight size={16} />
      </Link>
    </Modal>
  );
}
