# Évaluation de la recherche d'articles

Objectif : vérifier que, pour une question posée avec des mots de tous les jours, le bon article de loi figure parmi les premiers résultats.

## Méthode

- `tools/jeu_questions.py` : 50 questions réparties en travail (20), affaires/OHADA (10), pénal (8), famille (6), foncier (5), civil (1).
- Un article est « attendu » lorsque sa loi et son texte correspondent à des motifs écrits à la main (par exemple « indemnité de fin de contrat » pour la prime de fin de CDD). Plusieurs articles peuvent convenir ; le rang retenu est celui du premier.
- Les copies d'un même article présentes dans deux fichiers du corpus comptent pour un seul rang.
- `python tools/evaluer_recherche.py` mesure le moteur seul ; avec `--pipeline`, le chemin réel du chat (reformulation de la question par le modèle, puis fusion des recherches).
- Les reformulations sont gardées dans `evaluation/requetes.json` afin que la comparaison de deux réglages se fasse à conditions égales (l'appel au modèle varie légèrement d'un jour à l'autre : 88 à 92 % de hit@5 sur la même version).

## Résultats

| Version | hit@1 | hit@5 | hit@10 | MRR |
|---|---|---|---|---|
| Moteur seul | 44 % | 76 % | 86 % | 0,59 |
| Chat, reformulations à 4 articles | 62 % | 88 % | 94 % | 0,74 |
| Chat, reformulations à 8 articles, poids ×2 | 70 % | 96 % | 98 % | 0,81 |

Objectifs fixés : hit@5 ≥ 90 % et MRR ≥ 0,80 : atteints.

### Après l'ajout de lois (13/12/2026), jeu élargi à 56 questions

Six questions s'ajoutent (divorce 2022-793, ordonnance de protection 2021-894, foncier rural 2013-655 et 2004-412). Le corpus passe de 8 310 à 8 330 articles : quatre lois sont ajoutées, et le bloc « divorce » du Code civil tome I, qui reprenait déjà la loi 2022-793, est retiré pour ne pas la compter deux fois.

| Version | hit@1 | hit@5 | hit@10 | MRR |
|---|---|---|---|---|
| Moteur seul | 46 % | 75 % | 86 % | 0,60 |
| Chat (reformulations + fusion) | 66 % | 96 % | 98 % | 0,785 |

Le hit@5 reste au-dessus de l'objectif ; le MRR (0,785) passe légèrement sous 0,80, car les six nouvelles questions sont plus difficiles à classer en tête (par exemple, la durée de mariage exigée pour le divorce à l'amiable arrive au rang 4).

## Limites

- Le réglage a été choisi sur ces 50 questions : il faut l'éprouver sur de nouvelles questions avant de conclure à la généralisation.
- Cas encore manqués : « Un étranger peut-il acheter une terre au village ? » (l'article du foncier rural qui réserve la propriété aux Ivoiriens n'est pas remonté) ; « Comment dissoudre une société ? » (rang 8).
- Les motifs de référence sont de moi : ils mesurent la proximité avec un article plausible, pas une validation par un juriste.
