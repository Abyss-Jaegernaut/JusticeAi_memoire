"""Qualite d'extraction du texte des PDF de corpus/brut (pypdf, sans OCR).
Usage : python -I tools/diagnostic_corpus.py <sortie.csv> <dossier> [<dossier> ...]
Colonnes : pages, caracteres, pages sans texte, mentions d'article, verdict (texte | scan | mixte)."""
import csv, sys
from pathlib import Path
from pypdf import PdfReader


def main():
    sortie, dossiers = sys.argv[1], sys.argv[2:]
    with open(sortie, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['fichier', 'pages', 'caracteres', 'pages_sans_texte', 'mentions_article', 'verdict'])
        for d in dossiers:
            for p in sorted(Path(d).rglob('*.pdf')):
                try:
                    r = PdfReader(str(p))
                    textes = [(pg.extract_text() or '') for pg in r.pages]
                except Exception as e:  # PDF abime
                    w.writerow([p.name, '', '', '', '', f'illisible : {type(e).__name__}'])
                    continue
                n = len(textes)
                vides = sum(1 for t in textes if len(t.strip()) < 40)
                art = sum(t.count('Article') + t.count('ARTICLE') + t.count('Art.') for t in textes)
                verdict = 'scan' if vides == n else ('mixte' if vides > n * 0.2 else 'texte')
                w.writerow([p.name, n, sum(len(t) for t in textes), vides, art, verdict])
                f.flush()


main()