"""Importe dans corpus/brut/08_PC_existant/ les textes de loi trouves sur le PC (voir inventaire_pc.py) et
genere tools/corpus_textes_pc.py (entrees pour enregistrer_corpus.py).
Usage : python -I tools/importer_pc.py data/inventaire_pc.csv
Ne garde qu'une copie par empreinte ; ecarte ce qui n'est pas un texte de droit (cours, CV, devoirs)."""
import csv, re, shutil, sys, unicodedata, zipfile
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
DEST = RACINE / 'corpus' / 'brut' / '08_PC_existant'
ECARTES = re.compile(r'openeuler|hcia|hica|^\d\d [A-Z]|cv de|resume|devoir|workflow|^objet|^00\.docx|getting started', re.I)
COURS = re.compile(r'initiation au droit|systeme fiscal|liste-des-pieces', re.I)

# (motif sur le nom, theme) : le premier qui correspond gagne
THEMES = [
    (r'foncier|urbanisme|forestier|ACD|developpement-agricole|domaine', 'foncier'),
    (r'ohada|arbitrage|mediation|CCJA', 'affaires'),
    (r'SODE|societes?-d|investissements|fiscal|pieces-a-fournir', 'affaires'),
    (r'CODE_PENAL', 'penal'),
    (r'CMU|CSST|rentes|prevoyance|CNPS|RSTI|DELIBERATION|travailleur-?indep|TRAVAILLEUR', 'protection sociale'),
    (r'.', 'travail'),
]


def ascii_(t):
    return unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()


def theme(nom):
    n = ascii_(nom)
    return next(t for motif, t in THEMES if re.search(motif, n, re.I))


def slug(nom, h):
    s = re.sub(r'[^a-z0-9]+', '-', ascii_(Path(nom).stem).lower()).strip('-')[:55]
    return f'pc-{s}-{h[:6]}'


def main():
    lignes = list(csv.DictReader(open(sys.argv[1], encoding='utf-8-sig', newline='')))
    sortie, vus = [], set()
    for r in lignes:
        nom = r['nom']
        if r['deja_dans_corpus'] or ECARTES.search(ascii_(nom)) or r['sha256'] in vus:
            continue
        vus.add(r['sha256'])
        th = theme(nom)
        cible = DEST / th.replace(' ', '_')
        cible.mkdir(parents=True, exist_ok=True)
        chemin = r['chemin_exemple']
        if '!' in chemin:
            archive, interne = chemin.split('!', 1)
            with zipfile.ZipFile(archive) as z, open(cible / nom, 'wb') as f:
                f.write(z.read(interne))
        else:
            shutil.copy2(chemin, cible / nom)
        fiab = 'COURS' if COURS.search(ascii_(nom)) else 'REPRO'
        titre = Path(nom).stem.replace('_', ' ').replace('RCI-', '').strip()
        sortie.append((f'08_PC_existant\\{th.replace(" ", "_")}\\{nom}', slug(nom, r['sha256']), titre, th, fiab, r['sha256'][:8]))
    corps = ['"""Textes trouves sur le PC (genere par importer_pc.py) : ne pas modifier a la main."""', '',
             "ORIGINE_PC = \"Trouve sur le PC de Madjid (anciens dossiers du projet Justice-Guide-AI, IIT, scraper) ; source d'origine a retrouver\"",
             "REPRO = 'reproduction (origine a confirmer)'", "COURS = 'non officiel (cours ou note)'", '', 'TEXTES_PC = [']
    for chem, i, titre, th, fiab, h in sortie:
        f = 'REPRO' if fiab == 'REPRO' else 'COURS'
        corps.append(f'    ({chem!r}, {i!r}, {titre!r}, {th!r}, {f}, "a preciser", "A comparer au Journal officiel avant usage"),')
    corps.append(']')
    (RACINE / 'tools' / 'corpus_textes_pc.py').write_text('\n'.join(corps) + '\n', encoding='utf-8')
    print(len(sortie), 'textes copies dans', DEST)


main()