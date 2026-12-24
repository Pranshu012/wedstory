# Palace Garden Original

The catalogue entry `w7` uses the supplied groom-side invitation. The guest page retains the original document scroll, typography, animation timings, fixed controls, scratch canvas, event illustrations, gallery, PDF and footer. It runs in a same-origin frame to keep the original stylesheet and browser scroll separate from the Vowra editor. Classic and the guided edition retain their existing IDs.

## Run and edit

- `npm run dev` and `npm run build` run the guest build first. Re-run `npm run build:original` after editing guest source in a running dev session and reload the preview.
- Use `/folio/guest.html` for the standalone sample or `/folio/guest.html?view=rsvp` to open the reply card directly. Use `/templates/palace-garden-original`, `/preview/palace-garden-original` and `/create/palace-garden-original` for Vowra. The build generates the ignored folder `public/folio`. The guest page uses relative asset paths under the GitHub Pages base path.
- Sample wedding details live in `lib/original.ts` at the repository root. The adapter in `original/snapshot.ts` maps WeddingContent into the guest layout, including the five sample ceremony descriptions and family note. The groom appears first. The two portrait arches use the left and right sides of one image. Removing it uses initials. The album uses the platform’s six-photo limit.
- Use a separate line for each contact with name, relationship and number separated by vertical bars. Demo phone numbers have only zeroes. Demo social and contact links display an explanation. Draft sharing uses invitation text and never includes an IndexedDB ID. A published guest delivery service is outside this demo.
- The sample venue is fictional. Only the public sample landmark loads in the map frame. Custom venues link out on request. Background music waits for a guest gesture. The optional RSVP card follows the venue and precedes guest assistance. A shortcut beneath the countdown opens it. The reply deadline and party size limit come from the editor. Guests can preview, edit and copy a reply to share themselves. Names, notes and decisions remain in memory for the current page only. The demo has no reply collection service.

## Source and privacy

The decorative palace, curtains, parchment, Jain emblem, divider and mandala are from the supplied invitation. The monogram is generated from the entered names. The fictional album and instrumental track are from the existing Vowra demo library. Fontsource supplies local fonts and license files. No original couple photos, contact records, social profile, audio files, service credentials or publishing modules are needed. Keep generated output, drafts and private media out of version control.
