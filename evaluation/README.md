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

## Limites

- Le réglage a été choisi sur ces 50 questions : il faut l'éprouver sur de nouvelles questions avant de conclure à la généralisation.
- Cas encore manqués : « Un étranger peut-il acheter une terre au village ? » (l'article du foncier rural qui réserve la propriété aux Ivoiriens n'est pas remonté) ; « Comment dissoudre une société ? » (rang 8).
- Les motifs de référence sont de moi : ils mesurent la proximité avec un article plausible, pas une validation par un juriste.
