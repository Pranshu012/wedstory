"use client";
import { publicPath } from "@/lib/assets";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play, Eye } from "lucide-react";
import Image from "./site-image";
import { type Design } from "@/lib/catalogue";
import { rupees } from "@/lib/brand";
import { Demo } from "./demo";

export function ProductCard({ design: d }: { design: Design }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="productCard">
      <div
        className={
          "display " +
          (d.renderer === "classic" ? "palace classic" : d.renderer)
        }
      >
        <Link href={"/templates/" + d.slug}>
          <span className="sr-only">View {d.name} details</span>
          <Image
            src={
              d.renderer === "windowSeat" ||
              d.renderer === "register" ||
              d.renderer === "rooftops" ||
              d.renderer === "river" ||
              d.renderer === "hours" ||
              d.renderer === "palace" ||
              d.renderer === "original" ||
              d.renderer === "classic"
                ? d.thumbnail
                : d.assets[0]
            }
            fill
            alt=""
            sizes="(max-width:740px) 90vw, (max-width:1000px) 44vw, 410px"
          />
          <div
            className="sampleNames"
            style={
              d.renderer === "original"
                ? {
                    backgroundImage:
                      "url(" + publicPath("/art/garden-seal.webp") + ")",
                  }
                : undefined
            }
          >
            {d.names[0]} <em>&amp;</em> {d.names[1]}
          </div>
        </Link>
        <button
          className="quickView"
          onClick={() => setOpen(true)}
          aria-label={"Quick view of " + d.name}
        >
          <Eye size={16} />
          Quick view
        </button>
      </div>
      <div className="cardTitle">
        <div>
          <p>
            {d.tags.includes("Cinematic") ? d.opening.name : d.collections[0]}
          </p>
          <h3>
            <Link href={"/templates/" + d.slug}>{d.name}</Link>
          </h3>
        </div>
        <span>{rupees(d.price)}</span>
      </div>
      <div className="cardActions">
        <Link href={"/preview/" + d.slug}>
          <Play size={14} />
          Live preview
        </Link>
        <Link href={"/start?design=" + d.slug}>
          Personalise <ArrowUpRight size={16} />
        </Link>
      </div>
      {open && <Demo design={d} close={() => setOpen(false)} />}
    </article>
  );
}
