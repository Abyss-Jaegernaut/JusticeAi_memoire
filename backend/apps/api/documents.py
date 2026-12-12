"""Documents : lit un contrat ou une photo envoyés par la personne (PDF, image, Word, texte) et en rend le texte.

Le fichier est lu dans un dossier temporaire effacé aussitôt ; rien n'est conservé ni journalisé. L'OCR (Tesseract)
tourne sur ce même ordinateur, via tools/lire_document.py."""
import json
import os
import re
import subprocess
import sys
import tempfile
import zipfile
from html import unescape
from pathlib import Path

from django.http import JsonResponse
from ninja import File, Router, UploadedFile

from .protections import appel_autorise

router = Router()

RACINE = Path(__file__).resolve().parents[3]
OUTIL = RACINE / 'tools' / 'lire_document.py'
MAX_OCTETS = 8 * 1024 * 1024
MAX_TEXTE = 12000
DELAI_S = 100


def erreur(code, message):
    return JsonResponse({'erreur': message}, status=code)


def _type(brut, nom):
    nom = nom.lower()
    if brut[:5] == b'%PDF-':
        return 'pdf'
    if brut[:8] == b'\x89PNG\r\n\x1a\n':
        return 'png'
    if brut[:3] == b'\xff\xd8\xff':
        return 'jpg'
    if brut[:4] == b'RIFF' and brut[8:12] == b'WEBP':
        return 'webp'
    if brut[:4] == b'PK\x03\x04' and nom.endswith('.docx'):
        return 'docx'
    if nom.endswith('.txt') and b'\x00' not in brut[:2000]:
        return 'txt'
    return None


def _interpreteur():
    voulu = os.environ.get('DOCUMENT_PYTHON')
    if voulu and Path(voulu).exists():
        return voulu
    for c in (RACINE / '.venv-corpus' / 'Scripts' / 'python.exe', RACINE / '.venv-corpus' / 'bin' / 'python'):
        if c.exists():
            return str(c)
    return sys.executable


def _lire_docx(brut):
    import io
    with zipfile.ZipFile(io.BytesIO(brut)) as z:
        info = z.getinfo('word/document.xml')
        if info.file_size > 6 * 1024 * 1024:
            raise ValueError('trop gros')
        xml = z.read('word/document.xml').decode('utf-8', 'replace')
    xml = re.sub(r'</w:p>', '\n', xml)
    xml = re.sub(r'<w:tab\s*/>', '\t', xml)
    return unescape(re.sub(r'<[^>]+>', '', xml))


def _lire_texte(brut):
    for codage in ('utf-8', 'cp1252'):
        try:
            return brut.decode(codage)
        except UnicodeDecodeError:
            continue
    return brut.decode('latin-1')


@router.post('')
def document(request, fichier: UploadedFile = File(...)):
    if not appel_autorise(request):
        return erreur(429, "Trop de demandes. Patientez une minute.")
    if fichier.size > MAX_OCTETS:
        return erreur(413, 'Fichier trop lourd (8 Mo au maximum).')
    brut = fichier.read()
    genre = _type(brut, fichier.name or '')
    if genre is None:
        return erreur(415, 'Format non pris en charge. Envoyez un PDF, une photo (JPEG, PNG), un fichier Word (.docx) ou texte (.txt).')

    confiance, ocr, pages = None, False, 1
    try:
        if genre == 'docx':
            texte = _lire_docx(brut)
        elif genre == 'txt':
            texte = _lire_texte(brut)
        else:
            with tempfile.TemporaryDirectory() as dossier:
                chemin = Path(dossier) / ('document.' + ('pdf' if genre == 'pdf' else genre))
                chemin.write_bytes(brut)
                r = subprocess.run([_interpreteur(), '-I', str(OUTIL), str(chemin)], capture_output=True, text=True,
                                   encoding='utf-8', timeout=DELAI_S, creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
            sortie = json.loads(r.stdout.strip().splitlines()[-1]) if r.stdout.strip() else {'erreur': 'illisible'}
            if sortie.get('erreur') == 'ocr_indisponible':
                return erreur(503, "La lecture des photos et des scans n'est pas disponible sur ce serveur.")
            if sortie.get('erreur'):
                return erreur(422, "Ce document n'a pas pu être lu. Essayez une photo plus nette ou un autre fichier.")
            texte, confiance, ocr, pages = sortie['texte'], sortie.get('confiance'), bool(sortie.get('ocr')), sortie.get('pages', 1)
    except subprocess.TimeoutExpired:
        return erreur(504, 'La lecture a pris trop de temps. Essayez avec moins de pages ou une photo plus petite.')
    except (zipfile.BadZipFile, KeyError, ValueError, json.JSONDecodeError):
        return erreur(422, "Ce document n'a pas pu être lu. Essayez un autre fichier.")

    texte = re.sub(r'[ \t]+\n', '\n', re.sub(r'\n{3,}', '\n\n', texte.replace('\r\n', '\n'))).strip()
    if len(texte) < 5:
        return erreur(422, "Aucun texte lisible dans ce document. Essayez une photo plus nette, bien éclairée et droite.")
    tronque = len(texte) > MAX_TEXTE
    return {'texte': texte[:MAX_TEXTE], 'pages': pages, 'confiance': confiance, 'ocr': ocr, 'tronque': tronque}
