"""Prépare à l'avance la voix des phrases de réaction de Libra (Live), pour qu'elles partent instantanément.

Usage (serveur Django lancé) :  .venv-backend\\Scripts\\python.exe tools\\prechauffer_voix.py
Chaque phrase est demandée une fois à /voix/lire ; le serveur la garde sur disque.
"""
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
URL = "http://127.0.0.1:8000/api/v1/voix/lire"
PHRASES_EN_PLUS = ["Attends, je réfléchis."]


def main() -> int:
    donnees = json.loads((RACINE / "frontend" / "src" / "lib" / "reactions.json").read_text(encoding="utf-8"))
    phrases = [p for liste in donnees.values() for p in liste] + PHRASES_EN_PLUS
    echecs = 0
    for phrase in phrases:
        debut = time.time()
        requete = urllib.request.Request(URL, data=json.dumps({"texte": phrase}).encode("utf-8"), headers={"content-type": "application/json"})
        for essai in range(4):
            try:
                with urllib.request.urlopen(requete, timeout=60) as r:
                    taille = len(r.read())
                print(f"ok   {time.time() - debut:4.1f} s  {taille // 1024:4d} Ko  {phrase}")
                break
            except urllib.error.HTTPError as e:
                if e.code == 429 and essai < 3:
                    time.sleep(20)  # le serveur limite les appels par minute : on patiente
                    continue
                echecs += 1
                print(f"ECHEC {phrase} ({e})")
                break
            except Exception as e:  # noqa: BLE001
                echecs += 1
                print(f"ECHEC {phrase} ({e})")
                break
        time.sleep(1.2)
    print(f"{len(phrases) - echecs}/{len(phrases)} phrases prêtes")
    return 1 if echecs else 0


if __name__ == "__main__":
    sys.exit(main())
