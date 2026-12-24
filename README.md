# Game theory for shared AI infrastructure

**English** · [Français](README.fr.md) · [Nederlands](README.nl.md) · [Tiếng Việt](README.vi.md)

[Kim Phuc Tran](https://sites.google.com/view/kim-phuc-tran) · ENSAIT, Université de Lille · GEMTEX

Two organisations could share an AI evaluation facility. Both would benefit from a better benchmark, but each pays for its own staff time. **How much will each contribute?** A second experiment asks when a reward for joint work can sustain cooperation.

[Open the interactive lab](https://kimphuctran.github.io/ai-game-theory-lab/) · [Try the coordination game](https://kimphuctran.github.io/ai-game-theory-lab/#coordination) · [Python model](game_theory.py)

[![Preview of the interactive game theory lab](preview.png)](https://kimphuctran.github.io/ai-game-theory-lab/)

## 1. Who pays for a shared AI resource?

Start with two identical institutions and zero coordination cost. Each institution contributes 0.5 units at the **Nash equilibrium**, where neither can do better by changing its contribution alone. A **planner** maximising the sum of both payoffs would ask each to contribute about 0.781 units. Total investment rises by 56.2%, while welfare rises by 11.9% because the extra effort also costs money.

Try increasing the coordination cost coefficient $\delta$. Compare the gap in contributions with the gain in welfare.

| $\delta$ | Nash total | Planner total | Nash welfare | Planner welfare |
|---:|---:|---:|---:|---:|
| 0.00 | 1.00000 | 1.56155 | 1.13629 | 1.27162 |
| 0.05 | 0.92972 | 1.35743 | 1.05833 | 1.15490 |
| 0.20 | 0.80093 | 1.07811 | 0.91245 | 0.96638 |
| 1.00 | 0.55927 | 0.68154 | 0.63158 | 0.64810 |

These values reproduce [Table 13 in version 3, §7.3](https://arxiv.org/html/2606.00729v3#S7.SS3). The example uses $n=2$ and $A=d=\theta_i=c_i=1$.

<details>
<summary>How the model finds each allocation</summary>

Institution $i$ contributes $x_i\geq 0$ to a common resource. For total effort $X=\sum_i x_i$, its payoff is

$$
U_i=\theta_i f(X)-\frac{c_i x_i^2}{2},\qquad
f(X)=\log\left(1+\frac{AX}{d+\delta X^2}\right).
$$

$A$ measures productivity and $d=D_0+\epsilon$ sets the baseline in the denominator. The term $\delta X^2$ represents the extra work of coordinating a larger project. The weight $\theta_i$ determines how much the institution values the shared benefit. Its effort cost depends on $c_i$.

At Nash, $x_i=(\theta_i/c_i)f'(X)$. The planner uses $x_i=(\sum_j\theta_j/c_i)f'(X)$ because the other institutions also gain. Both solvers sum the contributions and use bisection on the interval where the shared benefit increases. At $\delta=0$, the table's first row has the exact totals $1$ and $(\sqrt{17}-1)/2$.

</details>

## 2. When is cooperation stable?

[Open the second experiment](https://kimphuctran.github.io/ai-game-theory-lab/#coordination). Each institution can coordinate (C) or work independently (F). Each cell gives the row institution’s payoff first.

| Row decision | Column chooses C | Column chooses F |
|---|---:|---:|
| C | (3, 3) | (0, 4) |
| F | (4, 0) | (1, 1) |

In the [original game, version 2, §5.2, equation (59)](https://arxiv.org/pdf/2606.00729v2), choosing F gives each institution one more point for either decision by its partner. Both choose F, yet each would earn three points if both coordinated.

The lab adds two experimental incentives. Each institution choosing C earns a credit $g$. If both choose C, each also earns $m$.

- Set $g=0.4$ and $m=1.2$. Both CC and FF are stable. A third equilibrium has each institution coordinate with probability $(1-g)/m=0.5$.
- Set $g=1$ and $m=0$. Each institution is indifferent for every choice its partner makes. Every pair of cooperation probabilities is an equilibrium.
- Raise $g$ above 1. Coordination becomes the strictly preferred choice for both institutions.

These are separate, illustrative models with dimensionless payoffs. The credits change private incentives. Calculating their social value would also require accounting for the funder and the costs of administering the scheme. The examples describe no particular firm or country.

## Run locally

Download [the repository](https://github.com/kimphuctran/ai-game-theory-lab) and open `index.html` with `model.js`, `lab.js` and `lab.css` in the same folder. The Python version uses the standard library. Run these commands from the repository root.

```sh
python game_theory.py
python game_theory.py --delta 0.2 --g 0.4 --m 1.2 --json
python game_theory.py --n 3 --theta 1,2,3 --c 2,1,1 --csv > results.csv
```

The last command gives three institutions different benefit weights and costs. The browser uses identical institutions for the investment experiment. The coordination game always has two players.

### Reproduce the checks

Use Python 3 and Node.js 18 or later. No third-party packages are required.

```sh
python -m unittest -v test_game_theory.py
node --test model.test.js
python verify_models.py
```

The tests cover published numerical values, one-sided changes in effort, welfare and ties. The [cross-language check](verify_models.py) compares 720 investment cases and 961 coordination games, including the pure equilibria and the interior mixing probability.

## Research sources

The version links preserve the equation and table numbers used in these experiments.

- Kim Phuc Tran. [AI Sovereignty as National Learning Capacity: A Human-Centered Learning Mechanics Viewpoint on France, the United States, and China](https://arxiv.org/abs/2606.00729v2). arXiv:2606.00729v2, 17 June 2026, §§5.1–5.2.
- Kim Phuc Tran. [Who Can Change Course? An Integrative Review of AI Sovereignty and Collective Learning Capacity](https://arxiv.org/abs/2606.00729v3). arXiv:2606.00729v3, 16 October 2026, §§5.1–5.2 and 7.3.
