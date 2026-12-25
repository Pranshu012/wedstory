# The River in the Hem · w8 v1

The local catalogue pairs the guided River invitation with Palace Garden Original (w7 v1). Use `/templates/?style=Cinematic` to compare the two. Use `/templates/`, `/preview/` or `/create/` followed by `the-river-in-the-hem/` or `palace-garden-original/` for product details, full preview or personalisation. Prepend the configured base path when using the exported site.

## A guest visit

- Scroll the embroidered cover or select Open invitation. The hem lifts with scroll progress. The wedding date is visible before entry. Music requires an explicit tap. The bar offers Events & maps at every stop and the cover links directly to RSVP when enabled.
- Light a diya to change the river from daylight to dusk. The painted waterline, lamps, reflections and flame use the same artwork coordinates. In still mode the lighting change is immediate. The final initials remember the light.
- Select either name to hear that side of the story in their own written words. A single contribution can stand on its own. Removing the photo reveals the initials. Removing every introduction, family and portrait removes the chapter.
- Each pearl opens a ceremony address. The map link stays visible with the address folded. The shared itinerary control prints, downloads a text file or lets guests review the schedule before sharing.
- Turn or swipe the photographs. Enlarge a print to see its full crop. Both the album and story can disappear independently.
- Preview a reply with an attendance choice and party size. The preview can be edited. No reply is saved, sent or included in the draft. Closing help is the host's text. Menu and Next adjust to the active chapters.

## Integration and provenance

The React renderer reads WeddingContent. It keeps typed-in content as plain text and uses the Vowra editor, countdown, player, itinerary controls and existing draft repository. The stable w7 renderer keeps its separate document. Both renderers use the same miniature preview sizing. No data migration is required.

The original studio V004 guided study supplied the three WebP layers in public/art. river-cranes is the embroidered shawl, river-shore is the daylight riverbank and river-pearls is the woven schedule margin. Preserve the lower-half registration in river-water.tsx if changing the shore. The existing classic-tea, classic-walk and classic-couple photos derive from the same fictional studio sheet. Two Banks is the existing original instrumental. The Palace Garden Original thumbnail uses its existing velvet and seal. Studio studies and private references remain outside the shipped site.

The [target manifest](product/river.target.json) includes future product capabilities. Today the interface is English, with editable text and optional Jain, Hindu or custom welcomes. The host can choose two silk colours. No live guest collection, publishing, audio upload, mix editor, AI processing, independent photo captions or day picker is provided here. The sample locations are fictional. The direction links point to a representative public park. Pricing follows the provisional Signature tier.

## Review

The initial phone render squeezed the album into inherited gallery columns. The isolated print, navigation below the photograph, registered light and rebalanced date position were inspected in the revised build. The album is strongest in its enlarged uncropped view. The short landscape view needs more scrolling, particularly at 568 × 320. Review the abbreviated cover with guests on real devices.

Browser coverage lives in tests/browser/river.spec.ts, original.spec.ts and studio.spec.ts. Tested with Chromium at 320, 360, 390, 430, 568, 768, 1024 and 1440 pixels, including reduced motion, both RSVP states, the miniature tour, guest actions, long and mixed-script names, optional chapters and reopening a local draft. Physical iOS and Android playback, guest comprehension and commercial acceptance remain unverified.
