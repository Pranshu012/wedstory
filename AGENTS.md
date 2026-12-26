# WedStory development guide

Work at this repository root and on the `main` branch. Keep the demo usable without accounts, cloud credentials or payment keys. After checks pass, commit and push completed changes to `origin/main` so GitHub Pages can deploy them. This is the project owner's standing instruction.

- Use Node 24 and npm. Install with `npm ci` and `npx playwright install chromium`. Run `npm run dev` for development.
- Follow App Router conventions, keep server components by default, and add client boundaries only for browser state and interactions. Use strict TypeScript. Keep catalogue metadata serialisable and validate every record with Zod.
- Read `docs/architecture.md` and `docs/templates.md` before touching the registry. Preserve existing project IDs and provide a migration plan before changing a stored schema or template version.
- Source brand, prices and public URLs from `lib/brand.ts`. Respect the shared CSS tokens. Use local artwork, meaningful alt text, visible keyboard focus and reduced motion. Verify changes at 360, 390, 430, 768, 1024 and 1440 px.
- Keep user photos, drafts, secrets, environment overrides, build caches and browser traces out of Git. Include only fictional sample content. Avoid claims of successful payments, sharing or guest delivery.
- Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e` before handoff. Use Prettier on modified source. Playwright starts the production app on port 3220.

## Vowra invitation design and feedback

For new wedding templates, design revisions, or owner feedback on invitations, use [Vowra Creative Studio](.agents/skills/vowra-creative-studio/SKILL.md) even when the request does not name it. Read its current owner preferences before choosing an interaction. Record new decisions in the same project skill before handoff, including requests that combine critique with further design work. Separate private studies from production changes. Never record customer data or treat delight with artwork as release approval.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
