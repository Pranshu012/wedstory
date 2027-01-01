import { catalogue, type Design } from "./catalogue";

// Editorial shelves are exclusive. Tags and facets still overlap, e.g. a
// destination wedding can be part of the Grand openings collection.
const shelves = [
  {
    key: "grand",
    name: "Grand openings",
    line: "Unlock the monsoon, lift a pearl or start a film.",
    cover: "w19",
    ids: ["w19", "w22", "w21", "w23", "w20"],
  },
  {
    key: "heritage",
    name: "Indian heritage",
    line: "Palace courtyards, sacred rituals and a moonlit baraat.",
    cover: "w15",
    ids: ["w15", "w13", "w14", "w16", "w7"],
  },
  {
    key: "escapes",
    name: "Scenic escapes",
    line: "From a Goan beach to the mountains of Kashmir.",
    cover: "w12",
    ids: ["w12", "w18", "w11", "w17"],
  },
  {
    key: "stories",
    name: "Love stories",
    line: "Hand-painted memories, embroidered silk and rooftop romance.",
    cover: "w9",
    ids: ["w9", "w8", "w10"],
  },
];
const byId = new Map(catalogue.map((d) => [d.id, d]));
const assigned = new Set(shelves.flatMap((group) => group.ids));
const unplaced = catalogue.filter((d) => !assigned.has(d.id));
export const edits = [
  ...shelves,
  ...(unplaced.length
    ? [
        {
          key: "more",
          name: "More to explore",
          line: "Discover the rest of the collection.",
          cover: unplaced[0].id,
          ids: unplaced.map((d) => d.id),
        },
      ]
    : []),
].flatMap(({ ids, cover, ...group }) => {
  const items = ids.flatMap((id) => byId.get(id) ?? []);
  if (!items.length) return [];
  const art = byId.get(cover) ?? items[0];
  return [{ ...group, items, art: art.listing?.image ?? art.thumbnail }];
});
export function editFor(key: string | null) {
  return edits.find((e) => e.key === key);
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
