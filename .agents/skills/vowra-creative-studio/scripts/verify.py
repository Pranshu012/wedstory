"""Run existing WedStory checks, keeping verbose diagnostics outside the checkout."""
import argparse
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--focus", help="Only run the renderer's browser spec and build")
    parser.add_argument("--list", action="store_true", help="Show the plan without running it")
    args = parser.parse_args()
    if not (Path("lib/catalogue.ts").is_file() and Path("tests/pages.mjs").is_file()):
        parser.error("Run from the WedStory root")
    if args.focus:
        if not re.fullmatch("[a-z0-9-]+", args.focus):
            parser.error("Pass a renderer test filename without .spec.ts")
        spec = "tests/browser/" + args.focus + ".spec.ts"
        if not Path(spec).is_file():
            parser.error("No such spec")
        steps = [("build", ["npm", "run", "build"]),
                 ("focused", ["npm", "run", "test:e2e", "--", spec])]
    else:
        steps = [("memory", [sys.executable, str(Path(__file__).with_name("studio.py")), "check"]),
                 ("lint", ["npm", "run", "lint"]),
                 ("types", ["npm", "run", "typecheck"]),
                 ("unit", ["npm", "test"]),
                 ("pages-build", ["npm", "run", "build"]),
                 ("pages", ["node", "tests/pages.mjs"]),
                 ("build", ["npm", "run", "build"]),
                 ("browser", ["npm", "run", "test:e2e"])]
    if args.list:
        for label, command in steps:
            print(label, *command)
        return
    root = Path(tempfile.mkdtemp(prefix="vowra-checks-"))
    print("Private logs", root, flush=True)
    for label, command in steps:
        env = os.environ.copy()
        env.pop("NEXT_PUBLIC_BASE_PATH", None)
        env.pop("NEXT_PUBLIC_SITE_URL", None)
        if label == "pages-build":
            env.update(NEXT_PUBLIC_BASE_PATH="/wedstory",
                       NEXT_PUBLIC_SITE_URL="https://pranshu012.github.io")
        log = root / (label + ".log")
        with log.open("w") as output:
            result = subprocess.run(command, env=env, stdout=output, stderr=subprocess.STDOUT)
        lines = log.read_text(errors="replace").splitlines()
        if result.returncode:
            print("FAILED", label, log)
            print("\n".join(line[:180] for line in lines[-10:]))
            return 1
        summary = next((line.strip() for line in reversed(lines)
                        if re.search(r"^Verified |^ℹ pass |^OK |^\s*\d+ passed", line)), "")
        print("PASS", label, summary[:140], flush=True)
    return 0

if __name__ == "__main__":
    sys.exit(main())
