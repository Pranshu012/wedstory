import type { Design } from "./catalogue";
import type { Draft } from "./drafts";

// Resolve display settings without merging demonstration wedding content into the project.
export function personalisedView(draft: Draft, design: Design) {
  const fallback = !design.languages.includes(draft.data.language);
  const data = {
    ...draft.data,
    language: fallback ? design.languages[0] : draft.data.language,
    palette: design.palettes[draft.data.palette] ? draft.data.palette : 0,
  };
  return { data, fallback };
}
export function comparePath(id: string, slug?: string) {
  return (
    "/compare?draft=" +
    encodeURIComponent(id) +
    (slug ? "&view=" + encodeURIComponent(slug) : "")
  );
}
