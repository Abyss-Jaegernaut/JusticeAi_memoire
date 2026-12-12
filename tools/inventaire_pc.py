"""Inventaire des textes de loi deja presents sur le PC (hors depot) et comparaison avec corpus/sources.csv.
Usage : python -I tools/inventaire_pc.py <sortie.csv> <dossier> [<dossier> ...]
Ne modifie rien : calcule les empreintes SHA-256, repere les doublons et les fichiers deja enregistres."""
import csv, hashlib, sys, zipfile, io
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
EXT = {'.pdf', '.doc', '.docx', '.odt', '.mhtml', '.epub'}


def sha(donnees):
    return hashlib.sha256(donnees).hexdigest()


def connus():
    with open(RACINE / 'corpus' / 'sources.csv', encoding='utf-8-sig', newline='') as f:
        return {r['sha256']: r['id'] for r in csv.DictReader(f) if r.get('sha256')}


def fichiers(dossiers):
    for d in dossiers:
        for p in Path(d).rglob('*'):
            if p.is_file() and p.suffix.lower() in EXT:
                yield str(p), p.read_bytes()
            elif p.is_file() and p.suffix.lower() == '.zip':
                with zipfile.ZipFile(p) as z:
                    for n in z.namelist():
                        if Path(n).suffix.lower() in EXT:
                            yield f'{p}!{n}', z.read(n)


def main():
    sortie, dossiers = sys.argv[1], sys.argv[2:]
    deja = connus()
    vus = {}
    for chemin, donnees in fichiers(dossiers):
        h = sha(donnees)
        vus.setdefault(h, []).append((chemin, len(donnees)))
    with open(sortie, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['sha256', 'deja_dans_corpus', 'nb_copies', 'taille_Mo', 'nom', 'chemin_exemple'])
        for h, liste in sorted(vus.items(), key=lambda x: x[1][0][0]):
            chemin, taille = liste[0]
            w.writerow([h, deja.get(h, ''), len(liste), f'{taille / 1048576:.2f}', Path(chemin.split('!')[-1]).name, chemin])
    print(len(vus), 'fichiers distincts,', sum(1 for h in vus if h in deja), 'deja dans le corpus')


main()