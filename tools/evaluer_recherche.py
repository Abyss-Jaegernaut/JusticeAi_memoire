"""Mesure la recherche d'articles : hit@k et MRR sur le jeu de questions de tools/jeu_questions.py.

    python tools/evaluer_recherche.py            moteur seul (sans IA)
    python tools/evaluer_recherche.py --pipeline avec la reformulation par l'IA et la fusion utilisée par le chat

Écrit le détail dans evaluation/recherche_<mode>.json et un résumé lisible.
"""
import argparse
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RACINE / 'backend'))
sys.path.insert(0, str(RACINE / 'tools'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django  # noqa: E402

django.setup()

from apps.api.services import service  # noqa: E402
from apps.llm import explicatif  # noqa: E402
from jeu_questions import CAS  # noqa: E402

PROFONDEURS = (1, 3, 5, 10, 14)


def norme(t):
    t = unicodedata.normalize('NFD', (t or '').lower().replace('’', "'"))
    return ''.join(c for c in t if not unicodedata.combining(c))


def attendus(cerveau, lois, motifs):
    mots = [re.compile(m, re.S) for m in motifs]
    ids = set()
    for a in cerveau.articles:
        if lois and not any(l in norme(a['loi']) for l in lois):
            continue
        t = norme(a['texte'])
        if any(m.search(t) for m in mots):
            ids.add(a['id'])
    return ids


def classement_moteur(s, question):
    articles, _ = s.moteur.chercher(question)
    return [s.cerveau.articles[i]['id'] for _, i in articles[:60]]


def classement_pipeline(s, question):
    requetes = explicatif.reformuler(s, question)
    return list(explicatif.candidats(s, question, requetes, [])) + ['<fin>'], requetes


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--pipeline', action='store_true')
    args = p.parse_args()
    s = service()
    c = s.cerveau
    mode = 'pipeline' if args.pipeline else 'moteur'
    rangs, detail = [], []
    for domaine, question, lois, motifs in CAS:
        cibles = attendus(c, lois, motifs)
        requetes = []
        if args.pipeline:
            ordre, requetes = classement_pipeline(s, question)
            ordre = [i for i in ordre if i != '<fin>']
        else:
            ordre = classement_moteur(s, question)
        # Les copies d'un même article dans deux fichiers comptent pour un seul rang.
        vus, uniques = set(), []
        for i in ordre:
            e = norme(c.article[i]['texte'])[:300]
            if e in vus:
                continue
            vus.add(e)
            uniques.append(i)
        rang = next((n for n, i in enumerate(uniques, 1) if i in cibles), None)
        rangs.append((domaine, rang, len(cibles)))
        detail.append({'domaine': domaine, 'question': question, 'attendus': len(cibles), 'rang': rang,
                       'requetes': requetes,
                       'premiers': [{'id': i, 'loi': c.article[i]['loi'][:50], 'ref': c.article[i]['reference']} for i in uniques[:5]]})
        print('%-9s rang=%-4s attendus=%-4d %s' % (domaine, rang, len(cibles), question[:70]), flush=True)

    valides = [r for r in rangs if r[2] > 0]
    n = len(valides)
    lignes = ['Mode : %s  |  %d questions, dont %d avec au moins un article attendu' % (mode, len(rangs), n)]
    for k in PROFONDEURS:
        lignes.append('hit@%-2d : %5.1f %%' % (k, 100 * sum(1 for _, r, _ in valides if r and r <= k) / n))
    lignes.append('MRR   : %.3f' % (sum(1 / r for _, r, _ in valides if r) / n))
    for d in sorted({x[0] for x in valides}):
        sous = [x for x in valides if x[0] == d]
        lignes.append('  %-9s hit@5 %5.1f %%  (%d questions)' % (d, 100 * sum(1 for _, r, _ in sous if r and r <= 5) / len(sous), len(sous)))
    sans = [d['question'] for d in detail if d['attendus'] == 0]
    if sans:
        lignes.append('Questions sans article attendu (motif à corriger) : %d' % len(sans))
        lignes += ['  - ' + q for q in sans]
    manques = [d for d in detail if d['attendus'] and (d['rang'] is None or d['rang'] > 5)]
    lignes.append('Manqués au rang 5 : %d' % len(manques))
    for d in manques:
        lignes.append('  - [%s] %s -> rang %s ; premiers : %s' % (d['domaine'], d['question'][:60], d['rang'],
                                                               ' | '.join('%s %s' % (x['ref'], x['loi'][:22]) for x in d['premiers'][:3])))
    resume = '\n'.join(lignes)
    print('\n' + resume)
    dossier = RACINE / 'evaluation'
    dossier.mkdir(exist_ok=True)
    (dossier / ('recherche_%s.json' % mode)).write_text(json.dumps({'resume': lignes, 'cas': detail}, ensure_ascii=False, indent=1), encoding='utf-8')
    (dossier / ('recherche_%s.txt' % mode)).write_text(resume + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
