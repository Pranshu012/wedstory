# The House of Hours · Internal quality review

20 December 2026 UTC · C01 · w4 · version 1 · local main following bfb4795

**91/100 · Ready for owner review.** The build is integrated locally. No remote release has taken place. The registry uses the existing published flag so local production builds, the editor, the catalogue and static exports all include the design. It is outside the homepage’s three featured slots. A future deployment of this branch would list it publicly. Review commercial terms and the provisional ₹1,499 Signature placement before that step.

## Guest walkthrough

Open the [local demo](http://127.0.0.1:3218/preview/the-house-of-hours), [product](http://127.0.0.1:3218/templates/the-house-of-hours) or [editor](http://127.0.0.1:3218/create/the-house-of-hours). If the server stops, run `npm run dev -- --hostname 127.0.0.1 --port 3218` with Node 24 in WedStory. The separate review gallery works without the dev server.

Use **View events** directly on the cover. Choose 10:00, 18:00, 11:30 and 20:00 in the family’s programme order. The sky, patches of sunlight and lamps follow the entered local time. The date shortcut selects the first event on that date. The list stays complete, including direct map actions. On the demo, names, hosts, dates, venues, street details and assistance are fictional. Search links illustrate directions and cannot validate a journey. RSVP previews a response locally without transmitting it.

## Judgement against the studio rubric

|Dimension|Points|Evidence and deductions|
|---|---:|---|
|Art direction|18/20|Aligned door, cane seats, stair and swing across four plates. A thin frame, custom sun and lantern echo the illustration. Narrow readers crop the upper storey and small painted details vary slightly.|
|Originality|19/20|Original house and photo pair. The programme controls lighting, distinct from Royal Affair’s opening doors, Bloom’s petals and the Editorial portrait. The paired photographs use a familiar stationery composition.|
|Emotional storytelling|13/15|A missed lyric at the first dance returns in the proposal. The invitation asks guests to join the song. The anonymous closing lamp works without any photographs. Emotional response and buying intent await a real audience.|
|Mobile usability|14/15|Direct event route, time strip, separate directions, single scroll owner, short-height and landscape checks. In the shortest configuration a guest scrolls for full addresses.|
|Indian relevance and flexibility|9/10|Domestic courtyard, jhula, optional family lines, editable invocation, Devanagari and independently ordered events. A Hindi-speaking reviewer and the families should confirm wording for actual use.|
|Functionality|10/10|All defined local demonstration flows passed, including saved copies, no-photo mode, 15 ceremonies, repeat times and RSVP reset. Guest collection and delivery are outside this demo.|
|Performance and accessibility|8/10|Initial cover and compressed code targets passed. Keyboard, motion and automated accessibility checks passed. Full-width scene files exceed individual planning estimates. Screen readers and actual mobile hardware remain untested.|

This is an internal design assessment. The 90-point threshold alone cannot approve a release. Before launch, verify rights and final terms, review the generated illustrations and portraits at full size, have a Hindi speaker check the interface, and run device and guest sessions. No customer research, preference comparison or sales result is claimed.

## What changed during review

- Opening and schedule access were tested separately. The first countdown render pushed the phone jump about 81 px out of position. The client reader now measures with the clock already present.
- A scaled tour preview initially placed text over the illustration. Scaling the entire cover frame from its top left fixed it. The miniature phone view also has a shorter button treatment.
- The tablet portrait crop removed too much of the architecture. The stacked mode now uses actual reader proportions. Wide screens retain the sticky split view.
- Axe observed a transient 3.82:1 text contrast during a button colour swap. State changes now happen immediately. The 220 ms fade applies to scenery. Reduced motion goes directly to static content.
- For two to five ceremonies a time strip complements date jumps. Longer schedules keep the full list and day jumps without squeezing 15 controls across a narrow display. The time rule treats 06:00, 11:00, 16:00 and 19:00 as artistic boundaries. It does not calculate local solar conditions.

## Verification

|Check|Result|
|---|---|
|Node 24 · lint, route generation, TypeScript|Passed|
|Unit suite|6 passed, including valid and invalid clock boundaries, wedding and draft validation, filters, assets and local midnight|
|Next production build and Playwright|19 passed, including all four catalogue designs. Chromium, 2 workers. Full suite completed in 27.9 seconds on this workstation.|
|Static build under /wedstory/|20 routes verified with prefix-only requests. Tested all four courtyard states and decoded scene images. Also exercised filtering, navigation, preview and draft persistence. Normal build restored afterwards.|
|Screen sizes|360 × 580, 360 × 640, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1440 × 960 and 844 × 390. Browser viewport emulation.|
|Guest behaviour|Open, skip, restart, back, direct events, day and ceremony selection, repeat times, map targets, countdown, gallery, RSVP preview, decline and retry. Keyboard focus and reduced motion checked. No external directions followed.|
|Personalisation|Custom host lines, blessing on and off, mixed Hindi and Latin, both palettes, long names, Dubai midnight, one and fifteen events, repeated addresses by venue, manual order, one and no photos, mixed uploads, gallery removal, reload and switching to Bloom and back without overwriting the original.|
|Failure modes|Delayed stills, blocked golden plate, empty modules. Time, venue and links remained available. The base painting remains when a later scene fails.|
|Automated accessibility|Axe WCAG 2.0 and 2.1 A/AA rules on the cover, reader and Hindi single-event state, plus existing storefront suite. Zero reported violations on final scans. This is a sample of states, not certification.|
|Unverified|Physical iOS and Android, Safari and Firefox, screen-reader walkthrough, field performance, a real second-venue journey, font delay in isolation, consumer testing and commercial rights review.|

The 60 PNGs in the handoff include 390 × 844 phone and 1440 × 960 desktop sections, plus the product, tour, editor and stress cases. Still captures of opening motion are illustrative. The interactive demo is the timing reference. Source captures use local Chromium. The automated suite ran against the production build.

## Measured budget

- Mobile initial template art totals 121,728 bytes. Desktop totals 294,848 bytes. Both meet the proposed 390 KB ceiling. Gallery images are lazy and other light states begin loading in the reader. Four full-width WebPs total 1,239,568 bytes. A full evening plate exceeded the brief’s small overlay estimate, in exchange for reflections, shadows, painted lamps and consistent architectural detail.
- Compared with an isolated static build from bfb4795, summing gzip sizes of unique JS and CSS files referenced by preview HTML yielded a 4,500-byte JavaScript delta and a 3,338-byte CSS delta. The combined 7,838-byte change is below the 15 KB goal. Shared preview routes also incur this increase. Totals exclude image files, fonts and route HTML.
- Three cold Chromium contexts used a local gzip static server, 390 × 844 CSS pixels, 2× density, 5 Mbps download, 1 Mbps upload, 80 ms latency and 3× CPU throttling. Names mounted at 904, 896 and 896 ms. Artwork decode and font readiness completed at 1,139, 1,149 and 1,147 ms. These lab measurements use navigation start and DOM readiness. They are neither field data nor a Core Web Vitals audit.

## Design intelligence

The existing research grounded the idea in one place seen at different times and a separate practical route for returning guests. Two public indexed text references informed the build. [Baghban Haveli](https://www.baghbanhaveli.com/french-haveli/) describes the relationship between the chowk and swing. [Wallpaper*](https://www.wallpaper.com/architecture/indian-birdhouses) describes how a recurring domestic ritual can reveal the passage of time. The plan, paint, couple and narrative were created for this work. No reference artwork was reused. C01 is now in review, with 11 other concepts still proposed.
