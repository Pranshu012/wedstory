"use client";
import { useMemo, useSyncExternalStore } from "react";
import { count } from "./market";
import { Heart } from "lucide-react";
import Link from "next/link";
import { catalogue, type Design } from "@/lib/catalogue";

const key = "vowra.favourites.v1";
let temporary: string | undefined;
function read() {
  if (temporary !== undefined) return temporary;
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(key, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(key, refresh);
  };
}
const empty = () => "";
function resolve(raw: string) {
  const ids = new Set(raw.split(","));
  return catalogue.filter((d) => ids.has(d.id));
}
export function useFavourites() {
  const value = useSyncExternalStore(subscribe, read, empty);
  return useMemo(() => resolve(value), [value]);
}
function toggle(id: string) {
  const list = new Set(resolve(read()).map((d) => d.id));
  if (list.has(id)) list.delete(id);
  else list.add(id);
  const value = [...list].join(",");
  try {
    localStorage.setItem(key, value);
    temporary = undefined;
  } catch {
    temporary = value;
  }
  window.dispatchEvent(new Event(key));
}
export function SaveDesign({
  design,
  text = false,
}: {
  design: Design;
  text?: boolean;
}) {
  const saved = useFavourites().some((d) => d.id === design.id);
  return (
    <button
      type="button"
      className={"saveDesign" + (text ? " saveText" : "")}
      aria-pressed={saved}
      aria-label={(saved ? "Saved " : "Save ") + design.name}
      title={saved ? "Remove from favourites" : "Save to favourites"}
      onClick={() => {
        if (!saved) count("Saved", design.slug);
        toggle(design.id);
      }}
    >
      <Heart
        size={19}
        strokeWidth={1.8}
        fill={saved ? "currentColor" : "none"}
        aria-hidden
      />
      {text && (saved ? "Saved" : "Save")}
    </button>
  );
}
export function SavedLink() {
  const n = useFavourites().length;
  return (
    <Link
      prefetch={false}
      className="savedLink"
      href="/templates?edit=saved"
      aria-label={"Saved invitations (" + n + ")"}
    >
      <Heart size={19} fill={n ? "currentColor" : "none"} />
      {n > 0 && <b>{n}</b>}
    </Link>
  );
}
