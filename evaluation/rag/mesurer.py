# -*- coding: utf-8 -*-
"""Mesure le moteur et prépare le test de parité Dart / Python.

    python evaluation/rag/mesurer.py               # mesures (avec et sans modèle de sens)
    python evaluation/rag/mesurer.py --test        # mesure sur cas_test.json
    python evaluation/rag/mesurer.py --calibrer    # aide au réglage des seuils (cas_dev)
    python evaluation/rag/mesurer.py --parite      # écrit evaluation/rag/parite.json
"""
import argparse
import json
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / 'backend'))
ICI = RACINE / 'evaluation' / 'rag'

from apps.rag import situations  # noqa: E402
from apps.rag.cerveau import Cerveau, EncodeurSens  # noqa: E402
from apps.rag.moteur import Moteur  # noqa: E402


def lire(nom):
    return json.loads((ICI / nom).read_text(encoding='utf-8'))['cas']


def preparer(moteur, cas):
    """Calcule une fois recherche et notes (le réglage ne les change pas)."""
    return [(c, *moteur.chercher(c['texte'])) for c in cas]


def evaluer(moteur, donnees, hors):
    avec_sens = moteur.encodeur is not None
    r = {'n': 0, 'art3': 0, 'art8': 0, 'fiche1': 0, 'fiche_proposee': 0, 'dans': 0,
         'hors_sujet': 0, 'hors_sujet_ok': 0, 'hc': 0, 'hc_ok': 0, 'dans_rejete': 0}
    for c, articles, notes in donnees:
        ids = [moteur.cerveau.articles[i]['id'] for _, i in articles]
        r['n'] += 1
        r['art3'] += any(a in c['articles_attendus'] for a in ids[:3])
        r['art8'] += any(a in c['articles_attendus'] for a in ids[:8])
        statut, proposes, _ = situations.decider(notes, avec_sens)
        attendues = [s for s in c['situations'] if s]
        if None in c['situations'] and not attendues:
            r['hors_sujet'] += 1
            r['hors_sujet_ok'] += statut == 'hors_champ'
            continue
        if None in c['situations']:
            continue  # les deux réponses sont acceptables
        r['dans'] += 1
        r['fiche1'] += bool(notes) and notes[0][1] in attendues
        r['fiche_proposee'] += any(p in attendues for p in proposes)
        r['dans_rejete'] += statut == 'hors_champ'
    for _, _, notes in hors:
        statut, _, _ = situations.decider(notes, avec_sens)
        r['hc'] += 1
        r['hc_ok'] += statut == 'hors_champ'
    return r


def afficher(nom, r):
    print('%s' % nom)
    print('  bon article : %d/%d dans les 3 premiers, %d/%d dans les 8' % (r['art3'], r['n'], r['art8'], r['n']))
    print('  sujet couvert par une fiche (%d cas) : bonne fiche en tête %d, bonne fiche proposée %d, refusé à tort %d' % (
        r['dans'], r['fiche1'], r['fiche_proposee'], r['dans_rejete']))
    print('  sujet sans fiche (%d cas) : aucune fiche proposée %d' % (r['hors_sujet'], r['hors_sujet_ok']))
    print('  questions sans rapport (%d) : aucune fiche proposée %d' % (r['hc'], r['hc_ok']))


def calibrer(moteur, dev, hors):
    seuils = situations.SEUILS_SENS if moteur.encodeur else situations.SEUILS_LEXICAL
    initial = dict(seuils)
    lignes = []
    for t in [x / 100 for x in range(12, 62, 2)]:
        for m in (0.03, 0.05, 0.06, 0.08):
            seuils.update(hors_champ=t, marge=m)
            r = evaluer(moteur, dev, hors)
            # Priorité : proposer la bonne fiche ; ensuite, refuser le hors sujet.
            score = (r['fiche_proposee'] / r['dans'] * 2 + r['hc_ok'] / r['hc']
                     + r['hors_sujet_ok'] / r['hors_sujet'])
            lignes.append((score, t, m, r['fiche_proposee'], r['dans'], r['hors_sujet_ok'], r['hc_ok'], r['dans_rejete']))
    seuils.update(initial)
    for l in sorted(lignes, reverse=True)[:8]:
        print('  score %.2f | seuil %.2f marge %.2f | bonne fiche proposée %d/%d | sans fiche refusés %d | sans rapport refusés %d | refusés à tort %d' % l)


def parite(moteur, cas):
    textes = [c['texte'] for c in cas][:56:2] + [
        "J'ai PEUR… il m'a dit « je vais te tuer » !!! 😢", 'Il me frappe ! Que faire ?',
        'Œuvre, cœur, ﬁn, ½ litre, n°2', 'ÉCOLE FERMÉE À ABIDJAN', 'ça\tva\n\nmal   très mal',
        'mon mari me frape. il menace de me tuer. je dors dehors ac les enfants',
        'Mon mari me frappe depuis deux mois, hier il m’a cassé une dent. J’ai peur.',
        'Ça fait 3 ans que ça dure, depuis longtemps même', 'depuis deux mois',
        'Il y a deux semaines mon patron m’a touchée',
        'Bonjour']
    sortie = []
    for t in textes:
        articles, notes = moteur.chercher(t)
        statut, proposes, proche = situations.decider(notes, False)
        sortie.append({
            'texte': t,
            'jetons': moteur.tokeniseur.encoder(t),
            'articles': [moteur.cerveau.articles[i]['id'] for _, i in articles[:8]],
            'fiches': [[i, round(s, 9)] for s, i, _ in notes[:3]],
            'statut': statut, 'proposees': proposes, 'proche': proche,
        })
    reponses = []
    for f in moteur.cerveau.fiches:
        choix = {q['id']: q['choix'][0] for q in f['questions'][:1]}
        for pour in ('moi', 'proche'):
            reponses.append({'situation': f['id'], 'pour': pour, 'reponses': choix,
                             'attendu': moteur.analyser('', pour=pour, situation_id=f['id'], reponses=choix)})
    (ICI / 'parite.json').write_text(json.dumps(
        {'cerveau_version': moteur.cerveau.version, 'recherches': sortie, 'compositions': reponses},
        ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    print('parite.json : %d recherches, %d compositions' % (len(sortie), len(reponses)))


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--calibrer', action='store_true')
    p.add_argument('--parite', action='store_true')
    p.add_argument('--test', action='store_true')
    args = p.parse_args()
    cerveau = Cerveau(RACINE / 'cerveau/build')
    encodeur = EncodeurSens(RACINE / 'cerveau/build')
    if args.parite:
        moteur = Moteur(cerveau)
        moteur.tokeniseur = encodeur.tokeniseur
        parite(moteur, lire('cas_dev.json'))
        return
    cas = lire('cas_test.json' if args.test else 'cas_dev.json')
    if not cas:
        sys.exit('cas_test.json est vide : il doit être écrit par d\'autres personnes.')
    hors = [{'texte': t} for t in lire('cas_hors_champ.json')]
    for nom, enc in (('AVEC le modèle de sens', encodeur), ('SANS le modèle (mots et morceaux)', None)):
        moteur = Moteur(cerveau, enc)
        donnees = preparer(moteur, cas)
        donnees_hors = [(c, *moteur.chercher(c['texte'])) for c in hors]
        afficher(nom, evaluer(moteur, donnees, donnees_hors))
        if args.calibrer:
            calibrer(moteur, donnees, donnees_hors)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
