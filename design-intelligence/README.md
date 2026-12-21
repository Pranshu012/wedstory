# Vowra Design Intelligence

## Owner-curated field study · 21 December 2026

Start with the [training index](training/README.md), [progress](training/PROGRESS.md), [owner benchmark](training/records/W01.md) and [Design DNA](training/DESIGN-DNA.md). The [offline visual report](training/REPORT.html) covers 18 local references and a new walkthrough of R01. Use the [content index](training/CONTENT.md) and [continuation protocol](training/METHOD.md) before new research or reviews. Owner feedback is kept separate from artistic inferences. The initial catalogue recommendations below are historical.

**Initial study · 20 December 2026 · WedStory 733dfd7.** Start with [The House of Hours](briefs/house-of-hours.md). A courtyard changes light to show which ceremony a guest selected. The text agenda stays useful with no photographs or motion. C01 was approved for development and is now [in local review](../docs/house-review.md). Eleven concepts remain proposed.

## Studio desk

- [Owner’s invitation audit](first-party.md) and [sourcebook](sourcebook.md) · 50 evidence records, including two mobile demos and a first-party walkthrough.
- [Research method and access limits](method.md), [competitive analysis](competition.md), [cultural choices](culture.md) and [design patterns](patterns.md).
- [Ranked directions](directions.md) and briefs for [The House of Hours](briefs/house-of-hours.md), [The Indigo Register](briefs/indigo-register.md) and [The Sea Post](briefs/sea-post.md).
- [Reviews and lessons](reviews.md) and [skill history](../.agents/skills/vowra-template-studio/references/history.md).
- Structured records in [references.json](references.json), [competitors.json](competitors.json) and [concepts.json](concepts.json). The [schema](../.agents/skills/vowra-template-studio/references/research.md) explains updates.

## Using the studio

Start a Codex session in WedStory or a child directory so the [repository skill](../.agents/skills/vowra-template-studio/SKILL.md) is discoverable. If this session was opened elsewhere, specify that file explicitly. Examples for separate sessions follow.

```text
$vowra-template-studio RESEARCH — refresh textile references and compare the public demos.
$vowra-template-studio CONCEPT — compare three photo-free invitations for a bilingual celebration.
$vowra-template-studio COLLECTION — plan three complementary designs for winter weddings.
$vowra-template-studio REVIEW — audit Royal Affair with long names and a five-event itinerary.
$vowra-template-studio BUILD — implement the next owner-selected brief as one draft.
$vowra-template-studio NEXT — select one approved concept and take it through review.
```

Use the last two only when development is intended. C01 has been built locally. No further concept is approved. From the repository root, use Python 3 with no third-party dependencies for the library.

```sh
python3 .agents/skills/vowra-template-studio/scripts/library.py find indian regional
python3 .agents/skills/vowra-template-studio/scripts/library.py next
python3 .agents/skills/vowra-template-studio/scripts/library.py check
```
