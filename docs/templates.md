# Add a wedding website design

## Before registering a new design

Read the [product brief](product/README.md) and [capability contract](product/contract.md). Prepare a [target manifest](product/manifest.schema.json) and describe the composition with optional chapters absent, music off and generated art declined. Use the [creative studio](../.agents/skills/vowra-creative-studio/SKILL.md) and its visual approval sequence. Treat any capability beyond the tested engine as a dependency. Do not claim it on a live listing. The following registration steps describe today's legacy catalogue. The manifest proposal is not yet implemented.

## Register

1. Put the approved WebP files in `public/art` with lowercase letters and hyphens in the names. Add provenance and replacement notes to the artwork inventory. The illustrated covers are tall, approximately 1 to 2.1. The editorial renderer uses a portrait photograph. Reserve the appropriate negative space for names.
2. Copy a compatible record inside the validated array in `lib/catalogue.ts`. Spread `shared` first and set `status` to `"draft"` after it. Choose a unique stable ID, slug, version 1, name, two fictional sample names, description, product type, at least one existing collection and tag, style tradition, medium, price in rupees, thumbnail, preview assets and featured flag. Prices normally reference `packages`.
3. Select two palettes with ink, paper and accent, supported languages, optional sections, customisation labels and an opening name and duration in seconds. The first language is the default. Type checks and Zod validate the record. Match the enabled controls to the renderer.
4. Reuse an existing renderer for a new artwork edition. The `royal` layout needs an illustrated cover and a wide landscape in that order. The `bloom` layout needs floral art. The `editorial` layout needs a photograph and supports a replacement portrait. The homepage, catalogue, editor and static route lists read the registry automatically.

## Add a collection or product

1. Add a tuple to `collections` in `lib/catalogue.ts` with its public name, art filename without the extension, and a short description. Put the matching WebP in `public/art`. Use a unique name and artwork key. Assign the exact name to a design’s `collections` array. The first entry labels the product card.
2. `activeCollections` includes only groups with a visible design. Its first three entries form the homepage gallery. The Explore menu, homepage switcher and featured row use up to three featured records in registry order. For an efficient switcher, supply an optional 96 px square `swatch`. The full thumbnail remains the fallback. Check the crop in `.display` and the hero backdrop, which uses the second asset when present.
3. Tags, language, opening, tradition, medium and collection choices come from visible records. Add an optional `shortcuts` tuple with the visible label, filter key and exact filter value. It appears only when that value is available. Exercise the new design via a shared filter URL, keyboard and mobile drawer.
4. Additional product types in the schema reserve names only. Keep a new type in draft until its renderer, pricing, supported content, editor and routes are implemented. Add its navigation only when a working product is published. Never repurpose an existing ID or assume a different type can read an existing wedding draft.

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

Set the record status to `"published"`. Restart without the development override. Check its collection links, related designs, language, palette and price. The first three featured designs appear on the homepage. Run every check in the README and inspect screenshots. Replace or extend fixture assertions when changing the sample catalogue. Archiving removes the public listing. Plan draft migration before changing an ID, slug, version or renderer.

Catalogue publication only controls which sample designs appear in the application. It does not create a public wedding invitation, deploy the application or push to GitHub.

## The House of Hours

The local catalogue includes w4 version 1 at `/templates/the-house-of-hours`. Keep the homepage rotation unchanged. The `hours` renderer draws the same courtyard throughout, with a small cover for dashboard and switching contexts. For the full guest journey use `/preview/the-house-of-hours` and enter the programme straight from the cover. Edit the demo at `/create/the-house-of-hours`. The light follows the entered start time even if several events share a date or venue.

Review the [quality record](house-review.md) and [artwork](house-artwork.md) before publishing a build. The listing will be included by a future deployment. The public site has not been updated as part of the local studio handoff.
