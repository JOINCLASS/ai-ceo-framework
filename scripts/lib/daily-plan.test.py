#!/usr/bin/env python3
"""Tests for daily-plan.py (prerequisites and the quality gate). Run: python3 daily-plan.test.py"""
import importlib.util
import io
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

spec = importlib.util.spec_from_file_location("daily_plan", Path(__file__).with_name("daily-plan.py"))
plan = importlib.util.module_from_spec(spec)
spec.loader.exec_module(plan)

HEADER = "| # | dept | state | task | impact | done when | measure on | result |\n|---|---|---|---|---|---|---|---|\n"


class PlanTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path = Path(self.dir.name) / "plan.md"
        os.environ["DAILY_PLAN_FILE"] = str(self.path)

    def tearDown(self):
        del os.environ["DAILY_PLAN_FILE"]
        self.dir.cleanup()

    def write(self, *rows):
        self.path.write_text(HEADER + "\n".join(rows) + "\n", encoding="utf-8")

    def run_cmd(self, *args):
        sys.argv = ["daily-plan.py", *args]
        out = io.StringIO()
        with redirect_stdout(out):
            code = plan.main()
        return code, out.getvalue().strip()

    def state(self, num):
        return self.run_cmd("row", num)[1].split("\x1f")[0]

    def test_waits_for_prerequisite(self):
        self.write("| 1 | dev | doing | build | revenue | works | | |",
                   "| 2 | marketing | todo | announce it (after: #1) | promotion | draft | | |")
        self.assertEqual(self.run_cmd("next", "marketing")[0], 1)
        self.assertEqual(self.state("2"), "todo")

    def test_runs_after_prerequisite_done(self):
        self.write("| 1 | dev | done | build | revenue | works | | x |",
                   "| 2 | marketing | todo | announce it (after: #1) | promotion | draft | | |")
        code, out = self.run_cmd("next", "marketing")
        self.assertEqual((code, out.split("\t")[0]), (0, "2"))
        self.assertEqual(self.state("2"), "doing")

    def test_skips_when_prerequisite_failed(self):
        self.write("| 1 | dev | failed | build | revenue | works | | |",
                   "| 2 | marketing | todo | announce (after: #1, #3) | promotion | draft | | |",
                   "| 3 | dev | done | fix | improvement | fixed | | |")
        self.assertEqual(self.run_cmd("has", "marketing")[0], 1)
        self.assertEqual(self.state("2"), "skipped")
        self.assertIn("prerequisite #1 is failed", self.run_cmd("row", "2")[1])

    def test_gate_reject_once_then_fail(self):
        self.write("| 1 | sales | done | proposal | revenue | 3 pages | | proposal.md |")
        self.run_cmd("gate", "1", "reject", "no sources")
        self.assertEqual(self.state("1"), "todo")
        self.assertIn("rejected once: no sources", self.run_cmd("next", "sales")[1])
        # the agent redoes the work and marks it done again; a second reject fails the row
        self.path.write_text(self.path.read_text(encoding="utf-8").replace("| doing |", "| done |"), encoding="utf-8")
        self.run_cmd("gate", "1", "reject", "still none")
        self.assertEqual(self.state("1"), "failed")
        self.assertIn("rejected again: still none", self.run_cmd("row", "1")[1])

    def test_gate_pass_keeps_done(self):
        self.write("| 1 | legal | done | review terms | improvement | 3 findings | | review.md |")
        self.run_cmd("gate", "1", "pass")
        self.assertEqual(self.state("1"), "done")
        self.assertIn("review.md (quality gate passed)", self.run_cmd("row", "1")[1])

    def test_gate_ignores_rows_not_done(self):
        self.write("| 1 | legal | awaiting-approval | review terms | improvement | 3 findings | | |")
        self.assertEqual(self.run_cmd("gate", "1", "reject", "x")[0], 1)
        self.assertEqual(self.state("1"), "awaiting-approval")

    def test_finish_marks_unfinished_row_failed(self):
        self.write("| 1 | dev | doing | fix | improvement | fixed | | |")
        self.run_cmd("finish", "1")
        self.assertEqual(self.state("1"), "failed")

    def test_reason_pipe_does_not_break_table(self):
        self.write("| 1 | dev | done | fix | improvement | fixed | | a |")
        self.run_cmd("gate", "1", "reject", "A|B")
        self.assertEqual(len(self.path.read_text(encoding="utf-8").splitlines()[2].split("|")), 10)


if __name__ == "__main__":
    unittest.main()
