"""Préparation du texte pour la recherche par mots et par morceaux.

Les règles (table de pliage, mots vides, terminaisons) viennent de
cerveau/build/regles.json et plier.tsv, lus aussi par l'application.
Dart n'a pas de normalisation Unicode : d'où la table explicite.
"""
import re

MOT = re.compile(r'[a-z0-9]+')


class Regles:
    def __init__(self, table_pliage, mots_vides, terminaisons, racine_min, politesse=(),
                 expressions_ignorees=()):
        self.politesse = frozenset(politesse)
        self.ignorees = [re.compile(e, re.IGNORECASE) for e in expressions_ignorees]
        self.table = table_pliage
        self.mots_vides = frozenset(mots_vides)
        self.terminaisons = list(terminaisons)
        self.racine_min = racine_min

    def plier(self, texte):
        """Minuscules sans accents, caractère par caractère."""
        table = self.table
        return ''.join(table.get(c, c) for c in texte)

    def sans_durees(self, texte):
        """Retire les expressions de durée avant la recherche (le texte reste
        entier s'il ne contenait que cela)."""
        reste = texte
        for e in self.ignorees:
            reste = e.sub(' ', reste)
        return reste if MOT.search(self.plier(reste)) else texte

    def est_politesse(self, texte):
        """Vrai pour « bonjour », « merci beaucoup »… : rien à rechercher."""
        mots = MOT.findall(self.plier(texte))
        return all(m in self.politesse for m in mots)

    def racine(self, mot):
        for fin in self.terminaisons:
            if mot.endswith(fin) and len(mot) - len(fin) >= self.racine_min:
                return mot[:-len(fin)]
        return mot

    def mots(self, texte):
        return [self.racine(m) for m in MOT.findall(self.plier(texte))
                if m not in self.mots_vides and len(m) > 1]

    def morceaux(self, texte):
        """Morceaux de 3 et 4 lettres de chaque mot, bords compris."""
        sortie = []
        for m in MOT.findall(self.plier(texte)):
            if m in self.mots_vides:
                continue
            m = ' %s ' % m
            for n in (3, 4):
                sortie.extend(m[i:i + n] for i in range(len(m) - n + 1))
        return sortie


def sans_doublons(termes):
    """Termes uniques dans l'ordre de première apparition (même ordre en Dart,
    donc même somme en virgule flottante)."""
    return list(dict.fromkeys(termes))


def segments(texte, maximum=4):
    """Le texte entier, puis ses phrases s'il y en a plusieurs : une phrase
    précise dans un long récit ne doit pas être noyée."""
    phrases = [p.strip() for p in re.split(r'[.!?;\n]+', texte) if len(p.strip()) >= 8]
    if len(phrases) < 2:
        return [texte]
    return [texte] + phrases[:maximum]
