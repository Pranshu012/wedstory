# Evidence contract and continuation protocol

## Scope and provenance

The owner selected this corpus. The separate web benchmark was nominated as the strongest example. All other references are signals of interest only. Earlier public-library IDs R01–R50 and concept IDs C01–C12 remain separate. W01 expands the same subject as R01, so never count those as independent references. These files preserve no guest contact details, raw HTML, personal photographs, video, downloaded itinerary, maps or audio. The authorised live URL is retained for verification. Source names are opaque local keys. Visible creators, platforms and reposts cannot always be distinguished. No right to copy is implied.

## What was sampled

- Source directory spelling on this machine is `Training DataSet`. Initial lexicographic order produced T01–T18. Each ID is now permanent and bound to the manifest hash. A still has no playback fields. Resolution, duration, nominal frame rate and stream presence came from local FFmpeg. All 18 hashes verified. Distinct file hashes do not establish independent studios.
- 17 clips total 450.24 seconds by container metadata. FFmpeg resampled each complete video at 5 Hz from zero into 2,251 temporary frames, 440 px high. Review covered the length of every clip on overview sheets at one-second spacing, or 1.2 s for T02, T03 and T05, plus the final available sample and selected denser intervals. The still was inspected as an image. Individual samples are states. Decimal seconds indicate elapsed playback, not exact transition boundaries, frame numbers or the real speed of the demonstrated application. Converting variable-rate material and reading a sheet introduces sampling uncertainty. Rapid cuts or tiny idle effects may have been missed.
- Closer native-resolution extractions were used to inspect specific details in T03, T05–T07, T09 and T12–T16. This corrected readings of a gift panel, travel guidance, a timed prompt, prayer and attire details and a potential date discrepancy. Fifteen videos have an audio stream. This is a visual study. No soundtrack, cut-to-beat, lyrics, voice, audio quality or rights judgement is made.
- A recording of a device can show hands, effects and visible controls. It cannot establish whether a custom widget, browser zoom or edited film produced a change. Treat lens movement, filming room, captions, app chrome and platform outro separately from the invitation. No supplier was contacted.
- W01 was inspected live in clean Chromium profiles at 390 × 844 and 1440 × 930. Scroll positions describe one layout. Timings distinguish wall-clock samples, browser animation durations and action-relative checks. Mouse, touch emulation, keyboard and reduced-motion visits were separate. Controls were exercised locally without completing external sends. A PDF download was detected and cancelled. Its contents were not inspected. No physical device, system audio, actual destination, sharing recipient or guest conversion was tested.

## Repeatable inspection

Start a new batch with a private scratch directory outside the checkout and outside any publication folder. These example commands only read the supplied local file. Use a fresh empty output directory each time. The first output frame corresponds to 0.0 s. Frame n corresponds to n/5 on the sampled timeline. The second command checks one source frame.

```sh
ffmpeg -hide_banner -i "$source"
ffmpeg -i "$source" -vf 'fps=5:start_time=0,scale=-2:440' -q:v 3 -start_number 0 "$private_dir/%05d.jpg"
ffmpeg -ss 7.6 -i "$source" -frames:v 1 -q:v 2 "$private_dir/inspect.jpg"
```

1. Run the inventory helper first. NEW is a candidate for review. DUPLICATE points to repeated bytes. MISSING merits a path check. A rename with the same hash retains the ID. A re-edit gets a new ID and a note about its predecessor. Never renumber older references. Record observations manually from visual inspection. The script does not classify taste or infer motion.
2. Use batches of up to four. Associate the batch with file IDs, sample method, date, reviewer and any blocked intervals. For each source inspect first frame, action, middle of the change, settled view, later chapters and end. Write down what moves relative to what, what the guest learns, and whether a hand or input outcome is visible. Seek extra frames for fast moves and small text. Record ambiguity.
3. Save manifest, structured and readable records, batch memo and progress after each group. Mark incomplete rows pending, record the last inspected interval and name the next one. Keep new incomplete records in a separate intake file until the completed manifest and dataset can advance together. Resume from the progress entry, without re-sorting the old IDs.
4. Compare repeated ideas against W01 and a counterexample. Record supporting anchors and limits before altering a preference. Revise the human guide, record revision date and distinguish old decisions from fresh inferences. Update the visual report’s edition, hard-coded totals, chart categories and narrative before adjusting the safety checks in studio.py. The generator refuses stale first-edition totals.
5. Run the validator, verify counts with local inventory and open the report at desktop and phone sizes. Inspect Git paths. Exclude videos, frames, caches, screenshots, tokens and private fields from repository and public exports. A report can communicate sequence, colour and timing with diagrams and evidence links.

## Data model

All strings use UTF-8. JSON arrays and newline-delimited feedback can be imported into any database. The JSON files are canonical for structured facts. Maintain the Markdown readings alongside changes. The report is derived. Never change an observation merely to make it agree with a proposed rule.

|Entity|Required meaning|
|---|---|
|manifest.json|Source ID, SHA-256, basename, dimensions, duration_s, fps and audioStream. Still duration and fps are null. Future sensitive filenames need an opaque alias with any original mapping kept private.|
|dataset.json|Manifest plus batch, descriptive label, medium, opening, tags, visual, typography, motion, narrative, evidence, interpretation and boundary. Tags are retrieval aids. Only opening is a mutually exclusive classification.|
|Local evidence|Stable ID Tnn.index, at_s and observation. Use a null time for a still. Append corrections with an audit note. Never renumber cited anchors to maintain chronology.|
|benchmark.json|One W01 record with source, date, authority, viewports and evidence. Each entry has chapter, position, label, observed and interpretation. Preserve a dated version if the live site changes.|
|patterns.json|M, A or S ID, category, title, anchor IDs, observation, transferable principle and failure mode. Multiple anchors may describe different aspects of one effect.|
|preferences.json|P ID, title, evidence IDs, inference, confidence, counterexample and a future test. Strong is still an inference.|
|quality.json|Q ID, criterion, weight, pattern IDs, review and blocker. The weighting is editorial and provisional.|
|feedback.jsonl|One event per line. F ID, ISO date, origin, kind, scope, decision, effect and supersedes. Optional target IDs, evidence links, compared alternatives, reason, owner wording, review version and privacy notes.|
|palette.json|Four approximate RGB hex readings for each local reference. These represent perceived relationships, not pixel statistics or platform tokens.|

## Learning from the owner

Append an event only after actual feedback. Distinguish benchmark, approval, rejection, preference, mixed response, question and correction. Record the object, version and exact scope. A request for clarification is not a rejection. An approval for further exploration is not release authority. If the reason is unknown, leave it unknown. Preserve competing views and use supersedes to resolve only a later decision about the same scope.

Example shape for later use, excluded from the live ledger.

```json
{"id":"F003","date":"YYYY-MM-DD","origin":"owner review","kind":"mixed","scope":"specific study and version","decision":"faithful summary of actual feedback","effect":"bounded revision to test","targets":["P04"],"reason":null,"supersedes":null}
```

Owner decisions outrank recurring source frequency within their scope. A new project-specific constraint does not rewrite general taste. Log changes to confidence with evidence on both sides. After each real review record accepted moment, rejected moment, untouched variables, next discriminating comparison and the evidence that would change the conclusion. Never self-approve a proposed rule.

## Contract for a future skill

Read progress, decisions, benchmark, DNA and relevant evidence records. For research, append observations and limits. For later original ideation, retrieve one applicable preference, two independent technique families and a conflicting example. Write the intended guest effect in words before any imagery. Do not reproduce another maker’s artwork, wording, spatial arrangement or signature choreography. For evaluation use the weighted questions, reference IDs, device evidence, failures, missing evidence and owner decision separately. End each operation with changed IDs, validation result, unresolved choices and a resume entry. An explicit new task is needed before design or implementation work begins.
