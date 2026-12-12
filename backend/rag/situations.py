"""Reconnaissance des fiches situations et décision (reconnue, à confirmer,
hors champ). Même calcul dans lib/rag/situations.dart.

Chaque fiche reçoit trois indices entre 0 et 1 :
  - lexical : ressemblance (cosinus TF-IDF sur les morceaux) avec sa phrase
    d'exemple la plus proche ;
  - sens : même chose avec le modèle de sens, s'il est disponible ;
  - articles : place de ses articles principaux dans la recherche.
"""
import math

from .texte import segments

# Réglages calibrés sur tests_rag/cas_dev.json et cas_hors_champ.json
# (voir tests_rag/mesurer.py --calibrer). Recopiés dans lib/rag/situations.dart.
POIDS_SENS = {'lexical': 0.35, 'sens': 0.45, 'articles': 0.20}
POIDS_LEXICAL = {'lexical': 0.70, 'sens': 0.0, 'articles': 0.30}
SEUILS_SENS = {'hors_champ': 0.40, 'marge': 0.06, 'a_verifier': 0.30}
# Sans le modèle, la recherche d'articles seule peut porter une fiche : il faut
# aussi un minimum de ressemblance avec ses phrases d'exemple.
SEUILS_LEXICAL = {'hors_champ': 0.24, 'marge': 0.06, 'a_verifier': 0.16, 'plancher_exemples': 0.17}
MAX_PROPOSITIONS = 3


class IndexPhrases:
    """Vecteurs TF-IDF des phrases d'exemple, calculés au chargement."""

    def __init__(self, cerveau):
        regles = cerveau.regles
        sacs = [self._compter(regles.morceaux(p['texte'])) for p in cerveau.phrases]
        self.total = len(sacs)
        self.frequences = {}
        for sac in sacs:
            for terme in sac:
                self.frequences[terme] = self.frequences.get(terme, 0) + 1
        self.phrases = []
        for sac in sacs:
            poids = {t: tf * self.idf(t) for t, tf in sac.items()}
            norme = math.sqrt(sum(v * v for v in poids.values())) or 1.0
            self.phrases.append((poids, norme))

    @staticmethod
    def _compter(termes):
        sac = {}
        for t in termes:
            sac[t] = sac.get(t, 0) + 1
        return sac

    def idf(self, terme):
        df = self.frequences.get(terme, 0)
        return math.log(1 + (self.total - df + 0.5) / (df + 0.5))

    def similarites(self, regles, texte):
        sac = self._compter(regles.morceaux(texte))
        poids = {t: tf * self.idf(t) for t, tf in sac.items()}
        norme = math.sqrt(sum(v * v for v in poids.values()))
        if not norme:
            return [0.0] * len(self.phrases)
        sortie = []
        for p, n in self.phrases:
            produit = 0.0
            for t, v in poids.items():
                if t in p:
                    produit += v * p[t]
            sortie.append(produit / (norme * n))
        return sortie


def noter_fiches(cerveau, index_phrases, texte, classement_articles, encodeur=None, vecteurs=None):
    """[(score, fiche_id, détails)] trié. `vecteurs` : un par segment."""
    meilleurs = {f['id']: {'lexical': 0.0, 'sens': 0.0, 'articles': 0.0} for f in cerveau.fiches}
    for rang_segment, segment in enumerate(segments(texte)):
        for i, s in enumerate(index_phrases.similarites(cerveau.regles, segment)):
            d = meilleurs[cerveau.phrases[i]['fiche']]
            d['lexical'] = max(d['lexical'], s)
        if vecteurs is not None:
            for i, s in enumerate(encodeur.similarites_phrases(vecteurs[rang_segment])):
                d = meilleurs[cerveau.phrases[i]['fiche']]
                d['sens'] = max(d['sens'], s)

    rang = {cerveau.articles[i]['id']: r for r, (_, i) in enumerate(classement_articles[:PROFONDEUR_ARTICLES], 1)}
    for fiche in cerveau.fiches:
        places = sorted(rang[a] for a in fiche['articles_principaux'] if a in rang)[:2]
        # 1.0 quand les deux premiers articles trouvés sont ceux de la fiche.
        meilleurs[fiche['id']]['articles'] = min(1.0, sum(1 / math.sqrt(r) for r in places) / 1.707)

    poids = POIDS_SENS if vecteurs is not None else POIDS_LEXICAL
    notes = []
    for ordre, fiche in enumerate(cerveau.fiches):
        d = meilleurs[fiche['id']]
        score = sum(poids[k] * d[k] for k in poids)
        notes.append((score, ordre, fiche['id'], d))
    notes.sort(key=lambda x: (-x[0], x[1]))
    return [(s, i, d) for s, _, i, d in notes]


PROFONDEUR_ARTICLES = 12


def decider(notes, avec_sens):
    """('reconnue' | 'a_confirmer' | 'hors_champ', [ids proposés],
    montrer_des_textes_a_verifier)."""
    seuils = SEUILS_SENS if avec_sens else SEUILS_LEXICAL
    if notes and notes[0][2]['lexical'] < seuils.get('plancher_exemples', 0):
        return 'hors_champ', [], False
    if not notes or notes[0][0] < seuils['hors_champ']:
        proche = bool(notes) and notes[0][0] >= seuils['a_verifier']
        return 'hors_champ', [], proche
    premier = notes[0][0]
    if len(notes) < 2 or premier - notes[1][0] >= seuils['marge']:
        return 'reconnue', [notes[0][1]], False
    proposes = [i for s, i, _ in notes[:MAX_PROPOSITIONS]
                if s >= seuils['hors_champ'] and premier - s < 2 * seuils['marge']]
    if len(proposes) == 1:
        return 'reconnue', proposes, False
    return 'a_confirmer', proposes, False
