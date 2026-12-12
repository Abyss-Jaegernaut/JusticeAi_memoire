# -*- coding: utf-8 -*-
"""OCR local des textes de loi scannes (PDF sans couche texte).

    python -I tools/ocr_scans.py                  # tous les scans signales par corpus/texte/_rapport.csv
    python -I tools/ocr_scans.py --id <id> --dpi 300
    python -I tools/ocr_scans.py --verifier       # dit si Tesseract et la langue fra sont trouves

Sortie : corpus/ocr/<id>.txt (une page par bloc, separees par un saut de page) et
corpus/ocr/_rapport.csv (pages, mots, confiance moyenne, pages faibles). Ensuite :
python -I tools/extraire_articles.py lit ces fichiers a la place du PDF.

Tout se passe sur le PC : aucune page n'est envoyee ailleurs.
"""
import argparse
import csv
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import cv2
import fitz  # PyMuPDF
import numpy as np

RACINE = Path(__file__).resolve().parent.parent
OCR = RACINE / 'corpus' / 'ocr'
CHEMINS_TESSERACT = [r'C:\Program Files\Tesseract-OCR\tesseract.exe', r'D:\Tesseract-OCR\tesseract.exe',
                     r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe']
CONFIANCE_FAIBLE = 70


def trouver_tesseract(explicite=None):
    candidats = [explicite, os.environ.get('TESSERACT_CMD'), shutil.which('tesseract')] + CHEMINS_TESSERACT
    for c in candidats:
        if c and Path(c).exists():
            return str(c)
    return None


def langues(tesseract):
    sortie = subprocess.run([tesseract, '--list-langs'], capture_output=True, text=True, timeout=30).stdout
    return [l.strip() for l in sortie.splitlines()[1:] if l.strip()]


def preparer(page, dpi):
    """Page PDF -> image en niveaux de gris, contraste releve, fond uniformise."""
    pix = page.get_pixmap(dpi=dpi, colorspace=fitz.csGRAY)
    img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
    fond = cv2.medianBlur(cv2.dilate(img, np.ones((15, 15), np.uint8)), 21)
    return cv2.normalize(255 - cv2.absdiff(img, fond), None, 0, 255, cv2.NORM_MINMAX)


def lire_page(tesseract, image, psm):
    """Texte (lignes) et confiance moyenne des mots d'une page."""
    with tempfile.TemporaryDirectory() as dossier:
        chemin = Path(dossier) / 'page.png'
        cv2.imwrite(str(chemin), image)
        r = subprocess.run([tesseract, str(chemin), 'stdout', '-l', 'fra', '--psm', str(psm), 'tsv'],
                           capture_output=True, text=True, encoding='utf-8', timeout=180)
    lignes, confs, courante, cle = [], [], [], None
    for ligne in r.stdout.splitlines()[1:]:
        c = ligne.split('\t')
        if len(c) < 12 or not c[11].strip():
            continue
        if c[0] != '5':
            continue
        k = tuple(c[2:5])
        if cle is not None and k != cle:
            lignes.append(' '.join(courante)); courante = []
        cle = k
        courante.append(c[11])
        if float(c[10]) >= 0:
            confs.append(float(c[10]))
    if courante:
        lignes.append(' '.join(courante))
    return lignes, (sum(confs) / len(confs) if confs else 0.0), len(confs)


def traiter(tesseract, pdf, identifiant, dpi, psm):
    pages_txt, confiances, mots = [], [], 0
    with fitz.open(pdf) as doc:
        for page in doc:
            try:
                lignes, conf, n = lire_page(tesseract, preparer(page, dpi), psm)
            except subprocess.TimeoutExpired:
                # page trop lourde : seconde tentative a resolution reduite, sinon page vide (comptee faible)
                try:
                    lignes, conf, n = lire_page(tesseract, preparer(page, max(150, dpi * 2 // 3)), psm)
                except subprocess.TimeoutExpired:
                    print('   page %d illisible (delai depasse) : %s' % (page.number + 1, identifiant))
                    lignes, conf, n = [], 0.0, 0
            pages_txt.append('\n'.join(lignes))
            confiances.append(conf)
            mots += n
    OCR.mkdir(parents=True, exist_ok=True)
    (OCR / (identifiant + '.txt')).write_text('\f'.join(pages_txt), encoding='utf-8', newline='\n')
    moyenne = sum(confiances) / len(confiances) if confiances else 0.0
    return {'id': identifiant, 'pages': len(pages_txt), 'mots': mots, 'confiance_moyenne': round(moyenne, 1),
            'pages_faibles': sum(c < CONFIANCE_FAIBLE for c in confiances)}


def ajouter_rapport(res):
    """Une ligne par texte, ecrite tout de suite : un plantage plus loin ne perd rien."""
    OCR.mkdir(parents=True, exist_ok=True)
    chemin = OCR / '_rapport.csv'
    neuf = not chemin.exists() or chemin.stat().st_size == 0
    with chemin.open('a', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, ['id', 'pages', 'mots', 'confiance_moyenne', 'pages_faibles'])
        if neuf:
            w.writeheader()
        w.writerow(res)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--id', nargs='*')
    p.add_argument('--dpi', type=int, default=300)
    p.add_argument('--psm', type=int, default=4, help='4 : une colonne de texte (defaut)')
    p.add_argument('--tesseract')
    p.add_argument('--verifier', action='store_true')
    a = p.parse_args()
    tesseract = trouver_tesseract(a.tesseract)
    if a.verifier or not tesseract:
        print('Tesseract :', tesseract or 'introuvable')
        if tesseract:
            print('Langues  :', ', '.join(langues(tesseract)))
        return 0 if tesseract else 1
    if 'fra' not in langues(tesseract):
        sys.exit('ERREUR : la langue francaise (fra) manque a Tesseract')
    with (RACINE / 'corpus' / 'sources.csv').open(encoding='utf-8', newline='') as f:
        registre = {r['id']: r for r in csv.DictReader(f)}
    if a.id:
        cibles = a.id
    else:
        with (RACINE / 'corpus' / 'texte' / '_rapport.csv').open(encoding='utf-8', newline='') as f:
            cibles = [r['id'] for r in csv.DictReader(f) if r['verdict'].startswith('scan')]
    # Deux copies identiques d'un meme scan : une seule lecture suffit.
    vus = {}
    for identifiant in cibles:
        src = registre[identifiant]
        if src['sha256'] in vus:
            shutil.copyfile(OCR / (vus[src['sha256']] + '.txt'), OCR / (identifiant + '.txt'))
            print('copie de %s : %s' % (vus[src['sha256']], identifiant), flush=True)
            continue
        res = traiter(tesseract, RACINE / src['fichier_local'], identifiant, a.dpi, a.psm)
        vus[src['sha256']] = identifiant
        ajouter_rapport(res)
        print('%5.1f %% %3d p. %s' % (res['confiance_moyenne'], res['pages'], identifiant), flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())