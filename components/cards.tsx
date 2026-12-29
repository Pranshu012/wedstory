import Link from "next/link";
import Image from "@/components/site-image";
import { ArrowUpRight, MoveRight } from "lucide-react";
import { type Design, activeCollections } from "@/lib/catalogue";
import { thumbPath } from "@/lib/thumbs";
import { ProductCard } from "./product-card";
export function Heading({
  title,
  link,
  action,
}: {
  title: string;
  link?: string;
  action?: string;
}) {
  return (
    <div className="sectionHeading">
      <h2>{title}</h2>
      {link && (
        <Link className="link" href={link}>
          {action} <MoveRight size={20} />
        </Link>
      )}
    </div>
  );
}
export function Collections({ home = false }: { home?: boolean }) {
  return (
    <div className={"collections " + (home ? "curated" : "")}>
      {activeCollections
        .slice(0, home ? 3 : undefined)
        .map(([name, asset, description]) => (
          <Link
            href={"/templates?collection=" + encodeURIComponent(name)}
            key={asset}
          >
            <div className="tile">
              <Image
                src={thumbPath("/art/" + asset + ".webp")}
                alt=""
                fill
                decoding="async"
                sizes="(max-width: 740px) 90vw, 40vw"
              />
            </div>
            <div className="collectionName">
              <h3>{name}</h3>
              <ArrowUpRight size={20} />
            </div>
            {!home && <p>{description}</p>}
          </Link>
        ))}
    </div>
  );
}
export function Cards({ items }: { items: Design[] }) {
  return (
    <div className="cards">
      {items.map((design) => (
        <ProductCard key={design.id} design={design} />
      ))}
    </div>
  );
}
