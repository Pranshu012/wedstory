# Two Keys on Cloth · `w10` version 1

Built from approved creative studio packet **`V006` `r1`** (`D014`, digest `cbf78a2ca8d9d660b1562eb20a266f34e9b61b72aa4bc0ddde29951f87a5984d`). The owner requested a visual and usability revision of the implementation. The new crane artwork is a studio proposal pending owner review. The design ID and draft version remain unchanged.

## Routes & defaults

- Catalogue detail: `/templates/two-keys-on-cloth/`
- Full guest preview: `/preview/two-keys-on-cloth/`
- New invitation via the homepage and cinematic catalogue — `/start/?design=two-keys-on-cloth`
- Guided editor: `/create/two-keys-on-cloth/`
- Collection: **Illustrated Love Stories** and **Traditional Elegance** (tagged `Cinematic`, `Woodblock`, `Bilingual`)
- Tier: Signature (`₹1,499` provisional) · `featured: false` (homepage rotation unchanged)
- Languages: **English and Hindi** (`Noto Sans Devanagari` at `1.45` line height with zero letter-spacing)
- Palettes: **Indigo & Cream** (default) and **Madder & Khadi**

## Guest journey & interactions

1. The illustrated cover pairs two cranes on cotton. The names and wedding date are live text. The desktop view places the sheet beside a personal note on a printer’s table. Guests can scroll immediately or go straight to maps and RSVP.
2. Open invitation aligns the ink at the centre seam over 720 ms and advances to the invitation in one action. Skip and reduced motion bypass the alignment. No audio starts automatically.
3. Stamp the date reveals a downloadable all-day calendar reminder. This is the wedding date only. Exact ceremony times and maps are in the schedule and itinerary. Countdown is optional.
4. Switch between personal notes and family lines, then enlarge the portrait. Initials take its place if only notes are present. Without either, navigation goes directly to the celebrations.
5. Select a printed day mark or use the list for six or more dates. All times, addresses and map actions remain visible. Print, save or share the itinerary through the shared guest controls.
6. Print the couple’s initials on the worktable, browse the photo album and preview an RSVP. These optional chapters follow the host settings. The reply stays in memory.
7. The closing print brings the cranes back alongside the couple’s names and one stamp per day, with guest help when supplied.

## Assets and music

The new `register-cranes.webp` is a 1024 × 1536 original generated textile illustration (583 KiB). It supplies the catalogue, invitation and closing art. The eight earlier assets are retained.
- `register-cloth.webp`, `register-thumb.webp`, `register-swatch.webp`
- `register-table.webp`, `register-couple.webp`
- `register-stamp-a.webp`, `register-stamp-b.webp`, `register-stamp-c.webp`

The fictional sample in `lib/register.ts` connects the original prints to Devika and Rohan’s story. The shared Score player supports the project’s Two Banks track, local MP3, trim, volume and silence. Settings reuse the existing optional `rooftops` audio fields so switching compatible templates retains the selected track. The stage reads no uploaded audio when silence is selected. The bilingual setting changes interface text and dates. The couple supplies their own translated prose.

## Current limits

- Uses existing `WeddingContent` schema unchanged (zero migration required); `families`, `timeline`, `venue`, and `itinerary` toggles from the future target manifest remain roadmap items (`P1–P2`).
- RSVP is preview-only; no submissions leave the browser. Drafts live in IndexedDB on this device.
- Physical iOS/Android playback, multi-age uncoached testing, and commercial licence confirmation on generated imagery remain open before commercial release.
