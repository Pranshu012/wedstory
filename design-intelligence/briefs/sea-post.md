# C03 · The Sea Post

**Third direction · Destination Weddings · Proposed**

*One shoreline, a note from every stop.*

For couples hosting visitors across unfamiliar coastal venues. Each dispatch pairs a hand-painted fragment of the coast with a readable address panel. A guest who remembers only the location can find the correct gathering. The scene evokes the coast without claiming to depict a venue.

## Sources and differentiation

[Reverie, R20](https://www.reveriepaperco.com/shop-all/p/watercolor-map) treats landmarks as personal cues. [Splendid Swan, R21](https://splendidswan.co.uk/products/wedding-map-invitation-set-design-only) distributes a suite across complementary pieces. [R16](https://www.awwwards.com/sites/wedding-to-sardinia) frames a place with type. [R31](https://www.vam.ac.uk/articles/peter-rabbit-the-tale-of-the-tale) connects correspondence to a portable story. Invent a new coastline and a location index. Exclude borrowed maps, passport pages, official seals, QR codes, live-route claims and literal replicas of venue art. The nearest existing product is The Editorial. This design remains useful without a lead portrait and makes every location an entry point.

## Appearance

|Role|Sea glass|Red earth|
|---|---|---|
|Ground and ink|#FBF4E7 and #183843|#FFF0DC and #482B29|
|Action with ground-coloured label|#19666E|#813A2E|
|Index and ornament|#9C422C and #E2BE78|#315F5A and #C59156|

Cormorant Garamond 500 italic for a two-word salutation or a large place label, roman 600 for names at 42/48 px on phone and 66/70 px on desktop. Use Manrope 16/25 px for venue, address and buttons. Use Noto Sans Devanagari at 1.4 line height, without synthetic italic. Use script only as a hand-drawn turn of a line, never for logistics.

## Proposed art inventory

- **sea-cover** — 960 × 2048. A low hand-painted headland beneath 55% open sky. Stretch only the plain paper area around names. ≤155 KB.
- **sea-horizon** — 1800 × 540. A continuous watercolour strip with distinct cove, open water and headland crops. Keep shoreline alignment at the same relative height. ≤105 KB.
- **sea-wash and sea-grain** — independent transparent wash and 512 px repeating fibre, ≤38 KB combined.
- **sea-edge** — small authored perforation mask, an abstract wave mark and three scene dividers, ≤12 KB. No authentic official postmark.
- **Product studies** — 1200 × 1000 cove crop with live name region, 96 px swatch and 1200 × 630 horizon composition. Prepare separate wide and phone images for the product page after rendering.

**Production prompt.** Paint a fictional coastal headland in flat afternoon light on warm rag paper. A thin turquoise horizon crosses the lower third. Use dry sienna rock, translucent wash blooms and a single crooked wind-bent tree. Leave breathing room above the skyline. Paint separate transparent wash and edge layers without letterforms, flags, coordinates, real landmarks or cartographic instructions. All visual assets are pending.

## Guest journey

1. **Landing.** On a 390 px phone, show the names, full wedding date, optional one-line location derived only from entered venue text, and Open invitation. Provide an equally accessible Find a venue route. Avoid guessing a city from a comma-separated address.
2. **Opening.** In 0–280 ms a thin translucent edge travels 12 px. By 760 ms the two paper fragments share a horizon. Reading text remains stationary. Skip, keyboard and reduced motion go straight to the composite. A broken image leaves solid paper.
3. **Welcome.** A greeting, optional blessing, parents or hosts if supplied, then the invitation message. Display an optional midnight countdown as a line under the date, never as a travel deadline.
4. **Where to meet.** For multiple places, show a typographic index with all venues and associated dates. Group only identical trimmed venue and address pairs. If supplied map links disagree, retain separate entries. A repeated venue exposes each related event with its own time and link. Distinguish identically named places by street text. Leave out the index for a single venue.
5. **Dispatches.** All events remain in editor order with their own date, zone, time, venue, full address and directions. Selecting a venue entry scrolls to the source row and puts focus on its heading. A local line highlights for 180 ms. A return link restores the index position. No back-face flip or drag required.
6. **Notes from us.** Optional story appears as an open letter, followed by ordered snapshots. A portrait sits centred without cropping faces. With no photos the letter ends with an ink wave. When story and photos are absent omit the section.
7. **Last post.** Clearly marked RSVP demo, optional text contact, thank-you signed with both names. Back to venues and Back to cover remain usable. No simulated sent mail.

At 360–430 px stack art and address. Cap decorative strips around 96 px. At 768 px keep a single column if the device reader is narrow. On wide desktop readers a single open postcard has landscape on the left and dates and addresses on the right, divided by a printed rule. Alternate the landscape crop without reversing DOM order. A letter can expand indefinitely. Menus must wrap instead of overflowing.

## Fixture and engineering

Fictional example — Mira Roy and Noor Joseph. 18 March 2029 at 17:30 welcome at Tide House, 19 March at 10:00 ceremony at Lantern Terrace, then at 19:00 dinner back at Tide House. Use two obviously fictional addresses and no sample guest contact. Check two venues with the same name but different addresses, long bilingual descriptions, a custom ritual, a single host and an entirely photo-free version. Avoid assumptions about faith or wedding rituals based on names.

Use the shared events array, map fallback and time zone. Build an ephemeral location index from current entries, keep links valid after reorder and make the last venue target compatible with Tour. No new schema or geolocation needed. Each day and place name is customer-editable through events. Retain language checks and copy persistence. Accommodation, transfers, itineraries to download, guest message delivery and public links are outside this concept’s initial scope.

**Build sequence after approval.** Prove index grouping and keyboard focus with text first. Test a guest who knows the venue but forgot the time. Prototype the art on two cards and inspect the join at phone and wide sizes. Then implement the renderer and check route links, name wrapping, 15 events, both palettes, no gallery, slow images, reduced motion, editor and Pages. Ask whether the painting was mistaken for directions. If so, move the wash away from addresses.

**Proposed budget.** ≤320 KB initial illustration payload, ≤12 KB extra compressed code. Avoid map embeds, third-party requests and autoplay. Aim for a reachable venue action by 2.5 s on a documented mobile profile. Lazy load photos. Verify all six review widths and a short mobile viewport.

**Merchandising.** Pair a panoramic postcard with a real repeat-venue example. Lead with “One place to find every stop.” Consider Signature after artwork and usability review. Specify that coastal artwork is illustrative and custom venue painting is not included.
