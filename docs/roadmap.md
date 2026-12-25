# Release boundaries and next steps

## Current limitations

- Ten fictional demonstration wedding websites appear across six collections. Artwork is generated for preview. Supported designs include the bundled original instrumental (`public/audio/two-banks.mp3`), and *The Two O’Clock Roofs* also supports a local MP3 draft upload with trim/volume controls. Other invitation formats and matching products are future work.
- English is supported throughout. Royal Affair, In Full Bloom, The House of Hours, Palace Garden and Two Keys on Cloth also switch invitation interface labels and dates to Hindi. Names, event titles and user copy remain as written.
- The clock counts down to local midnight on the wedding date. Guests see ceremony times in the selected wedding time zone. Example venues are fictional and map searches may have no result.
- Valid drafts and photos are local to one browser profile and origin. There is no backup, account sync, multi-tab conflict resolution or migration across incompatible design versions. File limits are six gallery images, plus an optional editorial portrait, each up to 2 MB in JPEG, PNG or WebP. Storage quotas vary.
- No payment, public sharing, sign-in, hosted RSVP collection, live enquiries, legal documents or business social profiles are connected. Package prices and inclusions are provisional. Review brand and content before public marketing.
- Automated Chromium checks and axe scans cover common interactions. They cannot establish full WCAG compliance, device performance or production Core Web Vitals.

## Delivery sequence for the self-service studio

[Product vision and audit](product/README.md) · [Manifest and engine](product/contract.md) · [Music, personalisation and private media](product/media.md)

This is a proposal. The first increment is local and reversible. Each later phase needs separate scope and evidence. Existing visual review, rights clearance, cultural review and owner approval remain prerequisites to commercial release.

|Priority|Proposed increment|Evidence to advance|
|---|---|---|
|P0 · done (off-runtime)|Map the existing w4 record to an observed manifest and resolve current role visibility and actions in tests only.|Implemented in `lib/manifest.ts` and verified in `tests/manifest.test.ts` against `docs/product/house.current.json`. No UI, schema writes, new art, uploads or services.|
|P1 · prove composition|Introduce the shared view in a local House preview. Replace one selector path with a semantic destination and exercise disabled roles using synthetic preferences. Keep old paths for the other designs.|Compare original and new default art. No broken jumps, hidden data, blank chapters, lost input or detached motion in minimal and mixed configurations.|
|P2 · enable authoring|Design and test reversible draft migration first. Add capability-driven switches and a compatibility summary to the existing steps. Use the same projection for preview and a local itinerary proof. Adapt the other three renderers incrementally.|Switch away and back, restore hidden values, reopen old records, simulate storage failure, prove visible data matches downloads. Confirm the artistic difference of each renderer.|
|P3 · local sound|After a blob storage and rights model exists, test none, a cleared sample library and a local upload in one shared preview. Add trim, gain, fades, interruption and fallback controls.|One player, no requests in silence, verified clip bounds and smooth recovery on physical phones. No unrestricted URL playback.|
|P4 · private projects and publication|Add authenticated ownership, private media, sync conflicts, deletion, rights verification and revocable guest snapshots. Introduce real RSVP and secure itinerary delivery only behind their own validated services.|Test cross-account denial, privacy redaction, failed publish, replacement, withdrawal, guest accessibility and host-only replies. Reconfirm pricing and business obligations before any sale.|
|P5 · optional AI|Pilot a single rights-cleared slot in a separately approved art direction after P4 controls exist. Compare with the original composition.|Obtain consent before processing and customer approval of that output before publication. Exercise stale jobs, rejection, cancellation and withdrawal. Validate likeness and fallback with real consent.|

### First development ticket · House parity

Use **The House of Hours** because it has prior development approval and the deepest exercised interaction in this checkout. This does not select a Salon concept. Build no new scene in the first ticket.

1. Read `lib/catalogue.ts`, `lib/content.ts`, `lib/hours.ts`, `lib/drafts.ts`, and the existing viewer and tests. Use [house.current.json](product/house.current.json) as a fixture, never as a second catalogue. Bind design ID, version and renderer to the existing record. Keep the target fixture out of the application.
2. In a future change, introduce a small typed adapter and pure resolver under `lib/` plus focused tests. Inputs are validated legacy data, manifest, and demo or preview context. Outputs are active roles, eligible actions, asset keys and reasons for omissions. Read existing data without mutating it. Start entirely off the runtime path.
3. Compare the result with observed behaviour for one, four and fifteen events, repeated names and dates, both palettes, English and Hindi, missing families, blank blessing/help, empty optional sections, gallery disabled with retained photos and every combination of the four existing flags. Include a valid legacy music URL and verify it triggers no playback. Keep the existing RSVP explicitly simulated.
4. Check the existing House time boundaries, direct cover entry and event order, the other designs' version-one drafts and atomic copy. Document any discrepancy before wiring the viewer. Removing the adapter and tests must restore the original code without touching stored data.

### What to inspect in the second increment

|Fixture|Expected guest experience|
|---|---|
|Default House sample|Same morning cover, names, typed dates, keyboard opening, light changes, day buttons, RSVP demo and closing.|
|Timeline on, venue off|Time selection still changes light. No directions, addresses, location hints or venue target in any output.|
|Timeline off, selected venue on|The neutral courtyard stays composed. The cover may link to the approved standalone location. No empty dial, day tabs, timeline cues or itinerary.|
|All optional content off|Couple, date, welcome and deliberate closing remain. No forced soundtrack, invisible focus targets, empty pauses or sample content.|
|Selected event removed mid-preview|Cancel prior motion, choose a valid remaining stop or the welcome, restore focus, remeasure offsets and rebuild eligible actions.|
|Image or sound unavailable|Essential copy and direct guest navigation remain usable. No broken-media placeholder or stalled entrance.|

Measure before optimising. The four small courtyard assets on disk total 518,682 bytes, including a 119,588-byte morning plate. The House interior currently marks all four variants eager. Record actual transfers separately. Require no extra initial media for the parity proof and zero audio traffic on the silent path. Test the smallest and widest views and the intermediate transition for contrast. Retain local root and subdirectory export coverage.

### Outside the first proof

Avoid a storefront redesign, new framework, global state replacement, universal section builder, duplicated renderer business logic, immediate database migration, payment implementation or cloud provisioning. Later commercial work still needs verified order handling, tax and refund decisions, catalogue management, customer support and accessibility review. Keep any future product formats separate until they have their own complete editor and delivery path.
