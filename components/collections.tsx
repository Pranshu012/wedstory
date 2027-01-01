import { Price } from "./market";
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
          Choose your <i>collection</i>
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
              <div className="bfTilePrice">
                <Price compact id={group.items[0].id} /> · {group.items.length}{" "}
                designs
              </div>
            </div>
            <ArrowUpRight size={19} />
          </Link>
        ))}
        <Link className="lookTile art-custom" href="/custom">
          <Image
            src="/art/hands.webp"
            alt=""
            fill
            sizes="(max-width:640px) 46vw,23vw"
          />
          <div>
            <strong>Custom design</strong>
            <span>Exclusive · By quote</span>
          </div>
          <ArrowUpRight size={19} />
        </Link>
      </div>
    </section>
  );
}
