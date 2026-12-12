"""Genere frontend/src/config/bibliotheque.json (la liste des textes affichee dans la Bibliotheque)
a partir de corpus/sources.csv. A relancer apres chaque mise a jour du registre :
    python tools/generer_bibliotheque.py
"""
import csv
import json
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
GROUPES = {
    'travail': 'Travail', 'protection sociale': 'Protection sociale (CNPS)', 'affaires': 'Affaires et OHADA',
    'foncier': 'Foncier', 'vbg': 'Violences', 'famille': 'Famille et enfance', 'enfance': 'Famille et enfance',
    'penal': 'Pénal', 'procedure penale': 'Pénal', 'civil': 'Civil et procédure', 'procedure civile': 'Civil et procédure',
    'justice': 'Civil et procédure', 'institutionnel': 'Institutions', 'constitutionnel': 'Institutions',
    'international': 'Textes internationaux', 'education': 'Éducation', 'numerique': 'Numérique', 'sante': 'Santé',
}


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    lignes = list(csv.DictReader(open(RACINE / 'corpus' / 'sources.csv', encoding='utf-8')))
    sortie = []
    for r in lignes:
        sortie.append({
            'id': r['id'],
            'titre': r['titre'].strip(),
            'groupe': GROUPES.get(r['domaine'], 'Autres'),
            'annee': (r['version'] or '').strip(),
            'fiabilite': (r['fiabilite'] or '').replace(' (origine a confirmer)', ' (à confirmer)').strip(),
            'disponible': r['statut'] == 'collecte',
        })
    sortie.sort(key=lambda t: (t['groupe'], t['titre'].lower()))
    cible = RACINE / 'frontend' / 'src' / 'config' / 'bibliotheque.json'
    cible.write_text(json.dumps(sortie, ensure_ascii=False, indent=1), encoding='utf-8')
    print(len(sortie), 'textes ->', cible)


if __name__ == '__main__':
    main()
