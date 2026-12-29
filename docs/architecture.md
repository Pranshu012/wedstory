# Architecture

This page describes the existing implementation. Start with the [self-service product audit](product/README.md), [template contract](product/contract.md) and [private media and delivery design](product/media.md) for proposed changes. The first proof keeps the draft format unchanged. The provider examples below remain options only.

## One wedding across the catalogue

The default `/start` asks for names and ceremony details in two steps. The query `?design=<slug>` keeps direct personalisation from a product page. Both flows build validated wedding content without a sample couple. The default path stores one local project using the first active renderer for initial settings. Its optional `compareFirst: true` field is additive to the version 1 IndexedDB record. Older projects have no flag and keep their existing IDs, design versions and behaviour. No database upgrade or backfill is required.

`/compare?draft=<id>` reads the local record. The optional `view` selects a full guest preview. Only the opaque local ID and a catalogue slug enter this URL. Opening a preview writes no drafts. The editor saves changes to the same record. Each card and preview uses the same projection from `lib/comparison.ts`, with a valid palette and heading language for that design. Entered text stays in its original language. Unsupported sections stay in the data for other renderers.

**Make it yours** checks for stale data before applying a design. A different selection updates an unbound comparison project in place. When the source is a design-specific draft, already has a local order key, or requires a language fallback, the new design gets its own ID. This protects earlier projects and avoids reusing their payment or publication state. The activation service independently checks the purchase against the design.

## Boundaries

| Location                                        | Responsibility                                                                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `app/(shop)`                                    | Storefront, collections, discovery, product details, help, pricing and local dashboard. The route group owns site navigation. |
| `app/preview/[slug]` and `app/create/[slug]`    | Immersive viewer and guided personalisation. Both sit outside the store header.                                               |
| `lib/brand.ts`                                  | Public identity, origin, packages and currency formatting.                                                                    |
| `lib/catalogue.ts`                              | Zod-validated records, display order, discovery query, asset paths, sample creation and lookup by slug.                       |
| `lib/content.ts`                                | WeddingContent, ceremony constraints, sample data, local calendar formatting and time-zone-aware countdown.                   |
| `components/invitation`                         | Typed cover and interior maps, interactive opening, device switcher, responsive container styles and shared wedding sections. |
| `components/project.tsx`, `lib/drafts.ts`       | Draft resolution, validation, version checks and a replaceable IndexedDB repository.                                          |
| `components/editor.tsx`                         | Six React Hook Form steps and field arrays. Changes flow to the viewer via useWatch.                                          |
| `lib/seo.ts`, `app/robots.ts`, `app/sitemap.ts` | Canonicals, Open Graph and public indexing. Product markup omits offers and reviews.                                          |
| `lib/services.ts`                               | Type contracts for future account, order, guest and catalogue adapters. No live services are connected.                       |

## Rendering and data flow

Next.js App Router pre-renders the public route shells and per-design pages. Server components pass serialisable design records into interactive client components. The renderer key selects a cover and interior from the component maps. All storefront surfaces render the same invitation. The hero swaps the featured design and its matching backdrop together. ProductCard uses the cover artwork directly. Its quick view and the hero demo mount the shared Device only while open. Tour loads the same viewer near the homepage viewport or immediately on product detail pages. Section shortcuts target the live schedule, story, last venue and RSVP inside the viewer. Restarting or returning to the cover clears that target. Next Image serves locally stored WebP assets. Self-hosted fonts come from Fontsource packages. Shared CSS tokens live in `app/globals.css`, with viewer and editor styles in adjacent files. Tailwind supplies utilities.

Discovery synchronises the search, sort, page and filter keys with browser history. The client currently queries a small typed local array, shows twelve results at a time and preserves featured order. For a larger inventory, accept these query keys in a server-side catalogue adapter, return paginated summaries and fetch only the chosen full record for rendering. Do not send unreleased commercial assets to browsers. The local record status is for editorial visibility only.

## Draft lifecycle

1. A new project begins with a fresh sample and a UUID. No record is created simply by visiting the editor.
2. Valid changes and manual saves write one complete draft to the `drafts` store in IndexedDB database `wedstory-projects`. A revision counter keeps outdated save responses from replacing newer feedback. Invalid edits remain visible in the form until corrected. Reloading returns the last valid snapshot.
3. A successful save puts the local identifier in the URL. It contains no wedding content. The dashboard reads validated records ordered by last edit time. Copies have fresh IDs. Confirmed deletion removes only the chosen ID.
4. Direct links require the matching origin, design and supported version. A missing or incompatible project displays an unavailable message. The dashboard skips incompatible records without deleting them. Migrate records before changing versions.
5. Image files stay in IndexedDB as validated data URLs. RSVP state lives only in the rendered invitation. Draft, editor and preview routes carry noindex metadata and are omitted from the sitemap.

## Switching designs

The editor validates the current fields before showing DesignPicker. Only designs of the same type are offered and language-incompatible choices are disabled. When confirmed, `saveWithCopy` validates both records and performs a put for the source and an add for the new UUID in one IndexedDB transaction. Navigation happens after completion. The copy retains the original wording, event order, uploads, section toggles and palette index. A portrait remains stored even under an illustrated cover. The existing store, schema version and original project URL stay available.

## Partner accounts and resale

See the [partner architecture and operator guide](product/partners.md). The connected studio shares the customer intake, editor, catalogue, publishing engine and guest renderer. Its account-scoped server drafts and pricing are separate from local customer projects.

## Checkout and guest delivery

The public static build runs in sample mode. The optional Node service in server/ provides a separate order and publication boundary. See [purchase and guest delivery](product/publishing.md) for the contract, local setup, tests, limitations and hosted rollout. A private draft stays separate from the published guest snapshot. The publishing service authorises one project per purchase.

## Future integrations

Keep the local adapter for offline prototypes. Add a server boundary with verified account ownership before using a remote implementation of DraftRepository. Supabase Auth and PostgreSQL can back the customer services, scoped guest lists and versioned invitation snapshots. Use private Cloudflare R2 storage and expiring upload access for approved photos. Store typed asset identifiers in future snapshots and resolve them through an image adapter.

Migrate browser-scoped ownership to accounts and add webhook reconciliation to the server-side Razorpay adapter. Invite URLs, access rules, deletion, guest replies and order retention need dedicated review. Keep catalogue management separate from customer permissions. Introduce additional product types only after each has a matching editor, preview and fulfilment path.

## Guest contacts in existing projects

The v1 wedding record gains an optional `contacts` array of up to four name, relationship and phone entries. No store upgrade or ID changes are needed. Read existing Palace Garden delimited rows through the shared adapter and move valid rows into editable fields on the next editor save. Preserve free-text `contact` as a guest note. Empty contact lists produce no guest actions. The same optional fields travel with a confirmed published snapshot. Refresh the publisher alongside the client to accept the new fields.

## Personalised discovery previews

Comparison and the first design-specific setup preview start in full mode. The preview switch remounts the renderer so state and audio stay within the chosen version. The editor and final guest checks use the saved version by default. The preview helper enriches only the renderer input with fictional content for missing sections. Preserve real entries, including family, media and event choices. Label fictional ceremonies because preview itinerary exports can include them. A customer can switch to My details only before downloading. Never call this helper from the draft repository, design chooser, payment service or published guest route.
