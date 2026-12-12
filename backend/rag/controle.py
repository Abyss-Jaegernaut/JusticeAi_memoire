"""Contrôle d'un texte écrit par une IA (en ligne comme sur le téléphone,
voir lib/rag/controle.dart). Le texte est refusé s'il contient un nombre
absent des articles cités, s'il cite un autre article, ou s'il est trop long.

Ce contrôle ne prouve pas que l'explication est juste : il bloque les
inventions les plus dangereuses (peines, montants, délais, références).
"""
import re
import unicodedata

NOMBRES_EN_LETTRES = {
    'deux': 2, 'trois': 3, 'quatre': 4, 'cinq': 5, 'six': 6, 'sept': 7, 'huit': 8, 'neuf': 9,
    'dix': 10, 'onze': 11, 'douze': 12, 'treize': 13, 'quatorze': 14, 'quinze': 15, 'seize': 16,
    'dix-sept': 17, 'dix-huit': 18, 'dix-neuf': 19, 'vingt': 20, 'vingt-quatre': 24, 'trente': 30,
    'quarante': 40, 'quarante-huit': 48, 'cinquante': 50, 'soixante': 60, 'soixante-douze': 72,
    'cent': 100, 'huitaine': 8, 'quinzaine': 15,
}
# Numéros d'aide : toujours autorisés.
TOUJOURS_AUTORISES = {1308, 116, 110, 111, 170, 180, 185}
# Un nombre repris du récit ne doit pas devenir une peine ou une amende.
SANCTION = re.compile(r'(\d+)\s*(?:ans?|mois|jours?)?\s*(?:a\s*\d+\s*(?:ans?|mois|jours?)?\s*)?'
                      r'(?:de prison|d emprisonnement|de francs|francs|fcfa|f cfa)')


def _simplifier(texte):
    t = unicodedata.normalize('NFKC', texte).lower().replace('’', ' ').replace("'", ' ')
    t = ''.join(c for c in unicodedata.normalize('NFD', t) if not unicodedata.combining(c))
    t = re.sub(r'(?<=\d)[ .  ](?=\d{3}(?!\d))', '', t)
    for mot in sorted(NOMBRES_EN_LETTRES, key=len, reverse=True):
        t = re.sub(r'(?<![\w-])%s(?![\w-])' % mot, str(NOMBRES_EN_LETTRES[mot]), t)
    t = re.sub(r'(\d+)\s*millions?', lambda m: str(int(m.group(1)) * 1000000), t)
    return t


def nombres(texte):
    return {int(x) for x in re.findall(r'\d+', _simplifier(texte))}


def _references(texte):
    """Numéros d'articles cités : « article 383 », « art. 419-2 »."""
    t = _simplifier(texte)
    return {m.group(1) for m in re.finditer(r'\b(?:articles?|art\.?)\s*(\d+(?:[-.]\d+)?)', t)}


def valider_texte(texte, articles, recit='', fiche_texte='', mots_max=150):
    """Rend (accepté, raisons du refus)."""
    raisons = []
    texte = (texte or '').strip()
    if not texte:
        return False, ['texte vide']
    if len(texte.split()) > mots_max:
        raisons.append('trop long')

    references = set()
    for a in articles:
        references |= _references('article ' + a['reference'].replace('Articles', '').replace('Article', ''))
        references |= _references(a['reference'])
        references |= _references(a['texte']) | _references(a['explication'])
    inconnues = _references(texte) - references
    if inconnues:
        raisons.append('articles non fournis : %s' % ', '.join(sorted(inconnues)))

    sources = fiche_texte
    for a in articles:
        sources += ' ' + a['texte'] + ' ' + a['explication'] + ' ' + a['reference'] + ' ' + a['loi']
    autorises = nombres(sources) | TOUJOURS_AUTORISES
    en_sanction = {int(x) for x in SANCTION.findall(_simplifier(texte))}
    nouveaux = nombres(texte) - autorises
    nouveaux -= {n for n in nombres(recit) if n not in en_sanction}
    nouveaux -= {int(r.split('-')[0].split('.')[0]) for r in _references(texte) - inconnues}
    if nouveaux:
        raisons.append('nombres absents des articles : %s' % ', '.join(map(str, sorted(nouveaux))))
    return not raisons, raisons
