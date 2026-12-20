# Design patterns worth testing

These are hypotheses for Vowra, not a population survey. IDs resolve in the [sourcebook](sourcebook.md).

|Evidence|Observation|Design decision and test|
|---|---|---|
|R01, R03, R11, R18–19|A physical invitation can stage discovery. Several examples use layered reveals.|Choose one transformation that matters after opening. Ask whether a second visit is faster than the first.|
|R02, R04–07, R30|A recognisable place or object can carry more meaning than adding ornaments.|Test one local detail in a large silhouette. Remove the names and check if the invitation still has its own identity.|
|R24–25, R33–35, R47–48|One place can represent multiple times. A practical guide can coexist with narrative.|Build the agenda as ordinary text first. Use ceremony selection to drive art, with a day summary derived from real entries.|
|R12, R15, R22, R36|Readable hierarchy can come from proportion, paper and pacing.|Alternate a quiet page with a dense list. Test the longest family line and the smallest price or date label.|
|R08–09, R20–21, R26–29|A bounded print system can scale across several pieces.|Test a true cover, narrow crop and landscape share composition from original layers. Preserve context and avoid sacred motifs by default.|
|R13, R39–46|RSVP, story and venue claims are common in this sample. The cost unit varies.|Demonstrate a working time and address lookup in quick view. Label prototype actions and avoid equivalence with paid hosting.|

## Type and colour library

Use the Vowra font files already loaded. Cormorant Garamond 500/600 for soft headings and its italic for a short note, Bodoni Moda 400 at large sizes for crisp numerals, Manrope for explicit time, address and action labels, Noto Sans Devanagari for Hindi. Great Vibes works only for a short Latin flourish after readability review. Start real phone layouts at 38–48 px for names, 26–32 px for section titles, 16–18 px for copy and 14–16 px for metadata. Let long names wrap at spaces. Use the viewer container for scaling mockups and test actual guest view separately. Never put essential details in a bitmap.

|Proposed family|Paper|Text|Action|Accent|Application|
|---|---|---|---|---|---|
|Courtyard|#FFF6E4|#302439|#245652|#D5A958|Use #934535 for hour marks and gold for light only.|
|Cloth|#F7F0DE|#182D4D|#8B3529|#C09A58|Use #36645C as an alternate edge, with solid text ground.|
|Coastal|#FBF4E7|#183843|#19666E|#E2BE78|Use #9C422C for index numerals, away from busy water.|
|Night|#171E2F|#FCF2D6|#EDBA6B|#99495E|Keep red as scenery. Verify focus visibility after inversion.|

These are original proposals. See concepts.json for all twelve palettes. Check every final rendered pair, hover, focus and disabled state. Use labels in addition to colour.

## Illustration and motion library

- **Continuous narrative.** Draw one coherent spatial setting. Break it into base and light masks with identical coordinates. Change the hour through light. No camera flight or receding tiny text.
- **Registered print.** Draw two independent irregular line families and line up their ends. Keep repeating geometry on a narrow edge. Test the join at fractional pixel ratios.
- **Field study.** Draw a chosen plant or place from authorised observation. Preserve local detail in one plate, then simplify to a single legible contour for the index.
- **Printed sequence.** Use the physical action of uncovering to change hierarchy. Give users immediate access to content. A 150–250 ms local crossfade can preserve context. An opening should settle within about a second unless the brief warrants longer. Reduced motion presents the settled state.
- **Photo essay.** Select only supplied images in upload order. Show the entire face in portraits. Use a labelled numbered control and give focus back on close. Avoid implicit captions or memories.

## Section and mobile library

1. Welcome with names, full wedding date, optional blessing and two obvious routes to opening and events. An accessible schedule link must not require animated play.
2. Show a compact day index for more than one distinct date. Compute counts from content, respect the editor’s order and repeat date labels for noncontiguous entries. Support one ceremony without a redundant selector.
3. Each event carries name, local time, venue, address and directions. Long text wraps. Do not turn the whole timeline into a nested swipe gallery. Keep important controls around 44 px tall and test thumb reach, in-app browser chrome and focus visibility.
4. Hosts and story can move around the schedule as appropriate. Avoid forcing empty shrines, family columns or photos. Counter precision must match its target.
5. Reply demo, help, personal farewell and a quick return to events. The ending should feel complete when none of the optional modules is enabled.

## C01 observations from Chromium

The 390 px agenda jump was displaced when the countdown first appeared. Measure after laying out dynamic letter content. At 768 × 1024 a two-column reader lost most of the chair and stair. The stacked view restored both. Use the reader aspect ratio alongside width for this artwork. Keep selection contrast stable throughout the transition. For two through five events, a compact time strip allowed switching without searching for the next row. A fifteen-entry fixture used date jumps and individual rows instead. These are renderer observations. Real guest preference is still unknown. See R49–50 for domestic references.
