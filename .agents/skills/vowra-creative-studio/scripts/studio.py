"""Offline evidence, checkpoint and packet checks. Python 3.9+, standard library."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STAGES = {"concept": 0, "direction": 0, "artwork": 1, "mobile": 4, "motion": 1}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    return path.read_text(encoding="utf-8")


def knowledge(name):
    return json.loads(read(ROOT / "knowledge" / (name + ".json")))


def ledger(name):
    return [json.loads(line) for line in read(
        ROOT / "memory" / (name + ".jsonl")).splitlines() if line.strip()]


def index(rows, fields):
    result = {}
    for row in rows:
        key = row["id"]
        require(key and key not in result, f"Missing or duplicate ID {key}")
        for field in fields.split():
            require(row.get(field), f"{key} missing {field}")
        result[key] = row
    require(result, "Empty record set")
    return result


def check(allow_pending=False):
    refs = index(knowledge("dataset"), "label medium evidence")
    web = knowledge("benchmark")
    anchors = index(web["evidence"], "observed position")
    web_count = len(anchors)
    for key, row in refs.items():
        require(not {"file", "sha256", "source"}.intersection(row), f"Private fields in {key}")
        times = []
        for anchor in row["evidence"]:
            aid, t = anchor["id"], anchor["at_s"]
            require(aid.startswith(key + ".") and aid not in anchors and
                    anchor["observation"].strip(), f"Bad anchor {aid}")
            duration = row.get("duration_s")
            if duration is None:
                require(t is None, f"Time on still {aid}")
            else:
                require(isinstance(t, (int, float)) and 0 <= t <= duration, f"Time outside {aid}")
                times.append(t)
            anchors[aid] = anchor
        require(times == sorted(times), f"Time order in {key}")
    require("source" not in web, "Remove benchmark URL")
    patterns = index(knowledge("patterns"), "observed evidence principle reject")
    preferences = index(knowledge("preferences"), "evidence confidence counterexample test")
    for row in list(patterns.values()) + list(preferences.values()):
        require(set(row["evidence"]) <= set(anchors), f"Unknown anchor in {row['id']}")
    rubric = index(knowledge("quality"), "criterion weight review blocker patterns")
    for key, row in rubric.items():
        require(row["weight"] > 0 and set(row["patterns"]) <= set(patterns), f"Bad rubric {key}")
    require(sum(x["weight"] for x in rubric.values()) == 100, "Rubric must total 100")
    concepts = index(ledger("concepts"), "name art layout interaction story status")
    reviews = index(ledger("reviews"), "date concept revision stage evidence result gaps next")
    for row in reviews.values():
        require(row["concept"] in concepts, f"Unknown reviewed concept {row['id']}")
    index(ledger("lessons"), "date source outcome technique limit test")
    feedback = index(ledger("feedback"), "date origin kind scope decision effect")
    prior = set()
    for key, row in feedback.items():
        parent = row["supersedes"]
        require(parent is None or parent in prior, f"Unknown earlier decision for {key}")
        if row["kind"] == "build":
            require(row["concept"] in concepts and row["revision"] and
                    row["origin"] == "owner request" and row["scope"] == "development" and
                    row["decision"] in ("approved", "revise", "revoked", "rejected"),
                    f"Invalid development decision {key}")
            if row["decision"] == "approved":
                require(re.fullmatch("[0-9a-f]{64}", row["digest"]), f"Bad digest {key}")
        prior.add(key)
    current = read(ROOT / "memory" / "PREFERENCES.md")
    marker = re.findall(r"^Reviewed through (\w+)$", current, re.MULTILINE)
    latest = next(reversed(feedback))
    if marker != [latest]:
        message = f"Reconcile memory/PREFERENCES.md through {latest}"
        require(allow_pending, message)
        print("Pending feedback —", message, file=sys.stderr)
        ids = list(feedback)
        start = ids.index(marker[0]) + 1 if len(marker) == 1 and marker[0] in ids else 0
        for key in ids[start:]:
            print(key, feedback[key]["scope"], feedback[key]["decision"], file=sys.stderr)
    rubric_text = read(ROOT / "knowledge" / "QUALITY.md")
    for item in rubric.values():
        require(item["review"] in rubric_text and item["blocker"] in rubric_text,
                f"Reconcile QUALITY.md and quality.json for {item['id']}")
    for path in ROOT.rglob("*.md"):
        for link in re.findall(r"\]\(([^)]+)\)", read(path)):
            target = (path.parent / link.split("#")[0]).resolve()
            require(ROOT in target.parents and target.is_file(), f"Bad link {path.name} → {link}")
    print(f"OK {len(refs)} references, {len(anchors)-web_count} anchors, {web_count} benchmark entries,"
          f" {len(patterns)} patterns, {len(preferences)} hypotheses, {len(rubric)} checks,"
          f" {len(concepts)} concepts, {len(feedback)} decisions")
    return concepts, feedback


def image_signature(path, data):
    ext = path.suffix.lower()
    if ext == ".png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in (".jpg", ".jpeg"):
        return data.startswith(b"\xff\xd8\xff")
    return ext == ".webp" and data[:4] == b"RIFF" and data[8:12] == b"WEBP"


def packet(folder, concepts):
    root = folder.resolve(strict=True)
    manifest = root / "packet.json"
    require(not manifest.is_symlink(), "Manifest must be local")
    data = manifest.read_bytes()
    obj = json.loads(data)
    item, rev = obj["concept"], obj["revision"]
    require(item in concepts and isinstance(rev, str) and rev.strip(), "Unknown concept or revision")
    require([s["stage"] for s in obj["stages"]] == list(STAGES), "Missing or unordered stages")
    parts = [hashlib.sha256(data).hexdigest()]
    images, paths = set(), set()
    for stage in obj["stages"]:
        name = stage["stage"]
        visual, notes = 0, 0
        for relative in stage["files"]:
            p = (root / relative).resolve(strict=True)
            require(not Path(relative).is_absolute() and root in p.parents and
                    p.is_file() and p not in paths, f"Invalid or repeated file {relative}")
            paths.add(p)
            raw = p.read_bytes()
            digest = hashlib.sha256(raw).hexdigest()
            if image_signature(p, raw):
                require(digest not in images, f"Duplicate visual {relative}")
                images.add(digest)
                visual += 1
            else:
                require(p.suffix.lower() in (".txt", ".md") and raw.decode("utf-8").strip(),
                        f"Expected actual image or notes in {relative}")
                notes += 1
            parts.append(digest)
        require(notes and visual >= STAGES[name], f"Incomplete {name} evidence")
    digest = hashlib.sha256("".join(parts).encode("ascii")).hexdigest()
    print(item, rev, digest)
    return item, rev, digest


def gate(item, rev, digest, feedback):
    log = [r for r in feedback.values() if r["kind"] == "build" and r["concept"] == item]
    require(log, "No development decision")
    last = log[-1]
    require(last["decision"] == "approved" and last["revision"] == rev and
            last["digest"] == digest, "Missing, stale or withdrawn packet approval")
    require(not any(r["supersedes"] == last["id"] for r in feedback.values()),
            "Approval was superseded")
    print("Record matches. Verify the actual owner decision, scope, rights and frames before BUILD.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["brief", "resume", "check", "packet", "gate", "lookup"])
    parser.add_argument("value", nargs="?")
    args = parser.parse_args()
    concepts, feedback = check(allow_pending=args.mode in ("resume", "lookup"))
    if args.mode == "brief":
        print(read(ROOT / "memory" / "PROGRESS.md").split("## Earlier work", 1)[0].strip()[:920])
        print("Latest owner direction")
        for row in list(feedback.values())[-2:]:
            print(row["id"], row["decision"][:235])
        lesson = ledger("lessons")[-1]
        print(lesson["id"], lesson["technique"][:230])
        print("Recent concepts", ", ".join(r["id"] + " " + r["name"]
              for r in list(concepts.values())[-7:]))
        if args.value:
            row = concepts.get(args.value)
            require(row, "Unknown concept ID")
            print(row["id"], row["interaction"][:320], row["status"][:150])
    if args.mode == "resume":
        print(read(ROOT / "memory" / "PREFERENCES.md"))
        print(read(ROOT / "memory" / "PROGRESS.md"))
        print("Latest feedback", feedback[next(reversed(feedback))])
        print("Latest recorded review:", ledger("reviews")[-1])
        print("Development records:", [(r["id"], r["concept"], r["revision"], r["decision"])
              for r in feedback.values() if r["kind"] == "build"])
    if args.mode == "lookup":
        entries = knowledge("patterns") + knowledge("preferences") + knowledge("quality")
        for row in knowledge("dataset") + [knowledge("benchmark")]:
            entries.extend(row["evidence"])
            entries.append(row)
        entries += list(concepts.values()) + list(feedback.values()) + ledger("reviews") + ledger("lessons")
        match = [r for r in entries if r["id"] == args.value]
        require(len(match) == 1, "Supply one unique record ID")
        print(json.dumps(match[0], ensure_ascii=False, indent=2))
    if args.mode in ("packet", "gate"):
        require(args.value, "Provide the private packet directory")
        result = packet(Path(args.value), concepts)
        if args.mode == "gate":
            gate(*result, feedback)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, OSError, TypeError, AttributeError) as error:
        sys.exit(f"BLOCKED: {error}")
