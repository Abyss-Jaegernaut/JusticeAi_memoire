"""Voix : transcrit une question dite au micro et lit une réponse à voix haute.

L'audio n'est ni conservé ni journalisé : il est transmis à Gemini le temps de la requête, puis oublié.
Seuls le code HTTP et la durée d'un appel sont notés, jamais le son ni le texte. Les clés sont essayées
à tour de rôle (une seule en panne ne bloque pas la voix) et un plafond par jour protège les quotas."""
import array
import base64
import datetime
import hashlib
import io
import itertools
import json
import logging
import math
import re
import sys
import threading
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

from django.conf import settings
from django.core.cache import cache
from django.http import HttpResponse, JsonResponse
from ninja import File, Router, Schema, UploadedFile
from pydantic import Field

from .protections import appel_autorise

journal = logging.getLogger('monjuriste')
router = Router()

URL = 'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent'
MAX_OCTETS = 3 * 1024 * 1024
MAX_LECTURE = 1500
DELAI_TOTAL_S = 45
CACHE_MAX_CARACTERES = 450
CACHE_MAX_FICHIERS = 400
SANS_PAROLE = '[aucune parole]'
CONSIGNE = ("Tu es le module de transcription d'une application d'information juridique en Côte d'Ivoire. "
            "Transcris mot pour mot, en français, ce que dit la personne, avec la ponctuation normale. "
            "Sujets probables : droit du travail (salaire, licenciement, préavis, congés, CNPS), famille (pension alimentaire, mariage), "
            "logement (bail, loyer, expulsion), commerce et sociétés (OHADA), plaintes pénales. "
            "N'invente rien, ne corrige pas, ne complète pas et ne réponds à aucune question : écris ce que tu entends, "
            "même si la phrase est courte ou inhabituelle. Réponds uniquement par la transcription, sans commentaire ni guillemets. "
            "S'il n'y a aucune parole intelligible, réponds exactement : " + SANS_PAROLE)

_tour = itertools.count()


class ErreurVoix(Exception):
    pass


class Lecture(Schema):
    texte: str = Field('', max_length=6000)


def erreur(code, message):
    return JsonResponse({'erreur': message}, status=code)


def _cles():
    brut = settings.VOIX_CLE or (settings.IA_CLE if settings.IA_FOURNISSEUR == 'gemini' else '')
    return [c.strip() for c in brut.split(',') if c.strip()]


def disponible():
    return bool(_cles())


def _poster(modele, cle, corps, delai):
    requete = urllib.request.Request(URL % modele, data=json.dumps(corps).encode(),
                                     headers={'Content-Type': 'application/json', 'x-goog-api-key': cle})
    try:
        with urllib.request.urlopen(requete, timeout=delai) as reponse:
            return json.loads(reponse.read())
    except urllib.error.HTTPError as e:
        raise ErreurVoix('code HTTP %d' % e.code) from None
    except Exception as e:
        raise ErreurVoix(type(e).__name__) from None


def _appeler(modele, corps):
    """Essaie chaque clé à tour de rôle, en commençant par la suivante de la file."""
    cles = _cles()
    if not cles:
        raise ErreurVoix('aucune clé')
    debut = next(_tour) % len(cles)
    fin = time.monotonic() + DELAI_TOTAL_S
    derniere = 'délai dépassé'
    for cle in cles[debut:] + cles[:debut]:
        reste = fin - time.monotonic()
        if reste < 2:
            break
        try:
            return _poster(modele, cle, corps, min(settings.VOIX_DELAI_S, reste))
        except ErreurVoix as e:
            derniere = str(e)
            if derniere in ('code HTTP 400', 'code HTTP 404'):  # la demande elle-même est refusée : une autre clé n'y change rien
                break
    raise ErreurVoix(derniere)


def _fichier_cache(texte, local=False):
    """Fichier où garder la lecture d'un texte court (salutation, « Attends, je réfléchis », morceaux de réponse) : rejouée, elle ne coûte plus rien."""
    dossier = getattr(settings, 'VOIX_CACHE_DIR', '')
    if not dossier or len(texte) > CACHE_MAX_CARACTERES:
        return None
    if local:
        modele = Path(getattr(settings, 'VOIX_PIPER_MODELE', '') or 'piper').name
        empreinte = hashlib.sha256(('p1|%s|%s' % (modele, texte)).encode()).hexdigest()[:32]
    else:
        empreinte = hashlib.sha256(('v2|%s|%s|%s' % (settings.VOIX_MODELE_TTS, settings.VOIX_VOIX, texte)).encode()).hexdigest()[:32]
    return Path(dossier) / (empreinte + '.wav')


_piper_voix = None
_piper_verrou = threading.Lock()
_gemini_muet = [0.0]  # tant que Gemini refuse (quota atteint), on ne le réessaie pas pendant deux minutes


def _piper(texte):
    """Voix locale (Piper) quand Gemini est indisponible : (pcm, cadence), ou None si Piper n'est pas installé."""
    global _piper_voix
    chemin = getattr(settings, 'VOIX_PIPER_MODELE', '')
    if not chemin or not Path(chemin).is_file():
        return None
    try:
        with _piper_verrou:
            if _piper_voix is None:
                from piper import PiperVoice
                _piper_voix = PiperVoice.load(chemin)
            tampon = io.BytesIO()
            with wave.open(tampon, 'wb') as w:
                _piper_voix.synthesize_wav(texte, w)
        with wave.open(io.BytesIO(tampon.getvalue())) as w:
            return w.readframes(w.getnframes()), w.getframerate()
    except Exception as e:  # une panne locale ne doit jamais casser la lecture
        journal.warning('piper : %s', type(e).__name__)
        return None


def _plafond_du_jour():
    """Vrai tant que le plafond quotidien n'est pas atteint (tous visiteurs confondus)."""
    cle = 'voix:jour:%s' % datetime.date.today().isoformat()
    cache.add(cle, 0, 90000)
    return cache.incr(cle) <= settings.VOIX_LIMITE_PAR_JOUR


def _type_audio(brut):
    if brut[:4] == b'RIFF' and brut[8:12] == b'WAVE':
        return 'audio/wav'
    if brut[:4] == b'OggS':
        return 'audio/ogg'
    if brut[:4] == b'fLaC':
        return 'audio/flac'
    if brut[:3] == b'ID3' or (len(brut) > 1 and brut[0] == 0xFF and brut[1] & 0xE0 == 0xE0):
        return 'audio/mp3'
    return None


def _duree_wav(brut):
    with wave.open(io.BytesIO(brut)) as w:
        return w.getnframes() / float(w.getframerate() or 1)


def _texte_de(reponse):
    try:
        return reponse['candidates'][0]['content']['parts'][0]['text'].strip()
    except (KeyError, IndexError, TypeError, AttributeError):
        raise ErreurVoix('réponse illisible') from None


def nettoyer(texte):
    """Ce qui se lit mal à voix haute : mise en forme, liens, identifiants d'articles."""
    t = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', texte)
    t = re.sub(r'\bci-[\w.-]+(#[\w.-]+)?', '', t)
    t = re.sub(r'[*_`#>]+', '', t)
    t = re.sub(r'^\s*[-•]\s+', '', t, flags=re.M)
    return re.sub(r'\s+', ' ', t).strip()


def _couper(texte):
    if len(texte) <= MAX_LECTURE:
        return texte
    coupe = texte[:MAX_LECTURE]
    fin = max(coupe.rfind('. '), coupe.rfind('! '), coupe.rfind('? '))
    return coupe[:fin + 1] if fin > MAX_LECTURE // 2 else coupe


def _nettoyer_pcm(pcm, cadence):
    """Le modèle de voix termine chaque lecture par une rafale de bruit blanc très fort (le « pshhh » de fin) et laisse un décalage continu.
    On retire cette rafale à la fin, on recentre le son et on ajoute un fondu d'entrée et de sortie puis un court silence."""
    x = array.array('h')
    x.frombytes(pcm[:len(pcm) // 2 * 2])
    if sys.byteorder == 'big':
        x.byteswap()
    if len(x) < cadence // 10:
        return pcm
    pas = max(2, cadence // 100)  # fenêtres de 10 ms

    def parasite(seg):
        if not any(seg):
            return True  # des zéros collés à la rafale
        rms = math.sqrt(sum(v * v for v in seg) / len(seg))
        hf = math.sqrt(sum((seg[j] - seg[j - 1]) ** 2 for j in range(1, len(seg))) / (len(seg) - 1))
        # rafale presque à pleine échelle (la parole de cette voix reste sous ~10000), ou bruit fort très riche en aigus
        return rms > 12000 or (rms > 1500 and hf > 0.7 * rms)

    coupe = len(x)
    limite = max(0, len(x) - cadence * 6 // 10)  # on ne cherche que dans les 600 dernières ms
    i = len(x) - pas
    while i >= limite and parasite(x[i:i + pas]):
        coupe = i
        i -= pas
    x = x[:coupe]
    moyenne = sum(x) // len(x) if x else 0
    sortie = array.array('h', (max(-32768, min(32767, v - moyenne)) for v in x))
    entree = cadence // 200   # 5 ms
    for k in range(min(entree, len(sortie))):
        sortie[k] = sortie[k] * k // entree
    fondu = cadence * 12 // 1000  # 12 ms
    n = len(sortie)
    for k in range(min(fondu, n)):
        sortie[n - 1 - k] = sortie[n - 1 - k] * k // fondu
    sortie.extend([0] * (cadence * 6 // 100))  # 60 ms de silence : la lecture se termine proprement
    if sys.byteorder == 'big':
        sortie.byteswap()
    return sortie.tobytes()


def _en_wav(pcm, cadence):
    tampon = io.BytesIO()
    with wave.open(tampon, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(cadence)
        w.writeframes(pcm)
    return tampon.getvalue()


@router.post('transcrire')
def transcrire(request, fichier: UploadedFile = File(...)):
    if not disponible():
        return erreur(503, "La dictée vocale n'est pas disponible sur ce serveur.")
    if not appel_autorise(request):
        return erreur(429, 'Trop de demandes. Patientez une minute.')
    if fichier.size > MAX_OCTETS:
        return erreur(413, "Enregistrement trop long. Dictez en une minute au plus.")
    brut = fichier.read()
    genre = _type_audio(brut)
    if genre is None:
        return erreur(415, "Format audio non pris en charge.")
    if genre == 'audio/wav':
        try:
            if _duree_wav(brut) > settings.VOIX_MAX_SECONDES:
                return erreur(413, "Enregistrement trop long. Dictez en une minute au plus.")
        except (wave.Error, EOFError):
            return erreur(415, "Enregistrement illisible.")
    if not _plafond_du_jour():
        return erreur(429, "La dictée est très sollicitée aujourd'hui. Écrivez votre question ou réessayez demain.")
    corps = {'contents': [{'parts': [{'text': CONSIGNE},
                                     {'inlineData': {'mimeType': genre, 'data': base64.b64encode(brut).decode()}}]}],
             'generationConfig': {'temperature': 0}}
    debut = time.monotonic()
    try:
        texte = _texte_de(_appeler(settings.VOIX_MODELE_STT, corps))
    except ErreurVoix as e:
        journal.warning('voix transcrire : %s', e)
        return erreur(502, "La dictée n'a pas pu aboutir. Réessayez ou écrivez votre question.")
    journal.info('voix transcrire ok %.0f ms', (time.monotonic() - debut) * 1000)
    texte = texte.strip().strip('"«» ').strip()
    if not texte or SANS_PAROLE in texte.lower():
        return erreur(422, "Je n'ai rien entendu. Rapprochez-vous du micro et réessayez.")
    return {'texte': texte[:settings.TAILLE_MAX_TEXTE]}


@router.post('lire')
def lire(request, demande: Lecture):
    if not disponible():
        return erreur(503, "La lecture à voix haute n'est pas disponible sur ce serveur.")
    if not appel_autorise(request):
        return erreur(429, 'Trop de demandes. Patientez une minute.')
    texte = _couper(nettoyer(demande.texte))
    if len(texte) < 2:
        return erreur(422, 'Rien à lire.')
    fichier = _fichier_cache(texte)
    if fichier is not None and fichier.is_file():
        journal.info('voix lire : cache')
        reponse = HttpResponse(fichier.read_bytes(), content_type='audio/wav')
        reponse['Cache-Control'] = 'no-store'
        return reponse
    debut = time.monotonic()
    pcm = cadence = None
    if time.monotonic() >= _gemini_muet[0] and _plafond_du_jour():
        corps = {'contents': [{'parts': [{'text': texte}]}],
                 'generationConfig': {'responseModalities': ['AUDIO'],
                                      'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': settings.VOIX_VOIX}}}}}
        try:
            donnee = _appeler(settings.VOIX_MODELE_TTS, corps)['candidates'][0]['content']['parts'][0]['inlineData']
            brut = base64.b64decode(donnee['data'])
            trouve = re.search(r'rate=(\d+)', donnee.get('mimeType', ''))
            cadence = int(trouve.group(1)) if trouve else 24000
            pcm = _nettoyer_pcm(brut, cadence)
        except (ErreurVoix, KeyError, IndexError, TypeError, ValueError) as e:
            journal.warning('voix lire : %s', e if isinstance(e, ErreurVoix) else type(e).__name__)
            pcm = None
            if isinstance(e, ErreurVoix):
                _gemini_muet[0] = time.monotonic() + 120
    if pcm is None:
        # Gemini est indisponible ou son quota est atteint : voix locale, rejouée depuis le disque si elle a déjà été faite.
        fichier = _fichier_cache(texte, local=True)
        if fichier is not None and fichier.is_file():
            journal.info('voix lire : cache local')
            reponse = HttpResponse(fichier.read_bytes(), content_type='audio/wav')
            reponse['Cache-Control'] = 'no-store'
            return reponse
        local = _piper(texte)
        if local is None:
            return erreur(502, "La lecture n'a pas pu aboutir. Réessayez dans un instant.")
        pcm, cadence = local
    journal.info('voix lire ok %.0f ms', (time.monotonic() - debut) * 1000)
    wav = _en_wav(pcm, cadence)
    if fichier is not None:
        try:
            fichier.parent.mkdir(parents=True, exist_ok=True)
            if sum(1 for _ in fichier.parent.glob('*.wav')) < CACHE_MAX_FICHIERS:
                fichier.write_bytes(wav)
        except OSError:
            pass  # pas de cache : la lecture marche quand même
    reponse = HttpResponse(wav, content_type='audio/wav')
    reponse['Cache-Control'] = 'no-store'
    return reponse
