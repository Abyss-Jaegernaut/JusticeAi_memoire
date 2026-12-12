# Corpus

Registre des textes de loi collectes. Un texte n'entre dans le corpus que s'il figure dans `sources.csv`.

## Organisation

| Chemin | Contenu | Dans git |
|---|---|---|
| `sources.csv` | Registre : un texte par ligne | oui |
| `brut/` | Fichiers d'origine (PDF, pages web enregistrees), classes par dossier | non (138 Mo, droits a verifier) |
| `texte/` | Texte extrait des PDF, article par article | a decider selon les droits de reutilisation |

Le registre est produit par `python tools/enregistrer_corpus.py`. Chaque fichier de `brut/` doit etre decrit dans `tools/corpus_textes.py` : le script refuse un fichier inconnu.

## Colonnes de `sources.csv`

| Colonne | Sens |
|---|---|
| `id` | Identifiant stable (`ci-` Cote d'Ivoire, `int-` international, `pvd-` page « Pour vos droits », `tiers-` organisation tierce) |
| `titre` | Titre, repris du nom du fichier ; rien n'est invente |
| `domaine` | travail, civil, famille, penal, procedure penale, procedure civile, numerique, education, vbg, international... |
| `fiabilite` | `officiel` (texte de loi), `officiel non normatif` (plan, guide), `compilation`, `non officiel (vulgarisation)`, `organisation tierce` |
| `origine` | D'ou vient le fichier |
| `url_source` | Source officielle d'origine ; vide tant qu'elle n'est pas retrouvee |
| `date_collecte`, `version` | Date de reception, version du texte (« a preciser » si inconnue) |
| `conditions_de_reutilisation` | « Non verifiee » tant que personne n'a confirme les droits |
| `sha256` | Empreinte du fichier |
| `statut` | `collecte`, `a collecter`, puis `indexe` ou `abroge` |
| `fichier_local`, `remarques` | Chemin sous `corpus/brut/` ; points a verifier |

## Regles

1. Seuls les textes `officiel` alimentent le moteur de recherche. Les pages de vulgarisation, les compilations et les documents de tiers aident a retrouver le texte officiel, ils ne sont jamais cites comme source juridique.
2. Quand deux fichiers existent pour un meme texte, on indique celui a privilegier dans `remarques`.
3. Un texte telecharge est enregistre avec son URL officielle avant d'etre utilise.

## Etat de depart

48 fichiers recus de la juriste de l'equipe (Mon juriste, violences basees sur le genre), 7 textes connus comme manquants. Le perimetre de JusticeAi est plus large : droit du travail, foncier et affaires (Actes uniformes OHADA) restent a collecter.
## Textes trouves sur le PC et telechargements du 12/12/2026

- `corpus/brut/08_PC_existant/` : 69 textes distincts retrouves dans d'anciens dossiers du projet (travail, protection sociale, foncier, OHADA, affaires). Origine inconnue : fiabilite « reproduction (origine a confirmer) », a comparer au Journal officiel avant de s'en servir comme source citee. Les cours et notes (par ex. Initiation au droit du travail) sont classes « non officiel ».
- `corpus/brut/07_Telecharges/` : textes telecharges avec leur URL et leur date dans `sources.csv` (OHADA : societes, droit commercial general, suretes, cooperatives, procedures collectives, comptable, transport ; foncier rural).
- Qualite d'extraction : `python -I tools/diagnostic_corpus.py <sortie.csv> <dossier>`. Les PDF « scan » n'ont pas de texte : il faut les passer a l'OCR avant d'en extraire les articles (Convention collective de 1977, loi 99-477, ordonnance 2019-636, decret 2022-986).
- Pour regenerer le registre : `python -I tools/enregistrer_corpus.py`.

## Extraction des articles

`python -I tools/extraire_articles.py` decoupe les PDF du registre (travail, foncier, affaires, protection sociale par defaut ; `--domaines` ou `--id` pour d'autres) en articles : un fichier `corpus/texte/<id>.jsonl` par texte, plus `corpus/texte/_rapport.csv` (pages, nombre d'articles, premiers et derniers numeros, articles trop longs a revoir, verdict).

- Reconnait « Article 5 », « Art.1.- », « Article premier » et les numeros par points du Code du travail (« Article 16.4 »). Une numerotation qui repart a 1 dans un meme PDF ouvre un nouveau bloc (`b1-`, `b2-`…) pour garder des identifiants uniques.
- Les PDF sans couche texte sont signales `scan : OCR necessaire` et ne produisent rien.
- `corpus/texte/` reste hors de Git (voir `.gitignore`) : les fichiers se regenerent a partir de `corpus/brut/`, et l'origine de beaucoup de reproductions n'est pas confirmee.
- Etat au 12/12/2026 : 81 textes lus, 7 060 articles, 19 scans en attente d'OCR.

## Textes scannes (OCR local)

Dix-neuf PDF sont des images sans texte. `tools/ocr_scans.py` les lit avec Tesseract (langue `fra`), en local : rien ne quitte la machine. Chaque page est rendue a 300 dpi, son fond est uniformise (OpenCV), puis lue. Le texte va dans `corpus/ocr/<id>.txt` (pages separees par un saut de page, fichiers ignores par git) et une ligne par texte dans `corpus/ocr/_rapport.csv` (pages, mots, confiance moyenne de Tesseract).

    python -I tools/ocr_scans.py --verifier    # Tesseract et langue fra trouves ?
    python -I tools/ocr_scans.py               # tous les scans signales par corpus/texte/_rapport.csv
    python -I tools/ocr_scans.py --id <id>     # un seul texte

Tesseract est cherche dans `--tesseract`, la variable `TESSERACT_CMD`, le PATH, puis `C:\Program Files\Tesseract-OCR` et `D:\Tesseract-OCR`. Si une page depasse le delai, elle est relue a resolution reduite, sinon laissee vide.

Resultat du 12/12/2026 : 18 textes lus (le 19e est une copie identique de la convention collective de 1977), 211 pages, confiance moyenne par texte entre 84 % et 95 %, environ 790 articles de plus. `tools/extraire_articles.py` prefere `corpus/ocr/<id>.txt` au PDF quand il existe et marque ces articles `ocr: true` : un texte lu par reconnaissance optique doit etre relu avant d'etre cite.