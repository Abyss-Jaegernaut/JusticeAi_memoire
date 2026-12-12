# -*- coding: utf-8 -*-
"""Lit un document envoye par la personne : PDF (couche texte, sinon OCR) ou photo.

    python -I tools/lire_document.py <fichier>

Sortie : une ligne JSON sur stdout {texte, pages, pages_total, confiance, ocr}. Tout se passe sur le PC (Tesseract local),
rien n'est envoye ailleurs et rien n'est garde. Appele par backend/apps/api/documents.py avec l'interpreteur
qui dispose de PyMuPDF, OpenCV et NumPy (.venv-corpus).
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import cv2  # noqa: E402
import fitz  # noqa: E402
import numpy as np  # noqa: E402

import ocr_scans as o  # noqa: E402

MAX_PAGES = 5
DPI = 200
COTE_MAX = 2600
SEUIL_TEXTE = 150  # en dessous (caracteres par page), la page est traitee comme une image


def sortir(**champs):
    sys.stdout.write(json.dumps(champs, ensure_ascii=False))
    sys.stdout.flush()


def preparer_image(chemin):
    """Photo -> niveaux de gris, taille raisonnable, fond uniformise (comme les pages de PDF)."""
    pix = fitz.Pixmap(str(chemin))
    if pix.colorspace is None or pix.colorspace.n != 1 or pix.alpha:
        pix = fitz.Pixmap(fitz.csGRAY, fitz.Pixmap(pix, 0) if pix.alpha else pix)
    img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
    grand = max(img.shape)
    if grand > COTE_MAX:
        img = cv2.resize(img, None, fx=COTE_MAX / grand, fy=COTE_MAX / grand, interpolation=cv2.INTER_AREA)
    fond = cv2.medianBlur(cv2.dilate(img, np.ones((15, 15), np.uint8)), 21)
    return cv2.normalize(255 - cv2.absdiff(img, fond), None, 0, 255, cv2.NORM_MINMAX)


def main():
    chemin = Path(sys.argv[1])
    tesseract = o.trouver_tesseract()
    pages, confiances, ocr = [], [], False
    est_pdf = chemin.suffix.lower() == '.pdf'
    if est_pdf:
        doc = fitz.open(str(chemin))
        total = len(doc)
        for page in list(doc)[:MAX_PAGES]:
            t = page.get_text().strip()
            if len(t) >= SEUIL_TEXTE:
                pages.append(t)
                continue
            if not tesseract:
                sortir(erreur='ocr_indisponible')
                return
            lignes, conf, n = o.lire_page(tesseract, o.preparer(page, DPI), 4)
            ocr = True
            pages.append('\n'.join(lignes))
            if n:
                confiances.append(conf)
    else:
        total = 1
        if not tesseract:
            sortir(erreur='ocr_indisponible')
            return
        lignes, conf, n = o.lire_page(tesseract, preparer_image(chemin), 4)
        ocr = True
        pages.append('\n'.join(lignes))
        if n:
            confiances.append(conf)
    texte = '\n\n'.join(p for p in pages if p.strip())
    sortir(texte=texte, pages=len(pages), pages_total=total, ocr=ocr,
           confiance=round(sum(confiances) / len(confiances), 1) if confiances else None)


if __name__ == '__main__':
    try:
        main()
    except Exception as e:  # le serveur ne doit jamais recevoir une trace d'erreur
        sortir(erreur='illisible', detail=type(e).__name__)
