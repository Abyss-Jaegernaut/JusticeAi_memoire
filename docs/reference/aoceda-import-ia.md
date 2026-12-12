# Import de la partie IA d'AOCEDA dans JusticeAi

Date de l'import : 2026-11-20. Source : `D:\SIREXE_2\AOCEADA\AOCEDA\apps\ai_assistant` (dernier commit du depot source : ced35cd 2026-11-19).
Decision de Madjid : reprendre l'assistant tel quel (logique, voix, appel Live), puis l'adapter au droit ivoirien et OHADA avec de nouvelles cles d'API.

## Ce qui est importe (commits 1 et 2)

- `backend/apps/ai_assistant/` : chatbot (dioula, baoule, wolof), detection de la langue en deux etages, relais par le francais, voix, agent Live, outils, tests (`tests_chatbot/`), rapports de reference (`rapports/documentation/`).
- `backend/templates/assistant.html`, `backend/static/js/{assistant,assistant-page,personnage}.js`, `backend/static/css/assistant.css` : page et client de l'appel Live.
- `backend/requirements/voice.txt` : versions validees au laboratoire.
- `.env.example` : noms des cles attendues, sans valeur.

## Ce qui n'est PAS importe (volontairement)

- Le `.env` et toute cle d'API. A creer pour JusticeAi (liste dans `.env.example`).
- Les modeles (environ 2,1 Go, hors depot) : ecoute dioula Omnilingual 1B v2 int8, baoule Omnilingual 300M int8, Whisper, Whisper small wolof ONNX, Kokoro. Ils sont installes par `python manage.py installer_modeles_ia` (commande importee, a lancer une fois Django en place) ou pointes avec `CHATBOT_DOSSIER_IA`. Sur le PC de Madjid, ils existent deja dans `D:\SIREXE_2\AOCEADA\AOCEDA\donnees_ia\modeles`.
- Les audios et resultats de test (`rapports/audios`, `rapports/resultats`, environ 37 Mo), les caches, les journaux.
- Les deux voix de reference baoule (`chatbot/donnees/voix_baoule/*.wav`) : copiees dans le dossier de travail mais ignorees par git (voix de personnes). Elles sont necessaires a la voix baoule ; a recopier depuis la source apres un clone.
- Les icones et le logo AOCEDA (`static/img/assistant`).

## Ce qui ne tourne pas encore

Le depot JusticeAi n'a pas encore de projet Django. Les tests (`pytest`) et le serveur ne peuvent donc pas etre lances. Verifie a l'import : les 117 fichiers Python compilent (syntaxe), rien de plus.

## Couplage a l'energie a remplacer (par ordre d'importance)

| Fichier | Probleme |
|---|---|
| `outils.py`, `chatbot/donnees_client.py`, `chatbot/facture.py` | Outils metier lies a `apps.sensors`, `apps.analytics`, `apps.alerts` (mesures, factures CIE, credit prepaye). A remplacer par des outils de recherche dans le corpus juridique, de citation d'article, d'abstention. |
| `chatbot/consignes.py` | Consignes du cerveau (electricite, ordres couper/allumer). A reecrire pour le droit : sources citees, pas de conseil au-dela des textes, renvoi vers un professionnel. |
| `chatbot/baoule_demandes.py`, `dioula_texte.py`, `wolof_texte.py`, `chatbot/donnees/*.json` | Lexiques et phrases types du vocabulaire electrique. A completer avec le vocabulaire juridique valide par des locuteurs. |
| `live_agent.py`, `agent_actions.py` | Agent Live et actions (couper le courant, recharger). Garder le principe de confirmation, retirer les actions. |
| `models.py`, `views.py`, `live.py` | Dependent de `apps.accounts` (Client, jeton). A rebrancher sur l'authentification de JusticeAi, avec visiteur anonyme autorise. |
| `detection_deux_etages/` | Reglages et tests ecrits pour les phrases AOCEDA. Garder la logique, refaire les jeux de test. |

## Points d'attention

- **Licences** : Omnilingual (dioula, baoule) Apache 2.0 et Whisper wolof MIT : usage commercial possible. **OmniVoice (voix baoule) : non commercial.** MMS de Meta : non commercial.
- **Services sans cle** : AOCEDA appelait Djelia (traduction et voix) et Google par leurs pages de demonstration. Cela peut s'arreter sans prevenir. Il faut une cle officielle Djelia ; le code n'a pas encore d'emplacement pour elle.
- **Reponses en bambara** : la voix et la traduction Djelia donnent du bambara, proche du dioula mais pas du dioula d'Abidjan. A faire relire par les locuteurs (formulaire de relecture JusticeAi).
- **Mesures d'AOCEDA** (13,9 % de lettres fausses en dioula sur 59 extraits) : non comparables au test JusticeAi (82 % de mots faux avec MMS sur Koumankan). Banc commun a faire sur les 150 phrases dev.
- **Projet d'equipe** : AOCEDA est presente par l'equipe HEXAVENOM. Verifier l'accord des coequipiers avant de publier ce code dans un depot public.

## Suite prevue

1. Initialiser Django + PostgreSQL dans `backend/` (semaine 1 du planning) et brancher les reglages `CHATBOT_*`.
2. Lancer les tests importes et lister ceux qui dependent de l'energie.
3. Banc commun Omnilingual vs MMS sur les 150 phrases dev de Koumankan.
4. Remplacer les outils et les consignes par le droit ivoirien et OHADA (avec citations et abstention).