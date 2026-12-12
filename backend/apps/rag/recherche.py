"""Recherche des articles : BM25 sur les mots, BM25 sur les morceaux, sens,
puis fusion RRF. Égalités départagées par le numéro d'article (même ordre en
Dart)."""
import math

from .texte import sans_doublons

K1 = 1.2
B = 0.75
RRF_K = 60
PROFONDEUR = 30


def classer(scores):
    """[(score, indice)] trié par score décroissant puis indice croissant."""
    return sorted(((s, i) for i, s in scores.items() if s > 0), key=lambda x: (-x[0], x[1]))


def bm25(index, termes, delta):
    """`delta` = 1 : BM25+ (mots). `delta` = 0 : BM25 classique (morceaux)."""
    longueurs = index['longueurs']
    moyenne = index['moyenne']
    n = len(longueurs)
    scores = {}
    for terme in sans_doublons(termes):
        liste = index['postings'].get(terme)
        if not liste:
            continue
        idf = math.log(1 + (n - len(liste) + 0.5) / (len(liste) + 0.5))
        for doc, tf in liste:
            valeur = idf * (delta + tf * (K1 + 1) / (tf + K1 * (1 - B + B * longueurs[doc] / moyenne)))
            scores[doc] = scores.get(doc, 0.0) + valeur
    return classer(scores)


def fusion_rrf(classements, k=RRF_K, profondeur=PROFONDEUR):
    cumul = {}
    for classement in classements:
        for rang, (_, i) in enumerate(classement[:profondeur], 1):
            cumul[i] = cumul.get(i, 0.0) + 1 / (k + rang)
    return classer(cumul)


def chercher_articles(cerveau, texte, vecteur=None, encodeur=None):
    """Classement fusionné [(score, indice d'article)]."""
    regles = cerveau.regles
    listes = [
        bm25(cerveau.index_mots, regles.mots(texte), 1.0),
        bm25(cerveau.index_morceaux, regles.morceaux(texte), 0.0),
    ]
    if vecteur is not None:
        similarites = encodeur.similarites_articles(vecteur)
        listes.append(sorted(((s, i) for i, s in enumerate(similarites)), key=lambda x: (-x[0], x[1])))
    return fusion_rrf(listes)
