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
        </button>
      ))}
    </div>
  );
}
