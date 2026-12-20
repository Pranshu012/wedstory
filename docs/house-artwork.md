# The House of Hours · Artwork inventory

Created 20 December 2026 UTC for Vowra C01 v1 using OpenAI image generation. All six PNGs are original generated inputs. Only the courtyard master was supplied as an image reference for the three lighting studies and the transparent petal. The portrait diptych depicts fictional adults. No downloaded artwork, wedding photographs, source invitation wording or personal contact details were used.

The intended scope covers this Vowra template, its demonstration and listing. No third-party artwork credit was included or requested. The project owner should retain provenance and review the generated work, applicable usage terms and any visual concerns before commercial release. This ledger provides production evidence and does not certify exclusivity or clearance. Existing local font and icon dependencies retain their original licences.

## Files

The six masters stay outside the public export. Web files live in `public/art` in WedStory. A matching handoff copy is in `art`. The machine-readable manifest includes byte sizes, dimensions, alpha and SHA-256 checksums.

|File|Pixels|Bytes|Input|
|---|---:|---:|---|
|masters/couple.png|1536 × 1024|2,925,439|Original text prompt|
|masters/court.png|1536 × 1024|3,747,787|Original text prompt|
|masters/gold.png|1536 × 1024|3,446,131|court.png|
|masters/night.png|1536 × 1024|3,604,946|court.png|
|masters/noon.png|1536 × 1024|3,611,118|court.png|
|masters/petal.png|1536 × 1024|2,127,856|court.png|
|art/house-court-small.webp|850 × 567|119,588|court.png|
|art/house-court.webp|1440 × 960|292,708|court.png|
|art/house-gold-small.webp|850 × 567|123,526|gold.png|
|art/house-gold.webp|1440 × 960|291,412|gold.png|
|art/house-night-small.webp|850 × 567|134,050|night.png|
|art/house-night.webp|1440 × 960|320,566|night.png|
|art/house-noon-small.webp|850 × 567|141,518|noon.png|
|art/house-noon.webp|1440 × 960|334,882|noon.png|
|art/house-petal.webp|56 × 53|2,140|petal.png|
|art/house-portrait.webp|758 × 1024|78,082|couple.png|
|art/house-share.webp|1200 × 630|200,784|gold.png|
|art/house-swatch.webp|96 × 96|3,442|gold.png|
|art/house-thumb.webp|1200 × 1000|269,238|gold.png|
|art/house-walk.webp|758 × 1024|159,256|couple.png|

## Export and motion

- Four complete 3:2 paintings hold the same viewpoint. The first serves both the cover and morning. Keep the stair, chair, doors and lamp centres aligned when replacing all four. Minor brushwork and garland differences remain. Crossfade in 220 ms. No text is rasterised.
- Sharp produced 1440 px WebPs at quality 68 and 850 px variants at quality 69. The source breakpoint is 740 px. The lowest-cost mobile cover transfers 121,728 bytes including the petal, the larger cover 294,848. The other three paintings are requested after entering the reader at low priority. Cumulative four-scene image weight is 518,682 bytes on mobile and 1,239,568 on wide screens before the petal or gallery.
- The 56 × 53 petal cutout retains alpha. Five short CSS paths finish within five seconds. Inline SVG sun, lantern, ray and registered glow layers in `components/invitation/house.tsx` use a shared scene viewBox of 1536 × 1024 for environmental overlays. Lamps sit near (568,479), (946,481), (1258,491) and (1494,488). The design uses a finite opening sweep, steady glows and no audio. The reduced-motion route keeps all four still states.
- The thumbnail, social crop and swatch use centred golden-hour crops. A single warm frame keeps the chairs legible at small sizes. The product tour and live demo show the time change. The couple diptych is split into 758 × 1024 portraits with five pixels trimmed from each side of each half. Replacements use the gallery editor, with contain fitting for different aspect ratios.
- Keep the light names, screens and asset order in sync with the registry and `lib/hours.ts`. Never replace a customer’s uploads when switching designs.

## Generation prompts

### court.png

> Create one original highly refined hand-painted illustration, landscape 3:2 full bleed. A breathtakingly beautiful intimate courtyard of an Indian heritage family haveli prepared for a wedding. Naturalistic fine art travel gouache, luscious warm layers of opaque paint, delicate miniature painting detail, visible finely textured paper, exquisite sophisticated stationery illustration, realistic perspective and shadows. Not a photograph, no writing or frame. View straight across the courtyard, slightly elevated. Pale apricot and warm lime plaster, muted dusty teal shutters, old carved slender wooden columns, one small overhanging wooden jharokha upstairs near center, romantic blush pink bougainvillea cascading over the upper left and a frangipani tree peeking on right. Blue sky at top with a little distance beyond rooftops, tiny white birds. Left exterior terracotta staircase ascends to a teal door. Back right a deep shaded open verandah with an empty wooden jhula swing hung on two slim brass chains with embroidered rose cushions. Two elegant woven cane chairs and terracotta potted plants in left foreground, a small brass tea table, a few scattered rose petals. Festive restrained strands of ivory jasmine and ochre marigold loops across the verandah, small unlit hanging lanterns. Quiet generous honey limestone paved floor in foreground, diagonal pools of soft morning sunlight and leafy shadows. Make it emotionally vivid, with rich teal and rose accents and atmospheric highlights. Cohesive, believable architecture, no palace gate or grand dome, no people, no text, no symbols, no watermark, no UI. Single scene only.

### noon.png

> Exact 3:2 image edit. Relight the SAME gouache painting for a bright high overhead warm midday wedding, deep azure blue sky, high key warm white ivory sunlight falling almost vertically, very short defined shadows, vibrant turquoise blues, blazing marigold oranges, and clusters of fresh yellow marigold petals scattered on the sunlit floor forming an elegant concentric floral rangoli pattern in the lower right. Preserve every object in its exact original position and shape. Same viewpoint and framing. No words or people or new architecture.

### gold.png

> Exact image edit: Relight this SAME painting at golden hour, intense low amber sunset streaming from upper right, apricot and pink peach sky, deep plum long shadows and patches of brilliant glowing amber light, orange rim light on chairs and swing. The lanterns begin to glow. Exact fixed original framing 3:2 preserve every object and silhouette exactly. No text, people, additional objects or changes to architecture. Match the original intricate gouache style.

### night.png

> Relight this SAME artwork as an exquisite wedding night under dark starry indigo blue sky. Exact image edit. Do not move anything: match every pixel of the original architecture, plants, floor, swing, chairs and framing. Same 3:2 crop same perspective. Deep blue violet moonlit plaster, soft night shadows, windows glow bright with warm amber lights behind curtains, every existing lantern glowing, enchanting tiny twinkling strings of warm fairy lights along upper cornice and marigolds, candle lamps lining stair treads, luminous golden pools of light reflected on the courtyard floor. Visibly nighttime, rich intense colour, preserve detail and original fine gouache painting. No text, people, extra buildings or objects.

### couple.png

> A sophisticated fine art Indian wedding photographer's contact sheet with TWO DIFFERENT full-bleed editorial photographs SIDE BY SIDE of the same fictional adult Indian couple in a romantic sunlit lime plaster and terracotta courtyard. Overall landscape 3:2, precisely two tall photos each 3:4 touching on the center seam. NO borders, text, collage effects or captions. Fujifilm film grain, warm light, muted teal wooden shutter details, out of focus dusty pink bougainvillea. LEFT photograph candid medium portrait shot real joyful faces the elegant bride in her thirties wearing a beautifully embroidered soft apricot silk sari, subtle vintage gold jewellery and jasmine around her dark low bun looking up at her smiling groom in his thirties with short dark hair, short beard, ivory raw silk bandhgala, their foreheads almost touch, tender and unposed. RIGHT photograph different full length shot from behind at a distance of them walking together in that same courtyard into late afternoon sun through drifting petals, poetic leafy shadows, her soft peach sari rippling, jasmine in her hair. Authentic anatomy, beautifully composed, intimate luxury, no lettering, no symbols.

### petal.png

> Make a separate transparent VFX layer for this gouache painting. Render ONLY A SINGLE loose small magenta pink bougainvillea petal, completely isolated on a TRANSPARENT background. One petal only. Slightly folded with convex curve and pointed base, warm pink and wine accents and a delicate translucent vein, loose gouache brushstrokes matching the painting. Centered, filling frame. No flower cluster, no shadows, no other objects, no text or decoration or scenery.
