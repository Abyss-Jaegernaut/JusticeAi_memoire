import sys
from pypdf import PdfReader
for chemin in sys.argv[1:]:
    r = PdfReader(chemin)
    n = len(r.pages)
    textes = [(p.extract_text() or '') for p in r.pages]
    lettres = sum(len(t) for t in textes)
    vides = sum(1 for t in textes if len(t.strip()) < 40)
    nb_art = sum(t.count('Article') + t.count('ARTICLE') + t.count('Art.') for t in textes)
    print('%s : %d pages, %d caracteres, %d pages sans texte, %d mentions d\'article' % (chemin.split('\\')[-1], n, lettres, vides, nb_art))
    print('   debut : ' + ' '.join(textes[0].split())[:160])