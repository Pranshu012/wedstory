# Vowra Design Intelligence

> **Archived snapshot (21 December 2026).** This folder preserves the initial Edition 1 field study verbatim. Active studio rules, updated `Q01–Q08` rubrics, owner decisions (`D006+`), reviews, lessons and packet validation live in [`.agents/skills/vowra-creative-studio/`](../../.agents/skills/vowra-creative-studio/SKILL.md).

**Training collection · Edition 1 · 21 December 2026 UTC**
A permanent, human-readable addition to the existing Vowra study. It can be read without a model, an account, the original conversation, a network connection or the raw files. No commercial template or concept is commissioned by this study.

## A new reviewer starts here

1. Check [progress](PROGRESS.md) and [owner statements](feedback.jsonl) first. F001 gives W01 highest interpretive weight. F002 records an artistic concern, not a ban on any particular detail.
2. Read the [owner journey](records/W01.md), including the reduced-motion caveat. Then read [design DNA](DESIGN-DNA.md) and the individual examples that support and challenge a proposed inference.
3. Open [the self-contained visual report](REPORT.html). Its six views cover the primary benchmark, local atlas, taste, motion, evaluation and limits. Select evidence markers for precise observations. The marks and colours are analytical abstractions. All original images and video frames are intentionally omitted.
4. Use the [content and feature index](CONTENT.md), [motion and story atlas](PATTERNS.md), [proposed quality instrument](QUALITY.md) and [continuation protocol](METHOD.md) for future work. These documents are research. They do not constitute approval to change a product, launch a skill or reproduce existing compositions.

## Batches

|Review|Sources|Focus|
|---|---|---|
|[01](batches/01.md)|[T01](records/T01.md) · [T02](records/T02.md) · [T03](records/T03.md) · [T04](records/T04.md)|Envelope mechanics, scroll montage, physical date reveal, staging a pair|
|[02](batches/02.md)|[T05](records/T05.md) · [T06](records/T06.md) · [T07](records/T07.md) · [T08](records/T08.md)|Material cues, practical travel, timeline, postal request|
|[03](batches/03.md)|[T09](records/T09.md) · [T10](records/T10.md) · [T11](records/T11.md) · [T12](records/T12.md)|Timed panels, apparent depth, latch, interactive tiles|
|[04](batches/04.md)|[T13](records/T13.md) · [T14](records/T14.md) · [T15](records/T15.md) · [T16](records/T16.md)|Sky as a text field, moving light, colour chapters, curtains and form|
|[05](batches/05.md)|[T17](records/T17.md) · [T18](records/T18.md)|Diagonal storytelling and still-image limits|
|[06](batches/06.md)|[W01](records/W01.md)|Owner benchmark and demonstrated guest tasks|

## Data and offline tools

[Manifest](manifest.json) maps IDs to local files. [Dataset](dataset.json) holds individual analyses including evidence. [Benchmark](benchmark.json) holds 38 separate observations of the live experience. [Patterns](patterns.json), [preferences](preferences.json) and [quality](quality.json) connect technique, hypothesis and evaluation. [Palette](palette.json) contains hand-selected colour approximations for report diagrams. The [append-only feedback log](feedback.jsonl) controls which decisions can be described as explicit.

Use Python 3.11 or later from this directory. The standard library is enough for the following commands.

```sh
python3 studio.py check
python3 studio.py find scratch
python3 studio.py find W01.29
python3 studio.py inventory "../../Training DataSet"
python3 studio.py render
```

Inventory only reads local files. Check and search never need source media. Render rebuilds the HTML snapshot from local records and its [template](report-template.html). The full report already works as a single file. See the method before extending it.
