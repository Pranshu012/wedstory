"""Offline maintenance for the Vowra field study. Standard library only."""
import argparse, hashlib, json, re
from pathlib import Path
from collections import Counter
ROOT = Path(__file__).resolve().parent

def read(name):
    return json.loads((ROOT / (name + ".json")).read_text(encoding="utf-8"))

def require(ok, text):
    if not ok:
        raise ValueError(text)

def digest(p):
    with p.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def inventory(folder):
    old = {r["sha256"]:r for r in read("manifest")}
    seen=set()
    for p in sorted(Path(folder).rglob("*")):
        if not p.is_file() or p.name.startswith("."):
            continue
        h=digest(p)
        print("DUPLICATE" if h in seen else old.get(h,{}).get("id","NEW"),p.name,h)
        seen.add(h)
    for h in old.keys()-seen:
        print("MISSING",old[h]["id"])

def check():
    src=read("manifest")
    data=read("dataset")
    owner=read("benchmark")
    require(len({s["sha256"] for s in src})==len(src),"duplicate sources")
    require([s["id"] for s in src]==[r["id"] for r in data],"manifest order or coverage")
    ids=set()
    for source,r in zip(src,data):
        key=r["id"]
        require(all(r.get(k)==v for k,v in source.items()),key+" metadata drift")
        require(r["evidence"] and r["tags"] and r["interpretation"] and r["boundary"],key)
        text=(ROOT/"records"/(key+".md")).read_text()
        for e in r["evidence"]:
            t=e["at_s"]
            require(t is None if r["duration_s"] is None else 0<=t<=r["duration_s"],e["id"]+" time")
            require(e["id"].startswith(key+".") and e["id"] not in ids and e["observation"] in text,e["id"])
            ids.add(e["id"])
    text=(ROOT/"records/W01.md").read_text()
    for e in owner["evidence"]:
        require(e["id"] not in ids and e["observed"] in text,e["id"])
        ids.add(e["id"])
    for name in ("patterns","preferences"):
        for row in read(name):
            require(row["evidence"] and set(row["evidence"])<=ids,row["id"]+" orphan evidence")
    q=read("quality")
    require(sum(x["weight"] for x in q)==100,"rubric total")
    require({i for row in q for i in row["patterns"]}<={p["id"] for p in read("patterns")},"quality pattern")
    events=set()
    for line in (ROOT/"feedback.jsonl").read_text().splitlines():
        entry=json.loads(line)
        require(entry["id"] not in events and entry["decision"] and entry["scope"],"ledger")
        events.add(entry["id"])
    for path in ROOT.rglob("*"):
        if path.is_file() and not path.name.startswith("."):
            require(path.suffix in {".md",".py",".json",".jsonl",".html"},str(path))
            if path.suffix==".md":
                for link in re.findall(r'\]\(([^)]+)\)',path.read_text()):
                    if not link.startswith(("https:","#")):
                        require((path.parent/link.split("#")[0]).exists(),str(path)+" "+link)
    print("OK",len(data),"local references,",len(ids)-len(owner["evidence"]),"local anchors,",len(owner["evidence"]),"benchmark entries,",len(events),"owner signals")

def render():
    check()
    report={name:read(name) for name in ("dataset","benchmark","preferences","patterns","quality","palette")}
    a=report["dataset"]
    # Edition 1 has authored counts, sections and comparisons. Prevent stale publication.
    require(len(a)==18 and len(report["benchmark"]["evidence"])==38 and sum(len(r["evidence"]) for r in a)==230,"Update editorial totals and edition labels in report-template.html before re-rendering")
    require(Counter(x["opening"] for x in a)==Counter(envelope=11,gate=3,curtain=1,still=1,**{"photo strip":1,"in scene":1}),"Review chart categories")
    require({x['id'] for x in a}==set(report['palette']),"palette coverage")
    template=(ROOT/"report-template.html").read_text()
    payload=json.dumps(report,ensure_ascii=False).replace("<",r"\u003c")
    (ROOT/"REPORT.html").write_text(template.replace("__DATA__",payload),encoding="utf-8")

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=["check","render","inventory","find"])
    parser.add_argument("value",nargs="?")
    args=parser.parse_args()
    if args.action=="check": check()
    elif args.action=="render": render()
    elif args.action=="inventory": inventory(args.value or ROOT.parents[1]/"Training DataSet")
    else:
        for r in read("dataset")+read("benchmark")["evidence"]+read("patterns")+read("preferences"):
            if (args.value or "").casefold() in json.dumps(r,ensure_ascii=False).casefold():
                print(r["id"],r.get("title",r.get("label")))
