# Add a wedding website design

## Before registering a new design

Read the [product brief](product/README.md) and [capability contract](product/contract.md). Prepare a [target manifest](product/manifest.schema.json) and describe the composition with optional chapters absent, music off and generated art declined. Use the [creative studio](../.agents/skills/vowra-creative-studio/SKILL.md) and its visual approval sequence. Treat any capability beyond the tested engine as a dependency. Do not claim it on a live listing. The following registration steps describe today's legacy catalogue. The manifest proposal is not yet implemented.

## Register

1. Put the approved WebP files in `public/art` with lowercase letters and hyphens in the names. Add provenance and replacement notes to the artwork inventory. The illustrated covers are tall, approximately 1 to 2.1. The editorial renderer uses a portrait photograph. Reserve the appropriate negative space for names.
2. Copy a compatible record inside the validated array in `lib/catalogue.ts`. Spread `shared` first and set `status` to `"draft"` after it. Choose a unique stable ID, slug, version 1, name, two fictional sample names, description, product type, at least one existing collection and tag, style tradition, medium, price in rupees, thumbnail, preview assets and featured flag. Prices normally reference `packages`.
3. Select two palettes with ink, paper and accent, supported languages, optional sections, customisation labels and an opening name and duration in seconds. The first language is the default. Type checks and Zod validate the record. Match the enabled controls to the renderer.
4. Reuse an existing renderer for a new artwork edition. The `royal` layout needs an illustrated cover and a wide landscape in that order. The `bloom` layout needs floral art. The `editorial` layout needs a photograph and supports a replacement portrait. The homepage, catalogue, editor and static route lists read the registry automatically.

## Add a collection or product

1. Add a tuple to `collections` in `lib/catalogue.ts` with its public name, art filename without the extension, and a short description. Put the matching WebP in `public/art`. Use a unique name and artwork key. Assign the exact name to a design’s `collections` array.
2. Choose one primary group for the invitation ID in `lib/showroom.ts`. Pick the reason a shopper would choose it, such as the opening interaction, setting, tradition or story. Other attributes remain searchable across groups. Unassigned designs appear in More to explore. Give them a permanent place before launch.
3. The home tiles, Explore menu, gallery and personalised comparison use the same groups. Keep group keys stable for shared links. Choose a group cover with a clear subject at phone size. The reel takes one design from each group in turn. The home sample uses the first featured design with a grand opening and a scenic escape alongside it.
4. Tags, language, opening, tradition, medium and collection choices come from visible records. Add an optional `shortcuts` tuple with the visible label, filter key and exact filter value. It appears only when that value is available. Exercise the new design via a shared filter URL, keyboard and mobile drawer.
5. Additional product types in the schema reserve names only. Keep a new type in draft until its renderer, pricing, supported content, editor and routes are implemented. Add its navigation only when a working product is published. Never repurpose an existing ID or assume a different type can read an existing wedding draft.

## Design an independent layout

For a new art direction, extend the renderer enum in `templateSchema`. Register the same key in the `covers` map in `components/invitation/covers.tsx` and the `interiors` map in `components/invitation/inside.tsx`. Compose the typed InviteProps with the shared letter, ceremonies, story and gallery. Keep business logic, RSVP and closing behaviour in the shared components. Add scoped styles in `app/invitation.css`. Use container units so the layout works in cards, the editor and full screen.

Add any new opening choreography to the viewer’s opening branch. Respect the configured duration, skip button, completion callback and reduced-motion path. Test long names, Hindi when supported, missing optional sections, late photos, different time zones and the smallest supported viewport.

## Preview a draft locally

For a record whose slug is `garden-party`, stop the existing development server and run the following command.

```sh
NEXT_PUBLIC_PREVIEW_TEMPLATE=garden-party npm run dev
```

Visit `/templates/garden-party`, `/preview/garden-party` and `/create/garden-party`. The development override selects a draft by slug and is ignored by production builds. This switch provides no confidentiality. Commit only assets and metadata suitable for public delivery.

## Release to the local catalogue

Set the record status to `"published"`. Restart without the development override. Check its collection links, related designs, language, palette and price. Test the listing, heart, saved shortlist and personalised preview on a phone. Check the design appears once in the full gallery and reel. Run every check in the README and inspect screenshots. Replace or extend fixture assertions when changing the sample catalogue. Archiving removes the public listing. Plan draft migration before changing an ID, slug, version or renderer.

Catalogue publication only controls which sample designs appear in the application. It does not create a public wedding invitation, deploy the application or push to GitHub.

## The House of Hours

The local catalogue includes w4 version 1 at `/templates/the-house-of-hours`. Keep the homepage rotation unchanged. The `hours` renderer draws the same courtyard throughout, with a small cover for dashboard and switching contexts. For the full guest journey use `/preview/the-house-of-hours` and enter the programme straight from the cover. Edit the demo at `/create/the-house-of-hours`. The light follows the entered start time even if several events share a date or venue.

Review the [quality record](house-review.md) and [artwork](house-artwork.md) before publishing a build. The listing will be included by a future deployment. The public site has not been updated as part of the local studio handoff.

## Palace Garden Classic

The catalogue entry `w6` version 1 lives at `/templates/palace-garden-classic`. Open `/preview/palace-garden-classic` for the invitation or `/create/palace-garden-classic` for the editor. The guided Palace Garden design keeps its original ID, renderer and drafts.

The Classic renderer adapts the supplied palace courtyard, arched portraits, family panels, illustrated itinerary, photo deck and venue panel in `components/invitation/classic`. It shares the Palace Garden curtain opening, date reveal, navigation, guest assistance, music, itinerary tools and Vowra RSVP preview. All event directions open on request. Guest replies are simulated.

- Edit fictional sample data in `lib/classic.ts`. The sample venues are invented and map links point to nearby public landmarks in Udaipur. Replace them for a real invitation.
- The first partner is labelled as the bride and the second as the groom. The two portrait arches crop one landscape photo, with the first partner on the right. Using initials removes this portrait. The photo album is managed separately.
- The interface uses English labels. Choose a Jain, Hindu or custom blessing, or turn the blessing off. The venue panel uses the first ceremony on the wedding date, falling back to the first listed event.
- The three `classic-*.webp` images are crops from original fictional studio artwork. The ornamental divider is adapted from the supplied invitation. The remaining decorative art and instrumental track are shared with the guided design. Keep personal media, contact links, music, social profiles, source publishing services and private snapshots out of the catalogue and build.
- Run `npm run test:e2e -- tests/browser/classic.spec.ts` after a production build to check chapter navigation, family filters, photo controls, sample isolation and edited drafts.

## The Two O’Clock Roofs

The [rooftop invitation](roofs.md) is w9, version 1. Use the slug `the-two-oclock-roofs` in the catalogue, preview and editor. Run the rooftop browser tests after a production build. Keep the illustrated terrace anchors and customer-editable memories together when revising this design.

## Two Keys on Cloth and the invitation margins

Read the [painted silk design and contract](register.md) for w10. Each published renderer supplies its own right-edge ornament in `components/invitation/margin-trail.tsx`. SVG marks are original project drawings. Royal uses kundan diamonds, Bloom opens flowers, Editorial advances a strip of frames and Hours moves from sun to moon. The three Palace Garden editions use peacock feathers, lit arches and lotus buds respectively. The River carries diyas, Roofs follows yellow kites and Two Keys stitches a gold and rose border.

Palace Garden Original, River, Roofs and Two Keys use a single travelling motif with a short fading trace. The other six renderers keep their existing threads. For a new invitation choose an anchor in the artwork before drawing its mark. Place MarginTrail beside the actual scroll region. Supply its reader ref and any local motion pause flag. The standalone Palace Garden Original mounts inside its guest document and uses document scroll. Keep the ornament clear of content, pointer-inert and hidden from assistive technology. No wheel or touch gesture should be intercepted. Map the full scroll range to the visible artwork. Exclude sticky navigation and follow the illustrated edge of centred layouts, as in Two Keys. Hide the native scrollbar only on the active illustrated reader. Preserve keyboard, wheel and touch scrolling. Restore the native indicator when the trail is paused or disabled for reduced motion or forced colours. Test start, partial reading, end, reversal, changing content, resize, reduced motion and the embedded viewer.

## Guest controls

Use Palace Garden Original’s floating share and sound icons across invitations. At phone widths put share at bottom left and sound at bottom right. Group them at bottom right in wide readers. Keep the circular ivory and gold treatment, accessible names and visible sound state. Omit duplicate text actions. Keep playback optional and omit the sound icon for silent invitations. Mount GuestTools next to MarginTrail outside the scrolling element. Preserve the standalone original’s native controls. Pass audio and visibility settings where supported. Keep sharing inside a deliberate review step and exclude hidden event details and private draft links.

## The Window Seat · w11

The cinematic catalogue, guided setup, switcher and product tour use `the-window-seat`, renderer `windowSeat`. See the [target manifest](product/window-seat.target.json) and [art inventory](artwork.md#the-window-seat). The registry and WeddingContent remain the runtime contracts. This design uses the Signature package and fictional data from `lib/window-seat.ts`. Replace the demo venue queries with host-verified maps.

- The optional v1 `windowSeat` group holds destination, carriage heading, farewell, dedication and the ceremony illustration switch. The first newline gives a heading its italic second line. Omitted destination uses the first venue. An explicitly empty line removes it. The mandap switch substitutes a carriage view without changing the event data.
- Europe/Rome joins the existing time zone choices. No stored IDs or versions changed. Old drafts have no required additions. Existing `rooftops` fields control optional chapters and sound. Guided setup starts silent. The demo offers Two Banks after explicit play. The guest receives local times and a calendar date. A shared location never collapses distinct timetable entries.
- Guests scroll continuously or choose a time from Schedule. The phone arch follows scrolling in both directions. Wide readers pair each print with its letter. Reduced motion retains stills, native scrolling and direct links. The portrait, memories, story, gallery, help and RSVP can disappear independently. Share and RSVP use existing local demo behaviour. No reply is transmitted.
- Run `tests/browser/window-seat.spec.ts` with the full suite, including the trail and layout matrix. Check the plate joins and the positions of the utility icons during partial scrolls. Compare a one-event invitation to the demo and verify all four timetable links.

## Retire a listing without losing drafts

Set its status to `archived` and retain its renderer, art, ID and version. The public catalogue, pricing entry points, picker, tours and sitemap use the published records. The workspace can still validate and open saved drafts for archived records. Direct editor or preview links without a matching local draft show an archive notice. When an archived project switches designs, Vowra saves the original and opens the copy in a current design.

The launch catalogue features Palace Garden Original, The River in the Hem, The Two O’Clock Roofs, Two Keys on Cloth and The Window Seat. Each `listing` field specifies a separate storefront image, caption and alt text. Review its crop at a phone width and in the wide card grid.

## Where the Tide Meets Us · w12

V012 r1 is the sixth active invitation. Its catalogue slug is `where-the-tide-meets-us`. Use `/preview/where-the-tide-meets-us/` for the full sample, `/create/where-the-tide-meets-us/` for a local editable copy and `/start/` for a single wedding across designs. The proposed capabilities are in [the target manifest](product/tide.target.json). The existing catalogue and editor remain the runtime contract.

The cover dates, story, venues, family and event fields are live text. The optional v1 `WeddingContent.tide` namespace contains destination, heading, travel and farewell. Earlier drafts need no migration. Missing fields fall back to a neutral note and the event venue. Preserve dormant fields on editor switches. Strip renderer-only copy on outgoing guest projections for other designs, withhold travel without timeline or venue, and withhold the cover destination when venue is off. The early comparison retains the existing sample fill. The exact guest projection never uses it.

The cover can jump to the schedule or response and assistance. Day selection changes the local list and illumination using the first ceremony’s local time. The map and itinerary follow venue settings. With the timeline off, only unique venues appear. When both are off, the schedule and its shortcuts disappear. The gallery, contacts, guest reply preview, countdown, floating sound and share controls, opt-in playback, MP3 edits, calendar export and print flow use the shared invitation components. Guest replies are local demonstrations. The publication adapter strips demo RSVP.

## Date discoveries

The day stays visible before interaction. Palace Garden Original accepts a single tap, sideways scratch or keyboard activation, and allows vertical scrolling across the foil. On the other five invitations, Wedding week uses a native disclosure. It marks three civil days on each side of the wedding, labels the wedding weekday and shows only events within that interval, with the local zone. It uses UTC only for civil date arithmetic. The complete schedule and the all-day calendar file remain independent of this disclosure.

The optional artwork in `components/invitation/date-reveal.tsx` reads the civil date. Guests can slide a paper boat across the river, light three rooftop lanterns independently, turn a brass key to part the silk, peel a rail ticket left or hold a scallop to raise a dated pearl. Tapping or using Enter or Space works on each object. A second activation resets it. Vertical scrolling cancels the gesture. Reduced motion and the invitation pause controls keep the response still. The revealed state is local to the current design and date.

Verify each touch interaction in `tests/browser/date-reveal.spec.ts`. The week and calendar checks live in `tests/browser/tide.spec.ts`. Keep the separate Palace foil test and exercise a personalised date in the Pages export.

## The Ivory Ascent · w13

Use `/preview/the-ivory-ascent/` for the sample, `/start/?design=the-ivory-ascent` for guided setup and `/create/the-ivory-ascent/` for the editor. The [capability manifest](product/ivory.target.json) describes design intent. The catalogue and WeddingContent remain the runtime contract.

The sample is one fictional Jain family’s invitation. The prayer is an editable blessing from the existing welcome library. Respect an empty selection. Treat the hill as an illustration and the individual itinerary rows as the only event locations. The marigold in the couple’s sketchbook is the date discovery. It carries no sacred text. The wedding date is visible before interaction. A travelling flower follows the page, the court changes light with the local hour of the selected event and the evening path lights on approach.

Version 1 adds optional `ivory.welcome` and `ivory.farewell`. No migration is needed. Preserve these fields on editor switches and strip them from guest copies for other designs. An absent portrait uses initials when family lines or introductions remain. A hidden timeline switches to unique venues. Disabling addresses removes navigation to maps. Both off removes the entire programme. Guided setup starts silent. The sample offers the existing Two Banks instrumental on demand. RSVP and checkout retain the platform’s demo limits.

Test using `tests/browser/ivory.spec.ts`, comparison, margin and wedding-week checks. From the project root run `python3 .agents/skills/vowra-creative-studio/scripts/verify.py --focus ivory` for focused iteration, then omit the arguments for the release suite.

## The Jasmine Swing

The eighth active invitation is w14 version 1. Use `/templates/the-jasmine-swing/`, `/preview/the-jasmine-swing/` or `/start/?design=the-jasmine-swing`. The [target manifest](product/jasmine.target.json) maps the editor and guest roles. The sample uses fictional Tamil Hindu family details, a removable Ganesha invocation and dummy phone numbers. Replace venues, directions and contacts for actual guests. Never infer a prayer from the selected design.

The cover links go straight to the schedule, assistance or reply. The fan opens by tap, keyboard or horizontal movement. It uses the entered civil date, independent of the calendar download and the seven-day view. Ceremony locations open independently. A hidden timeline leaves distinct venues only if enabled. Portrait, family text, story, album, countdown, itinerary, RSVP and music are optional. The no-photo layout keeps the household voices separated by a kolam. Shared controls provide opt-in music, local uploads, sharing and contacts. Pages is a demo and collects no replies or payments.

The optional `jasmine.welcome` and `jasmine.farewell` fields are additive in v1. No IndexedDB change is needed. Saved copies can switch back without losing text. Other guest snapshots omit these fields. Use the current validation schema on any separate publisher. See [artwork](artwork.md) and run the studio verifier with `--focus jasmine` for iteration.

## The Moonlit Baraat

The ninth active invitation is w15 version 1. See the [target manifest](product/baraat.target.json) and [artwork inventory](artwork.md). The public slug is `the-moonlit-baraat`. Use it for templates, preview, create, comparison, and start with the design query. The Jaipur household, Hindu prayer, venues and contacts are editable examples. Blank forms do not assume religious affiliation.

The cover takes guests directly to event times and help. Reading by scroll also visits the illustrated mandap. Opening the peacock shutters by tap, keyboard or horizontal pull reveals the wedding day. The cover, calendar and week are independent. A swipe up across the artwork remains a native scroll. Event filtering changes only the visible list. Maps, itinerary and print follow the shared settings. With no timeline, venue names are deduplicated. With both off, the entire chapter disappears. Families, personal notes, portrait, gallery, countdown, prayer, music and replies can be omitted. English and Hindi labels preserve entered text.

The optional v1 fields `baraat.welcome` and `baraat.farewell` need no storage migration. Switching retains them privately. Other designs’ guest snapshots strip them. Keep the publisher schema in sync. The new renderer shares viewer navigation and input handling with The Jasmine Swing, with independent drawing and motion. Test both and the comparison wrap when changing the shared hooks. Pages supplies a local RSVP preview and checkout demonstration only.

## One More Round

The tenth active invitation is w16 version 1, renderer `garba`, slug `one-more-round`. See the [target manifest](product/garba.target.json) and [scene inventory](artwork.md). The fictional Ahmedabad household chose a Gujarati blessing and invitation line, six events and a story about a lost dandiya stick. Blank projects inherit no religious text. English and Hindi change interface labels. The Gujarati font supports custom writing without translating it.

The narrow scroll pairs a cover with a dance, a message with a spinning date, and a stitched schedule with the pheras. Wide screens show facing panels. Either hand can turn the circle. Tap and keyboard work independently. The wedding date, week, calendar and schedule remain accessible without the gesture. Use the shared ceremony list for day filters, independent timeline and venue settings, venue deduplication, navigation and itinerary. The sample music starts by explicit request. The editor also supports MP3 and silence. Checkout and RSVP are demos on Pages.

The optional v1 fields `garba.welcome` and `garba.farewell` need no IndexedDB upgrade. Existing records without them retain their IDs and use fallback wording. Design copies keep the words privately. Guest data for other renderers omits them. Update any separate publication service to the same validation schema. When changing the turning gesture, check the silk fan and peacock doors in pull mode too.

## After the Bells

The eleventh active invitation is w17 version 1, renderer `bells`, slug `after-the-bells`. See its [target manifest](product/bells.target.json) and [paintings](artwork.md). The sample follows a fictional English country wedding over two days. The Christian prayer can be changed or omitted. The painted church and cross remain visible in this design. English and Hindi localise the interface, leaving personal copy in the language entered. The times use the couple’s selected time zone.

The morning meadow holds the date and shortcuts in ordinary document flow. Tap or pull the bell sideways, or press Enter or Space. The date stays legible on the cover, with calendar download and the wedding week independent of the reveal. Family memories lead to the chapel, day filters and venue disclosures. Directions, print, itinerary, local RSVP preview and contacts use shared components. The margin swallow tracks the reader, while the final willow lights signal evening. Reduced motion keeps the artwork still. Music is optional and starts on request. RSVP and checkout remain demonstrations on Pages.

The optional v1 fields `bells.welcome` and `bells.farewell` use fallbacks when absent. Existing IndexedDB documents require no migration. Keep both on private design switches and strip them from guest copies for other designs. Keep independent publishers aligned with the validation schema. When adjusting the swing, retest the shared pull and turn gestures, keyboard, cancelled drags, vertical pan and native scroll in the editor. See tests/browser/bells.spec.ts.

## A Postcard from Kashmir

The twelfth active invitation is w18 version 1, renderer `lake`, slug `a-postcard-from-kashmir`. The [manifest](product/lake.target.json) describes intended capabilities. The [art inventory](artwork.md) distinguishes fixed setting from replaceable photography. The illustrated couple, shikara, mandap and mountains stay in the design. The sample wedding is fictional. No blessing is preselected. Interface labels support English and Hindi.

A gold mountain envelope shows the couple and date. Tap the envelope or its “Tap to Open” label, or use Enter or Space, to lift the flap and draw out the shikara print. Scrolling dismisses the envelope. Schedule and reply shortcuts skip straight to their chapters. Reduced motion opens immediately. Editor and catalogue chapter links bypass the opening. Opening never starts audio.

On phones a perforated cover leads into the journal. Wide displays keep the cover alongside the reader. The date, schedule and reply routes precede the illustration. Activating the camera develops a travel print. Save our postcard creates a local 1280 × 960 PNG with studio landscape, partner names, weekday and date only. It does not include contacts, venue, personal photographs, draft IDs or URLs. Save to calendar and Wedding week work independently. With art blocked, the date remains readable, and a failed image export offers the calendar route. With reduced motion the print appears immediately.

The red camera ties the couple’s story to the guest’s own postcard. Portrait, memories, countdown, local times, map links, itinerary, RSVP preview and host contacts use the shared data and actions. Omitting these chapters keeps the invitation, keepsake and lakeside ending intact. Music is opt-in, with the library track, uploaded MP3 and silent choices. Checkout and RSVP remain local demonstrations on Pages.

Optional `lake.welcome` and `lake.farewell` are additive to v1. No IndexedDB migration or new version is required. Missing values show generic copy. Private switching retains the fields and other guest snapshots omit them. Align any external publisher with the same validation. Check tests/browser/lake.spec.ts and the shared comparison, trail, contact and delivery tests before release.
