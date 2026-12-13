"""Le chemin complet d'une question : recherche, fiches, décision, réponse."""
import re

from . import composeur
from .recherche import chercher_articles
from .situations import IndexPhrases, decider, noter_fiches
from .texte import segments

ARTICLES_A_VERIFIER = 3
CANDIDATS_ARTICLES = 8
CANDIDATS_FICHES = 3
# Domaines hors violences (travail, foncier, affaires) : le texte le plus proche
# doit ressembler assez à la question, sinon on s'abstient.
SEUIL_DOMAINE = 0.50
PROFONDEUR_VBG = 40
SCORE_SUR = 0.55  # au-dessus : la fiche est reconnue sans condition
LEXICAL_SUR = 0.40
LEXICAL_MINIMUM = 0.20  # en dessous, aucun mot de la personne ne rappelle la fiche
ARTICLES_DOMAINE = 5
PROFONDEUR_DOMAINE = 15
BRUIT_DOMAINE = re.compile(r"c[ôo]te\s+d['’]?\s*ivoire|ivoirien(?:ne)?s?", re.I)


class Moteur:
    def __init__(self, cerveau, encodeur=None):
        self.cerveau = cerveau
        self.encodeur = encodeur
        self.index_phrases = IndexPhrases(cerveau)

    def _domaine_de(self, indice):
        return self.cerveau.articles[indice].get('domaine', 'vbg')

    def chercher(self, texte):
        """(classement des articles, notes des fiches)."""
        # « depuis deux mois » ne dit rien de la situation, mais ressemble au
        # délai d'abandon de famille inscrit dans la loi.
        texte = self.cerveau.regles.sans_durees(texte)
        vecteurs = None
        if self.encodeur is not None:
            vecteurs = [self.encodeur.vecteur(s) for s in segments(texte)]
        articles = chercher_articles(self.cerveau, texte, None if vecteurs is None else vecteurs[0], self.encodeur)
        # Les fiches ne se jugent que sur les articles des violences.
        # ... et seulement ceux qui figurent dans les premiers du classement général : un article de violences
        # classé 200e ne dit rien de la question (la poésie, la cuisine).
        articles_vbg = [x for x in articles[:PROFONDEUR_VBG] if self._domaine_de(x[1]) == 'vbg']
        notes = noter_fiches(self.cerveau, self.index_phrases, texte, articles_vbg, self.encodeur, vecteurs)
        return articles, notes

    def candidats(self, texte):
        """8 articles et 3 fiches : ce que l'IA a le droit de choisir."""
        articles, notes = self.chercher(texte)
        return ([self.cerveau.articles[i]['id'] for _, i in articles[:CANDIDATS_ARTICLES]],
                [i for _, i, _ in notes[:CANDIDATS_FICHES]])

    def domaine(self, texte, articles):
        """(domaine, [identifiants]) si des textes de travail, de foncier ou
        d'affaires ressemblent assez à la question, sinon None."""
        if self.encodeur is None:
            return None
        propre = BRUIT_DOMAINE.sub(' ', texte)
        similarites = self.encodeur.similarites_articles(self.encodeur.vecteur(propre))
        proches = [(similarites[i], i) for _, i in articles[:PROFONDEUR_DOMAINE] if self._domaine_de(i) != 'vbg']
        if not proches or max(s for s, _ in proches) < SEUIL_DOMAINE:
            return None
        decompte = {}
        for _, i in proches[:ARTICLES_DOMAINE]:
            decompte[self._domaine_de(i)] = decompte.get(self._domaine_de(i), 0) + 1
        choisi = max(decompte, key=lambda d: (decompte[d], -[self._domaine_de(i) for _, i in proches].index(d)))
        ids = [self.cerveau.articles[i]['id'] for _, i in proches if self._domaine_de(i) == choisi][:ARTICLES_DOMAINE]
        return choisi, ids

    def sans_fiche(self, texte):
        """La personne a répondu « Non, autre chose » : des textes à vérifier,
        sans conclure."""
        articles, _ = self.chercher(texte)
        autre = self.domaine(texte, articles)
        if autre:
            return composeur.textes_proches(self.cerveau, *autre)
        vbg = [i for _, i in articles if self._domaine_de(i) == 'vbg']
        return composeur.hors_champ(
            self.cerveau, [self.cerveau.articles[i]['id'] for i in vbg[:ARTICLES_A_VERIFIER]])

    def analyser(self, texte, pour='moi', situation_id=None, reponses=None, refus=False):
        """Situation déjà confirmée : réponse complète. Sinon : proposition,
        ou abstention."""
        if situation_id in self.cerveau.fiche:
            return composeur.composer(self.cerveau, situation_id, pour, reponses)
        if self.cerveau.regles.est_politesse(texte):
            return composeur.accueil(self.cerveau, texte)
        if refus:
            return self.sans_fiche(texte)
        articles, notes = self.chercher(texte)
        statut, ids, proche = decider(notes, self.encodeur is not None)
        if statut == 'hors_champ':
            autre = self.domaine(texte, articles)
            if autre:
                return composeur.textes_proches(self.cerveau, *autre)
            vbg = [i for _, i in articles if self._domaine_de(i) == 'vbg']
            a_verifier = [self.cerveau.articles[i]['id'] for i in vbg[:ARTICLES_A_VERIFIER]] if proche else []
            return composeur.hors_champ(self.cerveau, a_verifier)
        if notes and notes[0][0] < SCORE_SUR and notes[0][2]['lexical'] < LEXICAL_SUR:
            # Une fiche à peine reconnue ne passe pas devant un autre domaine clairement identifié
            # (« enceinte… employeur… renvoyer » est du travail), ni devant un texte sans rapport (un poème).
            autre = self.domaine(texte, articles)
            if autre:
                return composeur.textes_proches(self.cerveau, *autre)
            if notes[0][2]['lexical'] < LEXICAL_MINIMUM:
                return composeur.hors_champ(self.cerveau, [])
        return composeur.proposer(self.cerveau, statut, ids)