"""Découpage Unigram (SentencePiece) du modèle de sens, identique à
lib/rag/tokeniseur.dart. Vérifié contre le découpeur officiel."""
import json
import math

MARQUE = '▁'
# Mêmes séparateurs que lib/rag/tokeniseur.dart.
ESPACES = frozenset(
    [0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x20, 0x85, 0xA0, 0x1680, 0x2028, 0x2029, 0x202F, 0x205F, 0x3000]
    + list(range(0x2000, 0x200B)))


class Tokeniseur:
    def __init__(self, dossier):
        self.pieces = {}
        score_min = 0.0
        longueur_max = 0
        with open(dossier / 'vocab.tsv', encoding='utf-8') as f:
            for numero, ligne in enumerate(f.read().split('\n')):
                if not ligne:
                    continue
                piece, score = ligne.rsplit('\t', 1)
                score = float(score)
                self.pieces[piece] = (numero, score)
                score_min = min(score_min, score)
                longueur_max = max(longueur_max, len(piece))
        speciaux = json.loads((dossier / 'special.json').read_text(encoding='utf-8'))
        self.debut = speciaux['<s>']
        self.fin = speciaux['</s>']
        self.inconnu = speciaux['<unk>']
        self.score_inconnu = score_min - 10
        self.longueur_max = longueur_max
        self.normalisation = {}
        with open(dossier / 'norm.tsv', encoding='utf-8') as f:
            for ligne in f.read().split('\n'):
                if not ligne:
                    continue
                code, _, suite = ligne.partition('\t')
                self.normalisation[chr(int(code, 16))] = ''.join(chr(int(h, 16)) for h in suite.split())

    def encoder(self, texte, maximum=128):
        normalise = ''.join(self.normalisation.get(c, c) for c in texte)
        ids = [self.debut]
        mot = []
        for c in normalise:
            if ord(c) in ESPACES:
                if mot:
                    ids.extend(self._viterbi(MARQUE + ''.join(mot)))
                    mot = []
            else:
                mot.append(c)
        if mot:
            ids.extend(self._viterbi(MARQUE + ''.join(mot)))
        return ids[:maximum - 1] + [self.fin]

    def _viterbi(self, mot):
        n = len(mot)
        score = [-math.inf] * (n + 1)
        depuis = [0] * (n + 1)
        jeton = [self.inconnu] * (n + 1)
        score[0] = 0.0
        for i in range(n):
            if score[i] == -math.inf:
                continue
            seul = False
            for j in range(i + 1, min(n, i + self.longueur_max) + 1):
                trouve = self.pieces.get(mot[i:j])
                if trouve is None:
                    continue
                if j == i + 1:
                    seul = True
                s = score[i] + trouve[1]
                if s > score[j]:
                    score[j], depuis[j], jeton[j] = s, i, trouve[0]
            if not seul and score[i] + self.score_inconnu > score[i + 1]:
                score[i + 1], depuis[i + 1], jeton[i + 1] = score[i] + self.score_inconnu, i, self.inconnu
        sortie = []
        j = n
        while j > 0:
            sortie.append(jeton[j])
            j = depuis[j]
        sortie.reverse()
        return [t for k, t in enumerate(sortie)
                if not (t == self.inconnu and k and sortie[k - 1] == self.inconnu)]
