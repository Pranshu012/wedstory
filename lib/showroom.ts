import { catalogue, type Design } from "./catalogue";

import { packages, bandFor } from "./brand";
const priority = [
  "w24",
  "w25",
  "w26",
  "w27",
  "w28",
  "w7",
  "w12",
  "w10",
  "w17",
  "w15",
  "w9",
  "w18",
  "w11",
  "w8",
  "w14",
  "w16",
  "w13",
  "w19",
  "w22",
  "w21",
  "w23",
  "w20",
];
export const edits = packages.map((p) => {
  const items = catalogue
    .filter((d) => bandFor(d.id) === p.name)
    .sort((a, b) => priority.indexOf(a.id) - priority.indexOf(b.id));
  const cover = items.find((d) => d.id === p.cover) ?? items[0];
  return {
    name: p.name,
    key: p.name.toLowerCase(),
    line: p.description,
    items,
    art: cover.listing?.image ?? cover.thumbnail,
  };
});
export function editFor(key: string | null) {
  const old: Record<string, string> = {
    grand: "cinematic",
    heritage: "signature",
    stories: "signature",
    escapes: "essential",
  };
  return edits.find((e) => e.key === ((key && old[key]) || key));
}
export function relatedTo(design: Design) {
  const group = edits.find((e) => e.items.some((d) => d.id === design.id));
  const others = catalogue.filter((d) => d.id !== design.id);
  const score = (d: Design) =>
    (group?.items.includes(d) ? 10 : 0) +
    d.tags.filter((t) => design.tags.includes(t)).length +
    d.collections.filter((c) => design.collections.includes(c)).length;
  return others.sort((a, b) => score(b) - score(a)).slice(0, 3);
}
// Give each collection a turn before showing a second design from any one.
export const highlights = Array.from(
  { length: Math.max(0, ...edits.map((e) => e.items.length)) },
  (_, i) => edits.flatMap((e) => e.items[i] ?? []),
).flat();
