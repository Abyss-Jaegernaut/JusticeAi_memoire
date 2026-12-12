"""Chargement du cerveau commun (cerveau/build/) et encodeur de sens."""
import hashlib
import json
from pathlib import Path

from .texte import Regles
from .tokeniseur import Tokeniseur

DIMENSION = 384


class CerveauInvalide(Exception):
    pass


# Fichiers listes dans le manifeste mais absents de git (trop lourds, regenerables) :
# leur absence n'est pas une erreur, le moteur retombe sur les mots seuls.
OPTIONNELS = {'modele.onnx'}


def lire_table_pliage(chemin):
    table = {}
    for ligne in chemin.read_text(encoding='utf-8').split('\n'):
        if not ligne:
            continue
        code, _, suite = ligne.partition('\t')
        table[chr(int(code, 16))] = ''.join(chr(int(h, 16)) for h in suite.split())
    return table


class Cerveau:
    def __init__(self, dossier, verifier=True):
        self.dossier = Path(dossier)
        manifest = self._json('manifest.json')
        if verifier:
            for nom, empreinte in manifest['fichiers'].items():
                if nom in OPTIONNELS and not (self.dossier / nom).exists():
                    continue
                if hashlib.sha256((self.dossier / nom).read_bytes()).hexdigest() != empreinte:
                    raise CerveauInvalide('empreinte différente : %s' % nom)
        self.version = manifest['cerveau_version']
        self.corpus_version = manifest['corpus_version']
        self.manifest = manifest

        regles = self._json('regles.json')
        self.regles = Regles(lire_table_pliage(self.dossier / 'plier.tsv'), regles['mots_vides'],
                             regles['terminaisons'], regles['racine_min'], regles['politesse'],
                             regles['expressions_ignorees'])
        corpus = self._json('corpus.json')
        self.articles = corpus['articles']
        self.article = {a['id']: a for a in self.articles}
        self.fiches = self._json('fiches.json')['fiches']
        self.fiche = {f['id']: f for f in self.fiches}
        self.services = self._json('services.json')['services']
        self.phrases = self._json('phrases.json')['phrases']
        self.index_mots = self._json('index_mots.json')
        self.index_morceaux = self._json('index_morceaux.json')

    def _json(self, nom):
        return json.loads((self.dossier / nom).read_text(encoding='utf-8'))


class EncodeurSens:
    """Modèle de sens (ONNX). Facultatif : sans lui, la recherche continue
    avec les mots et les morceaux."""

    def __init__(self, dossier):
        import numpy as np
        import onnxruntime as ort

        dossier = Path(dossier)
        self._np = np
        self.tokeniseur = Tokeniseur(dossier)
        options = ort.SessionOptions()
        options.intra_op_num_threads = 2
        self._session = ort.InferenceSession(str(dossier / 'modele.onnx'), options,
                                             providers=['CPUExecutionProvider'])
        self.articles = np.fromfile(dossier / 'articles.f32', dtype='<f4').reshape(-1, DIMENSION)
        self.phrases = np.fromfile(dossier / 'phrases.f32', dtype='<f4').reshape(-1, DIMENSION)

    def vecteur(self, texte):
        x = self._np.array([self.tokeniseur.encoder(texte)], dtype=self._np.int64)
        return self._session.run(None, {'input_ids': x, 'attention_mask': self._np.ones_like(x)})[0][0]

    def similarites_articles(self, vecteur):
        return (self.articles @ vecteur).tolist()

    def similarites_phrases(self, vecteur):
        return (self.phrases @ vecteur).tolist()
