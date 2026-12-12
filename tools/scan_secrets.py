"""Cherche des secrets dans les fichiers suivis par git (modeles de cles, cles privees, fichiers .env).

Usage : python tools/scan_secrets.py
Sortie non nulle si un secret probable est trouve. Utilise par la CI et avant chaque push.
"""
import re
import subprocess
import sys
from pathlib import Path

MOTIFS = {
    'cle Google/Gemini': r'AIza[0-9A-Za-z_\-]{35}',
    'cle OpenAI/OpenRouter/DeepSeek': r'\bsk-[A-Za-z0-9_\-]{20,}',
    'jeton Hugging Face': r'\bhf_[A-Za-z0-9]{30,}',
    'jeton GitHub': r'\bgh[pousr]_[A-Za-z0-9]{30,}',
    'cle privee': r'-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----',
    'cle AWS': r'\bAKIA[0-9A-Z]{16}\b',
}
EXTENSIONS_BINAIRES = {'.png', '.jpg', '.jpeg', '.mp4', '.woff', '.woff2', '.ttf', '.otf', '.onnx', '.f32', '.pdf', '.wav', '.ipynb'}


def main():
    racine = Path(__file__).resolve().parents[1]
    suivis = subprocess.run(['git', 'ls-files', '-z'], cwd=racine, capture_output=True, check=True).stdout.decode('utf-8').split('\0')
    trouvailles = []
    for nom in filter(None, suivis):
        chemin = Path(nom)
        if chemin.name == '.env' or (chemin.name.startswith('.env.') and chemin.name != '.env.example'):
            trouvailles.append((nom, 0, 'fichier d\'environnement suivi par git'))
            continue
        if chemin.suffix.lower() in EXTENSIONS_BINAIRES:
            continue
        try:
            texte = (racine / chemin).read_text(encoding='utf-8')
        except (UnicodeDecodeError, FileNotFoundError):
            continue
        for numero, ligne in enumerate(texte.split('\n'), 1):
            for libelle, motif in MOTIFS.items():
                if re.search(motif, ligne):
                    trouvailles.append((nom, numero, libelle))
    for nom, numero, libelle in trouvailles:
        print('%s:%d: %s' % (nom, numero, libelle))
    print('%d probleme(s)' % len(trouvailles))
    return 1 if trouvailles else 0


if __name__ == '__main__':
    sys.exit(main())