# Speltheorie voor gedeelde AI-infrastructuur

[English](README.md) · [Français](README.fr.md) · **Nederlands** · [Tiếng Việt](README.vi.md)

[Kim Phuc Tran](https://sites.google.com/view/kim-phuc-tran) · ENSAIT, Université de Lille · GEMTEX

Twee instellingen profiteren van een betere testfaciliteit, maar elk betaalt zijn eigen personeel. Hoeveel dragen ze bij? Een tweede proef onderzoekt wanneer beloningen de samenwerking in stand houden.

[Open het lab](https://kimphuctran.github.io/ai-game-theory-lab/?lang=nl) · [Coördinatiespel](https://kimphuctran.github.io/ai-game-theory-lab/?lang=nl#coordination) · [Pythonmodel](game_theory.py)

[![Voorbeeld](preview.png)](https://kimphuctran.github.io/ai-game-theory-lab/?lang=nl)

## 1. Wie betaalt voor de gedeelde voorziening?

Bij twee identieke instellingen zonder coördinatiekosten draagt elk in het Nash-evenwicht 0,5 eenheid bij. Eenzijdig afwijken loont niet. Een planner die de som van de opbrengsten maximaliseert, vraagt elk ongeveer 0,781 eenheid. De totale investering stijgt met 56,2% en de welvaart met 11,9%, omdat extra inspanning geld kost. Varieer $\delta$ en vergelijk de verschillen.

| $\delta$ | Totaal bij Nash | Gepland totaal | Welvaart bij Nash | Geplande welvaart |
|---:|---:|---:|---:|---:|
| 0.00 | 1.00000 | 1.56155 | 1.13629 | 1.27162 |
| 0.05 | 0.92972 | 1.35743 | 1.05833 | 1.15490 |
| 0.20 | 0.80093 | 1.07811 | 0.91245 | 0.96638 |
| 1.00 | 0.55927 | 0.68154 | 0.63158 | 0.64810 |

[Tabel 13, versie 3, §7.3](https://arxiv.org/html/2606.00729v3#S7.SS3) · $n=2$, $A=d=\theta_i=c_i=1$.

Elke instelling draagt $x_i\geq 0$ bij. Bij een totale inspanning $X=\sum_i x_i$ is de opbrengst

$$
U_i=\theta_i f(X)-\frac{c_i x_i^2}{2},\qquad
f(X)=\log\left(1+\frac{AX}{d+\delta X^2}\right).
$$

$A$ is de productiviteit, $d=D_0+\epsilon$ de basis in de noemer en $\delta X^2$ de coördinatielast. De coëfficiënten $\theta_i$ en $c_i$ wegen het voordeel en de inspanningskosten.

- Nash · $x_i=(\theta_i/c_i)f'(X)$
- Planner · $x_i=(\sum_j\theta_j/c_i)f'(X)$

Beide algoritmen tellen de bijdragen op en gebruiken bisectie op het stijgende gedeelte van de batenfunctie. Bij $\delta=0$ zijn de exacte totalen $1$ en $(\sqrt{17}-1)/2$.

## 2. Wanneer is samenwerking stabiel?

[Tweede experiment](https://kimphuctran.github.io/ai-game-theory-lab/?lang=nl#coordination). Elke instelling werkt samen (C) of zelfstandig (F). Het eerste getal is de opbrengst van de rijspeler.

| Rij | Kolom C | Kolom F |
|---|---:|---:|
| C | (3, 3) | (0, 4) |
| F | (4, 0) | (1, 1) |

In het [oorspronkelijke spel, v2, §5.2, vergelijking (59)](https://arxiv.org/pdf/2606.00729v2) geeft F altijd één punt extra. Beiden kiezen F, hoewel CC elk drie punten zou opleveren. Het lab kent $g$ toe voor C en nog eens $m$ per instelling als beide C kiezen.

- $g=0.4$, $m=1.2$. CC en FF zijn stabiel. Een derde evenwicht heeft samenwerkingskans $(1-g)/m=0.5$.
- $g=1$, $m=0$. Elk paar samenwerkingskansen vormt een evenwicht.
- $g>1$. Beiden verkiezen C strikt boven F.

De twee voorbeeldmodellen hebben dimensieloze opbrengsten. Voor de maatschappelijke waarde van de beloningen zijn ook de financierings- en uitvoeringskosten nodig.

## Lokaal uitvoeren

Download [de repository](https://github.com/kimphuctran/ai-game-theory-lab) en open `index.html` met `model.js`, `lab.js` en `lab.css` in dezelfde map. Gebruik Python 3 en Node.js 18 of hoger vanuit de hoofdmap.

```sh
python game_theory.py
python game_theory.py --delta 0.2 --g 0.4 --m 1.2 --json
python game_theory.py --n 3 --theta 1,2,3 --c 2,1,1 --csv > results.csv
```

De laatste opdracht simuleert drie verschillende instellingen. De browser gebruikt twee identieke instellingen voor de investering. Het coördinatiespel heeft twee spelers.

```sh
python -m unittest -v test_game_theory.py
node --test model.test.js
python verify_models.py
```

De [kruiscontrole](verify_models.py) vergelijkt 720 investeringsgevallen en 961 coördinatiespellen, inclusief zuivere evenwichten en mengkansen.

- Kim Phuc Tran. [AI Sovereignty as National Learning Capacity: A Human-Centered Learning Mechanics Viewpoint on France, the United States, and China](https://arxiv.org/abs/2606.00729v2). arXiv:2606.00729v2, §§5.1–5.2.
- Kim Phuc Tran. [Who Can Change Course? An Integrative Review of AI Sovereignty and Collective Learning Capacity](https://arxiv.org/abs/2606.00729v3). arXiv:2606.00729v3, §§5.1–5.2, 7.3.
