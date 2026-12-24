# Théorie des jeux et infrastructures d’IA partagées

[English](README.md) · **Français** · [Nederlands](README.nl.md) · [Tiếng Việt](README.vi.md)

[Kim Phuc Tran](https://sites.google.com/view/kim-phuc-tran) · ENSAIT, Université de Lille · GEMTEX

Deux institutions profitent d’un meilleur banc d’essai, mais chacune paie son personnel. Quel effort fourniront-elles ? Une seconde expérience examine les incitations à coopérer.

[Ouvrir le laboratoire](https://kimphuctran.github.io/ai-game-theory-lab/?lang=fr) · [Jeu de coordination](https://kimphuctran.github.io/ai-game-theory-lab/?lang=fr#coordination) · [Modèle Python](game_theory.py)

[![Aperçu](preview.png)](https://kimphuctran.github.io/ai-game-theory-lab/?lang=fr)

## 1. Qui finance la ressource commune ?

À coût de coordination nul, deux institutions identiques apportent chacune 0,5 unité à l’équilibre de Nash. Aucune ne gagne à modifier seule sa contribution. Le planificateur qui maximise la somme des gains demande environ 0,781 unité à chacune. L’investissement total croît de 56,2 % et le bien-être de 11,9 %, car l’effort supplémentaire est coûteux. Faites varier $\delta$ et comparez ces écarts.

| $\delta$ | Total de Nash | Total planifié | Bien-être de Nash | Bien-être planifié |
|---:|---:|---:|---:|---:|
| 0.00 | 1.00000 | 1.56155 | 1.13629 | 1.27162 |
| 0.05 | 0.92972 | 1.35743 | 1.05833 | 1.15490 |
| 0.20 | 0.80093 | 1.07811 | 0.91245 | 0.96638 |
| 1.00 | 0.55927 | 0.68154 | 0.63158 | 0.64810 |

[Tableau 13, version 3, §7.3](https://arxiv.org/html/2606.00729v3#S7.SS3) · $n=2$, $A=d=\theta_i=c_i=1$.

Chaque institution apporte $x_i\geq 0$ pour un effort total $X=\sum_i x_i$. Son gain est

$$
U_i=\theta_i f(X)-\frac{c_i x_i^2}{2},\qquad
f(X)=\log\left(1+\frac{AX}{d+\delta X^2}\right).
$$

$A$ représente la productivité, $d=D_0+\epsilon$ la base du dénominateur et $\delta X^2$ la charge de coordination. Les coefficients $\theta_i$ et $c_i$ pondèrent le bénéfice et le coût de l’effort.

- Nash · $x_i=(\theta_i/c_i)f'(X)$
- Planificateur · $x_i=(\sum_j\theta_j/c_i)f'(X)$

Les deux algorithmes additionnent les efforts puis procèdent par dichotomie sur la partie croissante du bénéfice. À $\delta=0$, les totaux exacts valent $1$ et $(\sqrt{17}-1)/2$.

## 2. Quand la coopération est-elle stable ?

[Deuxième expérience](https://kimphuctran.github.io/ai-game-theory-lab/?lang=fr#coordination). Chaque institution se coordonne (C) ou travaille seule (F). Le premier gain est celui de la ligne.

| Ligne | Colonne C | Colonne F |
|---|---:|---:|
| C | (3, 3) | (0, 4) |
| F | (4, 0) | (1, 1) |

Dans le [jeu initial, v2, §5.2, équation (59)](https://arxiv.org/pdf/2606.00729v2), F donne toujours un point de plus. Les deux jouent F, alors que CC leur donnerait trois points chacun. Le laboratoire ajoute un crédit $g$ à chaque choix C et un supplément $m$ à chacun si les deux choisissent C.

- $g=0.4$, $m=1.2$. CC et FF sont stables. Un troisième équilibre donne une probabilité de coopération $(1-g)/m=0.5$.
- $g=1$, $m=0$. Toute paire de probabilités de coopération forme un équilibre.
- $g>1$. Les deux préfèrent strictement C.

Ces deux modèles illustratifs ont des gains sans unité. Pour estimer la valeur sociale des crédits, il faudrait inclure les coûts du financeur et de gestion.

## Exécution locale

Téléchargez [le dépôt](https://github.com/kimphuctran/ai-game-theory-lab) et ouvrez `index.html` en gardant `model.js`, `lab.js` et `lab.css` dans le même dossier. À la racine, utilisez Python 3 et Node.js 18 ou ultérieur.

```sh
python game_theory.py
python game_theory.py --delta 0.2 --g 0.4 --m 1.2 --json
python game_theory.py --n 3 --theta 1,2,3 --c 2,1,1 --csv > results.csv
```

La dernière commande simule trois institutions différentes. Le navigateur en simule deux identiques pour l’investissement. Le jeu de coordination a deux joueurs.

```sh
python -m unittest -v test_game_theory.py
node --test model.test.js
python verify_models.py
```

La [vérification croisée](verify_models.py) compare 720 cas d’investissement et 961 jeux de coordination, y compris les équilibres purs et les probabilités mixtes.

- Kim Phuc Tran. [AI Sovereignty as National Learning Capacity: A Human-Centered Learning Mechanics Viewpoint on France, the United States, and China](https://arxiv.org/abs/2606.00729v2). arXiv:2606.00729v2, §§5.1–5.2.
- Kim Phuc Tran. [Who Can Change Course? An Integrative Review of AI Sovereignty and Collective Learning Capacity](https://arxiv.org/abs/2606.00729v3). arXiv:2606.00729v3, §§5.1–5.2, 7.3.
