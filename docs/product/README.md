# Vowra product vision and repository audit

**Decision record · 21 December 2026 UTC · baseline `90c233a` on local main**

Vowra is a premium self-service studio where a couple directs a cinematic Indian wedding invitation. The customer chooses an artistic world, makes it recognisably theirs, previews exactly what guests will receive and controls when it goes live. A guest can enjoy the reveal and come straight back for the information the hosts chose to share. A complete composition must survive silence, reduced motion, an absent portrait and the removal of optional chapters.

The ten requirements below are owner direction. The design of the contract, service boundaries, order of delivery and test cases are proposals. This audit changes documentation and creative practice only.

**Recommendation** — Keep the storefront, catalogue, six-step editor, IndexedDB repository and artistic renderers. Introduce a versioned capability description and a single pure resolver for what appears, which actions work and which media are eligible. Prove parity on the existing House of Hours before changing storage. Add a private service boundary only for features that actually need it.

|Read next|Purpose|
|---|---|
|[Contract and shared engine](contract.md)|What a design promises, how switches behave and how old drafts survive|
|[Manifest schema](manifest.schema.json) · [House today](house.current.json) · [House target](house.target.json)|Two machine-readable examples for the same existing artwork. Neither is imported by the application.|
|[Sound, AI, media and publication](media.md)|Permissions, controls, failures, delivery and withdrawal|
|[Purchase and guest sharing](publishing.md)|Updated checkout and publishing implementation, local testing and launch requirements|
|[Implementation priorities](../roadmap.md)|Smallest experiment, acceptance tests and deferred work|

## What the customer should experience

The journey extends the existing steps. Each step should open with one decision and a live result. Put more detailed controls behind the relevant choice.

|Moment|Customer decision|What Vowra should do|
|---|---|---|
|Choose a world|Try the opening, inspect an event, compare styles|Show a fictional demo and verified capability summary. Disclose whether the design works without a portrait, what is optional and what would leave the device.|
|1 · Couple|Enter names and optional family introductions or help|Show the actual cover at phone width. Accept one household or none. Avoid assuming a religion, gendered host role or mandatory family text.|
|2 · Date|Choose day, zone, welcome, blessing and countdown|Use live editable type. Show what the countdown targets. Provide optional host-approved wording and a complete silent, secular state.|
|3 · Events|Add and reorder ceremonies. Choose whether to show times, places and a download|Distinguish a shared venue from a shared time. Show what remains after hiding locations or the timeline. Never silently expose a hidden address via a map or file.|
|4 · Photos and story|Choose photos, focal crops, alt text, story and eligible artwork slots|Offer a finished default illustration. A separate opt-in explains any AI use before upload. Allow review, redo, revert and continuing without AI.|
|5 · Style and sound|Choose a supported palette, language, optional chapters, RSVP and sound|Show only supported settings, with a concise summary of earlier choices. Reveal music preview, trim, volume and fades only after choosing a track. One control per choice, even if linked from another step.|
|6 · Review|Check guest view, phone and desktop, omissions and permissions|Link every issue to the right step. Show saved state, sample content warnings, guest-visible contact details, rights, consent and selected artwork. Changing designs makes a separate editable copy and previews losses first.|
|Publish and manage|Confirm the precise revision and audience, then publish|Return a share link only after a successful server acknowledgement. Reopening edits a draft. Republish deliberately, restore an eligible earlier version or revoke. Until hosting exists, end at local preview.|

Keep a distinct label for editing, last valid local save, synchronised draft and live version. A preview can display incomplete typing without implying it was saved. The sample must never supply a missing client's portrait, ceremony, wording or contact in a publishable project. Require explicit replacement or removal of sample fields before publication.

## Evidence and minimum change by requirement

|Owner requirement|Observed in this checkout|Gap and smallest change|
|---|---|---|
|1 · Personal details and artistic controls|[Content](../../lib/content.ts) defines partner names, short family lines, optional bios, blessing, text, ordered events, photo strings, contact, palette and language. [Editor](../../components/editor.tsx) exposes most of them. Only photo designs offer a cover portrait. Bios have no editing or rendering path.|Map supported fields to the editor and actual renderer. Start with existing family lines. Add structured family members and optional bio controls only alongside a compatible data migration. Keep couple-specific text out of artwork and component literals.|
|2 · Music|The schema accepts an optional HTTPS music URL. No player, audio editor, licensed library or controlled upload exists. [House art notes](../house-artwork.md) explicitly describe silence.|Declare silence today. Later use one shared player, media selections and a rights catalogue. Keep arbitrary legacy URLs inert.|
|3 · Feature control|[Catalogue](../../lib/catalogue.ts) and content share only countdown, story, gallery and RSVP switches. [Inside](../../components/invitation/inside.tsx) and [House](../../components/invitation/house.tsx) use presence checks for families, blessing and help. At least one event and its venue/address are required. There is no itinerary.|Separate author data from visibility. Add policies for each optional role, filter every dependent action and create a download only from approved visible facts.|
|4 · AI personalisation|[Photo input](../../components/editor.tsx) decodes a local file for a gallery or portrait. [Existing artwork](../artwork.md) is demonstration art. There are no customer generation jobs, likeness checks or per-output approvals.|Reserve optional slots with a non-AI composition. Defer processing until verified ownership, consent, private storage and review exist.|
|5 · Template manifest|The Zod design record already has ID, slug, version, renderer key, palettes, languages, sections, images and an opening. Customisation labels are prose. [House](../../components/invitation/house.tsx) reads images by array position and a separate petal path.|Extend this record through a validated adapter. Resolve named slots and explicit capabilities. Derive marketing labels from tested support.|
|6 · Shared engine|[Viewer](../../components/invitation/viewer.tsx) manages opening, focus and motion. [Covers](../../components/invitation/covers.tsx) and interiors dispatch by renderer. Date, countdown, directions and demo reply are already shared in part. House supplies distinct artwork, time selection and state.|Keep those seams. Move eligibility, media resolution, navigation targets and service effects to shared code. Let each renderer direct the sequence and camera.|
|7 · Removing chapters|[Tour](../../components/tour.tsx) filters story and RSVP but targets CSS selectors including the last schedule article for venue. The viewer uses step numbers and special House offsets. House assumes a schedule in several jumps.|Replace positional assumptions gradually with semantic destinations and a safe fallback. Recompose art and restore focus on every removal.|
|8 · Self-service journey|The editor uses React Hook Form, useWatch and valid-only autosave. [Project](../../components/project.tsx) restores drafts and provides a full preview. [Drafts](../../lib/drafts.ts) validates slug, exact design version and language. [Design picker](../../components/design-picker.tsx) checks language. Copy and source save together.|Preserve those behaviours. Add a compatibility summary, draft-format migration and later an explicit guest-view review and publish action. The save feedback counter is not a multi-device conflict check.|
|9 · Creative independence|Royal, Bloom and Editorial already order scenes differently. House maps event times to light bands with [lightAt](../../lib/hours.ts). Its cover also offers direct event entry.|Describe meaning and affordances in data. Keep geometry, transitions, scene order, motif and style in the renderer. Prove a distinct, useful middle with optional sections removed.|
|10 · Performance, access, rights and privacy|Photos become data URLs inside a single IndexedDB record. [Services](../../lib/services.ts) contains types only. The [Pages workflow](../../.github/workflows/pages.yml) ships a static export. The RSVP form simulates replies. Motion and keyboard tests exist. Rights and device coverage remain open.|Keep local drafts local. Separate media from wedding facts before large uploads. Authorise private delivery through a service. Budget per scene and test physical devices, content removal and accessibility before launch.|

## Which template should prove this?

**The House of Hours · C01 / w4 / version 1** is the existing, explicitly development-approved design in [the decision history](../../design-intelligence/reviews.md). It exercises four light states, day shortcuts, a custom opening, optional content, shared RSVP, English and Hindi, and copy-on-switch. It can expose a broken abstraction without commissioning another illustration. Its local catalogue flag and [internal review](../house-review.md) confer no new release approval.

Preserve V001, V004 and V005 exactly as [Salon visual studies](../../.agents/skills/vowra-creative-studio/memory/salon-01.md). V004 is the studio's recommendation, pending owner judgement. None is a replacement for a confirmed build decision. The [research archive](../../design-intelligence/training/README.md) remains the aesthetic source. W01.24 and W01.27 motivate separate time and travel facts, W01.35 motivates sound control, and W01.38 motivates testing every reduced-motion state. These observations do not mandate a particular layout.

## Decisions before external integrations

Choose a real rights catalogue and permitted uses, a private hosting and deletion policy, a guest-link audience model, and a provider with acceptable image processing terms before activating those services. Validate them with the appropriate owners. No vendor, payment dependency, automatic upload, metric of buyer demand or commercial clearance is implied by this design.
