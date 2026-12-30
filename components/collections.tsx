import Link from "next/link";
import { ArrowUpRight, MoveRight } from "lucide-react";
import { catalogue } from "@/lib/catalogue";
import { edits } from "@/lib/showroom";
import { thumbPath } from "@/lib/thumbs";
import Image from "./site-image";
export function Collections() {
  return (
    <section
      className="edits wrap"
      id="collections"
      aria-labelledby="editsHeading"
    >
      <div className="editHead">
        <h2 id="editsHeading">
          Find your <i>style</i>
        </h2>
        <Link prefetch={false} className="link" href="/templates">
          View all {catalogue.length}
          <MoveRight size={19} />
        </Link>
      </div>
      <div className="editGrid">
        {edits.map((group) => (
          <Link
            prefetch={false}
            key={group.key}
            href={"/templates?edit=" + group.key}
            className={"lookTile art-" + group.key}
          >
            <Image
              src={thumbPath(group.art)}
              alt=""
              fill
              sizes="(max-width: 640px) 46vw, 23vw"
            />
            <div>
              <strong>{group.name}</strong>
              <span>{group.items.length} designs</span>
            </div>
            <ArrowUpRight size={19} />
          </Link>
        ))}
      </div>
    </section>
  );
}
