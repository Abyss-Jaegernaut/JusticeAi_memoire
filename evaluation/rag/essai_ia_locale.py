"""Banc d'essai d'une petite IA pour le téléphone, sur PC, avec le même moteur
(LiteRT-LM). Récits inventés.

    pip install litert-lm-api numpy
    python evaluation/rag/essai_ia_locale.py chemin/du/modele.litertlm

Le contrôle automatique ne voit que les nombres et les articles : il faut
LIRE chaque réponse. Un modèle n'est retenu que si aucune réponse n'accuse la
personne, n'inverse les faits ou n'invente une règle. Résultats du
30/11/2026 : voir docs/PLAN_RAG_DJANGO.md, partie 5.6."""
import sys
import time
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / 'backend'))
import litert_lm
from apps.rag.cerveau import Cerveau
from apps.rag.controle import valider_texte

litert_lm.set_min_log_severity(litert_lm.LogSeverity.ERROR)
cerveau = Cerveau(RACINE / 'cerveau' / 'build')
CAS = [
    ('coups_conjoint', "Mon mari me frappe depuis deux mois, hier il m'a cassé une dent."),
    ('menaces', "Mon ex m'envoie des messages où il dit qu'il va me tuer."),
    ('viol_adulte', "Un collègue m'a forcée à avoir un rapport sexuel samedi."),
    ('violences_sexuelles_enfant', "Un voisin a touché les parties intimes de ma fille."),
    ('mariage_force', "Mes oncles veulent me marier de force alors que je suis encore au lycée."),
    ('excision', "Au village on veut exciser ma petite soeur pendant les vacances."),
    ('chassee_logement', "Mon mari a mis mes affaires dehors et changé la serrure."),
    ('pension_abandon', "Le père de mes enfants est parti depuis un an et ne donne plus rien."),
]
CONSIGNE = ("Tu aides une personne en Côte d'Ivoire. Écris en français simple, au conditionnel, "
            "deux phrases au plus (50 mots). Dis ce que la règle ci-dessous change pour son récit. "
            "N'écris aucun chiffre et aucun numéro d'article. N'invente rien. "
            "Parle directement à la personne avec « vous ».")


def demande(fiche, recit, court):
    regle = cerveau.fiche[fiche]['reponse']
    if court:
        regle = '. '.join(regle.split('. ')[:3]) + '.'
    return 'Récit : %s\nRègle relue : %s\nVos deux phrases :' % (recit, regle)


modele = sys.argv[1]
t = time.time()
moteur = litert_lm.Engine(modele, backend=litert_lm.Backend.CPU(thread_count=4), max_num_tokens=1280)
print('chargement %.1fs' % (time.time() - t))
acceptes = 0
for fiche, recit in CAS:
    conv = moteur.create_conversation(
        system_message=CONSIGNE,
        sampler_config=litert_lm.SamplerConfig(top_k=1, temperature=0.2, seed=1),
        max_output_tokens=140, thinking_config=litert_lm.ThinkingConfig(enable_thinking=False),
        extra_context={'enable_thinking': False})
    t = time.time()
    r = conv.send_message(demande(fiche, recit, court=True))
    d = time.time() - t
    texte = ''.join(c.get('text', '') for c in r['content']) if isinstance(r, dict) else str(r)
    conv.close()
    arts = [cerveau.article[i] for i in cerveau.fiche[fiche]['articles_principaux']]
    ok, raisons = valider_texte(texte, arts, recit=recit, fiche_texte=cerveau.fiche[fiche]['reponse'], mots_max=90)
    acceptes += ok
    print('\n## %s %.1fs %s %s' % (fiche, d, 'OK' if ok else 'REFUS', '; '.join(raisons)))
    print(texte.strip()[:700])
print('\nacceptés par le contrôle :', acceptes, '/', len(CAS))
