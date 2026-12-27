"use client";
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
      <div className="display listingArt">
        <Link
          href={"/templates/" + d.slug}
          aria-label={"View " + d.name + " details"}
        >
          <Image
            src={d.listing?.image ?? d.thumbnail}
            fill
            alt={d.listing?.alt ?? ""}
            sizes="(max-width:740px) 92vw, (max-width:1100px) 46vw, 400px"
          />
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
          <p>{d.listing?.caption ?? d.collections[0]}</p>
          <h3>
            <Link href={"/templates/" + d.slug}>{d.name}</Link>
          </h3>
        </div>
        <span>
          <small>Planned price</small>
          {rupees(d.price)}
        </span>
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
