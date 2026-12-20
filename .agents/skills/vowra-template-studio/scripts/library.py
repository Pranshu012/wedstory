#!/usr/bin/env python3
"""Search the Vowra studio library or check its internal consistency."""
import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[4]
LIB = ROOT / "design-intelligence"
SKILL = Path(__file__).resolve().parents[1]


def read(name):
    return json.loads((LIB / (name + ".json")).read_text(encoding="utf-8"))


def check(refs, ideas, competitors):
    def require(condition, message):
        if not condition:
            raise ValueError(message)

    def unique(rows, field):
        values = [row[field] for row in rows]
        require(len(values) == len(set(values)), "Repeated " + field)

    def required(row, keys):
        for field in keys.split():
            require(row.get(field) not in (None, "", [], {}), f"{row.get('id')} missing {field}")

    for rows in (refs, ideas, competitors):
        unique(rows, "id")
    unique(refs, "url")
    unique(ideas, "name")
    sources = {r["id"]: r for r in refs}
    for r in refs:
        rid = r["id"]
        required(r, "id url title platform accessed category market composition tone feature opportunity limitations rights tags evidence")
        require(re.fullmatch(r"R[0-9]{2,}", rid), rid)
        require({"creator","colour","typography","media","motion","mobile"} <= r.keys(), rid + " missing observation keys")
        link = urlparse(r["url"])
        require(link.scheme in ("http","https") and link.hostname and not link.username, rid + " URL")
        date.fromisoformat(r["accessed"])
        require(r["category"] == r["tags"][0] and len(set(r["tags"])) == len(r["tags"]), rid + " tags")
        require(r["evidence"] in {"guest","market","mobile","index","text","post","show","shot"}, rid + " evidence")
    for d in competitors:
        base = sources[d["id"]]
        required(d, "company position advertisedPrice customisation guestExperience hypothesis")
        for key in ("url","accessed","mobile","measurement"):
            require(d.get(key) == base.get(key), d["id"] + " stale " + key)
        require(set(d.get("additionalReferences",[])) <= sources.keys(), d["id"] + " missing source")
    require(sorted(d["rank"] for d in ideas) == list(range(1,len(ideas)+1)), "Invalid ranks")
    for item in ideas:
        cid = item["id"]
        required(item, "name audience collection promise story opening palette fonts art photos layout interaction difference risk complexity mobile why sources")
        require(re.fullmatch(r"C[0-9]{2,}",cid),cid)
        require(item["status"] in {"proposed","approved","in progress","review","released","parked"},cid + " status")
        require(set(item["sources"]) <= sources.keys(),cid + " broken references")
        require(len({sources[n]["creator"] for n in item["sources"]}) >= 2,cid + " needs independent sources")
        require(all(re.fullmatch("#[a-fA-F0-9]{6}",v) for v in item["palette"]),cid + " palette")
        scores = item["scores"]
        require(set(scores)=={"appeal","originality","culture","feasibility"} and all(type(v) is int and 1<=v<=5 for v in scores.values()) and sum(scores.values()) == item["total"],cid + " scores")
        if "brief" in item:
            brief = (LIB / item["brief"]).resolve()
            require((LIB/"briefs") in brief.parents and brief.is_file(),cid + " brief missing")
    for folder in (LIB, SKILL):
        for path in folder.rglob("*.md"):
            for link in re.findall(r"\]\(([^)]+)\)",path.read_text(encoding="utf-8")):
                if not link.startswith(("https://","http://","#")):
                    require((path.parent / link.split("#")[0]).is_file(),f"{path.name}: broken link {link}")
    print(f"Checked {len(refs)} references, {len(competitors)} competitors, {len(ideas)} concepts and {sum('brief' in d for d in ideas)} brief paths.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["check","find","next"])
    parser.add_argument("terms",nargs="*")
    args = parser.parse_args()
    refs, ideas, vendors = (read(k) for k in ("references","concepts","competitors"))
    if args.action == "check":
        check(refs,ideas,vendors)
    elif args.action == "next":
        approved = sorted((d for d in ideas if d["status"]=="approved"),key=lambda d:d["rank"])
        print(approved[0]["id"] + " · " + approved[0]["name"] if approved else "No approved design. Recommend only and await selection.")
    else:
        if not args.terms:
            parser.error("find requires one or more words, tags or IDs")
        for row in refs+ideas:
            content = json.dumps(row,ensure_ascii=False).casefold()
            if "brief" in row:
                path = (LIB / row["brief"]).resolve()
                if (LIB / "briefs") in path.parents:
                    content += " " + path.read_text(encoding="utf-8").casefold()
            if all(term.casefold() in content for term in args.terms):
                print(row["id"],row.get("title") or row.get("name"),"·",row.get("opportunity") or row["promise"])


if __name__=="__main__":
    try:
        main()
    except (ValueError,KeyError,OSError,TypeError,IndexError) as error:
        sys.exit(f"Library error: {error}")
