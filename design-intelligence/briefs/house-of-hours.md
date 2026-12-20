# C01 · The House of Hours

**First flagship recommendation · Owner approved development · [Local review](../../docs/house-review.md) · Illustrated Love Stories**

*The sun moves across the courtyard. Your guests know where to be.*

For families with a programme of two or more days, particularly when a photo shoot has yet to happen. Offer a wedding website that feels like reaching a familiar house. The distinctive feature is a painting that also serves as orientation. The family gets a keepsake, the returning guest gets a direct path to the right ceremony. A single event must work with equal grace.

## Art direction

A shaded stair climbs along one side of a modest courtyard. A woven chair and an unoccupied swing set its scale. By evening the chairs have turned towards each other and small lamps burn in the recesses. The hero is the changing patch of light on lime plaster. No grand entrance, carved palace doors, royal couple, monogram seal or literal clock face.

[R24](https://www.metmuseum.org/art/collection/search/825711) suggests rendering several moments in one setting. [R33](https://www.basedesign.com/projects/dior?now=true) separates spatial exploration from a practical guide. [R01](../first-party.md) shows why the ceremony itself needs a direct route. Borrow those principles. Invent the floor plan, objects and time behaviour. The nearest Vowra design is Royal Affair. Its doors reveal the letter. Here the guest controls daylight throughout the agenda. If the prototype reads as a palace skin in a mid-page comparison, redraw the set.

## Tokens and graphic construction

|Role|Sunlit|Evening|
|---|---|---|
|Paper / ink|#FFF6E4 / #302439|#241F36 / #FFF4DC|
|Action / button text|#245652 / #FFF6E4|#F6DEAA / #241F36|
|Time / ornament|#934535 / #D5A958|#F0CB96 / #987450|

The artwork changes with the selected event. The guest’s chosen text palette stays stable. Set names in Cormorant Garamond 600, 44/48 px at 390 px, 68/72 px in a wide reader. Allow two lines per partner and additional lines as necessary. Noto Sans Devanagari at 1.4 line height for Indic text. Manrope at 16/25 px for logistics and 18/26 px tabular times. No painted text.

**Original production targets.** See the [actual files and prompts](../../docs/house-artwork.md). Use one locked viewpoint. Work at double resolution. Export independent WebP or lightweight authored masks and retain a provenance ledger. Filenames below are working labels.

|Asset|Construction and framing|Delivery target|
|---|---|---|
|house-cover|960 × 2048. Place the chair and stair in the lower 52%. A blank upper wall is the safe area. Extend the wall as CSS for long names.|≤170 KB|
|house-court|1600 × 1100. Empty open centre, stair left, shaded recess right. Crop to a low panoramic detail on mobile.|≤155 KB|
|house-light and house-shadow|Same registration as court. Transparent quadrilateral masks with feathering only at their outer edge. Morning, noon, late and night placements defined by transforms.|≤32 KB together|
|house-evening|Registered transparent warm windows and lamps. Use no flicker.|≤48 KB, deferred|
|house-chair, house-mark|Small independent ink silhouettes, no people or symbols. One repeated at close.|≤15 KB|
|Product crops|Landscape 1200 × 1000 for the chair and shadow, 96 px swatch, 1200 × 630 sharing study. Retain a clean date area.|Separate from guest payload|

**Generation handoff.** Paint an original Indian domestic courtyard from a slightly raised, fixed viewpoint. Use chalky pale plaster, terracotta steps, hand-brushed teal shutters and a woven chair in warm reflected light. Keep the central floor unoccupied and the upper wall restful. Use opaque gouache edges and faint mineral texture. No signage, text, people, memorial symbols, landmarks, frame or cast sunlight. Draw each moving light shape separately against this same floor geometry. Reject mismatched vanishing points and generic royal arches.

## First minute and return visit

|Moment|390 px phone|Desktop or wide reader|
|---|---|---|
|Rest|Names, full date, sunlit chair. Open invitation and View events are accessible immediately.|Narrow name block beside a larger slice of the courtyard.|
|0–240 ms after Open|A thin light strip enters from the stair. Skip remains available.|Same gesture at the same speed.|
|240–850 ms|The strip widens. The chair casts its shadow and the invitation resolves to readable text. Move focus to the welcome.|The courtyard takes the left 45%. A reading column opens on the right.|
|After opening|Optional invocation, welcome, date and a compact summary. A day link jumps to events without scrolling the whole story.|The scene can remain sticky within the programme. The document has one scroll owner.|
|Event choice|Select a date, then a time. A low strip of courtyard light changes in 180 ms. The full row remains visible with its map link.|The left scene changes with the same selected row. No horizontal scroll.|
|Return or reduced motion|View events opens the reader directly at the current selection or first event. Skip motion entirely on request.|Same links, keyboard order and static states.|

At 360 px, favour a 112–140 px landscape strip and a single-column list. Never pin a scene taller than a third of the reader. Use about 20 px side margins. At 768 px, switch only when both columns fit the actual reader. On a short landscape phone drop sticky art. Do not store viewing history or guess which event the guest should attend.

## The complete invitation

1. **Threshold.** Use the chosen names, date and shared welcome. Render a supplied blessing respectfully before the message. Family lines can be joint or separate and may disappear. No stock religious imagery.
2. **Invitation.** The short letter opens into the day count. If enabled, put a quiet countdown next to the date, labelled as days until the wedding date. Reuse the local midnight calculation. The date remains readable when the counter ends.
3. **Programme.** Build from the same events as the editor. Distinct dates become jump links, with no day tabs for one date. Preserve manual order, including non-contiguous dates. Render all rows in the document. Each row shows date, time and zone, event title, venue, address and Get directions. Use an explicit time-selection button with a spoken selected state. A guest can use directions without selecting a light state.
4. **Light rule.** Use the authored local start time, never server or device time. Before 06:00 or from 19:00 use night, 06:00–10:59 morning, 11:00–15:59 noon, 16:00–18:59 late. These are aesthetic cues, never a solar prediction. Two events in one band share light but retain distinct text selection. Invalid in-progress edits leave a neutral scene. The building is illustrative and is never identified as a venue.
5. **People.** Optional story occupies a quiet white wall after the agenda. Pair uploads in order as two framed recesses. Keep tall images intact. One image stands alone. Omit the whole row with no uploads.
6. **Reply and return.** Use the existing demo response and optional contact line. Repeat names beneath a single lit recess. Include Back to events and Back to cover. Final state works without gallery, contact or RSVP.

## Data and build plan

Fictional fixture — Ira Sen and Neel Rao. Asia/Kolkata. 14 November 2028 at 10:00, garden brunch at Paper Court. At 18:00, music at Lantern Hall. On 15 November at 11:30, ceremony at Paper Court, followed by dinner at 20:00 at Lantern Hall. Use clearly fictional addresses in fixtures. No actual customer or venue media. Include a second one-event fixture and Hindi names.

Use WeddingContent names, family, message, blessing, date, timezone, events, story, gallery, enabled flags, palette, RSVP settings and contact. No new required data. Add a renderer-specific light state and a scoped fast-entry action through the shared viewer. The action must open the existing reader and retain Tour targets, skip, restart and back. Reuse the schedule’s map behaviour. If day links or the scene fail, the entire schedule remains available. Exclude audio, automatic travel routing, collected replies, PDF and public sharing.

**Prototype decision.** After approval, first test an unillustrated agenda and the four light studies against a static version. Ask first-time guests to identify the date, then returning guests to get the second venue in at most two actions from the cover. Measure whether the selection helps, and whether guests mistake the house for a venue. If the view is confusing, retain the direct list and move the painting out of the navigation path. Then commission final layers, integrate the draft, test and review.

**Proposed budget.** ≤390 KB initial template art, ≤15 KB incremental compressed client code excluding shared viewer, no mandatory video. Defer the gallery. Aim for visible usable names and date within 2.5 s under a documented mobile profile. Measure exported files and a rendered run. Test all six widths, long bilingual names, 15 entries, midnight, identical times, manual reordering, no optional content, image failures, full keyboard operation, reduced motion, mixed photos, saved copies and subpath export.

**Merchandising.** Lead with a split still of the same chair at two hours. Second frame shows the venue action. Suggested line — “One courtyard, from the first welcome to the last light.” Consider the existing Signature tier only after scope review. No new public offer or price is approved.
