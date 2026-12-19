// Kim Phuc Tran, arXiv:2606.00729v2 §§5.1–5.3 and v3 §7.3.
// One implementation for the browser and the Node tests. All units are illustrative.
const Games = (() => {
  'use strict';

  function check(name, value, allowZero = false) {
    if (!Number.isFinite(value) || (allowZero ? value < 0 : value <= 0)) {
      throw new RangeError(name + ' must be finite and ' + (allowZero ? 'nonnegative' : 'positive'));
    }
  }

  // Eq. (59) is the game at g = m = 0. The two rewards are lab extensions.
  // g rewards an institution for contributing. m requires both to contribute.
  function coord(g = 0, m = 0) {
    check('g', g, true);
    check('m', m, true);
    const both = 3 + (g + m);
    check('joint payoff', both);
    const payoffs = { CC: [both, both], CF: [g, 4], FC: [4, g], FF: [1, 1] };

    // Gain from choosing C over F if the other coordinates with probability p:
    // g - 1 + m p. Use both endpoint comparisons so ties remain best responses.
    const pure = [];
    if (g + m >= 1) pure.push('CC');
    if (g === 1 && m === 0) pure.push('CF', 'FC');
    if (g <= 1) pure.push('FF');
    const mixed = g < 1 && g + m > 1 ? (1 - g) / m : null;
    // At g=1, m=0 every pair of probabilities is a Nash equilibrium.
    // Otherwise an interior equilibrium, if present, must be symmetric.
    return { payoffs, pure, mixed, allMixed: g === 1 && m === 0 };
  }

  // Identical actors. d includes the positive regulariser in the denominator.
  // Defaults reproduce row 1 of Table 13 in arXiv:2606.00729v3.
  function invest(n = 2, theta = 1, c = 1, A = 1, d = 1, delta = 0) {
    if (!Number.isSafeInteger(n) || n < 1) throw new RangeError('n must be a positive integer');
    check('theta', theta);
    check('c', c);
    check('A', A);
    check('d', d);
    check('delta', delta, true);

    const denominator = X => d + delta * X * X;
    // f = log(1 + A X / (d + delta X²)).
    function slope(X) {
      const gap = d - delta * X * X;
      const D = denominator(X);
      return (gap / D) * (A / (D + A * X));
    }

    // X = weight f'(X). The planner counts each participant's benefit.
    // On the increasing branch, f' decreases, with f'(X) <= A/d and X f'(X) < 1.
    // Beyond the peak, greater contributions reduce benefit and raise cost.
    function solve(weight) {
      check('benefit weight', weight);
      let low = 0;
      let high = Math.min(weight * (A / d), Math.sqrt(weight));
      if (delta > 0) high = Math.min(high, Math.sqrt(d / delta));
      check('upper bound', high);
      for (let iter = 0; iter < 80; iter++) {
        const mid = low + (high - low) / 2;
        if (mid === low || mid === high) break;
        if (mid < weight * slope(mid)) low = mid;
        else high = mid;
      }
      const total = (low + high) / 2;
      const perAgent = total / n;
      const ratio = A * total / denominator(total);
      const welfare = n * (theta * Math.log1p(ratio) - 0.5 * c * perAgent * perAgent);
      if (!Number.isFinite(welfare)) throw new RangeError('Welfare exceeds numeric range');
      return { total, perAgent, ratio, welfare };
    }
    const privateWeight = n * theta / c;
    return { nash: solve(privateWeight), planner: solve(n * privateWeight) };
  }

  return Object.freeze({ coord, invest });
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Games;
