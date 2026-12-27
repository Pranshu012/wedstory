import { ArrowLeftRight } from "lucide-react";
export function PreviewMode({
  full,
  change,
}: {
  full: boolean;
  change: (full: boolean) => void;
}) {
  return (
    <div className="previewMode">
      <span role="status">
        {full ? "Includes sample details" : "Only your details"}
      </span>
      <button type="button" onClick={() => change(!full)}>
        <ArrowLeftRight size={14} aria-hidden />
        {full ? "My details only" : "Full preview"}
      </button>
    </div>
  );
}
