# Template contract and shared invitation engine

**Proposed v1** · [Product decision](README.md) · [JSON Schema draft 7](manifest.schema.json) · [Current House example](house.current.json) · [Future House example](house.target.json)

The examples are audit fixtures. Do not ship them as registry entries. The current example describes observable controls. The target example asks what the same art could support after the roadmap is delivered. Both refer to the same baseline design version for comparison. A future incompatible release needs a version and migration decision of its own.

## Four responsibilities

|Object|Owner|What belongs there|
|---|---|---|
|Design and manifest|Studio, versioned with the registry|Stable identity, supported roles, authoring limits, named slots, artistic control choices and interaction capabilities. The existing design retains merchandising, pricing, sample reference, opening metadata, approved palettes and asset sources.|
|Private project|Customer through the editor|Wedding facts, explicit feature choices, palette, slot selections, media IDs and sound edit. Preserve dormant content privately. Keep service credentials, grants and guest responses elsewhere.|
|Resolved invitation|Shared pure function for each editing, demo, review or guest context|Visible facts, enabled roles, action availability, eligible artwork, optional audio selection, diagnostics and safe fallbacks. Private diagnostics go only to the editor.|
|Artistic renderer|Template author|Which scenes exist, how roles share the space, registered image layers, entry and exit timing, focus landmarks and how the scene recomposes. No account, licence, upload, storage or response handling.|

## Contract rules

- **Identity.** `manifestVersion` identifies the shape. `designId`, `designVersion` and `renderer` bind an existing catalogue entry. `profile: legacy` represents observed support, including limitations. `target` requires the eight owner-requested switches and the complete sound contract. Profile describes intent, never entitlement, release state or approval. Reject an unknown version, missing renderer or mismatched identity before registering. Use plain serialisable data and a local typed renderer map. No downloaded scripts, expressions, DOM selectors, client-authorised endpoints or personal facts in a manifest.
- **Supported content.** The compact vocabulary maps `names` to both partner names, `familyLines` and `bios` to their corresponding partner fields, `events` to ordered titles, local dates and times, `eventLocations` to venue/address/map, and the remaining field keys to the corresponding content properties. The contract declares accepted fields independently of guest visibility. Legacy limits are 1–15 ordered events, 0–6 gallery items and 35 characters per name. Use the existing content validators for text, zones and dates. A future family collection, multiple times per event or distinct departure point requires a reviewed schema change. Do not infer kinship or departure from order.
- **Personalisation.** Resolve palette values from the design. A renderer may offer only its supported crop, focal point or art-variant controls with bounded values. Language support concerns UI and formatted dates. Preserve the customer's literal writing. Interface labels and motifs can belong to the renderer. Names, custom welcome, ceremonies, blessings, families and contact copy belong to the customer. Store fictional samples separately and track sample origin when authoring becomes publishable.
- **Artwork slots.** Each key names a role, accepted inputs, fit, fallback, asset binding and AI mode. `registered` means sharing coordinates with a fixed master. The House adapter maps `courtByLight` to existing asset indexes 0, 2, 3, 4 and their small counterparts, retaining index 1 for sharing art. `housePetal` maps to the local petal. `gallery` is the current photo field. The proposed `coupleOverlay` requires an approved, registered derivative and reverts to the base courtyard without it. A generated input needs `consentAndReview`. AI is optional and may be entirely disabled. Keep the default composition desirable. A fallback must be rights-cleared and independent of the failing slot.
- **Music.** Read [audio rules](media.md). Every new target supports none, licensed library and upload with preview, trim, volume, play/pause, mute and fade. Only the silent legacy subset is available today. Neither the track, its URL nor an approval belongs to the manifest.
- **Interactions.** A stable action ID binds a semantic intent with all prerequisite features, input methods, accessible alternative and reduced-motion result. Attachment, focus destination and interruption are documented in the storyboard. The runtime must have a keyboard path and an equivalent without fine dragging, audio or waiting. Optional decoration may disappear. Essential information always has a static equivalent. Special gestures can be renderer-specific while an action such as `selectEvent` remains meaningful to the engine.

### Validation boundaries

The JSON Schema checks structure, fields, enums, bounds, mandatory target switches, audio modes and generated-slot rules. It cannot certify actual renderer support, rights or human approval. During implementation use the existing Zod boundary, with generated or cross-tested schema fixtures to avoid two divergent contracts. Author one capability record per design. Initially derive legacy records from `Design` and renderer bindings. Once adopted derive section lists, control labels and claims from the same definition. Do not hand-edit parallel registries.

Apply these semantic checks beyond the file schema before accepting a record.

1. Verify real ID/version, renderer, palettes, supported languages, event limits and slot bindings. Resolve every asset or documented fallback including narrow variants. Ensure editor widgets and all claimed actions exist. Reject references to unsupported features.
2. Cross-check each feature with its required fields. Gallery requires a nonzero limit and gallery slot. A generated character requires a consenting photo source and approved base fallback. A downloadable itinerary requires timeline support. Refuse inconsistent controls, missing service dependencies or a demo response advertised as live.
3. Verify capabilities against implementation in every context. A declared capability with no available service is unavailable to customers. Show a reason to an editor who has a saved selection. Never translate a proposed feature into a sales claim. Reject unknown fields at the manifest boundary. An unsupported draft version must remain recoverable.
4. Pin an immutable manifest revision alongside a published render. If the stored design or renderer contract changes incompatibly, migrate or keep a compatible reader. Never resolve an old publication against whatever currently ranks first.

## One resolution pass

```text
catalogue design + capability adapter + editable facts + private preferences
                     + context and verified media/service availability
                                      |
                             resolveInvitation
                         /                     \
        author controls and issues        guest-safe view and actions
            guided editor                  renderer-specific scene plan
                                                   |
                           active targets, focus order, motion and layout
                                                   |
                               Device / Preview / Tour / guest reader
```

Make this a deterministic function. Inject the clock, availability and context where needed. Fetching, audio and persistence stay outside it. Resolve against a compatible template first. For each role compute support, requested state, content readiness, prerequisites and permitted use. Return the effective state **with a reason** such as disabled, empty, missing permission, unsupported or unavailable. Resolve role dependencies before interactions. A requested feature that is unavailable at review must be corrected or explicitly removed before publication. Never silently publish a materially different result.

The renderer returns its own ordered active scenes with stable IDs, destination registrations and motion cues. Multiple roles can share one scene. Eliminate empty scenes, transitions, observers, audio cues and links to absent roles. Join the remaining neighbours directly. Restore focus to the nearest surviving heading or the invitation heading when a selected item disappears. Preserve the same event on reorder by a stable ID when available. Use form/session keys until event IDs are migrated. Re-evaluate the time-dependent scene on selection changes. Keep the engine free of presentation-specific assumptions.

For the transition period map `events`, `eventLocation`, `story`, `gallery` and `reply` to existing anchors. Keep the legacy last-event shortcut only for compatibility. Later use a named event ID or explicit location choice. Resolve navigation once for the cover, editor preview, tour and guest reader. Internal House offsets and the dial remain inside its navigation adapter. No new selector dependencies.

## Feature configuration

`fixed` and `whenFilled` describe legacy requirements and presence checks. `optionalOn` and `optionalOff` are editable defaults for a new project. An explicit saved choice wins over a default, subject to support, content and permissions. `unsupported` must never surface a control. Hiding does not erase the private field. Deletion is a separate action. Removing an optional section also removes it from guest data, accessibility output, downloads, preload hints, metadata and sharing excerpts.

|Role|Readiness and effect when absent|
|---|---|
|Countdown|Valid date and zone. Drop its timer and close space. Keep the written date. Preserve local-midnight semantics unless the host explicitly chooses a future supported target.|
|Families|At least one permitted family introduction. Collapse single-sided hosts naturally. Omit introductions and related labels when off.|
|Timeline|At least one valid event. Hiding it removes event rows, day shortcuts, selection-driven lighting, timing cues and schedule jumps. Keep the wedding date. A static House cover and welcome can lead to a chosen venue or farewell.|
|Venue|Use host-confirmed locations only. If off remove addresses, map links and embedded location facts, including those inside events or downloads. If timeline is off, show only explicitly selected standalone guest venues. Never infer a main venue from the last event.|
|Gallery|At least one eligible photo. Remove frames, pagination, swipe hints and lightbox together. One image needs no pager. An approved independent cover portrait is a separate slot.|
|Blessing|Nonblank host-approved wording. Remove its symbol, ornament and reserved beat with it. Never insert a default invocation.|
|RSVP|Valid deadline and party limit with a real service for live responses. Demo state stays labelled and local. When off remove prompts and form, cancel pending effects and disallow submissions to a disabled version.|
|Itinerary|Visible timeline with exportable facts. Rebuild a tagged, readable download from the same guest view and zone after any change. If venue is off, generate a times-only itinerary. If timeline is off, remove download and its grant.|
|Story and assistance|Nonblank approved copy independently. Remove related navigation, transitions and calls to action. Retain a considered farewell even when both are empty.|

**Boundary cases.** With one event skip the day dial. With 15 preserve entered order and repeated venues. If all optional features are off, show the couple, date, welcome and composed close with an immediate route past the opening. With only venue on, require a deliberately selected location. Verify that free text, artwork and PDF content do not accidentally disclose hidden names or locations in the final customer review. Automated field filtering cannot inspect every sentence for implied details.

## Storage compatibility and reversal

- **First proof.** Read the existing `Draft {id, slug, version, updated, data}` unchanged. Do not pass new keys through today's Zod save path, which can strip undeclared fields. Preserve the IndexedDB database, store version, supported slugs, `sample()`, copy transaction and URL. Never write a target manifest into an existing customer record.
- **When new choices must persist.** Separate draft format from design version and database version. Add a versioned envelope for private settings, stable event IDs, media references and per-design slot bindings. Keep one source for each setting. Map the four existing flags once. For older records preserve explicit false, infer family, help and blessing from content, show existing timeline and venues, and leave itinerary, AI and music off. Legacy music strings stay inert. Keep unsupported values private so switching back recovers them.
- **Migration.** Validate old data before transforming. Preserve the original as a recoverable snapshot. Prefer a new store or namespace with explicit read precedence and transactional copy. Upgrade database version only if its physical layout changes. Reopen and compare before marking migrated. Handle quota, another tab holding the old connection, incompatible data and rollback without deleting originals. Record migration IDs for safe retry. Prevent stale tabs overwriting a newer format. A rollback must identify drafts created in the new format and retain them for recovery.
- **Switching.** Preview unsupported art, language and controls before confirming. Block incompatible languages or offer an explicit compatible selection. Remap only matching confirmed slot roles. Retain private source references, never transfer a publication grant or assume new AI consent. Commit source, copy and media references atomically. On failure keep the original editable. Do not remove shared media while another authorised draft or snapshot still references it.
