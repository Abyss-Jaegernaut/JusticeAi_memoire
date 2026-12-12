"""Le chemin complet d'une question : recherche, fiches, décision, réponse."""
from . import composeur
from .recherche import chercher_articles
from .situations import IndexPhrases, decider, noter_fiches
from .texte import segments

ARTICLES_A_VERIFIER = 3
CANDIDATS_ARTICLES = 8
CANDIDATS_FICHES = 3


class Moteur:
    def __init__(self, cerveau, encodeur=None):
        self.cerveau = cerveau
        self.encodeur = encodeur
        self.index_phrases = IndexPhrases(cerveau)

    def chercher(self, texte):
        """(classement des articles, notes des fiches)."""
        # « depuis deux mois » ne dit rien de la situation, mais ressemble au
        # délai d'abandon de famille inscrit dans la loi.
        texte = self.cerveau.regles.sans_durees(texte)
        vecteurs = None
        if self.encodeur is not None:
            vecteurs = [self.encodeur.vecteur(s) for s in segments(texte)]
        articles = chercher_articles(self.cerveau, texte, None if vecteurs is None else vecteurs[0], self.encodeur)
        notes = noter_fiches(self.cerveau, self.index_phrases, texte, articles, self.encodeur, vecteurs)
        return articles, notes

    def candidats(self, texte):
        """8 articles et 3 fiches : ce que l'IA a le droit de choisir."""
        articles, notes = self.chercher(texte)
        return ([self.cerveau.articles[i]['id'] for _, i in articles[:CANDIDATS_ARTICLES]],
                [i for _, i, _ in notes[:CANDIDATS_FICHES]])

    def sans_fiche(self, texte):
        """La personne a répondu « Non, autre chose » : des textes à vérifier,
        sans conclure."""
        articles, _ = self.chercher(texte)
        return composeur.hors_champ(
            self.cerveau, [self.cerveau.articles[i]['id'] for _, i in articles[:ARTICLES_A_VERIFIER]])

    def analyser(self, texte, pour='moi', situation_id=None, reponses=None, refus=False):
        """Situation déjà confirmée : réponse complète. Sinon : proposition,
        ou abstention."""
        if situation_id in self.cerveau.fiche:
            return composeur.composer(self.cerveau, situation_id, pour, reponses)
        if self.cerveau.regles.est_politesse(texte):
            return composeur.accueil(self.cerveau)
        if refus:
            return self.sans_fiche(texte)
        articles, notes = self.chercher(texte)
        statut, ids, proche = decider(notes, self.encodeur is not None)
        if statut == 'hors_champ':
            a_verifier = [self.cerveau.articles[i]['id'] for _, i in articles[:ARTICLES_A_VERIFIER]] if proche else []
            return composeur.hors_champ(self.cerveau, a_verifier)
        return composeur.proposer(self.cerveau, statut, ids)
