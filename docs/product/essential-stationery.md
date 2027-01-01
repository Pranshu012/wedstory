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
