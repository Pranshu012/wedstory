# Two Keys on Cloth · `w10` version 1

Built from approved creative studio packet **`V006` `r1`** (`D014`, digest `cbf78a2ca8d9d660b1562eb20a266f34e9b61b72aa4bc0ddde29951f87a5984d`). All existing templates (`w1`–`w9`) were left untouched.

## Routes & defaults

- Catalogue detail: `/templates/two-keys-on-cloth/`
- Full guest preview: `/preview/two-keys-on-cloth/`
- Guided editor: `/create/two-keys-on-cloth/`
- Collection: **Illustrated Love Stories** and **Traditional Elegance** (tagged `Cinematic`, `Woodblock`, `Bilingual`)
- Tier: Signature (`₹1,499` provisional) · `featured: false` (homepage rotation unchanged)
- Languages: **English and Hindi** (`Noto Sans Devanagari` at `1.45` line height with zero letter-spacing)
- Palettes: **Indigo & Cream** (default) and **Madder & Khadi**

## Guest journey & interactions

1. **Cover (`0 ms` readable):** Sunlit handloom cotton cloth framed by indigo/madder woodblock borders, equal-rank partner names, day-stamp leaf mark, `Bodoni Moda` date numeral, and immediate **Events & maps** / **RSVP** routes alongside **Press into register**.
2. **Registration opening (`0–720 ms`):** Indigo key plate lowers (`6 px`) and offset madder proof hairlines snap aligned while names stay pinned stationary. `Skip`, `Events & maps`, and reduced motion jump straight to the aligned state.
3. **Date proof stamp:** Voluntary **Pull stamp** toggle highlights the printed `Bodoni Moda` date alongside the optional countdown; plain date is always visible.
4. **Two printing blocks:** Switch between partner notes and family lines (`Indigo` / `Madder`), enlarge the optional couple portrait, or collapse cleanly to initials when omitted.
5. **Day-register schedule:** Distinct carved geometric day-stamps cycle by unique celebration day (rail for 2–5 days, dropdown for 6+ days), highlighting active ceremony rows and keeping every address, time zone, **Get directions** link, and itinerary export visible.
6. **Story, proof-strip album & RSVP preview:** Swipe/button/keyboard gallery with lightbox modal and focus return; clearly marked demo-only RSVP supporting accept/decline and guest limit.
7. **Closing colophon:** Overhead teakwood block-printing table framing all unique ceremony day-stamps aligned side by side, plus optional guest assistance and **Back to cover**.

## Assets & provenance

All eight WebP assets in `public/art/register-*.webp` derive from original `V006` `r1` images generated with zero external references:
- `register-cloth.webp` (92 KB), `register-thumb.webp` (58 KB), `register-swatch.webp` (3 KB)
- `register-table.webp` (147 KB), `register-couple.webp` (117 KB)
- `register-stamp-a.webp` (12 KB), `register-stamp-b.webp` (14 KB), `register-stamp-c.webp` (10 KB) — transparent alpha WebP cutouts

Sample data in `lib/register.ts` is 100% fictional (`Devika Nair` & `Rohan Kulkarni`, Ahmedabad). Music uses the bundled original instrumental `public/audio/two-banks.mp3` with `preload="none"` and explicit Play/Pause only.

## Current limits

- Uses existing `WeddingContent` schema unchanged (zero migration required); `families`, `timeline`, `venue`, and `itinerary` toggles from the future target manifest remain roadmap items (`P1–P2`).
- RSVP is preview-only; no submissions leave the browser. Drafts live in IndexedDB on this device.
- Physical iOS/Android playback, multi-age uncoached testing, and commercial licence confirmation on generated imagery remain open before commercial release.
