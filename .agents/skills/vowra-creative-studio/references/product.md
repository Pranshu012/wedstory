# Design for self-service

Read this before CONCEPT, ART, MOTION, BUILD or REVIEW. Vowra lets a couple direct a personal cinematic wedding experience without a designer operating the controls. A template owns its visual identity and choreography. The shared engine owns wedding facts, feature eligibility, guest actions, audio, consent, persistence and publication. Preserve the visual approval sequence even when technical requirements pass.

## Source of truth

In WedStory read `docs/product/README.md`, `docs/product/contract.md`, `docs/product/media.md` and `docs/roadmap.md` as relevant. Use `docs/product/manifest.schema.json` and the two House examples in that directory. In a portable distribution use the accompanying product documents. If unavailable, work from this guide and mark schema validation pending. Never invent live engine or service support.

## Required brief for a new direction

1. **CONCEPT.** Name what a couple would recognise as theirs beyond names or colour. Specify the camera, emotional arc and consequence of an action. Describe the smallest complete invitation and how the design stays distinctive without a photo, AI, soundtrack or optional chapters. Show the return path to whatever guest facts the hosts chose to publish. Compare the nearest registered and shelved designs on four axes.
2. **ART.** Draft a target manifest. Map every customer-visible fact to an editable field and one editor step. Design the full and minimal phone compositions. Inspect one household, long names in supported scripts, absent portraits, one ceremony, many ceremonies and the busiest chapter. For every artwork slot record role, inputs, crop, anchor, mask, safe text area, light, permitted derivatives, rights evidence and a finished non-AI fallback. Keep identity-defining art separate from editable copy. Include a no-location state if directions are usually part of the art.
3. **MOTION.** Annotate each scene with required roles, semantic destinations, trigger, static equivalent, focus handoff and what happens when the preceding or next scene disappears. Include silent, interrupted and reduced-motion paths. Keep the action available by touch and keyboard with a simple alternative to precision gestures. A musical cue may support timing. It must never gate information.
4. **Decision.** Include the manifest as a fenced JSON block inside the direction Markdown file in the existing approval packet. This keeps it within the file types the packet helper checks. Attach clear differences between current engine support and the proposed experience. Show the actual art, visual alternatives and timing board. The helper fingerprints files only. Separately check the manifest, visual quality, scope and owner decision.
5. **BUILD.** Only for authorised implementation. Reuse the existing design, WeddingContent, guided editor, preview and draft seam. Derive controls, guest-safe data, media, actions and navigation from the same resolution. Keep the artwork, composition and motion decisions local to the renderer. Avoid a fixed global section order or duplicate RSVP, audio or upload logic. Preserve unsupported private values on design changes. Verify migrations before changing stored versions. Missing capabilities stay unadvertised.
6. **REVIEW.** Inspect the real rendered full and minimal versions side by side. Test feature removal during preview, restored focus and a return visit. Check that hidden data is absent from guest payloads, links, downloads and metadata. Exercise autosave, copy, restore, audio refusal and media failure. Confirm actual rights and approvals. Record untested conditions alongside Q01–Q07. No score authorises publication.

## Manifest checklist

Use stable `manifestVersion`, `designId`, `designVersion`, `renderer` and `profile`. Keep the structured record free of customer values, secrets, generated files and business logic. Use a reserved proposed identity in planning. Confirm uniqueness before registration.

|Key|What to declare|
|---|---|
|content|Supported fields, languages and limits for the couple, ceremony order, wording, photos and relevant family or contact data.|
|features|Explicit policies for countdown, families, timeline, gallery, blessing, venue, RSVP, itinerary, story and assistance. All eight owner-requested switches must be configurable on a new target. Legacy constraints describe existing designs only.|
|personalization|Allowed palettes, art controls and whether AI is disabled or requires consent and review.|
|artworkSlots|Named roles, studio/upload/generated sources, crop, fallback, AI mode and approved asset binding.|
|music|None by default, licensed library and customer upload. Preview, trim, volume, play/pause, mute and smooth fades with deliberate playback.|
|interactions|Named intent, feature dependencies, input routes, equivalent direct action and reduced-motion result.|

Use one shared sound player across the active journey. Do not start sound from an ordinary open gesture, enable a hidden tour, or fetch an arbitrary legacy URL. Record applicable licence scope for track, edits and guest playback. Keep private audio out of public assets. Let the guest's mute and pause choices prevail. An unavailable or expired track leaves a complete silent experience.

Treat generated portraits, characters, backgrounds and scene integration as optional slot types. Obtain informed consent from each depicted person before processing. Use a private, authorised source and compare resemblance, expression, anatomy, skin tone, clothing and scene alignment in context. Allow reject, regenerate and revert. Bind customer acceptance to the output, crop, slot and design revision. Recheck consent and approvals after changes. No personal assets, consent evidence or identifying data in skill memory. Record anonymised outcomes only.

**Keep decisions separate.** Template owner approval to develop, a subject's permission for processing, customer acceptance of the actual personalised image and explicit customer publication of the reviewed revision serve different purposes. Neither a catalogue flag nor a design selection grants any of them. A local demo must label simulated actions. No live response, hosting or secure sharing claims without tested services.

## Worked removal test

House of Hours uses event time to change the courtyard. If venue is off, retain time selection without map buttons or location text. If timeline is off, remove day and event controls, transition cues and the download. Give the courtyard a deliberate resting light and remove dead jumps. Show only an expressly selected venue if that feature is still enabled. With both off, the couple, date, welcome and farewell still form a finished composition. Apply the same reasoning to each template's unique interaction, without copying this composition.
