# -*- coding: utf-8 -*-
"""Transforme des pages web de textes de loi (loidici.biz) en un fichier texte propre du corpus.

    python -I tools/importer_html.py SORTIE.txt "Titre du texte" URL page1.html [page2.html ...]

Le fichier produit est range dans corpus/brut ; tools/extraire_articles.py le decoupe ensuite en articles.
Seul le corps de la page (balise <article>) est garde : menus, liens et pieds de page sont ecartes, ainsi que
les intitules de chapitre et de section, qui ne font pas partie des articles. Aucun reseau, aucun contenu ajoute.
"""
import html
import re
import sys
from pathlib import Path

STRUCTURE = re.compile(r'^(titre|chapitre|section|sous-section|sous-chapitre|partie)\b.{0,160}$', re.I)
NAVIGATION = re.compile(r'(←|→|&larr;|&rarr;|loidici\.biz|site a acces gratuit|partager|imprimer)', re.I)
ARTICLE = re.compile(r'^art(icle|\.)\s*(premier|1er|\d)', re.I)


def corps(page):
    m = re.search(r'(?is)<article\b.*?</article>', page)
    bloc = m.group(0) if m else page
    bloc = re.sub(r'(?is)<(script|style|nav|footer|form)\b.*?</\1>', '', bloc)
    bloc = re.sub(r'(?i)<br\s*/?>|</(p|div|li|h[1-6]|tr|blockquote)>', '\n', bloc)
    bloc = re.sub(r'<[^>]+>', ' ', bloc)
    lignes = [re.sub(r'\s+', ' ', html.unescape(l)).strip() for l in bloc.splitlines()]
    return [l for l in lignes if l]


def nettoyer(lignes, garder_titre):
    sortie, titre, vu_article = [], [], False
    for l in lignes:
        if NAVIGATION.search(l) and not ARTICLE.match(l):
            continue
        if not vu_article:
            if ARTICLE.match(l):
                vu_article = True
            else:
                titre.append(l)
                continue
        if not ARTICLE.match(l) and (STRUCTURE.match(l) or (l.isupper() and len(l.split()) >= 2)):
            continue
        sortie.append(l)
    return (titre if garder_titre else []), sortie


def main(argv):
    if len(argv) < 5:
        print(__doc__)
        return 2
    sortie, titre, url, pages = Path(argv[1]), argv[2], argv[3], argv[4:]
    tete = ['# %s' % titre, '# Source : %s' % url, '# Texte repris tel quel de la page ; intitules de chapitre ecartes.', '']
    corpus = []
    for i, p in enumerate(pages):
        lignes = corps(Path(p).read_text(encoding='utf-8'))
        _, utiles = nettoyer(lignes, i == 0)
        corpus += utiles
    sortie.write_text('\n'.join(tete + corpus) + '\n', encoding='utf-8', newline='\n')
    n = sum(1 for l in corpus if ARTICLE.match(l))
    print('%s : %d lignes, %d articles' % (sortie.name, len(corpus), n))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
