# Using Vowra Creative Studio

Keep the entire vowra-creative-studio directory together. Its Markdown guides and UTF-8 data work without a model API. Python 3.9+ adds offline integrity checks and record lookup. Image generation, visual inspection, browser testing and video sampling require tools that can perform those tasks. Report unavailable capabilities.

## Start in a project

- **Codex** · In WedStory use the project copy under `.agents/skills/vowra-creative-studio/`. In another project place the whole folder under `.agents/skills/`. Start a session in the project. Invoke `$vowra-creative-studio CONCEPT` followed by the brief.
- **Claude Code** · Place the same folder under `.claude/skills/`. Invoke `/vowra-creative-studio CONCEPT` with the brief. If discovery is unavailable, point the agent to SKILL.md directly.
- **Other tools** · Attach the extracted folder or supply the Markdown and data files as project context. Paste [the standalone prompt](PROMPT.txt) with the request. If the tool cannot write files, save its returned ledger updates and checkpoint in the working copy before a later session.

Keep one active memory. When changing tools, move the up-to-date project copy or reference it directly. Preserve local decisions on upgrades. The ZIP is a starting snapshot. Read [memory conventions](references/memory.md) before merging.

## Complete a template in one pass

Ask for `$vowra-creative-studio BUILD — Create one complete invitation around [theme] with all supported features. Deliver the finished result together.` For a staged study, explicitly state the point to stop.

Use [the compact workflow](references/complete.md). Start at the skill root with `python3 scripts/studio.py brief`. Add a concept ID to see its interaction. From the WedStory root, run `python3 .agents/skills/vowra-creative-studio/scripts/verify.py --list` to see the checks, remove `--list` to run all checks or use `--focus ivory` for one renderer. These commands keep verbose output in private temporary files. No publishing happens through the checker.

## Incorporate a correction

Read [the living preferences](memory/PREFERENCES.md) and use [FEEDBACK](references/learning.md) whenever the owner revises a design. A mixed instruction such as “keep the illustration and remove the page controls” preserves the artwork and changes the interaction. It grants no release authority. Run the offline checks after recording the decision. A stale review marker will flag feedback awaiting reconciliation.

## Structure

|Path|Contents|
|---|---|
|[SKILL.md](SKILL.md), agents/openai.yaml|Portable instructions and optional Codex discovery metadata|
|references/|[Self-service product contract](references/product.md), concept, art, motion, approval, build, review, learning and memory guides|
|knowledge/|Design DNA, atlas, content index, artistic rubric, anonymised evidence, preferences and structured criteria|
|memory/|Progress, feedback, concepts, lessons, reviews and [dry run](memory/trial.md)|
|scripts/studio.py|Local validation, lookup, resume, packet fingerprint and development decision check|
|[PROMPT.txt](PROMPT.txt), [VALIDATION.md](VALIDATION.md)|Non-native entry point and tested scope|

## Examples for separate sessions

```text
$vowra-creative-studio LEARN — Analyse the new private clip only. Separate visible changes from assumptions.
$vowra-creative-studio CONCEPT — Propose three different photo-free experiences for two families who met through music.
$vowra-creative-studio ART — Explore V001 at two viewpoints. Stop after comparing the visual studies.
$vowra-creative-studio MOTION — Use the selected phone study and show the transitions, interruption and static route. Stop for my decision.
$vowra-creative-studio FEEDBACK — Record my comments on the specific frame I reviewed. Keep wider preferences provisional.
$vowra-creative-studio BUILD — Verify the current packet and my recorded decision first. Report any missing proof.
$vowra-creative-studio REVIEW — Inspect a local preview with long names and no photos. Show the weakest frame.
```

Run from the skill directory. The final two commands require a real private folder. They should fail if it is missing.

```sh
python3 scripts/studio.py check
python3 scripts/studio.py resume
python3 scripts/studio.py lookup W01.27
python3 scripts/studio.py lookup M05
python3 scripts/studio.py packet /path/to/private/revision
python3 scripts/studio.py gate /path/to/private/revision
```

Start with [progress](memory/PROGRESS.md). Confirm the latest request and its scope.
