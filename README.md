# WedStory

Vowra offers twelve cinematic wedding invitation designs. The public demonstration keeps customer drafts in the original browser and shares only fictional sample weddings. See [purchase and guest delivery](docs/product/publishing.md) for the optional Node publisher, local checkout rehearsal and commercial launch prerequisites.

The [permanent product vision and architecture audit](docs/product/README.md) defines Vowra as a self-service studio for personalised cinematic wedding invitations. The [roadmap](docs/roadmap.md) distinguishes the current local demo from proposed features.

## Partner programme

The [partner and admin guide](docs/product/partners.md) covers the public programme, local sandbox, private partner studio, wholesale pricing, operator setup and deployment. GitHub Pages is a preview. Approved accounts, orders and publishing use the existing Node service.

## Local development

Use Node.js 24 and npm. The project requires Node 22.13 or newer. Install the lockfile dependencies from this directory.

```sh
npm ci
npm run dev
```

Open [the local storefront](http://localhost:3000). Choose **Experience a live demo**, open the invitation, then choose **Personalise this design**. Valid edits autosave in IndexedDB. Reopen a saved project in **My Projects** using the same browser profile and origin, including the port.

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
