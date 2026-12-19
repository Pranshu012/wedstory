# Add a wedding website design

## Register

1. Put the approved WebP files in `public/art` with lowercase letters and hyphens in the names. Add provenance and replacement notes to the artwork inventory. The illustrated covers are tall, approximately 1 to 2.1. The editorial renderer uses a portrait photograph. Reserve the appropriate negative space for names.
2. Copy a compatible record inside the validated array in `lib/catalogue.ts`. Spread `shared` first and set `status` to `"draft"` after it. Choose a unique stable ID, slug, version 1, name, two fictional sample names, description, product type, at least one existing collection and tag, style tradition, medium, price in rupees, thumbnail, preview assets and featured flag. Prices normally reference `packages`.
3. Select two palettes with ink, paper and accent, supported languages, optional sections, customisation labels and an opening name and duration in seconds. The first language is the default. Type checks and Zod validate the record. Match the enabled controls to the renderer.
4. Reuse an existing renderer for a new artwork edition. The `royal` layout needs an illustrated cover and a wide landscape in that order. The `bloom` layout needs floral art. The `editorial` layout needs a photograph and supports a replacement portrait. The homepage, catalogue, editor and static route lists read the registry automatically.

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
