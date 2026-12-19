import Link from "next/link";
import Image from "@/components/site-image";
import { ArrowUpRight, MoveRight, Play } from "lucide-react";
import { type Design, collections, sample } from "@/lib/catalogue";
import { rupees } from "@/lib/brand";
import { Cover } from "./invitation/covers";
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
      {collections.slice(0, home ? 4 : 6).map(([name, asset, description]) => (
        <Link
          href={"/templates?collection=" + encodeURIComponent(name)}
          key={asset}
        >
          <div className="tile">
            <Image
              src={"/art/" + asset + ".webp"}
              alt=""
              fill
              sizes="(max-width: 600px) 50vw, 360px"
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
      {items.map((d) => (
        <article key={d.id}>
          <Link
            href={"/templates/" + d.slug}
            className={"display " + d.renderer}
          >
            <span className="sr-only">View {d.name} details</span>
            <div className="sample">
              <Cover design={d} data={sample(d)} />
            </div>
          </Link>
          <div className="cardTitle">
            <div>
              <p>{d.collections[0]}</p>
              <h3>
                <Link href={"/templates/" + d.slug}>{d.name}</Link>
              </h3>
            </div>
            <span>{rupees(d.price)}</span>
          </div>
          <div className="cardActions">
            <Link href={"/preview/" + d.slug}>
              <Play size={14} /> Live preview
            </Link>
            <Link href={"/create/" + d.slug}>
              Personalise <ArrowUpRight size={15} />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
