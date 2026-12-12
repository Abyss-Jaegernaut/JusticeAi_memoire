"""Construit corpus/sources.csv : le registre de tous les textes du corpus.

Usage : python tools/enregistrer_corpus.py

Pour chaque fichier de corpus/brut/, le script calcule l'empreinte SHA-256 et retrouve ses informations
dans le tableau TEXTES (tools/corpus_textes.py). Un fichier absent du tableau fait echouer le script : on ne
range rien dans le corpus sans l'avoir decrit. Les titres reprennent le nom du fichier ; un numero ou une
date que le fichier ne donne pas n'est pas invente (« a preciser »).
"""
import csv
import hashlib
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from corpus_textes import (MANQUANTS, NON_NORMATIF, OFFICIEL, ORIGINE_EQUIPE, REUTILISATION,  # noqa: E402
                           REUTILISATION_TIERS, TEXTES)

RACINE = Path(__file__).resolve().parents[1]
BRUT = RACINE / 'corpus' / 'brut'
SORTIE = RACINE / 'corpus' / 'sources.csv'

COLONNES = ['id', 'titre', 'domaine', 'fiabilite', 'origine', 'url_source', 'date_collecte', 'version',
            'conditions_de_reutilisation', 'sha256', 'statut', 'fichier_local', 'remarques']


def empreinte(chemin):
    h = hashlib.sha256()
    with open(chemin, 'rb') as f:
        for bloc in iter(lambda: f.read(1 << 20), b''):
            h.update(bloc)
    return h.hexdigest()


def main():
    fichiers = sorted(p for p in BRUT.rglob('*') if p.is_file())
    lignes, utilises, non_decrits = [], set(), []
    for chemin in fichiers:
        relatif = str(chemin.relative_to(BRUT))
        trouve = next((t for t in TEXTES if t[0] in relatif), None)
        if trouve is None:
            non_decrits.append(relatif)
            continue
        utilises.add(trouve[1])
        ident, titre, domaine, fiabilite, version, remarques = trouve[1:7]
        url = trouve[7] if len(trouve) > 7 else ''
        origine = trouve[8] if len(trouve) > 8 else ORIGINE_EQUIPE
        date = trouve[9] if len(trouve) > 9 else '2026-11-29'
        reutilisation = REUTILISATION if fiabilite in (OFFICIEL, NON_NORMATIF) else REUTILISATION_TIERS
        lignes.append({'id': ident, 'titre': titre, 'domaine': domaine, 'fiabilite': fiabilite, 'origine': origine,
                       'url_source': url, 'date_collecte': date, 'version': version,
                       'conditions_de_reutilisation': reutilisation, 'sha256': empreinte(chemin), 'statut': 'collecte',
                       'fichier_local': 'corpus/brut/' + relatif.replace('\\', '/'), 'remarques': remarques})
    if non_decrits:
        print('Fichiers non decrits dans TEXTES (ajoute-les) :')
        for n in non_decrits:
            print('  ' + n)
        return 1
    ids = [l['id'] for l in lignes]
    doubles = sorted({i for i in ids if ids.count(i) > 1})
    if doubles:
        print('Identifiants en double : %s' % doubles)
        return 1
    nb_collectes = len(lignes)
    for ident, titre, domaine, remarques in MANQUANTS:
        lignes.append({'id': ident, 'titre': titre, 'domaine': domaine, 'fiabilite': '', 'origine': '', 'url_source': '',
                       'date_collecte': '', 'version': '', 'conditions_de_reutilisation': '', 'sha256': '',
                       'statut': 'a collecter', 'fichier_local': '', 'remarques': remarques})
    lignes.sort(key=lambda l: (l['statut'] != 'collecte', l['id']))
    with open(SORTIE, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=COLONNES)
        w.writeheader()
        w.writerows(lignes)
    inutilises = [t[1] for t in TEXTES if t[1] not in utilises]
    print('%d textes collectes, %d a collecter -> %s' % (nb_collectes, len(MANQUANTS), SORTIE))
    if inutilises:
        print('Entrees du tableau sans fichier : %s' % inutilises)
    return 0


if __name__ == '__main__':
    sys.exit(main())