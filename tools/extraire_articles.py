# -*- coding: utf-8 -*-
"""Decoupe les textes de loi du corpus en articles (un fichier JSONL par texte).

    python -I tools/extraire_articles.py                      # travail, foncier, affaires, protection sociale
    python -I tools/extraire_articles.py --domaines vbg famille
    python -I tools/extraire_articles.py --id ci-code-travail-2015

Sortie : corpus/texte/<id>.jsonl (un article par ligne) et corpus/texte/_rapport.csv.
Les PDF sans couche texte (scans) sont signales dans le rapport : ils attendent l'OCR.
Aucun reseau, aucune ecriture hors de corpus/texte.
"""
import argparse
import collections
import csv
import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / 'corpus' / 'texte'
OCR = RACINE / 'corpus' / 'ocr'
DOMAINES_DEFAUT = ['travail', 'foncier', 'affaires', 'protection sociale']
EXCLUS = ('non officiel',)
MAX_CARACTERES = 6000

ENTETE = re.compile(
    r'^(?:article|art\.?)\s*(premier|1er|\d{1,4}(?:\.\d{1,3})*)(?:\s*(bis|ter|quater|quinquies|nouveau))?(?![\w])\s*(.*)$',
    re.I)
BRUIT = re.compile(
    r'^\s*(\d{1,4}|-\s*\d{1,4}\s*-|page\s+\d+.*|journal officiel.*|ceci est une copie.*|copie de l.officiel.*|.*@.*|.*page vierge.*)\s*$', re.I)
LISTE = re.compile(r'^\s*(\d{1,2}[\.\)°]|[a-z]\)|[-•–])\s')


def numero(brut):
    if brut.lower() in ('premier', '1er'):
        return (1,)
    return tuple(int(x) for x in brut.split('.'))


def pages_pdf(pdf):
    pages = []
    for page in PdfReader(str(pdf)).pages:
        try:
            pages.append((page.extract_text() or '').replace('\u00ad', '').replace('\u2010', '-').replace('\u2011', '-').splitlines())
        except Exception:  # page illisible : on continue
            pages.append([])
    return pages


def lire_ocr(chemin):
    return [p.splitlines() for p in chemin.read_text(encoding='utf-8').split('\f')]


def lignes_propres(pages):
    compte = collections.Counter(l.strip() for p in pages for l in set(p) if 3 < len(l.strip()) < 90)
    seuil = max(4, len(pages) * 0.3)
    repetees = {l for l, n in compte.items() if n >= seuil}
    sortie = []
    for numero_page, lignes in enumerate(pages, 1):
        for l in lignes:
            s = l.strip()
            if s and s not in repetees and not BRUIT.match(s):
                sortie.append((numero_page, s))
    return len(pages), sortie


def assembler(lignes):
    morceaux = []
    for l in lignes:
        if morceaux and morceaux[-1].endswith('-') and l[:1].islower():
            morceaux[-1] = morceaux[-1][:-1] + l
        elif morceaux and not LISTE.match(l):
            morceaux[-1] += ' ' + l
        else:
            morceaux.append(l)
    return '\n'.join(re.sub(r'\s+', ' ', m).strip() for m in morceaux)


def decouper(lignes):
    articles, courant, dernier, bloc = [], None, (0,), 0
    for page, l in lignes:
        m = ENTETE.match(l)
        if m:
            n, suffixe, queue = numero(m.group(1)), (m.group(2) or '').lower(), m.group(3)
            tete_ok = (not queue) or queue[0] in '.-–—:(«"' or queue[0].isupper()
            d = n[0] - dernier[0]
            suite = (0 < d <= 25) or (d == 0 and (n[1:] > dernier[1:] or (n == dernier and suffixe))) or (n[0] <= 3 and dernier[0] > 10) or courant is None
            if tete_ok and suite:
                if courant:
                    articles.append(courant)
                if n[0] <= 3 and dernier[0] > 10:
                    bloc += 1
                dernier = n
                reste = re.sub(r'^[\.\-–—:\s]+', '', queue)
                courant = {'n': n, 'suffixe': suffixe, 'bloc': bloc, 'page': page, 'lignes': [reste] if reste else []}
                continue
        if courant:
            courant['lignes'].append(l)
    if courant:
        articles.append(courant)
    return articles


def traiter(ligne, domaines_ok):
    pdf = RACINE / ligne['fichier_local']
    base = {'id': ligne['id'], 'domaine': ligne['domaine'], 'fiabilite': ligne['fiabilite']}
    if pdf.suffix.lower() not in ('.pdf', '.txt') or not pdf.exists():
        return dict(base, pages=0, articles=0, premier='', dernier='', suspects=0, verdict='fichier absent ou non PDF')
    try:
        ocr = OCR / (ligne['id'] + '.txt')
        if pdf.suffix.lower() == '.txt':  # page web convertie par importer_html.py : une seule "page"
            pages, lignes = lignes_propres([[l for l in pdf.read_text(encoding='utf-8').splitlines() if not l.startswith('#')]])
        else:
            pages, lignes = lignes_propres(lire_ocr(ocr) if ocr.exists() else pages_pdf(pdf))
    except Exception as e:
        return dict(base, pages=0, articles=0, premier='', dernier='', suspects=0, verdict='erreur : %s' % type(e).__name__)
    if pages and len(lignes) < pages * 3:
        return dict(base, pages=pages, articles=0, premier='', dernier='', suspects=0, verdict='scan : OCR necessaire')
    articles = decouper(lignes)
    SORTIE.mkdir(parents=True, exist_ok=True)
    suspects = 0
    with (SORTIE / (ligne['id'] + '.jsonl')).open('w', encoding='utf-8', newline='\n') as f:
        for a in articles:
            ref = 'Article %s%s' % ('.'.join(map(str, a['n'])), (' ' + a['suffixe']) if a['suffixe'] else '')
            texte = assembler(a['lignes'])
            long = len(texte) > MAX_CARACTERES
            suspects += long
            f.write(json.dumps({
                'id': '%s#%s%s' % (ligne['id'], 'b%d-' % a['bloc'] if a['bloc'] else '', ref.lower().replace(' ', '-')), 'bloc': a['bloc'], 'texte_id': ligne['id'],
                'loi': ligne['titre'], 'reference': ref, 'texte': texte[:MAX_CARACTERES], 'page': a['page'],
                'domaine': ligne['domaine'], 'fiabilite': ligne['fiabilite'], 'tronque': long, 'ocr': (OCR / (ligne['id'] + '.txt')).exists(),
                'vide': len(texte) < 15}, ensure_ascii=False) + '\n')
    verdict = ('ok (OCR)' if (OCR / (ligne['id'] + '.txt')).exists() else 'ok') if len(articles) >= 3 else ('aucun article detecte' if not articles else 'peu d articles')
    refs = ['.'.join(map(str, a['n'])) for a in articles]
    return dict(base, pages=pages, articles=len(articles), premier=refs[0] if refs else '',
                dernier=refs[-1] if refs else '', suspects=suspects, verdict=verdict)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--domaines', nargs='*', default=DOMAINES_DEFAUT)
    p.add_argument('--id', nargs='*')
    p.add_argument('--avec-non-officiels', action='store_true')
    a = p.parse_args()
    with (RACINE / 'corpus' / 'sources.csv').open(encoding='utf-8', newline='') as f:
        lignes = [r for r in csv.DictReader(f) if r['statut'] == 'collecte']
    if a.id:
        lignes = [r for r in lignes if r['id'] in a.id]
    else:
        lignes = [r for r in lignes if r['domaine'] in a.domaines
                  and (a.avec_non_officiels or not r['fiabilite'].startswith(EXCLUS))]
    rapport = []
    for r in lignes:
        res = traiter(r, a.domaines)
        rapport.append(res)
        print('%-10s %4s art. %s' % (res['verdict'][:10], res['articles'], r['id']), flush=True)
    SORTIE.mkdir(parents=True, exist_ok=True)
    champs = ['id', 'domaine', 'fiabilite', 'pages', 'articles', 'premier', 'dernier', 'suspects', 'verdict']
    with (SORTIE / '_rapport.csv').open('w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, champs)
        w.writeheader()
        w.writerows(rapport)
    print('%d textes traites, %d articles' % (len(rapport), sum(r['articles'] for r in rapport)))


if __name__ == '__main__':
    sys.exit(main())