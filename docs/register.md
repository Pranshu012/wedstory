# Two Keys on Cloth · w10 version 1

The painted silk invitation replaces the earlier crane presentation in place. The owner requested completion after the SilkScroll study (creative studio D017–D021). The slug, draft schema, version, event order and palette indexes remain stable. Existing drafts keep their entered values and media. Reopened drafts use the new illustration and colours.

- [Sample](/preview/two-keys-on-cloth/) and [editor](/create/two-keys-on-cloth/)
- [Catalogue](/templates/two-keys-on-cloth/) and [blank intake](/start/?design=two-keys-on-cloth)

## Guest experience

Ordinary scrolling takes a guest from the two names through the welcome, ceremony paintings, itinerary, personal introductions, story, photographs, reply and signed close. No decorative action is required. The schedule opens directly to each enabled event, plan, assistance and RSVP. A guest can reverse, stop, return to an event, open maps or save the wedding date independently of the music.

The first name from each partner field appears on the cover and closing. The formal invitation retains both full names. The letter accepts a Jain, Hindu, custom or absent welcome, a personal message, a countdown to local midnight and a wedding-day calendar file. Both family notes read in sequence. The photo deck supports touch, arrows, buttons and enlargement.

The host can select English or Hindi interface labels and date formatting. Host prose and ceremony titles stay as entered. The stage supports Peacock & Rose and Madder & Gold. The original illustration colours remain intact.

## Content and feature contract

| Role | Inputs and fallback |
| --- | --- |
| Schedule | The host supplies 1–15 ordered events. A wedding title or the wedding date selects the mandap, a music title or evening time selects the night, and chai or another daytime event takes the printing table. Each painting is used once in the schedule. Additional events flow as printed entries. The artwork choices are inferred. Verify the result for unusual schedules. |
| Timeline and location | The editor uses the existing optional chapter fields under `rooftops`. With only the location enabled, show the wedding venue or first available venue. Hiding both removes the programme. Hiding locations removes the venue and map fields from the schedule, sharing, print and download. The host should also review free-text messages and assistance for any location mentions. |
| Itinerary | Requires the timeline. The shared Plan supports text download, print or PDF via the browser, native share or text selection. |
| Family and memories | Hiding family lines preserves personal bios. Optional portrait, initials fallback, love story and 0–6 gallery images. Empty sections drop out. |
| Audio | Shared Score supports Two Banks, a local MP3 with trim and volume or silence. Playback starts with a guest action. Source and edit settings stay local. |
| RSVP | Optional preview with deadline, attendance, guest limit and editable acknowledgement. No reply is stored or sent. |

## Asset inventory

The four original generated 941 × 1672 WebPs are the same bytes used by the private SilkScroll study. Each serves the registered art in `public/art`. Keep the relative anchors when replacing them.

| File | Role |
| --- | --- |
| silk-cover.webp | Lakeside couple, lantern light and open sky above the names |
| silk-chai.webp | Brass tea service, ink reveal on cloth and woven ribbon detail |
| silk-night.webp | Sangeet, fireworks clipped below live text |
| silk-vows.webp | Mandap, brief petal fall, cropped signed closing |
| silk-thumb.webp and silk-swatch.webp | 420 px catalogue derivative and square 96 px detail |
| register-couple.webp, register-table.webp and hands.webp | Existing fictional portrait and sample gallery |

Earlier demonstration assets remain available for local draft references. The shared soundtrack is `public/audio/two-banks.mp3`. Commercial rights review remains separate. No private source video, customer portrait or personal contact is part of this revision.

## Verification

Run the repository checks and the browser suites in `register.spec.ts` and `trails.spec.ts`. Include the static export with the project base path. Inspect narrow phones, landscape, long Hindi and Latin names, a timeline of one and fifteen entries, missing photos, disabled sections and reduced motion. Check actual focused destinations in the miniature viewer because nested artwork sections have different offset parents. Real phone audio and uncoached guest comprehension still require field testing.
