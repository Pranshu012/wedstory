# Essential stationery pilots

The Marigold Letter (w24) and Ivory & Ink (w25) use the shared stationery renderer, guest services and editable version 1 wedding data. Both use the Essential price schedule. Optional welcome and closing lines live in data.stationery. Older drafts may omit this field. Switching to another renderer excludes the stationery copy from the published snapshot. A blank photo slot keeps the original artwork.

## Assets

- public/art/marigold-letter.webp · original generated Indian lake miniature, two cranes under marigolds. Preserve the birds and pavilion when cropping.
- public/art/ivory-ink.webp · original generated monochrome wedding photograph, replaceable by an authorised couple portrait. No lettering embedded in either asset.
- public/art/thumbs · generated tour and listing derivatives from scripts/build-thumbs.mjs. Full art remains available in the invitation.
- public/share/the-marigold-letter.jpg and public/share/ivory-and-ink.jpg · branded social cards generated with scripts/share-cards.ts.
- Demo galleries reuse local hands, silk-night, tide-rings and bells-supper artwork. Both editions use the existing Two Banks audio option, upload controls and silence.

## Review

Both begin with names and the wedding date. No separate unlock step. Check the schedule, directions, calendar, itinerary, optional families, album, story, RSVP, help, music and sharing using tests/browser/stationery.spec.ts and trails.spec.ts. Keep customer input independent from sample content. The designs have not yet received owner acceptance or conversion data.

## Five-design Essential collection · ₹499

The Temple Courtyard (w26) uses a warm etched temple tank with a framed dawn reveal. Pressed Memories (w27) uses a cyanotype botanical print and a dedication on an ivory insert. The Wedding Gazette (w28) uses a fictional newlywed couple in a mid-century halftone print and an editable front-page announcement. Original generated assets are public/art/temple-courtyard.webp, pressed-memories.webp and wedding-gazette.webp. The listing derivatives live under art/thumbs and the three social cards under public/share. Demo albums reuse local hands, silk-vows, flowers, bells-supper and tide-rings art. All three share the same guest services and no-gate date treatment as the first two editions.

The former Essential invitations Two Keys on Cloth, Where the Tide Meets Us and After the Bells now belong to Signature at ₹799. Cinematic costs ₹1,199. Existing purchases retain the agreed amount. The partner rate follows the design’s collection for new orders. Tier rates and thresholds are unchanged. Custom Design remains by quotation.

Use the stationery browser suite for all five, the partner tests for offline activation and private guest replies, and retail-migration.test.ts for existing stores.
