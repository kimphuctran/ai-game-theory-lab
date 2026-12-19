'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { coord, invest } = require('./model.js');

function close(actual, expected, tolerance = 1e-11) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' differs from ' + expected);
}

test('Equation (59) of arXiv:2606.00729v2 reproduces the coordination dilemma', () => {
  const { payoffs, pure, mixed } = coord();
  assert.deepEqual(payoffs, { CC: [3, 3], CF: [0, 4], FC: [4, 0], FF: [1, 1] });
  assert.deepEqual(pure, ['FF']);
  assert.equal(mixed, null);
});

test('Every reported pure Nash outcome survives both unilateral deviations', () => {
  const flip = action => action === 'C' ? 'F' : 'C';
  for (let i = 0; i <= 30; i++) {
    for (let j = 0; j <= 30; j++) {
      const { payoffs: P, pure } = coord(i / 20, j / 20);
      const expected = Object.keys(P).filter(([a, b]) =>
        P[a + b][0] >= P[flip(a) + b][0] && P[a + b][1] >= P[a + flip(b)][1]
      );
      assert.deepEqual(pure, expected);
    }
  }
});

test('Boundary ties, all-indifferent case and interior mixing', () => {
  for (const [g, m] of [[0, 1], [0.8, 0.2], [1, 0.5]]) {
    const game = coord(g, m);
    assert.deepEqual(game.pure, ['CC', 'FF']);
    assert.equal(game.mixed, null);
    assert.equal(game.allMixed, false);
  }
  const all = coord(1, 0);
  assert.deepEqual(all.pure, ['CC', 'CF', 'FC', 'FF']);
  assert.equal(all.allMixed, true);
  assert.equal(all.mixed, null);
  assert.deepEqual(coord(1.1, 0).pure, ['CC']);
  const { payoffs: P, mixed: p, pure } = coord(0.25, 2);
  assert.deepEqual(pure, ['CC', 'FF']);
  close(p, 0.375);
  close(p * P.CC[0] + (1 - p) * P.CF[0], p * P.FC[0] + (1 - p) * P.FF[0]);
});

test('Table 13 of arXiv:2606.00729v3 agrees to all five published decimals', () => {
  const rows = [
    [0,    '1.00000', '1.56155', '1.13629', '1.27162'],
    [0.05, '0.92972', '1.35743', '1.05833', '1.15490'],
    [0.20, '0.80093', '1.07811', '0.91245', '0.96638'],
    [1,    '0.55927', '0.68154', '0.63158', '0.64810']
  ];
  for (const [delta, ...reference] of rows) {
    const { nash, planner } = invest(2, 1, 1, 1, 1, delta);
    const values = [nash.total, planner.total, nash.welfare, planner.welfare];
    assert.deepEqual(values.map(x => x.toFixed(5)), reference);
  }
  close(invest().nash.total, 1);
  close(invest().planner.total, (Math.sqrt(17) - 1) / 2);
});

test('One actor matches the planner. With several actors the planner contributes more.', () => {
  for (const n of [1, 2, 4, 20]) {
    for (const delta of [0, 1e-9, 0.1, 1, 100]) {
      const theta = 2, c = 1.25, A = 1.5, d = 0.75;
      const { nash, planner } = invest(n, theta, c, A, d, delta);
      if (n === 1) assert.deepEqual(nash, planner);
      else {
        assert.ok(planner.total > nash.total);
        assert.ok(planner.welfare > nash.welfare);
      }
      const benefit = x => theta * Math.log1p(A * x / (d + delta * x ** 2));
      for (const result of [nash, planner]) {
        close(n * result.perAgent, result.total);
        close(n * benefit(result.total) - c * result.total ** 2 / (2 * n), result.welfare);
        assert.ok(result.total > 0 && delta * result.total ** 2 < d);
      }
      // Check deviations directly using utility levels, independently of the solver.
      for (const factor of [0, 0.5, 0.99, 1.01, 1.5, 3]) {
        const x = nash.perAgent * factor;
        const deviating = benefit(x + (n - 1) * nash.perAgent) - c * x ** 2 / 2;
        assert.ok(deviating <= nash.welfare / n + 1e-11);
        const X = planner.total * factor;
        assert.ok(n * benefit(X) - c * X ** 2 / (2 * n) <= planner.welfare + 1e-11);
      }
    }
  }
});

test('Reject out-of-domain controls', () => {
  for (const bad of [[-1, 0], [1, -0.5], [Infinity], [NaN]]) {
    assert.throws(() => coord(...bad), RangeError);
  }
  for (const bad of [[0], [2.4], [2, 0], [2, 1, -1], [2, 1, 1, 0], [2, 1, 1, 1, 0],
    [2, 1, 1, 1, 1, -1], [2, Infinity]]) {
    assert.throws(() => invest(...bad), RangeError);
  }
});
