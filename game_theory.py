"""Game theory for shared AI capability, standard-library implementation.

The public-goods model and two-institution payoffs follow Kim Phuc Tran,
arXiv:2606.00729v3, sections 5.1, 5.2 and 7.3 (Table 13).
The credits g and m are teaching extensions. All quantities are illustrative.
Run python game_theory.py --help for the command-line options.
"""
import argparse
import csv
from fractions import Fraction
import json
from math import fsum, isfinite, log1p, sqrt
import sys


def _scalar(value, name, allow_zero=False):
    value = float(value)
    if not isfinite(value) or value < 0 or (not allow_zero and value == 0):
        sign = "nonnegative" if allow_zero else "positive"
        raise ValueError(f"{name} must be finite and {sign}")
    return value


def _vector(data, name, n):
    if isinstance(data, str):
        data = data.split(",")
    if isinstance(data, (int, float)):
        data = [data]
    vector = [_scalar(value, name) for value in data]
    if len(vector) == 1:
        return vector * n
    if len(vector) != n:
        raise ValueError(f"{name} needs one value or exactly {n} values")
    return vector


def marginal(total, A, d, delta):
    """Derivative of log(1 + A X / (d + delta X^2)) at X = total."""
    friction = delta * total * total
    denom = d + friction
    return (A / (denom + A * total)) * ((d - friction) / denom)


def _root(k, A, d, delta):
    # X = k f'(X). The right side starts at k A/d and decreases until
    # benefits peak. Bisection also works when there is no finite peak.
    lo, hi = 0.0, min(k * A / d, sqrt(k))
    if delta > 0:
        hi = min(hi, sqrt(d / delta))
    if not isfinite(hi) or hi <= 0:
        raise ValueError("rescale coefficients to a finite numerical range")
    for _ in range(120):
        mid = lo + (hi - lo) / 2
        if mid == lo or mid == hi:
            break
        if mid < k * marginal(mid, A, d, delta):
            lo = mid
        else:
            hi = mid
    total = lo + (hi - lo) / 2
    if abs(total - k * marginal(total, A, d, delta)) > 1e-8 * total:
        raise ValueError("rescale coefficients for a numerically stable root")
    return total


def public_goods(n=2, theta=1, c=1, A=1, d=1, delta=0):
    """Return Nash and welfare-maximising contributions for n institutions.

    theta and c can be scalars or sequences of length n. The constant d
    combines baseline dissipation and the regularisation term D0 + epsilon.
    The model assumes n >= 2. Setting n = 1 checks the no-spillover case.
    """
    if not isinstance(n, int) or isinstance(n, bool) or n < 1:
        raise ValueError("n must be a positive integer")
    A = _scalar(A, "A")
    d = _scalar(d, "d")
    delta = _scalar(delta, "delta", allow_zero=True)
    theta, c = _vector(theta, "theta", n), _vector(c, "c", n)
    aggregate_benefit = fsum(theta)

    def allocate(weights):
        k = fsum(weights)
        total = _root(k, A, d, delta)
        x = [total * (weight / k) for weight in weights]
        ratio = A * total / (d + delta * total * total)
        benefit = log1p(ratio)
        costs = [rate * xi * xi / 2 for rate, xi in zip(c, x)]
        payoffs = [weight * benefit - cost for weight, cost in zip(theta, costs)]
        return dict(total=total, contributions=x, ratio=ratio,
                    cost=fsum(costs), payoffs=payoffs, welfare=fsum(payoffs))

    # Each agent internalises its own benefit at Nash. The planner also
    # counts the benefits that its contribution gives to the other agents.
    nash = allocate([t / rate for t, rate in zip(theta, c)])
    planner = allocate([aggregate_benefit / rate for rate in c])
    return dict(parameters=dict(n=n, theta=theta, c=c, A=A, d=d, delta=delta),
                nash=nash, planner=planner,
                contribution_gap=planner["total"] - nash["total"],
                welfare_gain=planner["welfare"] - nash["welfare"])


def coordination(g=0, m=0):
    """Classify every equilibrium in the symmetric two-institution game.

    Pay each contributor g and pay each actor m more if both coordinate.
    At opponent cooperation probability p, the gain from C over F is
    g - 1 + m p. Read decimal inputs as exact fractions for tie detection.
    """
    _scalar(g, "g", allow_zero=True)
    _scalar(m, "m", allow_zero=True)
    g, m = Fraction(str(g)), Fraction(str(m))
    base = {"CC": (3, 3), "CF": (0, 4), "FC": (4, 0), "FF": (1, 1)}
    net = {profile: [float(value + (g if action == "C" else 0)
                           + (m if profile == "CC" else 0))
                     for value, action in zip(values, profile)]
           for profile, values in base.items()}
    # Compare against a switch for each institution, including weak ties.
    diff = {"C": g + m - 1, "F": g - 1}
    pure = [s for s in base if
            all((1 if s[i] == "C" else -1) * diff[s[1 - i]] >= 0
                for i in (0, 1))]
    all_profiles = g == 1 and m == 0
    mixed = None
    if all_profiles:
        case = "all probability pairs are equilibria"
    elif g < 1 < g + m:
        case = "two strict pure equilibria and one symmetric mixed equilibrium"
        mixed = float((1 - g) / m)
    elif g == 1:
        case = "strict CC and weak FF"
    elif g + m == 1:
        case = "weak CC and strict FF"
    elif g > 1:
        case = "unique CC"
    else:
        case = "unique FF"
    # Count transfers in private payoffs. Remove them for combined value
    # across the two recipients and the external funder.
    return dict(g=float(g), m=float(m), payoffs=net, pure=pure,
                mixed_p_C=mixed, all_profiles=all_profiles, case=case,
                value_excluding_transfers={s: sum(v) for s, v in base.items()})


def write_csv(output, goods, game):
    """Write aggregate and individual results in long format."""
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(["game", "case", "actor", "metric", "value"])
    for name in ("n", "A", "d", "delta"):
        writer.writerow(["public_goods", "input", "", name, goods["parameters"][name]])
    for name in ("theta", "c"):
        for i, value in enumerate(goods["parameters"][name], 1):
            writer.writerow(["public_goods", "input", i, name, value])
    for key in ("nash", "planner"):
        for name in ("total", "ratio", "cost", "welfare"):
            writer.writerow(["public_goods", key, "", name, goods[key][name]])
        for name in ("contributions", "payoffs"):
            for i, value in enumerate(goods[key][name], 1):
                writer.writerow(["public_goods", key, i, name, value])
    for name in ("contribution_gap", "welfare_gain"):
        writer.writerow(["public_goods", "comparison", "", name, goods[name]])
    for name in ("g", "m"):
        writer.writerow(["coordination", "input", "", name, game[name]])
    for profile, pair in game["payoffs"].items():
        for i, payoff in enumerate(pair, 1):
            writer.writerow(["coordination", profile, i, "payoff", payoff])
        writer.writerow(["coordination", profile, "", "pure_nash", profile in game["pure"]])
        writer.writerow(["coordination", profile, "", "value_excluding_transfers",
                         game["value_excluding_transfers"][profile]])
    for name in ("case", "mixed_p_C", "all_profiles"):
        writer.writerow(["coordination", "equilibria", "", name, game[name]])


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.ArgumentDefaultsHelpFormatter)
    parser.add_argument("--n", type=int, default=2, help="number of contributors")
    parser.add_argument("--theta", default="1", help="benefit weight or comma-separated weights")
    parser.add_argument("--c", default="1", help="cost coefficient or comma-separated coefficients")
    parser.add_argument("--A", type=float, default=1, help="shared resource productivity")
    parser.add_argument("--d", type=float, default=1, help="baseline D0 + epsilon")
    parser.add_argument("--delta", type=float, default=0, help="coordination cost coefficient")
    parser.add_argument("--g", default="0", help="credit to each institution choosing C")
    parser.add_argument("--m", default="0", help="extra credit per institution at CC")
    fmt = parser.add_mutually_exclusive_group()
    fmt.add_argument("--json", action="store_true", help="write JSON to standard output")
    fmt.add_argument("--csv", action="store_true", help="write CSV to standard output")
    args = parser.parse_args(argv)
    try:
        goods = public_goods(args.n, args.theta, args.c, args.A, args.d, args.delta)
        game = coordination(args.g, args.m)
    except (ValueError, OverflowError) as error:
        parser.error(str(error))
    if args.json:
        print(json.dumps({"public_goods": goods, "coordination": game}, indent=2, allow_nan=False))
    elif args.csv:
        write_csv(sys.stdout, goods, game)
    else:
        print("Shared AI investment")
        print(f"{'Allocation':<12} {'Total':>12} {'Welfare':>12}   Contributions")
        for key in ("nash", "planner"):
            row = goods[key]
            parts = ", ".join(f"{x:.5f}" for x in row["contributions"])
            print(f"{key.title():<12} {row['total']:12.5f} {row['welfare']:12.5f}   {parts}")
        print(f"Welfare gain {goods['welfare_gain']:.5f}")
        print("\nTwo institutions  (C = coordinate, F = operate independently)")
        for profile, pair in game["payoffs"].items():
            print(f"{profile}  ({pair[0]:g}, {pair[1]:g})" +
                  ("   Nash" if profile in game["pure"] else ""))
        print(game["case"])
        if game["mixed_p_C"] is not None:
            print(f"Each institution coordinates with probability {game['mixed_p_C']:.6g} at the mixed equilibrium.")


if __name__ == "__main__":
    main()
