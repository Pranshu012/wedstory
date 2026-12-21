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

Use [Vowra Creative Studio](../.agents/skills/vowra-creative-studio/SKILL.md) for all new invitation work. Start with its [checkpoint](../.agents/skills/vowra-creative-studio/memory/PROGRESS.md) and [usage guide](../.agents/skills/vowra-creative-studio/RUN.md). The training folder remains the primary research archive. The portable skill holds a privacy-reviewed edition, studio decisions, trials and reviews. Refresh the edition after new research.

```text
$vowra-creative-studio CONCEPT — compare three photo-free invitations for a bilingual celebration.
$vowra-creative-studio ART — explore the selected premise at phone size.
$vowra-creative-studio MOTION — storyboard the selected visual study for review.
$vowra-creative-studio REVIEW — inspect a local invitation with long names and five events.
```

Development requires the owner’s approval of the specific original art, mobile compositions and visual storyboard. Prior concept selections do not meet that condition. The [earlier studio](../.agents/skills/vowra-template-studio/SKILL.md) retains the historical public research catalogue and engineering notes. Use Python 3 from the repository root to inspect that collection.

```sh
python3 .agents/skills/vowra-template-studio/scripts/library.py find indian regional
python3 .agents/skills/vowra-template-studio/scripts/library.py next
python3 .agents/skills/vowra-template-studio/scripts/library.py check
```
