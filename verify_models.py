"""Cross-check the Python and browser implementations using only Node and Python."""
from itertools import product
import json
from math import isclose
from pathlib import Path
import subprocess

from game_theory import coordination, public_goods


def verify():
    # Order of the public-goods arguments: n, theta, c, A, d, delta.
    cases = list(product([1, 2, 4, 10], [.1, 1, 3], [1, 1.3], [1, 1.5],
                         [.5, 1, 2], [0, .05, .2, 1, 3]))
    credits = [(i / 20, j / 20) for i in range(31) for j in range(31)]
    script = """
        const { invest, coord } = require('./model.js');
        const [xs, gs] = JSON.parse(require('node:fs').readFileSync(0, 'utf8'));
        console.log(JSON.stringify([xs.map(x => invest(...x)), gs.map(g => coord(...g))]));
    """
    raw = subprocess.check_output(
        ["node", "-e", script], input=json.dumps([cases, credits]),
        cwd=Path(__file__).resolve().parent, text=True,
    )
    investments, games = json.loads(raw)
    if len(investments) != len(cases) or len(games) != len(credits):
        raise AssertionError("Node returned an incomplete set of cases")

    def compare(field, a, b):
        if not isclose(a, b, rel_tol=1e-11, abs_tol=1e-11):
            raise AssertionError(f"{field} at {args}: Python {a}, JavaScript {b}")

    for args, js in zip(cases, investments):
        py = public_goods(*args)
        for key in ("nash", "planner"):
            for name in ("total", "ratio", "welfare"):
                compare(f"{key}.{name}", py[key][name], js[key][name])
            for value in py[key]["contributions"]:
                compare(f"{key}.perAgent", value, js[key]["perAgent"])

    for args, js in zip(credits, games):
        py = coordination(*args)
        if (set(py["pure"]) != set(js["pure"])
                or py["all_profiles"] != js["allMixed"]
                or (py["mixed_p_C"] is None) != (js["mixed"] is None)):
            raise AssertionError(f"Different equilibria at {args}")
        if py["mixed_p_C"] is not None:
            compare("mixed probability", py["mixed_p_C"], js["mixed"])
        for profile in ("CC", "CF", "FC", "FF"):
            for actor in (0, 1):
                compare(profile, py["payoffs"][profile][actor], js["payoffs"][profile][actor])
    print(f"PASS  {len(cases)} investment cases and {len(credits)} coordination games")


if __name__ == "__main__":
    verify()
