"""Check Register links against the Policies sheet, without changing the release.

Run python3 tools/check_policy_links.py --live before publishing, or pass the
path of a CSV export of the whole Policies tab (including row 1). A mismatch
reports any exact replacement row for review. Never move a link on title alone.
"""
import argparse
import csv
import io
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = ROOT / "docs/research/policy-excerpts-2026-10-09.json"

# Contributor cells with a changed affiliation or an added profile line.
# Keep the original credit and allow only the observed alternate value.
ALTERNATES = {132: "Kevin R. Guidry", 87: "Benjamin Tausig @burrata.bsky.social",
              92: "David McHugh LinkedIn"}


def normalize(value):
    return " ".join(value.split())


def differences(item, cells):
    if len(cells) < 6:
        return ["missing row or columns"]
    changed = [field for col, field in ((0, "course"), (2, "source_text"),
                                        (4, "rights_as_stated"), (5, "institution"))
               if normalize(cells[col]) != normalize(item[field])]
    if normalize(cells[3]) not in (item["contributor"], ALTERNATES.get(item["row"])):
        changed.append("contributor")
    return changed


def check(policy, snapshot, rows):
    """Return failures, using 1-based spreadsheet row numbers throughout."""
    records = {item["row"]: item for item in snapshot["examples"]}
    errors = []
    for tier in policy["tiers"]:
        for q in tier["items"]:
            item = records[q["source_row"]]
            n = q["live_row"]
            label = f'{q["who"]}, row {n}'
            if q["source_url"] != f'{snapshot["source_url"]}&range=A{n}:F{n}':
                errors.append(f"{label}: the URL does not match the recorded row")
            changed = differences(item, rows[n - 1] if 1 <= n <= len(rows) else [])
            if changed:
                candidates = [i for i, row in enumerate(rows, 1) if not differences(item, row)]
                errors.append(f'{label}: changed {", ".join(changed)}. Exact matches: {candidates}')
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--live", action="store_true", help="Read the public Policies tab")
    source.add_argument("csv_file", type=Path, nargs="?", help="Full Policies CSV export")
    args = parser.parse_args()
    snapshot = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    policy = json.loads((ROOT / "data/register.json").read_text(encoding="utf-8"))["policy"]
    try:
        if args.live:
            url = snapshot["source_url"].replace("/edit#gid=", "/export?format=csv&gid=")
            with urlopen(url, timeout=30) as response:
                text = response.read().decode("utf-8-sig")
        else:
            text = args.csv_file.read_text(encoding="utf-8-sig")
        rows = list(csv.reader(io.StringIO(text, newline=""), strict=True))
    except (OSError, UnicodeError, csv.Error) as exc:
        parser.error(f"Could not read the policy export: {exc}")
    if not any(len(row) >= 6 for row in rows):
        parser.error("Expected a public Policies CSV with at least columns A through F.")
    errors = check(policy, snapshot, rows)
    if errors:
        raise SystemExit("\n".join(errors))
    print("All policy links match course, text, contributor, rights and institution.")


if __name__ == "__main__":
    main()
