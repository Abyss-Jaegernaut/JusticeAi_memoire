# Contribuer

## Branches

`main` reste toujours fonctionnel. Une branche par sujet, créée depuis `main` :

| Préfixe | Usage |
|---|---|
| `feat/` | nouvelle fonctionnalité |
| `fix/` | correction |
| `chore/` | outillage, structure, dépendances |
| `docs/` | documentation seule |
| `test/` | tests et évaluation |

Chaque branche compte quelques commits progressifs (3 à 4), poussés au fur et à mesure, puis une pull request. On fusionne sans écraser les commits (merge commit ou rebase), puis on repart d'une nouvelle branche.

## Messages de commit

Format `type(portée): résumé court à l'indicatif`, en français. Exemples : `feat(rag): section « Pour votre cas »`, `fix(api): refuse un texte non masqué`, `docs(corpus): registre des sources OHADA`. Le corps explique le pourquoi, pas le comment.

## Avant de pousser

1. `cd backend && python manage.py test tests` : tout est vert, sans réseau.
2. Aucun `.env`, aucune clé, aucun audio, aucun PDF dans l'index git (`git status`).
3. Tout nouveau texte de loi est dans `corpus/sources.csv`.
4. Une mesure de qualité qui bouge est rejouée avec `evaluation/` et son résultat est décrit dans la pull request.