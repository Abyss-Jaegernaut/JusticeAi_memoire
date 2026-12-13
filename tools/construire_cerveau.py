# -*- coding: utf-8 -*-
"""Fabrique le cerveau commun (cerveau/build/) utilisé par l'application et
par Django. À lancer depuis la racine du projet.

    python tools/construire_cerveau.py                 # reconstruit
    python tools/construire_cerveau.py --strict        # seulement les fiches relues
    python tools/construire_cerveau.py --exporter-modele   # réexporte le modèle

Le modèle de sens n'est réexporté que sur demande (ou s'il manque) : il faut
alors torch, transformers et onnx, plus le modèle en cache Hugging Face.
Sans réexport, numpy et onnxruntime suffisent.

Le script ne lit que le JSON du corpus et les fiches : aucun PDF ni scan.
"""
import argparse
import csv
import datetime
import hashlib
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RACINE / 'backend'))

from apps.rag.cerveau import DIMENSION, EncodeurSens, lire_table_pliage  # noqa: E402
from apps.rag.controle import valider_texte  # noqa: E402
from apps.rag.texte import Regles  # noqa: E402

CORPUS = RACINE / 'cerveau/sources/corpus_vbg.json'
SOURCES = RACINE / 'cerveau/sources'
BUILD = RACINE / 'cerveau/build'
TXT = RACINE / 'DOC FAIT AICHA/Monjuriste_Juridique/Contenus/textes_utf8'
MODELE_HF = 'sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2'
CATEGORIES_INTERNES = {'cadre_editorial', 'conformite_confidentialite'}
FICHIERS_MODELE = ['modele.onnx', 'vocab.tsv', 'norm.tsv', 'special.json']


def erreur(message):
    sys.exit('ERREUR : ' + message)


def ecrire(nom, contenu):
    (BUILD / nom).write_text(contenu, encoding='utf-8', newline='\n')


def ecrire_json(nom, objet, compact=False):
    ecrire(nom, json.dumps(objet, ensure_ascii=False, separators=(',', ':') if compact else None,
                           indent=None if compact else 1) + '\n')


# ------------------------------------------------------------------ corpus
def charger_corpus():
    data = json.loads(CORPUS.read_text(encoding='utf-8'))
    empreinte = hashlib.sha256(json.dumps(data['articles'], ensure_ascii=False, sort_keys=True).encode()).hexdigest()
    if empreinte != data['sha256_integrity']:
        erreur('empreinte du corpus différente : le JSON a été modifié sans relancer le script de correction')
    return data


def filtrer_citables(data):
    return [{
        'id': a['id'], 'loi': a['parent_law'], 'reference': a['article_ref'], 'texte': a['verbatim_text_fr'],
        'explication': a['simple_explanation_fr'], 'mots_cles': a['keywords_ci'], 'categorie': a['category'],
        'services': a['service_ids'], 'recours': a['recourse_ids'], 'pieces': a['required_proofs'],
        'extrait': not a.get('text_complete', True),
        'a_valider': a.get('review_status') == 'explication_corrigee_a_valider',
        'source': a['source_pdf'], 'domaine': 'vbg',
    } for a in data['articles'] if a['citable'] and a['category'] not in CATEGORIES_INTERNES]


# ------------------------------------------------------------------ autres domaines
def charger_articles_domaines():
    """Articles extraits des textes de travail, de foncier et d'affaires
    (corpus/texte, produit par tools/extraire_articles.py). Aucune explication
    n'est inventee : le texte de loi est cite tel quel et reste a valider."""
    dossier = RACINE / 'corpus/texte'
    if not dossier.exists():
        return []
    cfg = json.loads((RACINE / 'corpus/domaines.json').read_text(encoding='utf-8'))
    exacts = {e[1:] for e in cfg['exclus'] if e.startswith('=')}
    blocs_exclus = {k: set(v) for k, v in cfg.get('exclus_blocs', {}).items() if isinstance(v, list)}
    prefixes = tuple(e for e in cfg['exclus'] if not e.startswith('='))
    with (RACINE / 'corpus/sources.csv').open(encoding='utf-8', newline='') as f:
        registre = {r['id']: r for r in csv.DictReader(f)}
    articles = []
    for chemin in sorted(dossier.glob('*.jsonl')):
        tid = chemin.stem
        src = registre.get(tid)
        if tid.startswith('_') or tid in exacts or tid.startswith(prefixes) or not src:
            continue
        domaine = cfg['domaine_force'].get(tid) or cfg['domaine_force'].get(next(
            (k for k in cfg['domaine_force'] if tid.startswith(k)), ''), '') or cfg['domaines'].get(src['domaine'])
        if not domaine:
            continue
        for ligne in chemin.read_text(encoding='utf-8').splitlines():
            a = json.loads(ligne)
            if a['vide'] or len(a['texte']) < 60 or a.get('bloc', 0) in blocs_exclus.get(tid, ()):
                continue
            articles.append({
                'id': a['id'], 'loi': src['titre'], 'reference': a['reference'], 'texte': a['texte'],
                'explication': '', 'mots_cles': [], 'categorie': domaine, 'services': [], 'recours': [],
                'pieces': [], 'extrait': a['tronque'], 'a_valider': True, 'source': Path(src['fichier_local']).name,
                'domaine': domaine, 'fiabilite': 'officiel' if src['fiabilite'] == 'officiel' else 'a_confirmer'})
    return articles

# ------------------------------------------------------------------ fiches
def charger_fiches(articles, services, strict):
    par_id = {a['id']: a for a in articles}
    fiches, ids = [], set()
    for chemin in sorted((SOURCES / 'fiches').glob('*.json')):
        f = json.loads(chemin.read_text(encoding='utf-8'))
        nom = chemin.name
        if f['id'] in ids:
            erreur('%s : identifiant en double' % nom)
        ids.add(f['id'])
        if len(f['phrases_exemples']) < 10:
            erreur('%s : moins de 10 phrases d\'exemple' % nom)
        cites = f['articles_principaux'] + f['articles_secondaires']
        for question in f['questions']:
            for choix, effet in question['effets'].items():
                if choix not in question['choix']:
                    erreur('%s : effet pour un choix inconnu « %s »' % (nom, choix))
                cites += effet.get('ajouter', [])
        inconnus = [a for a in cites if a not in par_id]
        if inconnus:
            erreur('%s : articles inconnus ou non citables : %s' % (nom, inconnus))
        inconnus = [s for s in f['services'] if s not in services]
        if inconnus:
            erreur('%s : services inconnus : %s' % (nom, inconnus))
        # La réponse et les notes passent le même contrôle que l'IA.
        notes = ' '.join(e.get('note', '') for q in f['questions'] for e in q['effets'].values())
        arts = [par_id[a] for a in dict.fromkeys(cites)]
        ok, raisons = valider_texte(f['reponse'] + ' ' + notes, arts, mots_max=400)
        if not ok:
            erreur('%s : réponse refusée par le contrôle : %s' % (nom, raisons))
        if strict and f['relecture']['statut'] != 'relue':
            continue
        fiches.append(f)
    if not fiches:
        erreur('aucune fiche retenue')
    return fiches


# ------------------------------------------------------------------ texte
def construire_table_pliage():
    """Minuscules sans accents, pour chaque caractère utile (Dart n'a pas de
    normalisation Unicode)."""
    plages = [range(0x20, 0x250), range(0x300, 0x370), range(0x1E00, 0x1F00), range(0x2000, 0x2070),
              range(0xFB00, 0xFB07), range(0xFF00, 0xFFF0)]
    lignes = []
    for plage in plages:
        for code in plage:
            c = chr(code)
            plie = ''.join(x for x in unicodedata.normalize('NFKD', c.lower()) if not unicodedata.combining(x)).lower()
            plie = plie.replace('œ', 'oe').replace('æ', 'ae')
            if plie != c:
                lignes.append('%x\t%s' % (code, ' '.join('%x' % ord(x) for x in plie)))
    ecrire('plier.tsv', '\n'.join(lignes) + '\n')


def construire_index(articles, regles):
    def index(sacs):
        postings = {}
        for doc, sac in enumerate(sacs):
            comptes = {}
            for t in sac:
                comptes[t] = comptes.get(t, 0) + 1
            for t, tf in comptes.items():
                postings.setdefault(t, []).append([doc, tf])
        longueurs = [len(s) for s in sacs]
        return {'longueurs': longueurs, 'moyenne': sum(longueurs) / len(longueurs), 'postings': postings}

    def sac(a, decouper):
        # Poids : texte de loi x1, explication x2, mots-clés x4.
        return (decouper(a['texte']) + decouper(a['explication']) * 2
                + decouper(' '.join(a['mots_cles'])) * 4
                + (decouper(a['loi']) if a.get('domaine', 'vbg') != 'vbg' else []))

    ecrire_json('index_mots.json', index([sac(a, regles.mots) for a in articles]), compact=True)
    ecrire_json('index_morceaux.json', index([sac(a, regles.morceaux) for a in articles]), compact=True)


# ------------------------------------------------------------------ modèle
def exporter_modele():
    """Modèle multilingue réduit au vocabulaire français et compressé (int8)."""
    import glob
    import warnings

    import torch
    from onnxruntime.quantization import QuantType, quantize_dynamic
    from tokenizers import Tokenizer
    from transformers import AutoModel

    warnings.filterwarnings('ignore')
    os.environ['HF_HUB_OFFLINE'] = '1'
    os.environ['TRANSFORMERS_OFFLINE'] = '1'
    caches = glob.glob(os.path.expanduser(
        '~/.cache/huggingface/hub/models--%s/snapshots/*' % MODELE_HF.replace('/', '--')))
    if not caches:
        erreur('modèle %s absent du cache Hugging Face' % MODELE_HF)
    chemin = Path(caches[0])
    officiel = Tokenizer.from_file(str(chemin / 'tokenizer.json'))
    officiel.no_truncation()
    officiel.no_padding()
    vocab = json.loads((chemin / 'tokenizer.json').read_text(encoding='utf-8'))['model']['vocab']

    # Pièces vues dans les 30 textes de loi, plus les caractères latins seuls
    # (tout mot inconnu reste découpable).
    lignes = []
    for f in sorted(TXT.rglob('*.txt')):
        lignes += f.read_text(encoding='utf-8').split('\n')
    vues = set()
    for i in range(0, len(lignes), 2000):
        for e in officiel.encode_batch(lignes[i:i + 2000]):
            vues.update(e.ids)
    speciaux = {t: officiel.token_to_id(t) for t in ('<s>', '</s>', '<unk>', '<pad>')}
    seuls = {i for i, (p, _) in enumerate(vocab)
             if len(p.replace('▁', '')) <= 1 and all(ord(c) < 0x250 or c == '▁' for c in p)}
    gardes = sorted(vues | set(speciaux.values()) | seuls)
    nouveau = {ancien: n for n, ancien in enumerate(gardes)}

    ecrire('vocab.tsv', ''.join('%s\t%.6f\n' % (vocab[i][0], vocab[i][1]) for i in gardes))
    ecrire_json('special.json', {t: nouveau[i] for t, i in speciaux.items()}, compact=True)

    # Table de normalisation tirée du découpeur officiel.
    table = []
    for code in range(0x20, 0x30000):
        if 0xD800 <= code <= 0xDFFF or not (code < 0x2E80 or 0xFB00 <= code <= 0xFB06
                                            or 0xFF00 <= code <= 0xFFEF or code >= 0x1F000):
            continue
        normalise = officiel.normalizer.normalize_str(chr(code))
        if normalise != chr(code):
            table.append('%x\t%s' % (code, ' '.join('%x' % ord(x) for x in normalise)))
    ecrire('norm.tsv', '\n'.join(table) + '\n')

    modele = AutoModel.from_pretrained(MODELE_HF, attn_implementation='eager').eval()
    ancien = modele.embeddings.word_embeddings.weight.data
    reduit = torch.nn.Embedding(len(gardes), ancien.shape[1])
    reduit.weight.data = ancien[torch.tensor(gardes)].clone()
    modele.embeddings.word_embeddings = reduit

    class Enveloppe(torch.nn.Module):
        def __init__(self, m):
            super().__init__()
            self.m = m

        def forward(self, input_ids, attention_mask):
            h = self.m(input_ids=input_ids, attention_mask=attention_mask,
                       token_type_ids=torch.zeros_like(input_ids)).last_hidden_state
            masque = attention_mask.unsqueeze(-1).float()
            v = (h * masque).sum(1) / masque.sum(1).clamp(min=1e-9)
            return torch.nn.functional.normalize(v, dim=1)

    complet = BUILD / 'modele_fp32.onnx'
    exemple = torch.tensor([[0, 5, 2], [0, 6, 2]])
    torch.onnx.export(Enveloppe(modele), (exemple, torch.ones_like(exemple)), str(complet),
                      input_names=['input_ids', 'attention_mask'], output_names=['embedding'],
                      dynamic_axes={'input_ids': {0: 'b', 1: 's'}, 'attention_mask': {0: 'b', 1: 's'},
                                    'embedding': {0: 'b'}}, opset_version=17, dynamo=False)
    quantize_dynamic(str(complet), str(BUILD / 'modele.onnx'), weight_type=QuantType.QInt8,
                     op_types_to_quantize=['MatMul', 'Gather'])
    complet.unlink()
    print('modèle exporté : %d pièces, %.0f Mo' % (len(gardes), (BUILD / 'modele.onnx').stat().st_size / 1e6))


def calculer_vecteurs(articles, phrases):
    import numpy as np

    for nom in ('articles.f32', 'phrases.f32'):
        (BUILD / nom).write_bytes(b'')
    encodeur = EncodeurSens(BUILD)

    def matrice(textes):
        return np.stack([encodeur.vecteur(t) for t in textes]).astype('<f4')

    matrice([(a['explication'] + ' ' + ' '.join(a['mots_cles']) + '. ' + a['texte'][:400]) if a.get('domaine', 'vbg') == 'vbg'
             else (a['loi'] + '. ' + a['reference'] + '. ' + a['texte'][:500])
             for a in articles]).tofile(BUILD / 'articles.f32')
    matrice([p['texte'] for p in phrases]).tofile(BUILD / 'phrases.f32')
    assert (BUILD / 'articles.f32').stat().st_size == len(articles) * DIMENSION * 4


def ecrire_manifest(corpus_version, strict):
    noms = sorted(p.name for p in BUILD.iterdir() if p.name != 'manifest.json')
    fichiers = {n: hashlib.sha256((BUILD / n).read_bytes()).hexdigest() for n in noms}
    contenu = hashlib.sha256(json.dumps(fichiers, sort_keys=True).encode()).hexdigest()[:10]
    version = '%s-%s' % (corpus_version.split('-')[0], contenu)
    ecrire_json('manifest.json', {
        'cerveau_version': version, 'corpus_version': corpus_version, 'strict': strict,
        'construit_le': datetime.date.today().isoformat(), 'dimension': DIMENSION,
        'modele': MODELE_HF + ' (vocabulaire français, int8)', 'fichiers': fichiers})
    return version


def main():
    options = argparse.ArgumentParser()
    options.add_argument('--strict', action='store_true', help='exclure les fiches non relues')
    options.add_argument('--exporter-modele', action='store_true')
    args = options.parse_args()
    BUILD.mkdir(parents=True, exist_ok=True)

    data = charger_corpus()
    vbg = filtrer_citables(data)
    services = json.loads((SOURCES / 'services.json').read_text(encoding='utf-8'))['services']
    fiches = charger_fiches(vbg, services, args.strict)
    articles = vbg + charger_articles_domaines()
    phrases = [{'fiche': f['id'], 'texte': p} for f in fiches for p in f['phrases_exemples']]

    if args.exporter_modele or any(not (BUILD / n).exists() for n in FICHIERS_MODELE):
        exporter_modele()

    regles_source = json.loads((SOURCES / 'regles.json').read_text(encoding='utf-8'))
    construire_table_pliage()
    regles = Regles(lire_table_pliage(BUILD / 'plier.tsv'), regles_source['mots_vides'],
                    regles_source['terminaisons'], regles_source['racine_min'], regles_source['politesse'],
                    regles_source['expressions_ignorees'])
    ecrire_json('regles.json', regles_source, compact=True)
    ecrire_json('corpus.json', {'corpus_version': data['corpus_version'], 'articles': articles})
    ecrire_json('fiches.json', {'fiches': fiches})
    ecrire_json('services.json', {'services': services})
    ecrire_json('phrases.json', {'phrases': phrases}, compact=True)
    construire_index(articles, regles)
    calculer_vecteurs(articles, phrases)
    version = ecrire_manifest(data['corpus_version'], args.strict)

    if re.search(r'[\w.+-]+@[\w-]+\.\w+', (BUILD / 'corpus.json').read_text(encoding='utf-8')):
        erreur('une adresse e-mail se trouve dans le corpus embarqué')
    taille = sum(p.stat().st_size for p in BUILD.iterdir()) / 1e6
    print('cerveau %s : %d articles, %d fiches (%d à relire), %d phrases, %.1f Mo' % (
        version, len(articles), len(fiches),
        sum(f['relecture']['statut'] != 'relue' for f in fiches), len(phrases), taille))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
