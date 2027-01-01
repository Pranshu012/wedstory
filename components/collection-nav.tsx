import Link from "next/link";
import { Price } from "./market";
import { Heart } from "lucide-react";
import { edits } from "@/lib/showroom";
export function CollectionNav({
  current,
  choose,
  count,
}: {
  current: string;
  choose: (key: string) => void;
  count: number;
}) {
  return (
    <div className="editNav" role="group" aria-label="Invitation collections">
      {[
        { key: "", name: "All designs" },
        ...edits,
        { key: "saved", name: "Saved " + count },
      ].map(({ key, name }) => (
        <button
          type="button"
          key={key}
          aria-pressed={current === key}
          onClick={() => choose(key)}
        >
          {key === "saved" && (
            <Heart size={15} fill={count ? "currentColor" : "none"} />
          )}
          {name}
          {edits.map((e) =>
            e.key === key ? (
              <Price key={key} compact id={e.items[0].id} />
            ) : null,
          )}
        </button>
      ))}
      <Link className="link bfCustomTab" href="/custom">
        Custom design
      </Link>
    </div>
  );
}
