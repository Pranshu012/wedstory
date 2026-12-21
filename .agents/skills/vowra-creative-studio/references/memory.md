# Resume and record

Use one writable project copy of this folder. Treat memory/ as the active working record and knowledge/ as a sanitised research edition. Codex and Claude should point to the same folder or use a designated master and reconcile before editing. Avoid two competing histories. When installed read-only, copy the entire folder to a writable project location once and work there. If file tools are unavailable return complete new ledger rows and a replacement checkpoint for the user to save. Disclose unsaved state.

## Read order

1. Read memory/PROGRESS.md, run `python3 scripts/studio.py resume` from the skill directory, reconcile the newest decisions and pending issues. Check for newer research in the checkout. If there is disagreement, preserve the conflict and resolve from source evidence or the owner before acting.
2. Read the requested mode, relevant IDs and nearest concepts. For a current draft inspect its local proof folder and decision history. Never resume from a numeric score alone.
3. At a checkpoint append complete UTF-8 JSON objects, one per line. Preserve existing rows. Use unique IDs and ISO dates. Replace PROGRESS.md with active item, revision, last completed stage, open issue, next action, evidence locations and next free IDs. Run `python3 scripts/studio.py check`. Verify a cold resume.

## Ledgers

|File in memory/|Fields and meaning|
|---|---|
|concepts.jsonl|id, name, art, layout, interaction, story, status. Preserve non-final options. Use V IDs for new work. The base status is historical. Later revisions and status changes go in reviews or decisions. C01 includes catalogue w4.|
|feedback.jsonl|id, date, origin, kind, scope, decision, effect, supersedes (null or prior ID). Add reason, concept, revision and digest where relevant. Apply [development rules](approval.md).|
|lessons.jsonl|id, date, source, outcome, technique, limit, test. Distinguish observed success, failure, correction and untested experiment. Link M, A or S patterns when useful.|
|reviews.jsonl|id, date, concept, revision, stage, evidence, result, gaps, next. At visual review attach frame IDs and rubric rows with rating, finding, fix and retest. Keep technical results and decision owner separate.|
|PROGRESS.md|Small current summary pointing to records. Preserve parallel projects as distinct rows. Include pending batches and blocked stages.|

Give any revised direction a fresh folder under private local proofs. Never move private packet files into this distributable skill. Keep a non-identifying lookup key in the checkpoint. The working folder can accumulate sensitive notes. To redistribute, prepare a new reviewed text-only copy from an explicit file list, scrub every field including examples, strip paths, contact details, URLs, hashes of source media and any live approvals. Do not zip the working tree. Recheck link integrity and gate behaviour in a clean extraction.
