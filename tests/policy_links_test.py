"""Offline checks for the archived records and the replacement spreadsheet links."""
import json
from pathlib import Path
import re
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from check_policy_links import SNAPSHOT, check

# Independently located on December 13, 2026. Do not derive expected positions
# from the links being tested. Recheck against an export before updating this map.
ROWS = {3: 4, 10: 11, 15: 16, 32: 33, 50: 52, 72: 76, 73: 77, 87: 92,
        90: 95, 91: 96, 92: 97, 102: 107, 109: 114, 114: 119, 120: 125,
        130: 135, 132: 137, 151: 156, 171: 176, 202: 208, 207: 213}


class PolicyLinks(unittest.TestCase):
    def setUp(self):
        self.policy = json.loads((ROOT / "data/register.json").read_text(encoding="utf-8"))["policy"]
        self.snapshot = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
        self.rows = [[] for _ in range(max(ROWS.values()))]
        for item in self.snapshot["examples"]:
            self.rows[ROWS[item["row"]] - 1] = [
                item["course"], "", item["source_text"], item["contributor"],
                item["rights_as_stated"], item["institution"]]

    def test_dated_records_and_live_links(self):
        source = self.policy["source"]
        self.assertEqual(source["live_checked"], "2026-12-13")
        self.assertEqual(source["snapshot"], "https://github.com/Lewis-U-Lib/What-If-AI/blob/"
                         "f4e4c9a5ea9162fbe4c648c6942e172d018808d8/docs/research/policy-excerpts-2026-10-09.json")
        lines = SNAPSHOT.read_text(encoding="utf-8").splitlines()
        items = [item for tier in self.policy["tiers"] for item in tier["items"]]
        self.assertCountEqual([q["source_row"] for q in items], ROWS.keys())
        for q in items:
            start, end = map(int, re.fullmatch(r"L(\d+)-L(\d+)", q["snapshot_lines"]).groups())
            archived = json.loads("\n".join(lines[start - 1:end]).rstrip(","))
            self.assertEqual(archived["row"], q["source_row"])
            self.assertEqual(archived["contributor"], q["who"])
            self.assertEqual(archived["quote"], q["quote"])
            self.assertEqual(ROWS[q["source_row"]], q["live_row"])
        self.assertEqual(check(self.policy, self.snapshot, self.rows), [])

    def test_inserted_row_is_reported_with_a_new_locator(self):
        self.rows.insert(134, ["Other course"] * 6)
        errors = check(self.policy, self.snapshot, self.rows)
        self.assertTrue(any("Feliciano, row 135" in e and "Exact matches: [136]" in e for e in errors))

    def test_changed_terms_never_match_on_title_alone(self):
        self.rows[134][4] = "Public Domain"
        errors = check(self.policy, self.snapshot, self.rows)
        self.assertEqual(len(errors), 1)
        self.assertIn("rights_as_stated", errors[0])
        self.assertIn("Exact matches: []", errors[0])
