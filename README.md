# BeyondFolio

BeyondFolio groups its digital wedding invitations into illustrated collections. The public demonstration keeps customer drafts in the original browser and shares only fictional sample weddings. See [purchase and guest delivery](docs/product/publishing.md) for the optional Node publisher, local checkout rehearsal and commercial launch prerequisites.

The [permanent product vision and architecture audit](docs/product/README.md) defines BeyondFolio as a self-service studio for personalised cinematic wedding invitations. The [roadmap](docs/roadmap.md) distinguishes the current local demo from proposed features.

## Partner programme

The [partner and admin guide](docs/product/partners.md) covers the invitation-only programme, local sandbox, private partner studio, wholesale pricing, operator setup and deployment. GitHub Pages is a preview. Approved accounts, orders and publishing use the existing Node service.

## Local development

Use Node.js 24 and npm. The project requires Node 22.13 or newer. Install the lockfile dependencies from this directory.

```sh
npm ci
npm run dev
```

Open [the local storefront](http://localhost:3000). Choose **Open sample invitation**, open the invitation, then choose **Personalise this design**. Valid edits autosave in IndexedDB. Reopen a saved project in **My Projects** using the same browser profile and origin, including the port.

No secrets or cloud services are needed. Optional settings are listed in `.env.example`. To override them locally, copy the example to `.env.local` and restart Next.js. Public variables are included in the browser bundle. Set `NEXT_PUBLIC_BRAND_NAME` to rename the boutique, and `NEXT_PUBLIC_SITE_URL` to the absolute public origin, without a trailing slash. The production Vercel project URL and localhost are fallbacks. Edit `lib/brand.ts` for contact links, package names and prices. Do not add unverified contact details.

## Quality checks

```sh
npx playwright install chromium
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The browser suite starts and stops a production server on 127.0.0.1 port 3220. Build after changing the application. Set `SCREENSHOTS` to an absolute path outside the repository to capture the review set. Use `npm start` to inspect the production build separately. GitHub Actions runs the checks on pushes and pull requests. Review retained traces locally since they may contain form values.

## GitHub Pages

The existing Pages workflow exports `out/` on pushes to `main` or a manual workflow run. It uses the repository base path and origin from Configure Pages. To verify this project locally with Chromium, run these commands after the regular browser suite.

```sh
NEXT_PUBLIC_BASE_PATH=/wedstory NEXT_PUBLIC_SITE_URL=https://pranshu012.github.io npm run build
node tests/pages.mjs
```

The check maps only exported files beneath `/wedstory/` in a fresh browser context. It exercises product selection, the viewer, autosave and reopening. It does not deploy anything. Run a plain `npm run build` again before using `npm start` or `npm run test:e2e`.

## Root-domain launch rehearsal

To test a static custom domain locally without changing DNS, substitute the intended HTTPS origin below. Run the tests against a fresh export. The static demo has no persistent guest publishing service. Changing origins also separates local customer drafts and favourites.

```sh
VOWRA_STATIC_EXPORT=1 NEXT_PUBLIC_SITE_URL=https://example.org npm run build
VOWRA_TEST_ROOT=1 node tests/pages.mjs
```

Before announcing the domain, test the exact public origin and HTTPS redirect. Confirm the support address, privacy and terms copy, media permissions, draft migration plan and fulfilment process. Keep private files outside `public`. For a connected service use the normal server build with no static flag or base path and follow the [publishing requirements](docs/product/publishing.md).

## Keeping browsing lightweight

Keep full-quality art for the invitation itself. Run `node scripts/build-thumbs.mjs` when adding new covers or listing images. Check the thumbnail and generated lookup in together. Unit tests cap each published card at 110 KiB. Put miniature styling in `app/invitation.css` and import the full scene stylesheet from the renderer, including any shared layout it needs. Check the direct preview, the editor and the quick view on a fresh page.

The mobile baseline for the collection release and the cleanup are shown below. Figures are decimal MB of response bodies requested from a local, uncompressed static export in separate 390 × 844 Chromium contexts, through 2.3 seconds after page load, before input. These figures include speculative requests and are sensitive to timing. They do not predict customer network speeds.

| Page                   | Previous MB | Updated MB | Requests before → after |
| ---------------------- | ----------: | ---------: | ----------------------: |
| Home                   |        3.20 |       2.28 |                 65 → 41 |
| Designs                |        3.90 |       2.19 |                 75 → 41 |
| Wild at Heart          |        2.64 |       2.00 |                 45 → 31 |
| Palace Garden Original |        7.34 |       3.94 |                 78 → 53 |

The export contains per-route HTML, navigation data, fonts and style and script chunks. Avoid pruning those by file count. Measure fresh loads and actual actions, including the first audio gesture and the on-demand itinerary download.

## Alternative deployment on Vercel

1. After the code has been approved and pushed to GitHub, import that project in Vercel, select the repository root and use the [Next.js preset](https://vercel.com/docs/frameworks/full-stack/nextjs). Choose Node 24. Use the lockfile, standard `npm run build` and automatic output settings.
2. Configure `NEXT_PUBLIC_SITE_URL` with the intended production origin and optionally set `NEXT_PUBLIC_BRAND_NAME` in [project environment variables](https://vercel.com/docs/projects/environment-variables). Redeploy after changing public configuration.
3. Test a preview deployment first. Check the mobile menu, every cover, a photo upload, the dashboard, canonical links, Open Graph image URLs, `/robots.txt` and `/sitemap.xml`. Verify that a draft URL opened in a different browser shows the unavailable state.
4. Promote only after reviewing the demonstration notices, artwork, pricing and contact/legal content. The resulting deployment is a demo. Each deployment origin has its own browser storage.

## Guides

- [Architecture, boundaries and data flow](docs/architecture.md)
- [Register, preview and release a design](docs/templates.md)
- [Artwork inventory and generation prompts](docs/artwork.md)
- [Limitations and prioritised roadmap](docs/roadmap.md)
- [Development conventions](AGENTS.md)

## Storage and privacy

The application keeps draft text and uploaded photos in this browser. Browser storage is accessible to other people who use the same profile. Clearing site data, using a private window or losing the device can remove projects. Keep separate originals. Do not use real guest information in a demonstration. External directions open the supplied HTTPS map link or a Google Maps search for the venue and address. The RSVP form demonstrates the interaction and discards the reply.

## Sharing images

Run `npx tsx scripts/share-cards.ts` with Playwright Chromium installed when a design or its artwork changes. Commit the generated public/share JPEGs with the catalogue update. The website uses the brand card. Template pages and new sample and published guest links use a design-specific card. Only public illustrations and catalogue names appear on the cards. Preserve the guest query when sharing. Existing generic invitation URLs still open but cannot select an image by query on static hosting.
