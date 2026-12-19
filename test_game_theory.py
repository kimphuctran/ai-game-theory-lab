"""Independent numerical checks. Run with python -m unittest -v."""
import csv
from io import StringIO
from contextlib import redirect_stdout
import json
from math import log1p, sqrt
import unittest

from game_theory import coordination, main, public_goods


class PublicGoodsTests(unittest.TestCase):
    def test_table_13(self):
        # Kim Phuc Tran, arXiv:2606.00729v3, section 7.3. Five decimal places.
        rows = [(0, 1, 1.56155, 1.13629, 1.27162),
                (.05, .92972, 1.35743, 1.05833, 1.15490),
                (.20, .80093, 1.07811, .91245, .96638),
                (1, .55927, .68154, .63158, .64810)]
        for delta, *expected in rows:
            with self.subTest(delta=delta):
                model = public_goods(delta=delta)
                for key, ref in zip(("total", "welfare"), (expected[:2], expected[2:])):
                    for group, value in zip(("nash", "planner"), ref):
                        self.assertAlmostEqual(model[group][key], value, places=5)

    def test_closed_form(self):
        model = public_goods()
        self.assertAlmostEqual(model["nash"]["total"], 1)
        self.assertAlmostEqual(model["planner"]["total"], (sqrt(17) - 1) / 2)
        self.assertAlmostEqual(model["nash"]["welfare"], 2 * log1p(1) - .25)

    def test_single_institution(self):
        model = public_goods(n=1, theta=3, c=2, delta=.25)
        self.assertEqual(model["nash"], model["planner"])

    def test_heterogeneous_optima(self):
        # Evaluate payoffs directly when one actor changes its effort.
        theta, costs = [1, 2, 1.5], [2, .5, 3]
        for delta in (0, .1, 1, 10):
            model = public_goods(3, theta, costs, 1.5, 2, delta)
            self.assertGreater(model["welfare_gain"], 0)
            self.assertGreater(model["contribution_gap"], 0)
            if delta > 0:
                self.assertLess(model["planner"]["total"], sqrt(2 / delta))
            for solution in ("nash", "planner"):
                row = model[solution]
                efforts = row["contributions"]
                self.assertAlmostEqual(sum(efforts), row["total"])

                def reward(i, change):
                    x = efforts.copy()
                    x[i] += change
                    total = sum(x)
                    b = log1p(1.5 * total / (2 + delta * total**2))
                    u = [t * b - c * z**2 / 2 for t, c, z in zip(theta, costs, x)]
                    return u[i] if solution == "nash" else sum(u)

                for i, effort in enumerate(efforts):
                    ref = row["payoffs"][i] if solution == "nash" else row["welfare"]
                    self.assertAlmostEqual(reward(i, 0), ref)
                    h = 1e-6
                    slope = (reward(i, h) - reward(i, -h)) / (2 * h)
                    self.assertAlmostEqual(slope, 0, places=7)
                    for trial in (0, .5 * effort, 1.5 * effort, 5):
                        self.assertLess(reward(i, trial - effort), ref)

    def test_bad_inputs(self):
        for args in ({"n": 0}, {"n": 1.2}, {"theta": [1, 2, 3]}, {"theta": 0},
                     {"c": -1}, {"delta": -.1}, {"d": 0}, {"A": float("inf")}):
            with self.assertRaises(ValueError):
                public_goods(**args)


class CoordinationTests(unittest.TestCase):
    def test_original(self):
        game = coordination()
        self.assertEqual(game["pure"], ["FF"])
        self.assertEqual(game["payoffs"], {"CC": [3, 3], "CF": [0, 4],
                                           "FC": [4, 0], "FF": [1, 1]})
        self.assertIsNone(game["mixed_p_C"])

    def test_best_responses_and_transfers(self):
        for g, m in [(0, 0), (0, .9), (.7, .3), (0, 2), (.4, 1),
                     (1, .5), (1, 0), (1.1, 2)]:
            game = coordination(g, m)
            u = game["payoffs"]
            for pair, (a, b) in u.items():
                flip = {"C": "F", "F": "C"}
                can_gain = (u[flip[pair[0]] + pair[1]][0] > a or
                            u[pair[0] + flip[pair[1]]][1] > b)
                self.assertEqual(pair in game["pure"], not can_gain)
                transfer = g * pair.count("C") + (2 * m if pair == "CC" else 0)
                self.assertAlmostEqual(a + b - transfer, game["value_excluding_transfers"][pair])

    def test_mixed_and_ties(self):
        game = coordination(.4, 1.2)
        self.assertEqual(game["pure"], ["CC", "FF"])
        p, u = game["mixed_p_C"], game["payoffs"]
        self.assertAlmostEqual(p, .5)
        self.assertAlmostEqual(p * u["CC"][0] + (1 - p) * u["CF"][0],
                               p * u["FC"][0] + (1 - p) * u["FF"][0])
        for g, m in ((.7, .3), (1, .6)):
            weak = coordination(g, m)
            self.assertEqual(weak["pure"], ["CC", "FF"])
            self.assertIsNone(weak["mixed_p_C"])
            self.assertFalse(weak["all_profiles"])
        tie = coordination(1, 0)
        self.assertTrue(tie["all_profiles"])
        self.assertEqual(len(tie["pure"]), 4)
        self.assertEqual(coordination(1.5, 0)["pure"], ["CC"])

    def test_invalid_incentives(self):
        for pair in ((-.2, .3), (0, -.2), (float("nan"), 1)):
            with self.assertRaises(ValueError):
                coordination(*pair)


class CommandTests(unittest.TestCase):
    def test_exports(self):
        with redirect_stdout(StringIO()) as stream:
            main(["--n", "3", "--theta", "1,2,3", "--delta", ".2", "--json"])
        data = json.loads(stream.getvalue())
        self.assertEqual(data["public_goods"]["parameters"]["theta"], [1, 2, 3])
        with redirect_stdout(StringIO()) as stream:
            main(["--csv", "--m", "2"])
        rows = list(csv.DictReader(StringIO(stream.getvalue())))
        mixed = [r["value"] for r in rows if r["metric"] == "mixed_p_C"]
        self.assertEqual(mixed, ["0.5"])


if __name__ == "__main__":
    unittest.main()
