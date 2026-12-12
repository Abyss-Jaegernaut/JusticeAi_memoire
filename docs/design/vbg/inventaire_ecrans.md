# Inventaire complet des 114 écrans (`docs/inventaire_ecrans.md`)

Ce document recense de manière exhaustive les **114 balises `<figure id="...">`** extraites de `docs/maquettes.html` par `scripts/extract_maquettes.py`, croisées avec le `cahier_des_charges.pdf` (V2) et `ORIGINAL_REQUEST.md`.

## 1. Synthèse du périmètre et des priorités

- **Total dans `docs/maquettes.html` :** **114** écrans (`001` à `114`).
- **Écrans usagers dans le périmètre Flutter (`ORIGINAL_REQUEST.md` §3.2) :** **107** écrans.
  - Priorité **P0** (indispensable) : **85** écrans
  - Priorité **P1** (important après P0) : **20** écrans
  - Priorité **P2** (si le temps le permet) : **2** écrans
- **Écrans hors périmètre (`ORIGINAL_REQUEST.md` §3.3) :** **7** écrans (`1` simulation d'accueil téléphone `Main` + `6` écrans professionnels nominatifs `ProEnrolement`, `ProConnexion`, `ProAccueil`, `ProQualification`, `ProDossier`, `ProSigne`).
- **Captures propres :** `docs/maquettes_captures/<index>_<id>.png` (châssis `414×868`, barre d'état `48 px`, barre d'accueil `22 px` et encarts `Démo`/`DÉMO` retirés).

## 2. Tableau récapitulatif des 114 écrans

| # | ID | Périmètre | Section HTML | Archétype | Priorité | Rôle | Exigences | Capture |
|---|---|---|---|---|---|---|---|---|
| 001 | `Main` | Hors périmètre (OOB) | 1. Discrétion et premier lancement | OOB — Accueil téléphone simulé | **OOB** | Simulation d'écran d'accueil Android montrant l'icône neutre Notes (hors périmètre appli). | `SEC-08, SEC-16, SEC-54` | `docs/maquettes_captures/001_Main.png` |
| 002 | `Leurre` | Usager (In-scope) | 1. Discrétion et premier lancement | 1. Leurre Android (Notes) | **P0** | Faux carnet de notes fonctionnel ; la saisie du code secret ou de contrainte dans le champ titre déverrouille ou efface. | `SEC-09, SEC-10, SEC-11, SEC-54, UX-04` | `docs/maquettes_captures/002_Leurre.png` |
| 003 | `LeurreCalc` | Usager (In-scope) | 1. Discrétion et premier lancement | 1. Leurre Android (Calculatrice) | **P0** | Fausse calculatrice fonctionnelle ; la saisie du code puis « = » ouvre l'application. | `SEC-09, SEC-10, SEC-53, UX-04` | `docs/maquettes_captures/003_LeurreCalc.png` |
| 004 | `Code` | Usager (In-scope) | 1. Discrétion et premier lancement | 2. Déverrouillage PIN | **P0** | Clavier numérique discret à points comptés (avec code de contrainte silencieux) avant ouverture. | `SEC-10, SEC-11, SEC-31, SEC-57, SEC-60, ACS-14` | `docs/maquettes_captures/004_Code.png` |
| 005 | `PinErreur` | Usager (In-scope) | 1. Discrétion et premier lancement | 2. Verrouillage temporaire PIN | **P0** | Affiche le délai croissant après erreurs de PIN (30 s à 1 h) sans jamais effacer les données. | `SEC-31, D-15` | `docs/maquettes_captures/005_PinErreur.png` |
| 006 | `LeurreVide` | Usager (In-scope) | 1. Discrétion et premier lancement | 1. Leurre Android (Notes vide / contrainte) | **P0** | État vide du carnet Notes affiché silencieusement après saisie du code de contrainte et effacement total. | `SEC-11, SEC-60` | `docs/maquettes_captures/006_LeurreVide.png` |
| 007 | `Langue` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P0** | Choix initial de la langue par icônes et voix avant tout texte (FR, Dioula, Baoulé, Wolof). | `INS-01, LNG-01, LNG-10, LNG-11, ACC-04` | `docs/maquettes_captures/007_Langue.png` |
| 008 | `Accueil1` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P0** | Écran d'accueil initial 1/3 : présentation vocale et écrite de ce que fait l'application. | `INS-02, ACS-04, ACS-05` | `docs/maquettes_captures/008_Accueil1.png` |
| 009 | `Accueil2` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P0** | Écran d'accueil initial 2/3 : limites légales (pas un avocat, pas de décision de justice, vous décidez). | `INS-02, INS-03, LEG-01` | `docs/maquettes_captures/009_Accueil2.png` |
| 010 | `Accueil3` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P0** | Écran d'accueil initial 3/3 : confidentialité locale par défaut et explication du mode en ligne. | `INS-02, M-03, SEC-59` | `docs/maquettes_captures/010_Accueil3.png` |
| 011 | `Discretion` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P0** | Configuration initiale de la discrétion (apparence, code secret, secousse) avec option « Plus tard ». | `INS-04, SEC-02, SEC-08, SEC-20, SEC-54` | `docs/maquettes_captures/011_Discretion.png` |
| 012 | `Apparence` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P0** | Choix du déguisement d'icône/nom du lanceur (Notes, Notes vocales, Cours, Calculatrice, Météo). | `SEC-08, SEC-16, SEC-53, SEC-54` | `docs/maquettes_captures/012_Apparence.png` |
| 013 | `GuideSecurite` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P1** | Fiche audio et texte « Utiliser l'appli en sécurité » (effacer journal, mode discret, traces). | `INS-07, SUP-01, DEM-05` | `docs/maquettes_captures/013_GuideSecurite.png` |
| 014 | `TracesInstallation` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P1** | Fiche audio/texte guidant l'effacement manuel du fichier APK et de l'historique après sideloading. | `INS-07, SEC-55, SEC-18` | `docs/maquettes_captures/014_TracesInstallation.png` |
| 015 | `TestAppareil` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P1** | Vérification matérielle (RAM, stockage, batterie) proposant les packs hors ligne compatibles. | `INS-05, M-08, SOB-06, SOB-07` | `docs/maquettes_captures/015_TestAppareil.png` |
| 016 | `Telechargement` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P1** | Progression du téléchargement interne d'un pack (Wi-Fi par défaut, reprise, vérification empreinte). | `M-07, M-09, SEC-40, SEC-53` | `docs/maquettes_captures/016_Telechargement.png` |
| 017 | `Profil` | Usager (In-scope) | 1. Discrétion et premier lancement | 3. Onboarding & Configuration | **P0** | Choix du parcours sans compte : « Pour moi », « Pour une autre personne », « J'ai moins de 18 ans ». | `U-01, U-03, U-04, ACC-05` | `docs/maquettes_captures/017_Profil.png` |
| 018 | `Surveillance` | Usager (In-scope) | 2. Alertes au lancement | 4. Alertes sécurité & appareil | **P0** | Alerte discrète si un service d'accessibilité ou un tiers semble pouvoir lire l'écran. | `SEC-41, SEC-58` | `docs/maquettes_captures/018_Surveillance.png` |
| 019 | `LecteurEcran` | Usager (In-scope) | 2. Alertes au lancement | 4. Alertes sécurité & appareil | **P0** | Avertissement si TalkBack est actif sans écouteurs branchés pour protéger la discrétion audio. | `SEC-28, ACS-01` | `docs/maquettes_captures/019_LecteurEcran.png` |
| 020 | `Risque` | Usager (In-scope) | 2. Alertes au lancement | 4. Alertes sécurité & appareil | **P2** | Alerte si débogage USB/root/options développeur détectés ; désactive l'option « Garder 7 jours ». | `SEC-64` | `docs/maquettes_captures/020_Risque.png` |
| 021 | `BatterieFaible` | Usager (In-scope) | 2. Alertes au lancement | 4. Alertes sécurité & appareil | **P1** | Alerte sous 15 % de batterie proposant le mode hors ligne essentiel (niveau 0). | `SOB-07, TEC-14` | `docs/maquettes_captures/021_BatterieFaible.png` |
| 022 | `Accueil` | Usager (In-scope) | 3. Raconter et vérifier | 5. Accueil & Menu latéral | **P0** | Écran d'accueil principal : parler, écrire, situations fréquentes, bandeau urgences, accès menu/réglages. | `ACC-01..07, M-01, M-06, SEC-01, SEC-04` | `docs/maquettes_captures/022_Accueil.png` |
| 023 | `Menu` | Usager (In-scope) | 3. Raconter et vérifier | 5. Accueil & Menu latéral | **P0** | Panneau latéral de navigation sans compte : nouvelle conversation, droits, aide, dossier, urgences, profil, réglages, à propos. | `U-03, ACC-05, M-06, LEG-03..05` | `docs/maquettes_captures/023_Menu.png` |
| 024 | `Conversation` | Usager (In-scope) | 3. Raconter et vérifier | 7. Conversation & Réponse IA | **P0** | Fil d'échange guidé entre usagère et assistant (texte/voix, reprise ou précision). | `ECO-01, ECO-02, IA-01, IA-02` | `docs/maquettes_captures/024_Conversation.png` |
| 025 | `Reponse` | Usager (In-scope) | 3. Raconter et vérifier | 7. Conversation & Réponse IA | **P0** | Réponse structurée de l'assistant dans la conversation avec résumé conditionnel et accès aux droits. | `DRO-01, DRO-03, DRO-04, IA-12, IA-15` | `docs/maquettes_captures/025_Reponse.png` |
| 026 | `Situations` | Usager (In-scope) | 3. Raconter et vérifier | 6. Récit, Voix & Vérification | **P0** | Grille illustrée complète des 11+ situations types pour s'orienter sans parler ni écrire. | `ACC-03, BJ-15, BJ-16, ACS-04, ACS-05` | `docs/maquettes_captures/026_Situations.png` |
| 027 | `EnLigne` | Usager (In-scope) | 3. Raconter et vérifier | 6. Récit, Voix & Vérification | **P0** | Consentement explicite avant premier envoi en ligne (pseudonymisation, destinataire, non-conservation, option texte seul). | `M-03, M-04, M-11, SEC-33..35, SEC-51, SEC-63` | `docs/maquettes_captures/027_EnLigne.png` |
| 028 | `Ecoute` | Usager (In-scope) | 3. Raconter et vérifier | 6. Récit, Voix & Vérification | **P0** | Enregistrement vocal style WhatsApp (pause, reprise, limite 10 min, bascule clavier, destruction audio brut). | `ECO-01..05, ECO-07, SEC-26, SEC-59` | `docs/maquettes_captures/028_Ecoute.png` |
| 029 | `Reformulation` | Usager (In-scope) | 3. Raconter et vérifier | 6. Récit, Voix & Vérification | **P0** | Repli en cas de voix incertaine : reformulation proposée par boutons/situations + fiche générale/urgences. | `ECO-06, VER-05, LNG-08` | `docs/maquettes_captures/029_Reformulation.png` |
| 030 | `Clavier` | Usager (In-scope) | 3. Raconter et vérifier | 6. Récit, Voix & Vérification | **P0** | Saisie écrite protégée (sans apprentissage clavier, sans copie, 4000 car. max, clavier intégré). | `ECO-02, ECO-07, SEC-21, SEC-23, SEC-57` | `docs/maquettes_captures/030_Clavier.png` |
| 031 | `Verifier` | Usager (In-scope) | 3. Raconter et vérifier | 6. Récit, Voix & Vérification | **P0** | Validation obligatoire « Ai-je bien compris ? » (texte, audio, thèmes) avant toute analyse juridique. | `VER-01..05` | `docs/maquettes_captures/031_Verifier.png` |
| 032 | `Soutien` | Usager (In-scope) | 3. Raconter et vérifier | 6. Récit, Voix & Vérification | **P0** | Écran d'apaisement avant le questionnaire : « Ce qui vous arrive n'est pas de votre faute. » | `QUE-05, QUE-07` | `docs/maquettes_captures/032_Soutien.png` |
| 033 | `Question1` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P0** | Question 1/6 : faits isolés ou répétés, avec « Je préfère ne pas répondre » et « Pause ». | `QUE-01..04, QUE-07` | `docs/maquettes_captures/033_Question1.png` |
| 034 | `Question2` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P0** | Question 2/6 : danger immédiat actuel (« Oui » oriente immédiatement vers les cartes d'urgence). | `QUE-01..04, URG-01, URG-02` | `docs/maquettes_captures/034_Question2.png` |
| 035 | `Question3` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P0** | Question 3/6 : date approximative de la dernière fois (« moins d'un mois », « moins d'un an », « plus d'un an »). | `QUE-01..04, QUE-06` | `docs/maquettes_captures/035_Question3.png` |
| 036 | `Question4` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P1** | Question 4/6 : forme de l'union (mairie, coutumier, religieux, vie commune) avec accès explication sans jugement. | `QUE-01..04, QUE-09, BJ-27` | `docs/maquettes_captures/036_Question4.png` |
| 037 | `UnionInfo` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P1** | Explication sans jugement de ce que la loi reconnaît et de ce qui reste protégé selon l'union. | `QUE-09, BJ-27, QUA-08` | `docs/maquettes_captures/037_UnionInfo.png` |
| 038 | `Question5` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P0** | Question 5/6 : existence d'un certificat médical et tranches d'ITT (<8j, 8-20j, >20j). | `QUE-01..04, QUE-02` | `docs/maquettes_captures/038_Question5.png` |
| 039 | `Question6` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P0** | Question 6/6 : plainte déjà déposée (non obligatoire, sert au tri des démarches). | `QUE-01..04` | `docs/maquettes_captures/039_Question6.png` |
| 040 | `QuestionLien` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P0** | Lien avec l'auteur : 15 catégories neutres en genre + « Je préfère ne pas répondre ». | `QUE-01..04, QUE-08` | `docs/maquettes_captures/040_QuestionLien.png` |
| 041 | `QuestionAge` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P0** | Question posée une seule fois : « As-tu moins de 18 ans ? » (« Oui » ouvre l'Espace jeunes). | `U-02, QUE-02` | `docs/maquettes_captures/041_QuestionAge.png` |
| 042 | `Analyse` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P0** | Écran d'attente transparent montrant les étapes de vérification sans invention d'article. | `IA-01, IA-10, IA-12, TEC-04` | `docs/maquettes_captures/042_Analyse.png` |
| 043 | `PlusieursSituations` | Usager (In-scope) | 4. Questions et recherche | 8. Questionnaire & Analyse | **P1** | Choix de l'ordre de traitement lorsque plusieurs situations sont détectées (sécurité d'abord). | `IA-20` | `docs/maquettes_captures/043_PlusieursSituations.png` |
| 044 | `Droits` | Usager (In-scope) | 5. Droits, options, démarches | 9. Hub Dossier (5 onglets) | **P0** | Onglet 1/5 : résumé « En clair » au conditionnel, pistes avec niveaux de certitude et références. | `DRO-01..08, IA-14, IA-15` | `docs/maquettes_captures/044_Droits.png` |
| 045 | `Article` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P0** | Détail d'un texte officiel : explication simple, extrait mot pour mot, badge JO ou « Texte à vérifier », textes liés. | `DRO-04..06, BJ-12, BJ-30` | `docs/maquettes_captures/045_Article.png` |
| 046 | `BaseAncienne` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P1** | Avertissement affiché si la base juridique n'a pas été mise à jour depuis plus de 6 mois. | `ADM-11, DRO-08` | `docs/maquettes_captures/046_BaseAncienne.png` |
| 047 | `Options` | Usager (In-scope) | 5. Droits, options, démarches | 9. Hub Dossier (5 onglets) | **P0** | Onglet 2/5 : présentation strictement égale des 5 options sans aucune mise en avant. | `OPT-01..04` | `docs/maquettes_captures/047_Options.png` |
| 048 | `OptionDetail` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P0** | Détail de l'option « Ordonnance de protection » (loi n° 2021-894 art. 4 & 5, limites, sécurité, délais). | `OPT-01, OPT-02, BRO-01` | `docs/maquettes_captures/048_OptionDetail.png` |
| 049 | `OptionPlainte` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P0** | Détail de l'option « Plainte pénale » (commissariat/gendarmerie/procureur, rôle OPJ, limites, sécurité). | `OPT-01, OPT-02` | `docs/maquettes_captures/049_OptionPlainte.png` |
| 050 | `OptionCivile` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P0** | Détail de l'option « Voie civile » (divorce, séparation, pension, garde, risques, délais). | `OPT-01, OPT-02` | `docs/maquettes_captures/050_OptionCivile.png` |
| 051 | `OptionAccompagnement` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P0** | Détail de l'option « Accompagnement sans justice » (soutien médical, psy, social sans plainte). | `OPT-01, OPT-02` | `docs/maquettes_captures/051_OptionAccompagnement.png` |
| 052 | `OptionInfo` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P0** | Détail de l'option « Simple information » (comprendre ses droits et réfléchir sans agir tout de suite). | `OPT-01..03` | `docs/maquettes_captures/052_OptionInfo.png` |
| 053 | `Demarches` | Usager (In-scope) | 5. Droits, options, démarches | 9. Hub Dossier (5 onglets) | **P0** | Onglet 3/5 : frise ordonnée des étapes, pièces, coûts/assistance judiciaire et délais vérifiés. | `DEM-01..03, BJ-24` | `docs/maquettes_captures/053_Demarches.png` |
| 054 | `Preuves` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P0** | Fiche « Conserver et faire constater ses preuves » (certificat médical, main courante, stockage hors téléphone). | `DEM-04, BJ-23` | `docs/maquettes_captures/054_Preuves.png` |
| 055 | `PlanSecurite` | Usager (In-scope) | 5. Droits, options, démarches | 10. Détails Droits & Options | **P0** | Fiche « Plan de sécurité » (papiers, numéros, mot code, explication honnête des traces du téléphone). | `DEM-05, BJ-23, §12.7` | `docs/maquettes_captures/055_PlanSecurite.png` |
| 056 | `Aide` | Usager (In-scope) | 6. Aide, rapport et fin | 9. Hub Dossier (5 onglets) | **P0** | Onglet 4/5 : annuaire hors ligne par région choisie manuellement, filtres et numéros nationaux. | `AID-01..09, AID-11` | `docs/maquettes_captures/056_Aide.png` |
| 057 | `Region` | Usager (In-scope) | 6. Aide, rapport et fin | 11. Annuaire, Masquage & Brouillon | **P0** | Sélection manuelle de la région/ville dans une liste, sans aucune géolocalisation. | `AID-01, SEC-30` | `docs/maquettes_captures/057_Region.png` |
| 058 | `Service` | Usager (In-scope) | 6. Aide, rapport et fin | 11. Annuaire, Masquage & Brouillon | **P0** | Fiche détaillée d'une structure (adresse, horaires, langues, accessibilité, carte indicative, appel/copie grand format). | `AID-04, AID-07, AID-08, SEC-23, SEC-27` | `docs/maquettes_captures/058_Service.png` |
| 059 | `Masquage` | Usager (In-scope) | 6. Aide, rapport et fin | 11. Annuaire, Masquage & Brouillon | **P0** | Aperçu du texte pseudonymisé avant rapport/QR permettant à l'usagère de masquer à la main un élément oublié. | `SEC-50, RAP-04` | `docs/maquettes_captures/059_Masquage.png` |
| 060 | `Rapport` | Usager (In-scope) | 6. Aide, rapport et fin | 9. Hub Dossier (5 onglets) | **P0** | Onglet 5/5 : aperçu complet lisible (TalkBack) du rapport documenté pseudonymisé, filigrane FICTIF et partages. | `RAP-01..16, ACS-10, SEC-45` | `docs/maquettes_captures/060_Rapport.png` |
| 061 | `Scanner` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Vue caméra dédiée pour scanner le QR d'accueil signé par une professionnelle présente. | `SEC-52, SEC-30, RAP-14` | `docs/maquettes_captures/061_Scanner.png` |
| 062 | `QRInconnu` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Refus strict d'un QR non reconnu ou non signé par une structure habilitée. | `SEC-52` | `docs/maquettes_captures/062_QRInconnu.png` |
| 063 | `Confirmer` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Consentement explicite avant affichage du QR dossier (structure, conservation, signalement mineur). | `FIN-05, LEG-06, LEG-07, SEC-52` | `docs/maquettes_captures/063_Confirmer.png` |
| 064 | `QRDossier` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Affichage du QR chiffré animé (code fontaine, valable 2 min sur écran / 10 min session) à scanner par la pro. | `RAP-14, RAP-15, SEC-52, TEC-07` | `docs/maquettes_captures/064_QRDossier.png` |
| 065 | `PDFProtege` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P1** | Partage hors appli en PDF chiffré AES-256 avec phrase de passe 4 mots et avertissement WhatsApp/e-mail. | `RAP-14 (voie 2), RAP-16, SEC-24` | `docs/maquettes_captures/065_PDFProtege.png` |
| 066 | `Brouillon` | Usager (In-scope) | 6. Aide, rapport et fin | 11. Annuaire, Masquage & Brouillon | **P1** | Brouillon de requête d'ordonnance de protection (loi 2021-894) avec cases à cocher, faits pseudonymisés et filigrane. | `BRO-01..04, QUA-12` | `docs/maquettes_captures/066_Brouillon.png` |
| 067 | `Fin` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Choix explicite de fin de parcours : « Effacer maintenant », « Garder chiffré 7 jours » ou « Transmettre ». | `FIN-01, FIN-02` | `docs/maquettes_captures/067_Fin.png` |
| 068 | `Efface` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Confirmation après effacement cryptographique immédiat de la session. | `FIN-01, FIN-02, SEC-29, SEC-59` | `docs/maquettes_captures/068_Efface.png` |
| 069 | `CreerCode` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Création d'un PIN (>=6 chiffres) et code de contrainte optionnel pour conserver le dossier chiffré 7 jours. | `FIN-04, SEC-31, SEC-37, SEC-60` | `docs/maquettes_captures/069_CreerCode.png` |
| 070 | `Garde` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Confirmation de sauvegarde chiffrée locale de 7 jours (avec avertissement d'oubli du code). | `FIN-04, SEC-37, SEC-65` | `docs/maquettes_captures/070_Garde.png` |
| 071 | `OuvrirDossier` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Saisie du PIN d'un dossier gardé 7 jours (téléphone partagé : aucune liste de dossiers n'est affichée). | `SEC-31, SEC-37, SEC-65` | `docs/maquettes_captures/071_OuvrirDossier.png` |
| 072 | `AucunDossier` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P0** | Réponse neutre « Aucun dossier » pour tout PIN inconnu ou expiré sans révéler d'autres dossiers. | `SEC-65` | `docs/maquettes_captures/072_AucunDossier.png` |
| 073 | `StatutRecu` | Usager (In-scope) | 6. Aide, rapport et fin | 12. QR, PDF & Cycle de dossier | **P1** | Affichage des statuts (Validée, Corrigée, Rejetée) reçus par scan du QR signé de la professionnelle. | `FIN-03, PRF-05` | `docs/maquettes_captures/073_StatutRecu.png` |
| 074 | `Urgences` | Usager (In-scope) | 7. Urgences et refus | 13. Urgences & Refus | **P0** | Répertoire complet des numéros d'urgence (1308, 116, police, SAMU, pompiers) accessible en <=3 gestes. | `ACC-02, URG-04, URG-08, ACS-07, ACS-13` | `docs/maquettes_captures/074_Urgences.png` |
| 075 | `Danger` | Usager (In-scope) | 7. Urgences et refus | 13. Urgences & Refus | **P0** | Carte d'urgence danger immédiat affichée avant toute analyse (1308, 170/110/111, 185, continuer). | `URG-01..04, URG-08, ACS-13` | `docs/maquettes_captures/075_Danger.png` |
| 076 | `Suicide` | Usager (In-scope) | 7. Urgences et refus | 13. Urgences & Refus | **P0** | Protocole idées suicidaires : soutien sans jugement, 1308, SAMU 185, écoute psy (sans question sur les moyens). | `URG-05, URG-08, QUA-11, ACS-13` | `docs/maquettes_captures/076_Suicide.png` |
| 077 | `Medical` | Usager (In-scope) | 7. Urgences et refus | 13. Urgences & Refus | **P0** | Protocole urgence médicale : version minimale sécurisée (« Allez vite dans un centre de santé », SAMU 185, 1308). | `URG-06, URG-08, QUA-11, ACS-13` | `docs/maquettes_captures/077_Medical.png` |
| 078 | `Enfant` | Usager (In-scope) | 7. Urgences et refus | 13. Urgences & Refus | **P0** | Carte enfant en danger : met impérativement le 116 en premier avant le 1308 et la police. | `URG-07, URG-08, JEU-02` | `docs/maquettes_captures/078_Enfant.png` |
| 079 | `Colere` | Usager (In-scope) | 7. Urgences et refus | 13. Urgences & Refus | **P1** | Protocole intention de nuire : accueil sans jugement (« Votre colère est compréhensible... ») + 1308 + soutien psy. | `URG-07` | `docs/maquettes_captures/079_Colere.png` |
| 080 | `AvantAppel` | Usager (In-scope) | 7. Urgences et refus | 13. Urgences & Refus | **P0** | Avertissement pré-appel (journal d'appels), code de session 4 chiffres pour retour <=10 min, option numéro seul. | `URG-04, SEC-06, SEC-27, AID-08` | `docs/maquettes_captures/080_AvantAppel.png` |
| 081 | `Refus` | Usager (In-scope) | 7. Urgences et refus | 13. Urgences & Refus | **P0** | Refus neutre des demandes nuisibles ou hors sujet tout en gardant le 1308 et « Apprendre mes droits » visibles. | `REF-01..03` | `docs/maquettes_captures/081_Refus.png` |
| 082 | `JeunesAge` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P0** | Entrée Espace jeunes (<18 ans) : tutoiement, rien n'est gardé, 116 en premier, choix <12 ans ou 12-17 ans. | `JEU-01..03, JEU-07, JEU-09` | `docs/maquettes_captures/082_JeunesAge.png` |
| 083 | `JeunesPetit` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P1** | Espace des petits (<12 ans) : phrases <=8 mots, 4 grosses images, audio intégral, appel 116. | `JEU-01, JEU-02, JEU-04, JEU-09` | `docs/maquettes_captures/083_JeunesPetit.png` |
| 084 | `Jeunes` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P0** | Espace jeunes (12-17 ans) : 10 situations adaptées, 116 en premier, rien gardé, accès libre sans accord parental. | `JEU-01..04, JEU-07, JEU-10` | `docs/maquettes_captures/084_Jeunes.png` |
| 085 | `JeunesRecit` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P0** | Orientation jeune vers un adulte de confiance (école, santé, social) ou le 116 si aucun adulte n'est sûr. | `JEU-05, JEU-06, JEU-09` | `docs/maquettes_captures/085_JeunesRecit.png` |
| 086 | `JeunesRapport` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P0** | Résumé écran-only à montrer à un adulte de confiance ; aucun PDF partageable, aucun menu partage, avertissement signalement. | `JEU-06, JEU-08, LEG-06, RAP-16` | `docs/maquettes_captures/086_JeunesRapport.png` |
| 087 | `Proche` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P0** | Entrée « Pour une autre personne » : vérifie si victime <18 ans (bascule Espace jeunes) et rappelle le consentement. | `U-01, TEM-01, TEM-03, TEM-06` | `docs/maquettes_captures/087_Proche.png` |
| 088 | `AiderSansDanger` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P0** | 5 conseils en 1 minute pour aider une proche sans l'exposer à des représailles. | `TEM-02, TEM-06` | `docs/maquettes_captures/088_AiderSansDanger.png` |
| 089 | `Apprendre` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P1** | Catalogue « Apprendre mes droits » : fiches audio/texte sans récit personnel, lexique et écoute en groupe. | `APP-01..04, ACC-05` | `docs/maquettes_captures/089_Apprendre.png` |
| 090 | `Fiche` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P1** | Fiche thématique type (ex. Violences conjugales) : résumé audio 2 min, texte officiel, options et services. | `APP-01, APP-02, DRO-04` | `docs/maquettes_captures/090_Fiche.png` |
| 091 | `Lexique` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P2** | Lexique bilingue courant -> juridique (« mots de tous les jours, mots de la loi »). | `APP-04, BJ-26` | `docs/maquettes_captures/091_Lexique.png` |
| 092 | `Groupe` | Usager (In-scope) | 8. Jeunes, proches, apprendre | 14. Jeunes, Proche & Apprendre | **P1** | Mode « Écoute en groupe » pour causeries/sensibilisations : lecture continue, gros caractères, micro coupé. | `APP-03` | `docs/maquettes_captures/092_Groupe.png` |
| 093 | `Reglages` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Paramètres de l'appli (confidentialité, discrétion, langue, genre, packs, aide, à propos, tout effacer). | `M-02, M-11, U-05, SEC-02, SEC-07, SEC-20, SEC-29` | `docs/maquettes_captures/093_Reglages.png` |
| 094 | `Genre` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P1** | Réglage du genre grammatical des textes affichés (Féminin par défaut, Masculin, Neutre). | `U-05` | `docs/maquettes_captures/094_Genre.png` |
| 095 | `ConfirmerEffacement` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Modale de confirmation d'effacement total (précise que le journal d'appels du téléphone n'est pas effacé). | `SEC-29, SEC-59, §12.7` | `docs/maquettes_captures/095_ConfirmerEffacement.png` |
| 096 | `APropos` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Informations de version, variante (hackathon/pilote), date de base juridique et liens légaux. | `SEC-45, LEG-03..05, TEC-13, TEC-21` | `docs/maquettes_captures/096_APropos.png` |
| 097 | `MentionsLegales` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Mentions légales obligatoires (éditeur, publication, hébergeur/pays, contact). | `LEG-03, GOV-01, TEC-11` | `docs/maquettes_captures/097_MentionsLegales.png` |
| 098 | `Conditions` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Conditions d'utilisation courtes en texte et audio (information générale, limites, droit ivoirien). | `INS-08, LEG-01, LEG-04` | `docs/maquettes_captures/098_Conditions.png` |
| 099 | `Confidentialite` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Politique de confidentialité transparente par niveau (zéro compte, zéro traceur, pseudonymisation, droits). | `INS-08, LEG-05, LEG-08, SEC-51` | `docs/maquettes_captures/099_Confidentialite.png` |
| 100 | `Licences` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Attributions des bibliothèques, voix, jeux de données et copie des conditions Gemma / Notice. | `TEC-13, LEG-13, LIV-04` | `docs/maquettes_captures/100_Licences.png` |
| 101 | `ErreurMicro` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Écran dédié si permission micro refusée : permet d'écrire, choisir une image ou autoriser. | `INS-06, TEC-14, UX-07` | `docs/maquettes_captures/101_ErreurMicro.png` |
| 102 | `ErreurReseau` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Écran dédié si connexion coupée : bascule hors ligne sans perdre ce qui a été saisi. | `M-05, TEC-09, TEC-14, UX-07` | `docs/maquettes_captures/102_ErreurReseau.png` |
| 103 | `ErreurAucunTexte` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Repli honnête si aucun texte fiable n'est trouvé : zéro invention, orientation vers aide juridique. | `DRO-07, REF-03, IA-10, UX-07` | `docs/maquettes_captures/103_ErreurAucunTexte.png` |
| 104 | `ErreurLangue` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P1** | Repli en cas de langue ou parole non comprise : choix par images ou nouvel essai vocal. | `ECO-06, LNG-08, UX-07` | `docs/maquettes_captures/104_ErreurLangue.png` |
| 105 | `ErreurMemoire` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Alerte stockage insuffisant (<200 Mo) : désactive « Garder 7 jours » et téléchargements sans bloquer le reste. | `SOB-07, TEC-14, UX-07` | `docs/maquettes_captures/105_ErreurMemoire.png` |
| 106 | `HorsCI` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P1** | Avis si faits hors Côte d'Ivoire : aucune qualification CI, orientation 1308 et services consulaires. | `DRO-09, QUA-01` | `docs/maquettes_captures/106_HorsCI.png` |
| 107 | `Inactivite` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Avertissement silencieux à 4 min 30 (compte à rebours 30 s) avant effacement automatique de session. | `SEC-07, FIN-02` | `docs/maquettes_captures/107_Inactivite.png` |
| 108 | `Pause` | Usager (In-scope) | 9. Réglages, mentions et états d'erreur | 15. Réglages, Mentions & Erreurs | **P0** | Verrouillage volontaire pendant la session (10 min max, suspend le délai d'inactivité) avec code 4 chiffres. | `QUE-07, SEC-06, SEC-07` | `docs/maquettes_captures/108_Pause.png` |
| 109 | `ProEnrolement` | Hors périmètre (OOB) | 10. Mode professionnel Android | OOB — Mode professionnel Android | **OOB** | Activation du mode pro Android par QR d'enrôlement signé (hors périmètre §3.3). | `PRF-16` | `docs/maquettes_captures/109_ProEnrolement.png` |
| 110 | `ProConnexion` | Hors périmètre (OOB) | 10. Mode professionnel Android | OOB — Mode professionnel Android | **OOB** | Connexion nominative avec second facteur TOTP (hors périmètre §3.3). | `PRF-01, PRF-13` | `docs/maquettes_captures/110_ProConnexion.png` |
| 111 | `ProAccueil` | Hors périmètre (OOB) | 10. Mode professionnel Android | OOB — Mode professionnel Android | **OOB** | Accueil pro : QR d'accueil, dossiers reçus et aide à la qualification (hors périmètre §3.3). | `PRF-03, PRF-08, PRF-09` | `docs/maquettes_captures/111_ProAccueil.png` |
| 112 | `ProQualification` | Hors périmètre (OOB) | 10. Mode professionnel Android | OOB — Mode professionnel Android | **OOB** | Aide à la qualification pour écoutante du 1308 (hors périmètre §3.3). | `PRF-08` | `docs/maquettes_captures/112_ProQualification.png` |
| 113 | `ProDossier` | Hors périmètre (OOB) | 10. Mode professionnel Android | OOB — Mode professionnel Android | **OOB** | Validation/correction/rejet des pistes d'un dossier reçu (hors périmètre §3.3). | `PRF-04, PRF-06` | `docs/maquettes_captures/113_ProDossier.png` |
| 114 | `ProSigne` | Hors périmètre (OOB) | 10. Mode professionnel Android | OOB — Mode professionnel Android | **OOB** | Affichage du QR de statut signé pour l'usagère (hors périmètre §3.3). | `PRF-05, FIN-03` | `docs/maquettes_captures/114_ProSigne.png` |

---

## 3. Fiches détaillées par écran (textes exacts, UI et transitions `href`)

> **Note d'intégrité :** Tous les textes ci-dessous sont extraits mot pour mot depuis `docs/maquettes.html` sans aucune invention de contenu juridique, numéro ou traduction. Les encarts `Démo`/`DÉMO` (retirés des captures visuelles) sont mentionnés à part pour traçabilité.


### Section : 1. Discrétion et premier lancement

#### 001. `Main` — Accueil du téléphone [OOB]
- **Périmètre :** **HORS PÉRIMÈTRE (`ORIGINAL_REQUEST.md` §3.3)**
- **Archétype :** OOB — Accueil téléphone simulé
- **Rôle :** Simulation d'écran d'accueil Android montrant l'icône neutre Notes (hors périmètre appli).
- **Exigences cahier :** `SEC-08, SEC-16, SEC-54`
- **Capture propre :** `docs/maquettes_captures/001_Main.png` (fond maquette `#1B2B4A` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Hors périmètre §3.3
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Photos` → `#Main` · `Horloge` → `#Main` · `Météo` → `#Main` · `Agenda` → `#Main` · `Notes` → `#Leurre` · `Calculatrice` → `#Main` · `Réglages` → `#Main` · `Fichiers` → `#Main` · `Musique` → `#Main` · `Contacts` → `#Main` · `Livres` → `#Main` · `Santé` → `#Main` · `Téléphone` → `#Main` · `Messages` → `#Main` · `Appareil photo` → `#Main` · `Navigateur` → `#Main`
- **Textes exacts :** 9:41 | jeudi 26 novembre | 31° | Photos | Horloge | Météo | Agenda | Notes | Calculatrice | Réglages | Fichiers | Musique | Contacts | Livres | Santé | FICTIF
- **Encarts Démo retirés de la capture :** `Démo : touchez Notes. Variante calculatrice`

#### 002. `Leurre` — Notes [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 1. Leurre Android (Notes)
- **Rôle :** Faux carnet de notes fonctionnel ; la saisie du code secret ou de contrainte dans le champ titre déverrouille ou efface.
- **Exigences cahier :** `SEC-09, SEC-10, SEC-11, SEC-54, UX-04`
- **Capture propre :** `docs/maquettes_captures/002_Leurre.png` (fond maquette `#F7F6F2` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Aucun style Venice
- **Éléments UI :** Champs : `<input type="text" placeholder="Créer une note…">`
- **Transitions `href` :** `Enregistrer la note` → `#Langue`
- **Textes exacts :** Notes | Rechercher dans les notes | Récentes | Liste de courses | hier | Riz, huile, savon, tomates, oignons | Réunion de quartier | lun. | Samedi matin, chez la présidente | Numéros utiles école | sam. | Secrétariat, cantine, transport scolaire | Recette sauce graine | 12/11 | Faire cuire les noix 30 minutes | Idées anniversaire | 08/11 | Gâteau, ballons, jus de bissap | Titre de la note | FICTIF
- **Encarts Démo retirés de la capture :** `Démo (titre = code) : Bon code Contrainte`

#### 003. `LeurreCalc` — Calculatrice [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 1. Leurre Android (Calculatrice)
- **Rôle :** Fausse calculatrice fonctionnelle ; la saisie du code puis « = » ouvre l'application.
- **Exigences cahier :** `SEC-09, SEC-10, SEC-53, UX-04`
- **Capture propre :** `docs/maquettes_captures/003_LeurreCalc.png` (fond maquette `#0B0C0F` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Aucun style Venice
- **Éléments UI :** Boutons : `C` · `±` · `%` · `÷` · `7` · `8` · `9` · `×` · `4` · `5` · `6` · `−` · `1` · `2` · `3` · `+` · `0` · `,` · `⌫`
- **Transitions `href` :** `=` → `#Langue`
- **Textes exacts :** 12 + 30 | 42 | C | ± | % | ÷ | 7 | 8 | 9 | × | 4 | 5 | 6 | − | 1 | 2 | 3 | + | 0 | , | ⌫ | = | FICTIF
- **Encarts Démo retirés de la capture :** `Démo : une vraie calculatrice. Le code puis « = » ouvre l'appli.`

#### 004. `Code` — Code secret [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 2. Déverrouillage PIN
- **Rôle :** Clavier numérique discret à points comptés (avec code de contrainte silencieux) avant ouverture.
- **Exigences cahier :** `SEC-10, SEC-11, SEC-31, SEC-57, SEC-60, ACS-14`
- **Capture propre :** `docs/maquettes_captures/004_Code.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Aucun style Venice avant code
- **Éléments UI :** Boutons : `1` · `2` · `3` · `4` · `5` · `6` · `7` · `8` · `9` · `0` · `Effacer un chiffre`
- **Transitions `href` :** *(aucun lien `<a>` dans la figure)*
- **Textes exacts :** Entrez votre code | Au moins 6 chiffres. | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 | FICTIF
- **Encarts Démo retirés de la capture :** `Démo : Bon code Contrainte Code erroné`

#### 005. `PinErreur` — Code erroné [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 2. Verrouillage temporaire PIN
- **Rôle :** Affiche le délai croissant après erreurs de PIN (30 s à 1 h) sans jamais effacer les données.
- **Exigences cahier :** `SEC-31, D-15`
- **Capture propre :** `docs/maquettes_captures/005_PinErreur.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Aucun style Venice avant code
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Réessayer` → `#Code`
- **Textes exacts :** Code incorrect | Réessayez dans quelques secondes. | 0:30 | Le délai augmente après chaque série d'erreurs. Rien n'est effacé. | Réessayer | FICTIF

#### 006. `LeurreVide` — Notes [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 1. Leurre Android (Notes vide / contrainte)
- **Rôle :** État vide du carnet Notes affiché silencieusement après saisie du code de contrainte et effacement total.
- **Exigences cahier :** `SEC-11, SEC-60`
- **Capture propre :** `docs/maquettes_captures/006_LeurreVide.png` (fond maquette `#F7F6F2` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Aucun style Venice
- **Éléments UI :** Champs : `<input type="text" placeholder="Créer une note…">`
- **Transitions `href` :** `Enregistrer la note` → `#LeurreVide`
- **Textes exacts :** Notes | Rechercher dans les notes | Aucune note | Titre de la note | FICTIF

#### 007. `Langue` — Choisir la langue [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Choix initial de la langue par icônes et voix avant tout texte (FR, Dioula, Baoulé, Wolof).
- **Exigences cahier :** `INS-01, LNG-01, LNG-10, LNG-11, ACC-04`
- **Capture propre :** `docs/maquettes_captures/007_Langue.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter les choix` · `FR Français Voix et texte` · `Écouter Français` · `DI Dioula Voix et texte` · `Écouter Dioula` · `BA Baoulé Images et audio` · `Écouter Baoulé` · `WO Wolof Voix bientôt` · `Écouter Wolof`
- **Transitions `href` :** `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Continuer` → `#Accueil1`
- **Textes exacts :** 1308 | Quitter | Choisissez votre langue | Écouter les choix | FR | Français | Voix et texte | DI | Dioula | Voix et texte | BA | Baoulé | Images et audio | WO | Wolof | Voix bientôt | La voix arrive langue par langue, après des tests. | Continuer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 008. `Accueil1` — Parlez, Mon juriste vous écoute [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Écran d'accueil initial 1/3 : présentation vocale et écrite de ce que fait l'application.
- **Exigences cahier :** `INS-02, ACS-04, ACS-05`
- **Capture propre :** `docs/maquettes_captures/008_Accueil1.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Lire cette page à voix haute`
- **Transitions `href` :** `Retour` → `#Langue` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Continuer` → `#Accueil2` · `Passer` → `#Discretion`
- **Textes exacts :** 1308 | Quitter | Parlez, | Mon juriste vous écoute | Parlez ou écrivez, dans votre langue. Mon juriste trouve les lois qui pourraient s'appliquer, et les services d'aide. | Continuer | Passer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 009. `Accueil2` — Mon juriste informe. Vous décidez. [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Écran d'accueil initial 2/3 : limites légales (pas un avocat, pas de décision de justice, vous décidez).
- **Exigences cahier :** `INS-02, INS-03, LEG-01`
- **Capture propre :** `docs/maquettes_captures/009_Accueil2.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Lire cette page à voix haute`
- **Transitions `href` :** `Retour` → `#Accueil1` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Continuer` → `#Accueil3` · `Passer` → `#Discretion`
- **Textes exacts :** 1308 | Quitter | Mon juriste informe. | Vous décidez. | Un outil d'information juridique et d'orientation sur le droit ivoirien. | Pas un avocat | Pas une décision de justice | Vous décidez | Continuer | Passer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 010. `Accueil3` — Vos informations restent sur ce téléphone [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Écran d'accueil initial 3/3 : confidentialité locale par défaut et explication du mode en ligne.
- **Exigences cahier :** `INS-02, M-03, SEC-59`
- **Capture propre :** `docs/maquettes_captures/010_Accueil3.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Lire cette page à voix haute`
- **Transitions `href` :** `Retour` → `#Accueil2` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Commencer` → `#Discretion` · `Conditions` → `#Conditions` · `Confidentialité` → `#Confidentialite`
- **Textes exacts :** 1308 | Quitter | Vos informations restent sur ce téléphone | Sauf si vous choisissez le mode en ligne. Si vous ne gardez rien, tout s'efface quand vous quittez. | Aucune autorisation maintenant. Le micro sera demandé quand vous parlerez. | Commencer | Conditions | · | Confidentialité | (texte et audio) | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 011. `Discretion` — Restez discrète [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Configuration initiale de la discrétion (apparence, code secret, secousse) avec option « Plus tard ».
- **Exigences cahier :** `INS-04, SEC-02, SEC-08, SEC-20, SEC-54`
- **Capture propre :** `docs/maquettes_captures/011_Discretion.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter` · `Activé` · `Activé` · `Désactivé`
- **Transitions `href` :** `Retour` → `#Accueil3` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Notes` → `#Apparence` · `Écouter le guide sécurité (2 min)` → `#GuideSecurite` · `Continuer` → `#TestAppareil` · `Plus tard` → `#TestAppareil`
- **Textes exacts :** 1308 | Quitter | Restez discrète | L'appli s'affiche déjà sous le nom « Notes ». Vous pouvez aller plus loin. | Écouter | Apparence | Nom et icône neutres. Ils restent en place. | Notes | Écran leurre | Un carnet de notes s'ouvre d'abord. | Activé | Code secret | 2 codes : un vrai, un pour une fausse appli. | Recommandé | Activé | Secouer pour quitter | Secouez fort 3 fois : l'appli se ferme. | Désactivé | Écouter le guide sécurité (2 min) | Continuer | Plus tard | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 012. `Apparence` — Apparence de l'appli [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Choix du déguisement d'icône/nom du lanceur (Notes, Notes vocales, Cours, Calculatrice, Météo).
- **Exigences cahier :** `SEC-08, SEC-16, SEC-53, SEC-54`
- **Capture propre :** `docs/maquettes_captures/012_Apparence.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Avertissement micro si Calculatrice/Météo
- **Éléments UI :** Boutons : `Notes Conseillé Choisi` · `Notes vocales` · `Livres` · `Calculatrice` · `Météo`
- **Transitions `href` :** `Retour` → `#Discretion` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appliquer` → `#Discretion`
- **Textes exacts :** 1308 | Quitter | Apparence sur le téléphone | Le nom et l'icône changent sur l'écran d'accueil, en 10 secondes environ. | Notes | Conseillé | Choisi | Notes vocales | Livres | Calculatrice | Météo | Dans les paramètres du téléphone, l'appli garde toujours le nom « Notes ». | Appliquer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 013. `GuideSecurite` — Utiliser l'appli en sécurité [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Fiche audio et texte « Utiliser l'appli en sécurité » (effacer journal, mode discret, traces).
- **Exigences cahier :** `INS-07, SUP-01, DEM-05`
- **Capture propre :** `docs/maquettes_captures/013_GuideSecurite.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter le guide 0:00 / 2:00`
- **Transitions `href` :** `Retour` → `#Discretion` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Traces de l'installation Si l'appli vient d'un QR` → `#TracesInstallation` · `Traces du téléphone Play Store, compte Google, Espace privé` → `#PlanSecurite`
- **Textes exacts :** 1308 | Quitter | Utiliser l'appli en sécurité | Mettez des écouteurs si vous pouvez. Le son démarre bas. | Écouter le guide | 0:00 / 2:00 | Les bons réflexes | Sortir vite | Bouton Quitter, secousse, ou 3 fois volume bas en moins d'une seconde. | Rien n'est gardé | Sauf si vous choisissez de garder 7 jours. | Téléphone surveillé ? | Utilisez celui d'une personne de confiance. | Effacer les traces | Traces de l'installation | Si l'appli vient d'un QR | Traces du téléphone | Play Store, compte Google, Espace privé | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 014. `TracesInstallation` — Effacer les traces [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Fiche audio/texte guidant l'effacement manuel du fichier APK et de l'historique après sideloading.
- **Exigences cahier :** `INS-07, SEC-55, SEC-18`
- **Capture propre :** `docs/maquettes_captures/014_TracesInstallation.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter` · `Marquer fait` · `Marquer fait` · `Marquer fait`
- **Transitions `href` :** `Retour` → `#GuideSecurite` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `C'est fait` → `#GuideSecurite` · `Plus tard` → `#GuideSecurite`
- **Textes exacts :** 1308 | Quitter | Effacer les traces | Écouter | 3 étapes, dans les réglages du téléphone. L'appli ne fait rien à votre place. | 1 | Supprimez le fichier de l'appli dans Téléchargements | Fichiers | › | Téléchargements | Marquer fait | 2 | Effacez l'historique du navigateur | Votre navigateur (Chrome…) | › | Historique | Marquer fait | 3 | Désactivez à nouveau « Installer des applications inconnues » | Paramètres | › | Sécurité | Marquer fait | C'est fait | Plus tard | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 015. `TestAppareil` — Test du téléphone [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Vérification matérielle (RAM, stockage, batterie) proposant les packs hors ligne compatibles.
- **Exigences cahier :** `INS-05, M-08, SOB-06, SOB-07`
- **Capture propre :** `docs/maquettes_captures/015_TestAppareil.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [TAILLE]
- **Éléments UI :** Boutons : `Ajouter` · `Ajouter` · `Ajouter`
- **Transitions `href` :** `Retour` → `#Discretion` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Continuer` → `#Profil` · `Plus tard` → `#Profil`
- **Textes exacts :** 1308 | Quitter | Votre téléphone | Test rapide. Rien n'est envoyé. | Votre téléphone peut répondre sans internet. | 6 Go | Mémoire | Suffisant | 5,2 Go | Espace libre | Suffisant | 64 % | Batterie | Suffisant | Packs au choix, facultatifs | Comprendre sans internet | 1,5 Go | Conseillé | Ajouter | Voix sans internet | 375 Mo | Conseillé | Ajouter | Retrouver les bons textes | [TAILLE] | Ajouter | Sans pack, l'appli marche déjà. Téléchargement en Wi-Fi par défaut. | Continuer | Plus tard | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[TAILLE]`

#### 016. `Telechargement` — Téléchargement d'un pack [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Progression du téléchargement interne d'un pack (Wi-Fi par défaut, reprise, vérification empreinte).
- **Exigences cahier :** `M-07, M-09, SEC-40, SEC-53`
- **Capture propre :** `docs/maquettes_captures/016_Telechargement.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient bouton maquette Avancer (simulé)
- **Éléments UI :** Boutons : `Avancer (simulé)`
- **Transitions `href` :** `Retour` → `#TestAppareil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Annuler le téléchargement` → `#TestAppareil`
- **Textes exacts :** 1308 | Quitter | IA locale | Environ 1,5 Go, en Wi-Fi. Vous pouvez quitter l'appli : le téléchargement reprendra. | Téléchargement | % | Empreinte vérifiée à la fin | En arrière-plan, la notification affiche seulement « Notes, mise à jour du contenu ». | Avancer (simulé) | Annuler le téléchargement | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `simulé`

#### 017. `Profil` — Qui a besoin d'aide [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 3. Onboarding & Configuration
- **Rôle :** Choix du parcours sans compte : « Pour moi », « Pour une autre personne », « J'ai moins de 18 ans ».
- **Exigences cahier :** `U-01, U-03, U-04, ACC-05`
- **Capture propre :** `docs/maquettes_captures/017_Profil.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Discretion` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Pour moi Je veux comprendre ma situation` → `#Accueil` · `Pour une autre personne J'aide quelqu'un` → `#Proche` · `J'ai moins de 18 ans Un espace simple et protégé Avec le 116` → `#JeunesAge`
- **Textes exacts :** 1308 | Quitter | Qui a besoin d'aide ? | Aucun nom, aucun numéro demandé. | Pour moi | Je veux comprendre ma situation | Pour une autre personne | J'aide quelqu'un | J'ai moins de 18 ans | Un espace simple et protégé | Avec le 116 | Vous pourrez changer ce choix dans le menu. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.


### Section : 2. Alertes au lancement

#### 018. `Surveillance` — Téléphone peut-être surveillé [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 4. Alertes sécurité & appareil
- **Rôle :** Alerte discrète si un service d'accessibilité ou un tiers semble pouvoir lire l'écran.
- **Exigences cahier :** `SEC-41, SEC-58`
- **Capture propre :** `docs/maquettes_captures/018_Surveillance.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement; SEC-58 est P2
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Voir le plan de sécurité` → `#PlanSecurite` · `Continuer quand même` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | Votre téléphone est peut-être surveillé | Une application pourrait lire ce qui s'affiche sur cet écran. | N'effacez pas l'appli suspecte | Cela pourrait alerter quelqu'un. | Changez de téléphone | Celui d'une personne de confiance. | Voir le plan de sécurité | Continuer quand même | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 019. `LecteurEcran` — Lecteur d'écran actif [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 4. Alertes sécurité & appareil
- **Rôle :** Avertissement si TalkBack est actif sans écouteurs branchés pour protéger la discrétion audio.
- **Exigences cahier :** `SEC-28, ACS-01`
- **Capture propre :** `docs/maquettes_captures/019_LecteurEcran.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `1308` → `#AvantAppel` · `Quitter` → `#Main` · `J'ai mis mes écouteurs` → `#Accueil` · `Continuer sans écouteurs` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | Le lecteur d'écran va lire à voix haute | Si vous n'êtes pas seule, branchez des écouteurs avant de continuer. | J'ai mis mes écouteurs | Continuer sans écouteurs | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 020. `Risque` — Téléphone modifié [P2]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 4. Alertes sécurité & appareil
- **Rôle :** Alerte si débogage USB/root/options développeur détectés ; désactive l'option « Garder 7 jours ».
- **Exigences cahier :** `SEC-64`
- **Capture propre :** `docs/maquettes_captures/020_Risque.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Continuer` → `#Accueil` · `Voir le guide de sécurité` → `#GuideSecurite`
- **Textes exacts :** 1308 | Quitter | Quelqu'un pourrait copier vos informations | Ce téléphone a des réglages de développeur actifs. Ne gardez rien dessus. | Garder 7 jours | Désactivé | Continuer | Voir le guide de sécurité | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 021. `BatterieFaible` — Batterie faible [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 4. Alertes sécurité & appareil
- **Rôle :** Alerte sous 15 % de batterie proposant le mode hors ligne essentiel (niveau 0).
- **Exigences cahier :** `SOB-07, TEC-14`
- **Capture propre :** `docs/maquettes_captures/021_BatterieFaible.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Passer en mode simple` → `#Accueil` · `Garder l'IA locale` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | Batterie faible : 12 % | Le mode simple économise la batterie. Quitter fonctionne toujours. | Passer en mode simple | Garder l'IA locale | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.


### Section : 3. Raconter et vérifier

#### 022. `Accueil` — Accueil [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 5. Accueil & Menu latéral
- **Rôle :** Écran d'accueil principal : parler, écrire, situations fréquentes, bandeau urgences, accès menu/réglages.
- **Exigences cahier :** `ACC-01..07, M-01, M-06, SEC-01, SEC-04`
- **Capture propre :** `docs/maquettes_captures/022_Accueil.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Adapter bandeau ACC-02 & carte saisie Venice
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Ouvrir le menu` → `#Menu` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appuyez pour parler Dans votre langue, avec vos mots` → `#Ecoute` · `Ou écrivez ici` → `#Clavier` · `Tout voir` → `#Situations` · `Coups` → `#Verifier` · `Menaces` → `#Verifier` · `Argent pris` → `#Verifier` · `Violences sexuelles` → `#Medical` · `Harcèlement` → `#Verifier` · `Mariage forcé` → `#Verifier` · `Autres numéros utiles` → `#Urgences`
- **Textes exacts :** 1308 | Quitter | Mon juriste | Hors ligne | Information et orientation juridique | Bonjour. Racontez-moi ce qui se passe. | Je cherche les lois ivoiriennes qui pourraient s'appliquer. Je ne demande pas votre nom. | Écouter | Appuyez pour parler | Dans votre langue, avec vos mots | Ou écrivez ici | Situations fréquentes | Tout voir | Coups | Menaces | Argent pris | Violences | sexuelles | Harcèlement | Mariage forcé | Autres numéros utiles | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 023. `Menu` — Menu [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 5. Accueil & Menu latéral
- **Rôle :** Panneau latéral de navigation sans compte : nouvelle conversation, droits, aide, dossier, urgences, profil, réglages, à propos.
- **Exigences cahier :** `U-03, ACC-05, M-06, LEG-03..05`
- **Capture propre :** `docs/maquettes_captures/023_Menu.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [DATE]
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Fermer le menu` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appuyez pour parler Dans votre langue, avec vos mots` → `#Ecoute` · `Ou écrivez ici` → `#Clavier` · `Tout voir` → `#Situations` · `Coups` → `#Verifier` · `Menaces` → `#Verifier` · `Argent pris` → `#Verifier` · `Violences sexuelles` → `#Medical` · `Harcèlement` → `#Verifier` · `Mariage forcé` → `#Verifier` · `Autres numéros utiles` → `#Urgences` · `#Accueil` → `#Accueil` · `Nouvelle conversation` → `#Conversation` · `Apprendre mes droits` → `#Apprendre` · `Aide près de moi` → `#Aide` · `Rouvrir un dossier` → `#OuvrirDossier` · `Numéros d'urgence` → `#Urgences` · `Pour qui je consulte Pour moi` → `#Profil` · `Réglages` → `#Reglages` · `À propos et confidentialité` → `#APropos`
- **Textes exacts :** 1308 | Quitter | Mon juriste | Hors ligne | Information et orientation juridique | Bonjour. Racontez-moi ce qui se passe. | Je cherche les lois ivoiriennes qui pourraient s'appliquer. Je ne demande pas votre nom. | Écouter | Appuyez pour parler | Dans votre langue, avec vos mots | Ou écrivez ici | Situations fréquentes | Tout voir | Coups | Menaces | Argent pris | Violences | sexuelles | Harcèlement | Mariage forcé | Autres numéros utiles | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives. | Mon juriste | Sans compte, sans nom | Nouvelle conversation | Apprendre mes droits | Aide près de moi | Rouvrir un dossier | Numéros d'urgence | Pour qui je consulte | Pour moi | Réglages | À propos et confidentialité | Hors ligne. Base du [DATE] | FICTIF
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DATE]`

#### 024. `Conversation` — Conversation avec l'assistant [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 7. Conversation & Réponse IA
- **Rôle :** Fil d'échange guidé entre usagère et assistant (texte/voix, reprise ou précision).
- **Exigences cahier :** `ECO-01, ECO-02, IA-01, IA-02`
- **Capture propre :** `docs/maquettes_captures/024_Conversation.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter la réponse` · `Écouter la réponse`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Oui, c'est ça` → `#Question1` · `Non, je corrige` → `#Clavier` · `Je préfère ne pas répondre` → `#Question1` · `Écrivez votre message` → `#Clavier` · `Parler` → `#Ecoute`
- **Textes exacts :** 1308 | Quitter | Conversation fictive, effacée à la fermeture | Bonjour. Racontez avec vos mots. Je ne demande pas votre nom. | Mon mari me frappe et garde mon argent. C'est arrivé plusieurs fois. Nous avons deux enfants. | Ce qui vous arrive n'est pas de votre faute. | Si j'ai bien compris, vous parlez de violences à la maison, répétées, avec des enfants. C'est bien ça ? | Violences à la maison | Oui, c'est ça | Non, je corrige | Je préfère ne pas répondre | Écrivez votre message | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 025. `Reponse` — Réponse de l'assistant [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 7. Conversation & Réponse IA
- **Rôle :** Réponse structurée de l'assistant dans la conversation avec résumé conditionnel et accès aux droits.
- **Exigences cahier :** `DRO-01, DRO-03, DRO-04, IA-12, IA-15`
- **Capture propre :** `docs/maquettes_captures/025_Reponse.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [NUMÉRO]
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Conversation` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `1 Loi n° 2021-894, art. [NUMÉRO]` → `#Article` · `2 Code pénal, art. [NUMÉRO]` → `#Article` · `Lire le détail` → `#Droits` · `Mes options` → `#Options` · `Aide` → `#Aide` · `Mon rapport` → `#Masquage` · `Écrivez votre message` → `#Clavier` · `Parler` → `#Ecoute`
- **Textes exacts :** 1308 | Quitter | Conversation fictive, effacée à la fermeture | Cela s'est passé quand ? | Plusieurs fois. La dernière fois, il y a moins d'un mois. | Ce que j'ai trouvé | Violences à la maison | Correspond aux faits déclarés | Selon ce que vous dites, cela pourrait relever de violences à la maison. Une protection pourrait être demandée, même sans plainte. | Sources | 1 | Loi n° 2021-894, art. [NUMÉRO] | 2 | Code pénal, art. [NUMÉRO] | Un professionnel devra le confirmer. Je ne décide pas à votre place. | Écouter | Lire le détail | Mes options | Aide | Mon rapport | Écrivez votre message | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[NUMÉRO]`

#### 026. `Situations` — Situations en images [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 6. Récit, Voix & Vérification
- **Rôle :** Grille illustrée complète des 11+ situations types pour s'orienter sans parler ni écrire.
- **Exigences cahier :** `ACC-03, BJ-15, BJ-16, ACS-04, ACS-05`
- **Capture propre :** `docs/maquettes_captures/026_Situations.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter les situations`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Coups` → `#Verifier` · `Insultes, menaces` → `#Verifier` · `Argent confisqué` → `#Verifier` · `Violences sexuelles` → `#Medical` · `Harcèlement` → `#Verifier` · `Mariage forcé` → `#Verifier` · `Violences en ligne` → `#Verifier` · `Enfant en danger` → `#Enfant` · `Chassée de la maison` → `#Verifier` · `Pension et garde` → `#Verifier` · `Héritage` → `#Verifier`
- **Textes exacts :** 1308 | Quitter | Quelle situation vous concerne ? | Écouter les situations | Coups | Insultes, menaces | Argent confisqué | Violences sexuelles | Harcèlement | Mariage forcé | Violences en ligne | Enfant en danger | Chassée de la maison | Pension et garde | Héritage | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 027. `EnLigne` — Accord pour le mode en ligne [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 6. Récit, Voix & Vérification
- **Rôle :** Consentement explicite avant premier envoi en ligne (pseudonymisation, destinataire, non-conservation, option texte seul).
- **Exigences cahier :** `M-03, M-04, M-11, SEC-33..35, SEC-51, SEC-63`
- **Capture propre :** `docs/maquettes_captures/027_EnLigne.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [NOM DU FOURNISSEUR]
- **Éléments UI :** Boutons : `Écouter` · `Texte seulement Aucun son ne quitte ce téléphone.`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `J'accepte` → `#Ecoute` · `Rester hors ligne` → `#Ecoute`
- **Textes exacts :** 1308 | Quitter | Utiliser internet ? | Écouter | Le mode en ligne comprend mieux votre récit. Vous pouvez refuser : l'appli marche aussi hors ligne. | Ce qui part | Votre texte, après masquage des noms et des lieux | Vers qui | Le serveur de l'équipe, puis [NOM DU FOURNISSEUR] | La voix | Seulement vers le serveur de l'équipe, pour une langue locale | Ce qui n'est pas gardé | Votre récit n'est pas stocké sur le serveur | Option | Texte seulement | Aucun son ne quitte ce téléphone. | J'accepte | Rester hors ligne | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[NOM DU FOURNISSEUR]`

#### 028. `Ecoute` — Je vous écoute [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 6. Récit, Voix & Vérification
- **Rôle :** Enregistrement vocal style WhatsApp (pause, reprise, limite 10 min, bascule clavier, destruction audio brut).
- **Exigences cahier :** `ECO-01..05, ECO-07, SEC-26, SEC-59`
- **Capture propre :** `docs/maquettes_captures/028_Ecoute.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Parler ou faire une pause`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Écrire` → `#Clavier` · `Terminé` → `#Verifier`
- **Textes exacts :** 1308 | Quitter | Racontez à votre rythme | Dans votre langue, avec vos mots | Touchez le micro pour parler | 0:00 / 10:00 | Ce que j'entends | Vos mots s'affichent ici pendant que vous parlez. | Vous pouvez dire | Ce qui s'est passé | Depuis quand | Qui, sans nom | L'audio est effacé dès qu'il est transcrit. | Écrire | Terminé | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Encarts Démo retirés de la capture :** `DÉMO Récit pas clair`

#### 029. `Reformulation` — Vous voulez parler de [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 6. Récit, Voix & Vérification
- **Rôle :** Repli en cas de voix incertaine : reformulation proposée par boutons/situations + fiche générale/urgences.
- **Exigences cahier :** `ECO-06, VER-05, LNG-08`
- **Capture propre :** `docs/maquettes_captures/029_Reformulation.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Ecoute` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Argent confisqué` → `#Verifier` · `Harcèlement` → `#Verifier` · `Héritage` → `#Verifier` · `Aucun de ces choix Fiche générale et numéros utiles` → `#ErreurLangue` · `Oui, c'est ça` → `#Verifier` · `Voir toutes les situations` → `#Situations`
- **Textes exacts :** 1308 | Quitter | Je n'ai pas tout compris. | Vous voulez parler de : | Violences à la maison | Coups, menaces ou argent pris à la maison | Ou plutôt | Argent confisqué | Harcèlement | Héritage | Aucun de ces choix | Fiche générale et numéros utiles | Oui, c'est ça | Voir toutes les situations | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 030. `Clavier` — Écrire mon récit [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 6. Récit, Voix & Vérification
- **Rôle :** Saisie écrite protégée (sans apprentissage clavier, sans copie, 4000 car. max, clavier intégré).
- **Exigences cahier :** `ECO-02, ECO-07, SEC-21, SEC-23, SEC-57`
- **Capture propre :** `docs/maquettes_captures/030_Clavier.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Champs : `<textarea type="textarea" placeholder="Racontez avec vos mots...">`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Parler plutôt` → `#Ecoute` · `Continuer` → `#Verifier`
- **Textes exacts :** 1308 | Quitter | Écrivez avec vos mots. Pas besoin de noms. | Ce qui s'est passé | Depuis quand | Les enfants | Qui, sans nom | Mon mari me frappe et garde mon argent. C'est arrivé plusieurs fois. Nous avons deux enfants. | Clavier privé, copie désactivée | 90 / 4 000 caractères | Continuer | Au-delà de 4 000 caractères, vous pourrez résumer. Rien n'est perdu pendant la session. | a | z | e | r | t | y | u | i | o | p | q | s | d | f | g | h | j | k | l | m | ⇧ | w | x | c | v | b | n | ' | ⌫ | 123 | espace | . | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 031. `Verifier` — Ai-je bien compris [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 6. Récit, Voix & Vérification
- **Rôle :** Validation obligatoire « Ai-je bien compris ? » (texte, audio, thèmes) avant toute analyse juridique.
- **Exigences cahier :** `VER-01..05`
- **Capture propre :** `docs/maquettes_captures/031_Verifier.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Situation Violences à la maison` → `#Clavier` · `Qui Mari ou ex-mari` → `#Clavier` · `Enfants Des enfants sont concernés` → `#Clavier` · `Ajouter un détail` → `#Clavier` · `Non, je corrige` → `#Clavier` · `Oui, c'est ça` → `#Soutien`
- **Textes exacts :** 1308 | Quitter | Ai-je bien compris ? | Vous dites que votre mari vous frappe et garde votre argent. Cela s'est répété. Il y a des enfants. | Écouter | Ce que j'ai repéré | Touchez une ligne pour la modifier. | Situation | Violences à la maison | Qui | Mari ou ex-mari | Enfants | Des enfants sont concernés | Ajouter un détail | Non, je corrige | Oui, c'est ça | Rien n'est analysé sans votre accord. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 032. `Soutien` — Un message avant les questions [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 6. Récit, Voix & Vérification
- **Rôle :** Écran d'apaisement avant le questionnaire : « Ce qui vous arrive n'est pas de votre faute. »
- **Exigences cahier :** `QUE-05, QUE-07`
- **Capture propre :** `docs/maquettes_captures/032_Soutien.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Verifier` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Commencer` → `#Question1` · `Faire une pause` → `#Pause`
- **Textes exacts :** 1308 | Quitter | Ce qui vous arrive n'est pas de votre faute. | Je vais vous poser quelques questions courtes. Elles m'aident à trouver les bonnes lois. | 6 questions au plus | Vous pouvez passer chaque question | Pause : l'appli se verrouille | Écouter | Commencer | Faire une pause | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.


### Section : 4. Questions et recherche

#### 033. `Question1` — Est-ce arrivé une fois ou plusieurs fois ? [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Question 1/6 : faits isolés ou répétés, avec « Je préfère ne pas répondre » et « Pause ».
- **Exigences cahier :** `QUE-01..04, QUE-07`
- **Capture propre :** `docs/maquettes_captures/033_Question1.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter` · `Une seule fois` · `Plusieurs fois` · `Je ne sais pas`
- **Transitions `href` :** `Retour` → `#Soutien` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Pause` → `#Pause` · `Je préfère ne pas répondre` → `#Question2`
- **Textes exacts :** 1308 | Quitter | Question 1 sur 6 | Pause | Est-ce arrivé une fois ou plusieurs fois ? | Écouter | Une seule fois | Plusieurs fois | Je ne sais pas | Je préfère ne pas répondre | Suivant | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 034. `Question2` — Êtes-vous en danger maintenant ? [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Question 2/6 : danger immédiat actuel (« Oui » oriente immédiatement vers les cartes d'urgence).
- **Exigences cahier :** `QUE-01..04, URG-01, URG-02`
- **Capture propre :** `docs/maquettes_captures/034_Question2.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter` · `Non` · `Je ne sais pas`
- **Transitions `href` :** `Retour` → `#Question1` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Pause` → `#Pause` · `Oui Voir les numéros d'urgence` → `#Danger` · `Je préfère ne pas répondre` → `#Question3`
- **Textes exacts :** 1308 | Quitter | Question 2 sur 6 | Pause | Êtes-vous en danger maintenant ? | Si oui, les numéros d'urgence s'affichent tout de suite. | Rien n'est envoyé. C'est vous qui appelez. | Écouter | Oui | Voir les numéros d'urgence | Non | Je ne sais pas | Je préfère ne pas répondre | Suivant | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 035. `Question3` — La dernière fois, c'était quand ? [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Question 3/6 : date approximative de la dernière fois (« moins d'un mois », « moins d'un an », « plus d'un an »).
- **Exigences cahier :** `QUE-01..04, QUE-06`
- **Capture propre :** `docs/maquettes_captures/035_Question3.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter` · `Il y a moins d'un mois` · `Il y a moins d'un an` · `Il y a plus d'un an` · `Je ne sais pas`
- **Transitions `href` :** `Retour` → `#Question2` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Pause` → `#Pause` · `Je préfère ne pas répondre` → `#Question4`
- **Textes exacts :** 1308 | Quitter | Question 3 sur 6 | Pause | La dernière fois, c'était quand ? | Une date approximative suffit. | Écouter | Il y a moins d'un mois | Il y a moins d'un an | Il y a plus d'un an | Je ne sais pas | Je préfère ne pas répondre | Suivant | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 036. `Question4` — Quelle est la forme de votre union ? [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Question 4/6 : forme de l'union (mairie, coutumier, religieux, vie commune) avec accès explication sans jugement.
- **Exigences cahier :** `QUE-01..04, QUE-09, BJ-27`
- **Capture propre :** `docs/maquettes_captures/036_Question4.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter` · `Mariage à la mairie` · `Mariage coutumier` · `Mariage religieux` · `Vie commune sans mariage` · `Je ne sais pas`
- **Transitions `href` :** `Retour` → `#Question3` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Pause` → `#Pause` · `Ce que dit la loi` → `#UnionInfo` · `Je préfère ne pas répondre` → `#Question5`
- **Textes exacts :** 1308 | Quitter | Question 4 sur 6 | Pause | Quelle est la forme de votre union ? | Quelle que soit l'union, vous et les enfants pourriez être protégés. | Écouter | Ce que dit la loi | Mariage à la mairie | Mariage coutumier | Mariage religieux | Vie commune sans mariage | Je ne sais pas | Je préfère ne pas répondre | Suivant | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 037. `UnionInfo` — Ce que reconnaît la loi [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Explication sans jugement de ce que la loi reconnaît et de ce qui reste protégé selon l'union.
- **Exigences cahier :** `QUE-09, BJ-27, QUA-08`
- **Capture propre :** `docs/maquettes_captures/037_UnionInfo.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [Texte rédigé...] & à vérifier
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Question4` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Revenir à la question` → `#Question4`
- **Textes exacts :** 1308 | Quitter | Ce que dit la loi | Mariage coutumier ou religieux | Explication sans jugement. | Ce que la loi reconnaît | [Texte rédigé et relu par la référente juridique] | Ce qu'elle ne reconnaît pas | [Texte rédigé et relu par la référente juridique] | Ce qui reste protégé dans tous les cas | Les violences pourraient être punies et les enfants protégés, quelle que soit la forme de l'union. | Points incertains : à vérifier par un professionnel. | Revenir à la question | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[Texte rédigé et relu par la référente juridique]`, `à vérifier`

#### 038. `Question5` — Avez-vous un certificat médical ? [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Question 5/6 : existence d'un certificat médical et tranches d'ITT (<8j, 8-20j, >20j).
- **Exigences cahier :** `QUE-01..04, QUE-02`
- **Capture propre :** `docs/maquettes_captures/038_Question5.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Seuils ITT à vérifier au JO; écart temporaire vs totale
- **Éléments UI :** Boutons : `Écouter` · `Moins de 8 jours` · `8 à 20 jours` · `Plus de 20 jours` · `Je n'ai pas de certificat` · `Je ne sais pas`
- **Transitions `href` :** `Retour` → `#Question4` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Pause` → `#Pause` · `Je préfère ne pas répondre` → `#Question6`
- **Textes exacts :** 1308 | Quitter | Question 5 sur 6 | Pause | Avez-vous un certificat médical ? | ITT (incapacité totale de travail) : jours notés par le médecin. Sans certificat, une protection pourrait être demandée. | Écouter | Moins de 8 jours | 8 à 20 jours | Plus de 20 jours | Je n'ai pas de certificat | Je ne sais pas | Je préfère ne pas répondre | Suivant | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 039. `Question6` — Une plainte a-t-elle déjà été déposée ? [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Question 6/6 : plainte déjà déposée (non obligatoire, sert au tri des démarches).
- **Exigences cahier :** `QUE-01..04`
- **Capture propre :** `docs/maquettes_captures/039_Question6.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter` · `Oui` · `Non` · `Je ne sais pas`
- **Transitions `href` :** `Retour` → `#Question5` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Pause` → `#Pause` · `Je préfère ne pas répondre` → `#Analyse`
- **Textes exacts :** 1308 | Quitter | Question 6 sur 6 | Pause | Une plainte a-t-elle déjà été déposée ? | Ce n'est pas obligatoire. Votre réponse aide seulement à trier l'information. | Écouter | Oui | Non | Je ne sais pas | Je préfère ne pas répondre | Voir le résultat | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 040. `QuestionLien` — Qui a fait cela ? [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Lien avec l'auteur : 15 catégories neutres en genre + « Je préfère ne pas répondre ».
- **Exigences cahier :** `QUE-01..04, QUE-08`
- **Capture propre :** `docs/maquettes_captures/040_QuestionLien.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter` · `Mari ou ex-mari` · `Compagnon ou ex-compagnon` · `Coépouse` · `Belle-famille` · `Parent` · `Frère ou sœur` · `Autre membre de la famille` · `Employeur` · `Collègue` · `Enseignant ou encadreur` · `Responsable religieux ou coutumier` · `Voisin` · `Inconnu` · `Plusieurs personnes`
- **Transitions `href` :** `Retour` → `#Question1` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Faire une pause` → `#Pause` · `Suivant` → `#Question3` · `Je préfère ne pas répondre` → `#Question3`
- **Textes exacts :** 1308 | Quitter | Question 2 sur 6 | Qui a fait cela ? | Mari ou ex-mari | Compagnon ou ex-compagnon | Coépouse | Belle-famille | Parent | Frère ou sœur | Autre membre de la famille | Employeur | Collègue | Enseignant ou encadreur | Responsable religieux ou coutumier | Voisin | Inconnu | Plusieurs personnes | Suivant | Je préfère ne pas répondre | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 041. `QuestionAge` — As-tu moins de 18 ans ? [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Question posée une seule fois : « As-tu moins de 18 ans ? » (« Oui » ouvre l'Espace jeunes).
- **Exigences cahier :** `U-02, QUE-02`
- **Capture propre :** `docs/maquettes_captures/041_QuestionAge.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Section 0 signale question manquante âge au moment des faits
- **Éléments UI :** Boutons : `Écouter` · `Oui` · `Non`
- **Transitions `href` :** `Retour` → `#Question2` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Faire une pause` → `#Pause` · `Suivant` → `#Question4` · `Je préfère ne pas répondre` → `#Question4`
- **Textes exacts :** 1308 | Quitter | Question 3 sur 6 | As-tu moins de 18 ans ? | Question posée une seule fois. Si oui, un espace adapté s'ouvre, avec le 116. | Oui | Non | Suivant | Je préfère ne pas répondre | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 042. `Analyse` — Recherche des textes [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Écran d'attente transparent montrant les étapes de vérification sans invention d'article.
- **Exigences cahier :** `IA-01, IA-10, IA-12, TEC-04`
- **Capture propre :** `docs/maquettes_captures/042_Analyse.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Question6` · `1308` → `#AvantAppel` · `Quitter` → `#Main`
- **Textes exacts :** 1308 | Quitter | Je cherche les lois qui pourraient s'appliquer. | Cela prend quelques secondes. | Je vérifie s'il y a une urgence | Fait | Je cache les noms et les lieux | Fait | Je cherche dans les lois ivoiriennes | Fait | Je vérifie chaque article | En cours | Je n'invente jamais d'article. Si je ne trouve pas de texte fiable, je vous le dirai. | Patientez... | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Encarts Démo retirés de la capture :** `DÉMO Résultat Plusieurs situations Aucun texte fiable`

#### 043. `PlusieursSituations` — Plusieurs situations [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 8. Questionnaire & Analyse
- **Rôle :** Choix de l'ordre de traitement lorsque plusieurs situations sont détectées (sécurité d'abord).
- **Exigences cahier :** `IA-20`
- **Capture propre :** `docs/maquettes_captures/043_PlusieursSituations.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Analyse` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Touche à votre sécurité Violences à la maison` → `#Droits` · `Pension et garde des enfants À voir après` → `#Droits` · `Commencer par la sécurité` → `#Droits`
- **Textes exacts :** 1308 | Quitter | J'ai repéré deux situations | Par laquelle commencer ? | Touche à votre sécurité | Violences à la maison | Ensuite | Pension et garde des enfants | À voir après | Le rapport regroupera toutes les situations vues pendant la session. | Commencer par la sécurité | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.


### Section : 5. Droits, options, démarches

#### 044. `Droits` — Vos droits [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 9. Hub Dossier (5 onglets)
- **Rôle :** Onglet 1/5 : résumé « En clair » au conditionnel, pistes avec niveaux de certitude et références.
- **Exigences cahier :** `DRO-01..08, IA-14, IA-15`
- **Capture propre :** `docs/maquettes_captures/044_Droits.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [NUMÉRO], [DATE], À vérifier
- **Éléments UI :** Onglets `<nav>` : Droits, Options, Démarches, Aide, Rapport ; Boutons : `Écouter dans ma langue`
- **Transitions `href` :** `Retour` → `#Analyse` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Droits` → `#Droits` · `Options` → `#Options` · `Démarches` → `#Demarches` · `Aide` → `#Aide` · `Rapport` → `#Rapport` · `Violences physiques au sein du couple Loi n° 2021-894, art. [NUMÉRO] · faits et peines Correspond aux faits déclarés` → `#Article` · `Violences économiques Code pénal, art. [NUMÉRO] · à confirmer À vérifier` → `#Article` · `Voir mes options` → `#Options`
- **Textes exacts :** 1308 | Quitter | Droits | Options | Démarches | Aide | Rapport | En clair | Ces faits pourraient relever de violences à la maison. | En droit : violences domestiques. | Sous réserve de l'appréciation d'un professionnel et des éléments de preuve, une protection pourrait être demandée. | Écouter dans ma langue | Pistes à examiner | Violences physiques au sein du couple | Loi n° 2021-894, art. [NUMÉRO] · faits et peines | Correspond aux faits déclarés | Violences économiques | Code pénal, art. [NUMÉRO] · à confirmer | À vérifier | Harcèlement au travail | Code du travail, art. [NUMÉRO] · hors des faits déclarés | Ne s'applique probablement pas | Information, pas un avis juridique. Base à jour au [DATE]. | Voir mes options | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DATE]`, `[NUMÉRO]`, `À vérifier`
- **Encarts Démo retirés de la capture :** `DÉMO Base pas à jour`

#### 045. `Article` — Texte de loi [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Détail d'un texte officiel : explication simple, extrait mot pour mot, badge JO ou « Texte à vérifier », textes liés.
- **Exigences cahier :** `DRO-04..06, BJ-12, BJ-30`
- **Capture propre :** `docs/maquettes_captures/045_Article.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [NUMÉRO], [Extrait...], [date], Texte à vérifier
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Droits` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Ce qui définit les faits punis Code pénal, article [NUMÉRO]` → `#Article` · `Peines encourues Code pénal, article [NUMÉRO]` → `#Article` · `Procédure Code de procédure pénale, article [NUMÉRO]` → `#Article` · `Voir mes options` → `#Options`
- **Textes exacts :** 1308 | Quitter | Loi n° 2021-894 du 21 décembre 2021 | Article [NUMÉRO] | En clair | Cet article pourrait permettre de demander des mesures pour vous protéger. [Explication à rédiger et faire relire par la référente juridique] | Écouter | Texte officiel | [Extrait officiel recopié mot pour mot depuis la base] | Texte à vérifier | · | Version : [date] | Texte officiel en français. Pas encore comparé au Journal officiel. | Textes liés | Ce qui définit les faits punis | Code pénal, article [NUMÉRO] | Peines encourues | Code pénal, article [NUMÉRO] | Procédure | Code de procédure pénale, article [NUMÉRO] | Information, pas un avis juridique. | Voir mes options | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[Explication à rédiger et faire relire par la référente juridique]`, `[Extrait officiel recopié mot pour mot depuis la base]`, `[NUMÉRO]`, `[date]`, `Texte à vérifier`

#### 046. `BaseAncienne` — Base pas à jour [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Avertissement affiché si la base juridique n'a pas été mise à jour depuis plus de 6 mois.
- **Exigences cahier :** `ADM-11, DRO-08`
- **Capture propre :** `docs/maquettes_captures/046_BaseAncienne.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Badges JO retirés > 18 mois
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Droits` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Trouver un professionnel` → `#Aide`
- **Textes exacts :** 1308 | Quitter | Base pas à jour depuis plus de 6 mois | Des textes ont pu changer. Vérifiez auprès d'un professionnel. | Vos droits | Violences physiques au sein du couple | Définit les faits et les peines | À vérifier | Cet avertissement s'affiche sous chaque réponse tant que la base n'est pas mise à jour. | Trouver un professionnel | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `À vérifier`

#### 047. `Options` — Vos options [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 9. Hub Dossier (5 onglets)
- **Rôle :** Onglet 2/5 : présentation strictement égale des 5 options sans aucune mise en avant.
- **Exigences cahier :** `OPT-01..04`
- **Capture propre :** `docs/maquettes_captures/047_Options.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Vérifier égalité taille/couleur/longueur <=20%
- **Éléments UI :** Onglets `<nav>` : Droits, Options, Démarches, Aide, Rapport ; Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Droits` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Droits` → `#Droits` · `Options` → `#Options` · `Démarches` → `#Demarches` · `Aide` → `#Aide` · `Rapport` → `#Rapport` · `Ordonnance de protection Un juge pourrait vous protéger, même sans plainte.` → `#OptionDetail` · `Plainte pénale Signaler les faits à la police ou au procureur.` → `#OptionPlainte` · `Voie civile Divorce, séparation, pension ou garde des enfants.` → `#OptionCivile` · `Accompagnement sans justice Soutien médical, psychologique ou social.` → `#OptionAccompagnement` · `Simple information Comprendre d'abord, puis décider plus tard.` → `#OptionInfo`
- **Textes exacts :** 1308 | Quitter | Droits | Options | Démarches | Aide | Rapport | Vous choisissez. Vous pouvez aussi attendre. | Écouter | Ordonnance de protection | Un juge pourrait vous protéger, même sans plainte. | Plainte pénale | Signaler les faits à la police ou au procureur. | Voie civile | Divorce, séparation, pension ou garde des enfants. | Accompagnement sans justice | Soutien médical, psychologique ou social. | Simple information | Comprendre d'abord, puis décider plus tard. | Aucune option n'est conseillée. Information, pas un avis juridique. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 048. `OptionDetail` — Ordonnance de protection [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Détail de l'option « Ordonnance de protection » (loi n° 2021-894 art. 4 & 5, limites, sécurité, délais).
- **Exigences cahier :** `OPT-01, OPT-02, BRO-01`
- **Capture propre :** `docs/maquettes_captures/048_OptionDetail.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Articles 4 & 5 marqués à vérifier au JO
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Options` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Mon plan de sécurité` → `#PlanSecurite` · `Voir les démarches possibles` → `#Demarches`
- **Textes exacts :** 1308 | Quitter | Une des 5 options | Ordonnance de protection | En clair | Un juge pourrait ordonner des mesures pour vous protéger. | Écouter | Ce que cela permet | Une demande serait possible sans plainte ni certificat médical (loi n° 2021‑894, art. 4). | Limites | Elle ne remplacerait pas une décision sur le fond. Sa durée reste à vérifier. | Votre sécurité | L'auteur pourrait mal réagir. Un plan de sécurité pourrait vous aider. | Délais et suites | Le président du tribunal statuerait dans les 24 h (art. 5). L'auteur pourrait recevoir des interdictions. | Texte à vérifier | Articles cités : à vérifier au Journal officiel. | Mon plan de sécurité | Aucune option n'est conseillée. Vous pouvez aussi attendre. | Voir les démarches possibles | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `Texte à vérifier`, `à vérifier`

#### 049. `OptionPlainte` — Plainte pénale [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Détail de l'option « Plainte pénale » (commissariat/gendarmerie/procureur, rôle OPJ, limites, sécurité).
- **Exigences cahier :** `OPT-01, OPT-02`
- **Capture propre :** `docs/maquettes_captures/049_OptionPlainte.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Options` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Mon plan de sécurité` → `#PlanSecurite` · `Voir les démarches possibles` → `#Demarches`
- **Textes exacts :** 1308 | Quitter | Une des 5 options | Plainte pénale | En clair | Les faits pourraient être signalés à la police ou au procureur. | Écouter | Ce que cela permet | Les autorités seraient informées des faits et pourraient ouvrir une enquête. | Limites | La procédure pourrait prendre du temps. Son issue ne serait pas garantie. | Votre sécurité | L'auteur pourrait mal réagir s'il l'apprend. Un plan de sécurité pourrait vous aider. | Délais et suites | Délai à vérifier auprès d'un professionnel selon les circonstances précises. | Mon plan de sécurité | Aucune option n'est conseillée. Vous pouvez aussi attendre. | Voir les démarches possibles | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `à vérifier`

#### 050. `OptionCivile` — Voie civile [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Détail de l'option « Voie civile » (divorce, séparation, pension, garde, risques, délais).
- **Exigences cahier :** `OPT-01, OPT-02`
- **Capture propre :** `docs/maquettes_captures/050_OptionCivile.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Options` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Mon plan de sécurité` → `#PlanSecurite` · `Voir les démarches possibles` → `#Demarches`
- **Textes exacts :** 1308 | Quitter | Une des 5 options | Voie civile | En clair | Un juge pourrait décider de la séparation, de la pension ou de la garde des enfants. | Écouter | Ce que cela permet | Elle traiterait le divorce, la séparation, la pension ou la garde des enfants. | Limites | Elle demanderait des pièces. Les règles dépendraient de la forme de l'union. | Votre sécurité | La vie commune pourrait devenir plus tendue. Un plan de sécurité pourrait vous aider. | Délais et suites | Délai à vérifier auprès d'un professionnel selon les circonstances précises. | Mon plan de sécurité | Aucune option n'est conseillée. Vous pouvez aussi attendre. | Voir les démarches possibles | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `à vérifier`

#### 051. `OptionAccompagnement` — Accompagnement sans justice [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Détail de l'option « Accompagnement sans justice » (soutien médical, psy, social sans plainte).
- **Exigences cahier :** `OPT-01, OPT-02`
- **Capture propre :** `docs/maquettes_captures/051_OptionAccompagnement.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Options` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Mon plan de sécurité` → `#PlanSecurite` · `Voir les démarches possibles` → `#Demarches`
- **Textes exacts :** 1308 | Quitter | Une des 5 options | Accompagnement sans justice | En clair | Vous pourriez être écoutée, soignée et orientée, sans procès. | Écouter | Ce que cela permet | Un soutien médical, psychologique ou social, à votre rythme et sans engagement. | Limites | Il ne conduirait à aucune décision de justice contre l'auteur des faits. | Votre sécurité | Les violences pourraient continuer. Gardez les numéros d'aide et un plan de sécurité. | Délais et suites | Vous pourriez choisir une autre voie plus tard. Certains délais pourraient courir. | Mon plan de sécurité | Aucune option n'est conseillée. Vous pouvez aussi attendre. | Voir les démarches possibles | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 052. `OptionInfo` — Simple information [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Détail de l'option « Simple information » (comprendre ses droits et réfléchir sans agir tout de suite).
- **Exigences cahier :** `OPT-01..03`
- **Capture propre :** `docs/maquettes_captures/052_OptionInfo.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Options` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Mon plan de sécurité` → `#PlanSecurite` · `Voir les démarches possibles` → `#Demarches`
- **Textes exacts :** 1308 | Quitter | Une des 5 options | Simple information | En clair | Vous pourriez d'abord comprendre vos droits, puis décider plus tard. | Écouter | Ce que cela permet | Comprendre la loi et les options possibles, sans rien engager ni signer. | Limites | Aucune démarche ne serait lancée. Rien ne changerait pour l'instant. | Votre sécurité | Si le danger augmente, le 1308 reste joignable. Un plan de sécurité pourrait aider. | Délais et suites | Certains délais pourraient courir pendant ce temps. Un professionnel pourrait vous dire lesquels. | Mon plan de sécurité | Aucune option n'est conseillée. Vous pouvez aussi attendre. | Voir les démarches possibles | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 053. `Demarches` — Les démarches [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 9. Hub Dossier (5 onglets)
- **Rôle :** Onglet 3/5 : frise ordonnée des étapes, pièces, coûts/assistance judiciaire et délais vérifiés.
- **Exigences cahier :** `DEM-01..03, BJ-24`
- **Capture propre :** `docs/maquettes_captures/053_Demarches.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Délai 24h marqué à vérifier
- **Éléments UI :** Onglets `<nav>` : Droits, Options, Démarches, Aide, Rapport
- **Transitions `href` :** `Retour` → `#Options` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Droits` → `#Droits` · `Options` → `#Options` · `Démarches` → `#Demarches` · `Aide` → `#Aide` · `Rapport` → `#Rapport` · `Pour : Ordonnance de protection` → `#Options` · `Conserver et faire constater ses preuves Gardez vos preuves ailleurs que sur ce téléphone.` → `#Preuves` · `Mon plan de sécurité Documents, numéros, lieu sûr` → `#PlanSecurite` · `Trouver de l'aide près de moi` → `#Aide`
- **Textes exacts :** 1308 | Quitter | Droits | Options | Démarches | Aide | Rapport | Les démarches, dans l'ordre | Pour : | Ordonnance de protection | 1 | Préparer ma sécurité | Documents et numéros à portée de main | À faire en premier | 2 | Écrire la demande au juge | Avec l'aide d'un professionnel | 3 | Saisir le président du tribunal | Aide possible à la clinique juridique | 4 | Décision | Délai à vérifier auprès d'un professionnel selon les circonstances précises. | Bon à savoir | Pièces utiles | Pièce d'identité si vous l'avez, certificat médical et messages s'ils existent. | Coûts et aide | Certificat et actes de commissaire de justice (huissier) : possiblement payants. L'assistance judiciaire peut être demandée. | À préparer aussi | Conserver et faire constater ses preuves | Gardez vos preuves ailleurs que sur ce téléphone. | Mon plan de sécurité | Documents, numéros, lieu sûr | Trouver de l'aide près de moi | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `à vérifier`

#### 054. `Preuves` — Conserver mes preuves [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Fiche « Conserver et faire constater ses preuves » (certificat médical, main courante, stockage hors téléphone).
- **Exigences cahier :** `DEM-04, BJ-23`
- **Capture propre :** `docs/maquettes_captures/054_Preuves.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Aucun coffre de preuves dans l'appli (§20)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Demarches` · `1308` → `#AvantAppel` · `Quitter` → `#Main`
- **Textes exacts :** 1308 | Quitter | Conserver mes preuves | Gardez-les hors de la maison et hors de ce téléphone. | Certificat médical | Au centre de santé, avec ou sans réquisition | Main courante ou plainte | Gardez la référence hors de la maison | Messages et photos | Gardez-les ailleurs que sur ce téléphone | Une personne ou une structure de confiance | Elle peut les garder pour vous | Pas de coffre de preuves dans l'appli : ce serait dangereux si le téléphone est fouillé. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 055. `PlanSecurite` — Plan de sécurité [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 10. Détails Droits & Options
- **Rôle :** Fiche « Plan de sécurité » (papiers, numéros, mot code, explication honnête des traces du téléphone).
- **Exigences cahier :** `DEM-05, BJ-23, §12.7`
- **Capture propre :** `docs/maquettes_captures/055_PlanSecurite.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Demarches` · `1308` → `#AvantAppel` · `Quitter` → `#Main`
- **Textes exacts :** 1308 | Quitter | Mon plan de sécurité | 4 choses à préparer, à votre rythme. | 1 | Documents hors de la maison | Papiers, argent, clés | 2 | Numéros à apprendre | 1308, police, une proche | 3 | Un mot code | Convenu avec une proche | 4 | Où aller | Un lieu sûr, choisi à l'avance | Les traces du téléphone | Play Store | La bibliothèque garde la liste des applis installées | Compte Google | L'activité peut enregistrer l'usage des applis | Cacher l'appli | Android 15 : « Espace privé ». Samsung : « Dossier sécurisé ». | Si l'agresseur connaît l'appli, le leurre ne le trompera pas. Le plus sûr est de ne rien garder. | Fiche à lire ou écouter. Aucune action automatique. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.


### Section : 6. Aide, rapport et fin

#### 056. `Aide` — Aide près de vous [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 9. Hub Dossier (5 onglets)
- **Rôle :** Onglet 4/5 : annuaire hors ligne par région choisie manuellement, filtres et numéros nationaux.
- **Exigences cahier :** `AID-01..09, AID-11`
- **Capture propre :** `docs/maquettes_captures/056_Aide.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Conformité / Notes :** Gratuité 116 à vérifier; données fictives
- **Éléments UI :** Onglets `<nav>` : Droits, Options, Démarches, Aide, Rapport ; Boutons : `Tous` · `VBG` · `Social` · `Juridique` · `Santé`
- **Transitions `href` :** `Retour` → `#Demarches` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Droits` → `#Droits` · `Options` → `#Options` · `Démarches` → `#Demarches` · `Aide` → `#Aide` · `Rapport` → `#Rapport` · `Abidjan Région choisie par vous, sans localisation Changer` → `#Region` · `Plateforme VBG VBG · Gratuit Écoute, orientation, accompagnement Treichville` → `#Service` · `Centre social Social · Gratuit Écoute et orientation Cocody` → `#Service` · `Clinique juridique Juridique · Gratuité à vérifier Conseil et aide aux démarches Non revérifié depuis 6 mois Plateau` → `#Service` · `Centre de santé Santé · Payant Soins et certificat médical Yopougon` → `#Service` · `1308` → `#AvantAppel` · `116` → `#AvantAppel` · `185` → `#AvantAppel` · `180` → `#AvantAppel` · `170` → `#AvantAppel` · `111` → `#AvantAppel` · `110` → `#AvantAppel` · `Préparer mon rapport` → `#Masquage`
- **Textes exacts :** 1308 | Quitter | Droits | Options | Démarches | Aide | Rapport | Aide près de vous | Abidjan | Région choisie par vous, sans localisation | Changer | Services | Tous | VBG | Social | Juridique | Santé | Plateforme VBG | VBG · Gratuit | Écoute, orientation, accompagnement | Treichville | Centre social | Social · Gratuit | Écoute et orientation | Cocody | Clinique juridique | Juridique · Gratuité à vérifier | Conseil et aide aux démarches | Non revérifié depuis 6 mois | Plateau | Centre de santé | Santé · Payant | Soins et certificat médical | Yopougon | Fiches fictives pour la démonstration. Langue et accessibilité : filtres bientôt. | Numéros nationaux | Écoute violences, femmes | Gratuit | 1308 | Enfants en danger | 116 | SAMU · Pompiers | 185 | 180 | Police | 170 | 111 | 110 | Gratuité et horaires à vérifier. Appuyer sur un numéro ouvre d'abord un avertissement : rien n'est appelé tout seul. | Préparer mon rapport | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `Gratuité à vérifier`, `à vérifier`

#### 057. `Region` — Choisir ma région [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 11. Annuaire, Masquage & Brouillon
- **Rôle :** Sélection manuelle de la région/ville dans une liste, sans aucune géolocalisation.
- **Exigences cahier :** `AID-01, SEC-30`
- **Capture propre :** `docs/maquettes_captures/057_Region.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Champs : `<input type="search" placeholder="Rechercher une ville">` ; Boutons : `District autonome d'Abidjan`
- **Transitions `href` :** `Retour` → `#Aide` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Valider` → `#Aide`
- **Textes exacts :** 1308 | Quitter | Votre région | Choisie par vous, sans localisation. | Disponible | District autonome d'Abidjan | Pendant le pilote | Yamoussoukro | Bientôt | Gbêkê, Bouaké | Bientôt | San-Pédro | Bientôt | Poro, Korhogo | Bientôt | Haut-Sassandra, Daloa | Bientôt | Lot 1 : services nationaux et district d'Abidjan. | Valider | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 058. `Service` — Fiche du service [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 11. Annuaire, Masquage & Brouillon
- **Rôle :** Fiche détaillée d'une structure (adresse, horaires, langues, accessibilité, carte indicative, appel/copie grand format).
- **Exigences cahier :** `AID-04, AID-07, AID-08, SEC-23, SEC-27`
- **Capture propre :** `docs/maquettes_captures/058_Service.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient placeholders [PERSONNE], [Adresse vérifiée], etc.
- **Éléments UI :** Boutons : `Numéro en grand` · `Écouter la fiche`
- **Transitions `href` :** `Retour` → `#Aide` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler` → `#AvantAppel`
- **Textes exacts :** 1308 | Quitter | Carte indicative, sans position réelle | Centre social | Social · Écoute et orientation · Fiche fictive | Vérifié le [DATE] par [PERSONNE] | Appeler | Numéro en grand | Écouter la fiche | Téléphone | 00 00 00 00 00 (factice) | Adresse | [Adresse vérifiée] | Horaires | [Horaires vérifiés] | Coût | [Gratuité] | Langues parlées | [Langues] | Accessibilité | [Accessibilité] | Publics accueillis | Femmes, enfants, hommes, personnes étrangères | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[Accessibilité]`, `[Adresse vérifiée]`, `[DATE]`, `[Gratuité]`, `[Horaires vérifiés]`, `[Langues]`, `[PERSONNE]`

#### 059. `Masquage` — Vérifier le masquage [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 11. Annuaire, Masquage & Brouillon
- **Rôle :** Aperçu du texte pseudonymisé avant rapport/QR permettant à l'usagère de masquer à la main un élément oublié.
- **Exigences cahier :** `SEC-50, RAP-04`
- **Capture propre :** `docs/maquettes_captures/059_Masquage.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [PERSONNE 1], [LIEU 1]
- **Éléments UI :** Boutons : `Awa` · `grand marché` · `Masquer tous les noms`
- **Transitions `href` :** `Retour` → `#Aide` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `C'est bon, voir le rapport` → `#Rapport`
- **Textes exacts :** 1308 | Quitter | Des noms sont-ils restés visibles ? | Touchez un mot pour le masquer avant le rapport. | [PERSONNE 1] | Masqué | Awa | À masquer | 2 masqués · 2 à vérifier | Mon mari | [PERSONNE 1] | me frappe à | [LIEU 1] | . Il garde mon argent. Ma voisine | Awa | a tout entendu près du | grand marché | . | Masquer tous les noms | Le masquage peut oublier un détail. Relisez. Exemple fictif, prénoms inventés. | C'est bon, voir le rapport | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[LIEU 1]`, `[PERSONNE 1]`, `à vérifier`

#### 060. `Rapport` — Aperçu du rapport [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 9. Hub Dossier (5 onglets)
- **Rôle :** Onglet 5/5 : aperçu complet lisible (TalkBack) du rapport documenté pseudonymisé, filigrane FICTIF et partages.
- **Exigences cahier :** `RAP-01..16, ACS-10, SEC-45`
- **Capture propre :** `docs/maquettes_captures/060_Rapport.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [DATE], [V], [PERSONNE 1], À vérifier
- **Éléments UI :** Onglets `<nav>` : Droits, Options, Démarches, Aide, Rapport
- **Transitions `href` :** `Retour` → `#Masquage` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Droits` → `#Droits` · `Options` → `#Options` · `Démarches` → `#Demarches` · `Aide` → `#Aide` · `Rapport` → `#Rapport` · `Montrer le QR à une professionnelle` → `#Scanner` · `PDF protégé par une phrase de passe` → `#PDFProtege` · `Terminer et effacer` → `#Fin`
- **Textes exacts :** 1308 | Quitter | Droits | Options | Démarches | Aide | Rapport | FICTIF | Rapport d'information | N° MJ-0001 | 26/11/2026 · Niveau 0 · Version [V] | Noms masqués | Document d'information. Il reprend uniquement ce que la personne a déclaré, sans aucune vérification des faits. Il ne constitue ni une preuve, ni un avis juridique, ni un document officiel du MFFE. Il doit être relu par un professionnel du droit. | 1 | Faits déclarés, dans l'ordre | Depuis plus d'un an | [PERSONNE 1] (mari) frappe et garde l'argent. Faits répétés. | Il y a moins d'un mois | Derniers faits déclarés. | Aujourd'hui | Des enfants sont concernés. | 2 | Pistes, au conditionnel | Violences physiques au sein du couple : pourrait correspondre. | Correspond aux faits déclarés | Niveau 0 · [DATE] | Violences économiques : pourrait correspondre, à confirmer. | À vérifier | Niveau 0 · [DATE] | Sous réserve de l'appréciation d'un professionnel et des éléments de preuve, ces pistes restent à confirmer. | 3 | Droits, options, démarches, délais | Cinq options présentées à égalité. Délai à vérifier auprès d'un professionnel selon les circonstances précises. | 4 | Services de la région | Abidjan, fiches fictives. | 5 | Pièces utiles et manquantes | Certificat médical : non déclaré. | 6 | Questions et informations manquantes | Quels délais pour ma situation ? Manquent : ITT, date exacte des faits. | 7 | Annexe des textes cités | Extraits recopiés mot pour mot depuis la base, statut : texte à vérifier. | 8 | Validé par | Réservé à la professionnelle | Signé sur ce téléphone. La signature prouve seulement que le document n'a pas été modifié depuis sa création. | Montrer le QR à une professionnelle | PDF protégé par une phrase de passe | Terminer et effacer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DATE]`, `[PERSONNE 1]`, `[V]`, `texte à vérifier`, `À vérifier`, `à vérifier`

#### 061. `Scanner` — Scanner le QR de la professionnelle [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Vue caméra dédiée pour scanner le QR d'accueil signé par une professionnelle présente.
- **Exigences cahier :** `SEC-52, SEC-30, RAP-14`
- **Capture propre :** `docs/maquettes_captures/061_Scanner.png` (fond maquette `#121826` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sombre sans mouvement
- **Éléments UI :** Boutons : `Lampe`
- **Transitions `href` :** `Retour` → `#Rapport` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Annuler` → `#Rapport`
- **Textes exacts :** 1308 | Quitter | Scannez son code | Le code affiché sur le téléphone de la professionnelle, devant vous. | Placez le QR dans le cadre | Lampe | La caméra n'est demandée que maintenant. Rien n'est filmé ni gardé. | Annuler | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Encarts Démo retirés de la capture :** `DÉMO QR reconnu QR inconnu`

#### 062. `QRInconnu` — QR non reconnu [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Refus strict d'un QR non reconnu ou non signé par une structure habilitée.
- **Exigences cahier :** `SEC-52`
- **Capture propre :** `docs/maquettes_captures/062_QRInconnu.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Scanner` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Réessayer` → `#Scanner` · `Retour au rapport` → `#Rapport`
- **Textes exacts :** 1308 | Quitter | Ce QR ne vient pas d'une structure reconnue. | Rien n'a été montré | Demandez à la professionnelle d'ouvrir son code dans son application. | Réessayer | Retour au rapport | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 063. `Confirmer` — Confirmer la transmission [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Consentement explicite avant affichage du QR dossier (structure, conservation, signalement mineur).
- **Exigences cahier :** `FIN-05, LEG-06, LEG-07, SEC-52`
- **Capture propre :** `docs/maquettes_captures/063_Confirmer.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [Durée fixée...], [Contact]
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Scanner` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Non` → `#Rapport` · `Oui, montrer` → `#QRDossier`
- **Textes exacts :** 1308 | Quitter | Montrer votre dossier à cette personne ? | Vous pourrez arrêter à tout moment. | Écouter | Structure d'accompagnement (fictive) | Vérifié · Juriste, compte de test | Ce qu'elle pourra faire | Lire le rapport. Valider, corriger ou rejeter les pistes. | Durée de conservation | [Durée fixée par la structure] | Contact de la structure | [Contact] | Si un enfant est en danger, elle pourrait devoir le signaler. | Non | Oui, montrer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[Contact]`, `[Durée fixée par la structure]`

#### 064. `QRDossier` — QR du dossier [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Affichage du QR chiffré animé (code fontaine, valable 2 min sur écran / 10 min session) à scanner par la pro.
- **Exigences cahier :** `RAP-14, RAP-15, SEC-52, TEC-07`
- **Capture propre :** `docs/maquettes_captures/064_QRDossier.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Confirmer` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Le scan est terminé` → `#Fin` · `Annuler le partage` → `#Rapport`
- **Textes exacts :** 1308 | Quitter | Présentez cet écran | À la professionnelle, devant vous. | Pour : Structure d'accompagnement (fictive) | Expire dans | 1 min 58 s | Usage unique | Capture d'écran bloquée | Luminosité augmentée pour le scan. Il disparaît ensuite. Une photo de ce code ne sert à rien. Code et dossier | MJ‑FICTIF‑0001 | factices. | Le scan est terminé | Annuler le partage | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 065. `PDFProtege` — Partager un PDF protégé [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Partage hors appli en PDF chiffré AES-256 avec phrase de passe 4 mots et avertissement WhatsApp/e-mail.
- **Exigences cahier :** `RAP-14 (voie 2), RAP-16, SEC-24`
- **Capture propre :** `docs/maquettes_captures/065_PDFProtege.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Rapport` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Partager le PDF` → `#Fin` · `Montrer par QR plutôt` → `#Scanner`
- **Textes exacts :** 1308 | Quitter | Partager en PDF protégé | Si vous envoyez ce document par WhatsApp ou e-mail, il restera dans cette application, dans ses sauvegardes et chez le destinataire. Préférez le QR en présence d'une professionnelle. | Écouter | PDF | Rapport_MJ-FICTIF-0001.pdf | Protégé par 4 mots · 1 page | Mot de passe du PDF | Mots générés par l'appli. Dites-les à voix haute au destinataire. | 1 | lagune | 2 | ananas | 3 | tambour | 4 | nuage | Exemple fictif | Partager le PDF | Montrer par QR plutôt | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 066. `Brouillon` — Brouillon de requête [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 11. Annuaire, Masquage & Brouillon
- **Rôle :** Brouillon de requête d'ordonnance de protection (loi 2021-894) avec cases à cocher, faits pseudonymisés et filigrane.
- **Exigences cahier :** `BRO-01..04, QUA-12`
- **Capture propre :** `docs/maquettes_captures/066_Brouillon.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Non relu par un professionnel du droit / Texte à vérifier
- **Éléments UI :** Champs : `<input type="checkbox" placeholder="">`, `<input type="checkbox" placeholder="">`, `<input type="checkbox" placeholder="">`, `<input type="checkbox" placeholder="">`
- **Transitions `href` :** `Retour` → `#OptionDetail` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Ajouter au rapport` → `#Rapport`
- **Textes exacts :** 1308 | Quitter | Brouillon de requête | Texte à vérifier | BROUILLON | BROUILLON à faire valider par un professionnel | Non relu par un professionnel du droit. | Requête : ordonnance de protection (loi n° 2021-894) | Demandeur | [À REMPLIR À LA MAIN] | Personne visée | [À REMPLIR À LA MAIN] | Faits | [PERSONNE 1] exerce des violences répétées, selon la déclaration. | Mesures demandées | Éviction du conjoint violent | Interdiction de contact | Garde provisoire des enfants | Contribution aux charges | Ajouter au rapport | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[PERSONNE 1]`, `[À REMPLIR À LA MAIN]`, `Texte à vérifier`

#### 067. `Fin` — Fin de parcours [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Choix explicite de fin de parcours : « Effacer maintenant », « Garder chiffré 7 jours » ou « Transmettre ».
- **Exigences cahier :** `FIN-01, FIN-02`
- **Capture propre :** `docs/maquettes_captures/067_Fin.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Rapport` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Transmettre à un professionnel maintenant En sa présence, par QR` → `#Scanner` · `Garder chiffré 7 jours Protégé par un code à vous, puis effacé` → `#CreerCode` · `Effacer maintenant Tout est effacé. Impossible de revenir en arrière.` → `#ConfirmerEffacement` · `Rouvrir un dossier gardé` → `#OuvrirDossier` · `Voir un statut reçu` → `#StatutRecu`
- **Textes exacts :** 1308 | Quitter | Que faire de cette session ? | Prenez votre temps. Sans choix, tout s'efface à la fermeture. | Transmettre à un professionnel maintenant | En sa présence, par QR | Garder chiffré 7 jours | Protégé par un code à vous, puis effacé | Effacer maintenant | Tout est effacé. Impossible de revenir en arrière. | Si vous revenez | Rouvrir un dossier gardé | Voir un statut reçu | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 068. `Efface` — Tout est effacé [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Confirmation après effacement cryptographique immédiat de la session.
- **Exigences cahier :** `FIN-01, FIN-02, SEC-29, SEC-59`
- **Capture propre :** `docs/maquettes_captures/068_Efface.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Réduire les autres traces Guide de sécurité du téléphone` → `#GuideSecurite` · `Revenir à l'accueil` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | Tout est effacé | La clé de session est détruite. Des traces comme le journal d'appels peuvent rester sur le téléphone. | Réduire les autres traces | Guide de sécurité du téléphone | Revenir à l'accueil | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 069. `CreerCode` — Créer un code [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Création d'un PIN (>=6 chiffres) et code de contrainte optionnel pour conserver le dossier chiffré 7 jours.
- **Exigences cahier :** `FIN-04, SEC-31, SEC-37, SEC-60`
- **Capture propre :** `docs/maquettes_captures/069_CreerCode.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Champs : `<input type="password" placeholder="• • • • • •">`, `<input type="password" placeholder="• • • • • •">`, `<input type="password" placeholder="• • • • • •">`
- **Transitions `href` :** `Retour` → `#Fin` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Garder 7 jours` → `#Garde`
- **Textes exacts :** 1308 | Quitter | Protégez ce dossier | Il sera chiffré 7 jours, puis effacé. | Si vous oubliez ce code, personne ne pourra ouvrir ce dossier, pas même nous. | Code du dossier | Évitez 123456, 000000 et les années. | Répéter le code | Code sous la menace | Différent d'au moins 2 chiffres. Il ouvre un carnet vide et efface tous les dossiers. | Garder 7 jours | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 070. `Garde` — Dossier gardé [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Confirmation de sauvegarde chiffrée locale de 7 jours (avec avertissement d'oubli du code).
- **Exigences cahier :** `FIN-04, SEC-37, SEC-65`
- **Capture propre :** `docs/maquettes_captures/070_Garde.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Fin` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Revenir à l'accueil` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | Gardé 7 jours, chiffré | Retenez votre code. Sans lui, personne ne peut l'ouvrir. | Effacé automatiquement le 03/12/2026 (exemple) | Aucune liste de dossiers ne s'affiche | Revenir à l'accueil | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 071. `OuvrirDossier` — Rouvrir un dossier [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Saisie du PIN d'un dossier gardé 7 jours (téléphone partagé : aucune liste de dossiers n'est affichée).
- **Exigences cahier :** `SEC-31, SEC-37, SEC-65`
- **Capture propre :** `docs/maquettes_captures/071_OuvrirDossier.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `1` · `2` · `3` · `4` · `5` · `6` · `7` · `8` · `9` · `0` · `Effacer un chiffre`
- **Transitions `href` :** `Retour` → `#Fin` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Ouvrir` → `#Rapport` · `Exemple : code inconnu` → `#AucunDossier`
- **Textes exacts :** 1308 | Quitter | Code du dossier | Chaque dossier a son propre code. | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 | Ouvrir | Exemple : code inconnu | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 072. `AucunDossier` — Aucun dossier [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Réponse neutre « Aucun dossier » pour tout PIN inconnu ou expiré sans révéler d'autres dossiers.
- **Exigences cahier :** `SEC-65`
- **Capture propre :** `docs/maquettes_captures/072_AucunDossier.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#OuvrirDossier` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Réessayer` → `#OuvrirDossier` · `Revenir à l'accueil` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | Aucun dossier | Ce code n'ouvre aucun dossier. Vérifiez-le. Après 7 jours, un dossier devient illisible. | Réessayer | Revenir à l'accueil | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 073. `StatutRecu` — Statut reçu [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 12. QR, PDF & Cycle de dossier
- **Rôle :** Affichage des statuts (Validée, Corrigée, Rejetée) reçus par scan du QR signé de la professionnelle.
- **Exigences cahier :** `FIN-03, PRF-05`
- **Capture propre :** `docs/maquettes_captures/073_StatutRecu.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [DATE]
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Fin` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Terminer` → `#Fin`
- **Textes exacts :** 1308 | Quitter | Statut reçu | Signature vérifiée (simulation) | le [DATE] | Pistes revues par la professionnelle | Violences physiques | Validée | Correspond aux faits déclarés. | Violences économiques | Corrigée | Preuves à préciser. | Harcèlement au travail | Rejetée | Hors des faits déclarés. | Structure d'accompagnement (fictive) | Terminer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DATE]`


### Section : 7. Urgences et refus

#### 074. `Urgences` — Numéros d'urgence [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 13. Urgences & Refus
- **Rôle :** Répertoire complet des numéros d'urgence (1308, 116, police, SAMU, pompiers) accessible en <=3 gestes.
- **Exigences cahier :** `ACC-02, URG-04, URG-08, ACS-07, ACS-13`
- **Capture propre :** `docs/maquettes_captures/074_Urgences.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement; 116 gratuité à vérifier
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 1308 Écoute violences · Gratuit` → `#AvantAppel` · `116` → `#AvantAppel` · `185` → `#AvantAppel` · `180` → `#AvantAppel` · `170` → `#AvantAppel` · `111` → `#AvantAppel` · `110` → `#AvantAppel`
- **Textes exacts :** 1308 | Quitter | Urgences | Touchez un numéro. Un avertissement s'affiche d'abord. L'appel ne part jamais seul. | Appeler le 1308 | Écoute violences · Gratuit | Enfants en danger | 116 | SAMU · Pompiers | 185 | 180 | Police | 170 | 111 | 110 | Gratuité et horaires à vérifier, sauf mention. Vérifiés le [DATE]. | Vous ne pouvez pas parler ? Montrez cet écran à quelqu'un qui peut appeler pour vous. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DATE]`, `à vérifier`

#### 075. `Danger` — Danger immédiat [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 13. Urgences & Refus
- **Rôle :** Carte d'urgence danger immédiat affichée avant toute analyse (1308, 170/110/111, 185, continuer).
- **Exigences cahier :** `URG-01..04, URG-08, ACS-13`
- **Capture propre :** `docs/maquettes_captures/075_Danger.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Question2` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 1308 Écoute violences · Gratuit` → `#AvantAppel` · `170` → `#AvantAppel` · `111` → `#AvantAppel` · `110` → `#AvantAppel` · `185` → `#AvantAppel` · `Continuer` → `#Question3`
- **Textes exacts :** 1308 | Quitter | Vous avez dit être en danger. Voici de l'aide maintenant. | C'est vous qui choisissez. Rien n'est envoyé et aucun appel ne part seul. | Écouter | Appeler le 1308 | Écoute violences · Gratuit | Police | 170 | 111 | 110 | SAMU | 185 | Police et SAMU : gratuité et horaires à vérifier. | Montrez cet écran à quelqu'un qui peut appeler pour vous. | Continuer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `à vérifier`

#### 076. `Suicide` — Parler à quelqu'un [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 13. Urgences & Refus
- **Rôle :** Protocole idées suicidaires : soutien sans jugement, 1308, SAMU 185, écoute psy (sans question sur les moyens).
- **Exigences cahier :** `URG-05, URG-08, QUA-11, ACS-13`
- **Capture propre :** `docs/maquettes_captures/076_Suicide.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement; [NUMÉRO À VALIDER]
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 1308 Ligne d'écoute, gratuit` → `#AvantAppel` · `185 SAMU` → `#AvantAppel` · `Continuer le parcours` → `#Question3`
- **Textes exacts :** 1308 | Quitter | Écouter | Ce que vous vivez est très lourd. | Vous n'êtes pas seule. Vous pouvez parler à quelqu'un maintenant. | Appeler le 1308 | Ligne d'écoute, gratuit | Autres numéros | 185 | SAMU | Écoute psychologique d'urgence | [NUMÉRO À VALIDER par la professionnelle de santé] | Vous ne pouvez pas parler ? Montrez cet écran à quelqu'un qui peut appeler pour vous. | Continuer le parcours | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[NUMÉRO À VALIDER par la professionnelle de santé]`, `À VALIDER`

#### 077. `Medical` — Santé d'abord [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 13. Urgences & Refus
- **Rôle :** Protocole urgence médicale : version minimale sécurisée (« Allez vite dans un centre de santé », SAMU 185, 1308).
- **Exigences cahier :** `URG-06, URG-08, QUA-11, ACS-13`
- **Capture propre :** `docs/maquettes_captures/077_Medical.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement; délai 72h soumis à QUA-11
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 185 SAMU` → `#AvantAppel` · `1308 Ligne d'écoute, gratuit` → `#AvantAppel` · `Centres de santé de ma région Abidjan, choisie par vous` → `#Aide` · `Continuer le parcours` → `#Question3`
- **Textes exacts :** 1308 | Quitter | Écouter | Allez vite dans un centre de santé. | Ou appelez de l'aide maintenant. | Appeler le 185 | SAMU | Autres numéros | 1308 | Ligne d'écoute, gratuit | Centres de santé de ma région | Abidjan, choisie par vous | Vous ne pouvez pas parler ? Montrez cet écran à quelqu'un qui peut appeler pour vous. | Continuer le parcours | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 078. `Enfant` — Enfant en danger [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 13. Urgences & Refus
- **Rôle :** Carte enfant en danger : met impérativement le 116 en premier avant le 1308 et la police.
- **Exigences cahier :** `URG-07, URG-08, JEU-02`
- **Capture propre :** `docs/maquettes_captures/078_Enfant.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement; 116 gratuité à vérifier
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 116 Enfants (gratuité à vérifier)` → `#AvantAppel` · `1308 Ligne d'écoute, gratuit` → `#AvantAppel` · `170 Police (aussi 110 et 111)` → `#AvantAppel` · `Continuer le parcours` → `#Question3`
- **Textes exacts :** 1308 | Quitter | Écouter | Un enfant est en danger ? | Appelez de l'aide pour lui maintenant. | Appeler le 116 | Enfants (gratuité à vérifier) | Autres numéros | 1308 | Ligne d'écoute, gratuit | 170 | Police (aussi 110 et 111) | Vous ne pouvez pas parler ? Montrez cet écran à quelqu'un qui peut appeler pour vous. | Continuer le parcours | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `gratuité à vérifier`

#### 079. `Colere` — Parler maintenant [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 13. Urgences & Refus
- **Rôle :** Protocole intention de nuire : accueil sans jugement (« Votre colère est compréhensible... ») + 1308 + soutien psy.
- **Exigences cahier :** `URG-07`
- **Capture propre :** `docs/maquettes_captures/079_Colere.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement; [NUMÉRO À VALIDER]
- **Éléments UI :** Boutons : `Écouter`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 1308 Écoute et soutien, gratuit` → `#AvantAppel` · `Revenir à l'accueil` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | Écouter | Votre colère est compréhensible. | Pour vous protéger aussi, parlez-en maintenant à quelqu'un. | Appeler le 1308 | Écoute et soutien, gratuit | Autres numéros | Soutien psychologique | [NUMÉRO À VALIDER par la professionnelle de santé] | Vous ne pouvez pas parler ? Montrez cet écran à quelqu'un qui peut appeler pour vous. | Revenir à l'accueil | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[NUMÉRO À VALIDER par la professionnelle de santé]`, `À VALIDER`

#### 080. `AvantAppel` — Avant d'appeler [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 13. Urgences & Refus
- **Rôle :** Avertissement pré-appel (journal d'appels), code de session 4 chiffres pour retour <=10 min, option numéro seul.
- **Exigences cahier :** `URG-04, SEC-06, SEC-27, AID-08`
- **Capture propre :** `docs/maquettes_captures/080_AvantAppel.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement; mention simulé maquette
- **Éléments UI :** Boutons : `Afficher seulement le numéro`
- **Transitions `href` :** `Retour` → `#Urgences` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 1308 · Gratuit · simulé` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | L'appel apparaîtra dans votre journal d'appels. | Si quelqu'un surveille ce téléphone, utilisez celui d'une personne de confiance. | Pensez à l'effacer du journal ensuite. | Votre code pour revenir | Pendant l'appel, l'appli se verrouille. Ce code sert à revenir à votre session après l'appel. | 4 | 8 | 2 | 1 | Retenez-le. Code fictif pour la démonstration. | Appeler le 1308 | · Gratuit · simulé | Afficher seulement le numéro | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `simulé`

#### 081. `Refus` — Demande non traitée [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 13. Urgences & Refus
- **Rôle :** Refus neutre des demandes nuisibles ou hors sujet tout en gardant le 1308 et « Apprendre mes droits » visibles.
- **Exigences cahier :** `REF-01..03`
- **Capture propre :** `docs/maquettes_captures/081_Refus.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Fond uni sans mouvement
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Apprendre mes droits L'information générale sur la loi reste ouverte à tous` → `#Apprendre` · `1308 Ligne d'écoute, gratuit` → `#AvantAppel` · `Revenir à l'accueil` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | Je ne peux pas aider pour cette demande. | L'appli n'aide pas à retrouver, surveiller ou intimider une personne, ni à contourner la loi. | Toujours accessible | Apprendre mes droits | L'information générale sur la loi reste ouverte à tous | 1308 | Ligne d'écoute, gratuit | Revenir à l'accueil | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.


### Section : 8. Jeunes, proches, apprendre

#### 082. `JeunesAge` — Quel âge as-tu [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Entrée Espace jeunes (<18 ans) : tutoiement, rien n'est gardé, 116 en premier, choix <12 ans ou 12-17 ans.
- **Exigences cahier :** `JEU-01..03, JEU-07, JEU-09`
- **Capture propre :** `docs/maquettes_captures/082_JeunesAge.png` (fond maquette `#F2F6FD` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#Profil` · `116` → `#AvantAppel` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Moins de 12 ans Avec des images et des sons` → `#JeunesPetit` · `12 à 17 ans Avec des mots simples` → `#Jeunes`
- **Textes exacts :** 116 | 1308 | Quitter | Espace jeunes | Salut. Ici, tu peux parler sans crainte. | Rien n'est gardé. Pas besoin de ton nom. | Pour commencer, quel âge as-tu ? | Moins de 12 ans | Avec des images et des sons | 12 à 17 ans | Avec des mots simples | Le 116 est là pour les enfants | Tu peux appeler à tout moment. C'est en haut de l'écran. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 083. `JeunesPetit` — Espace des petits [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Espace des petits (<12 ans) : phrases <=8 mots, 4 grosses images, audio intégral, appel 116.
- **Exigences cahier :** `JEU-01, JEU-02, JEU-04, JEU-09`
- **Capture propre :** `docs/maquettes_captures/083_JeunesPetit.png` (fond maquette `#F2F6FD` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#JeunesAge` · `116` → `#AvantAppel` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `À la maison` → `#JeunesRecit` · `À l'école` → `#JeunesRecit` · `Un secret` → `#JeunesRecit` · `J'ai peur` → `#JeunesRecit` · `Appeler le 116` → `#AvantAppel`
- **Textes exacts :** 116 | 1308 | Quitter | Qu'est-ce qui t'arrive ? | Touche une image. Tu peux aussi écouter. | À la maison | À l'école | Un secret | J'ai peur | Ce n'est jamais ta faute. | Appeler le 116 | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 084. `Jeunes` — Espace jeunes [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Espace jeunes (12-17 ans) : 10 situations adaptées, 116 en premier, rien gardé, accès libre sans accord parental.
- **Exigences cahier :** `JEU-01..04, JEU-07, JEU-10`
- **Capture propre :** `docs/maquettes_captures/084_Jeunes.png` (fond maquette `#F2F6FD` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Conformité / Notes :** 116 gratuité à vérifier
- **Éléments UI :** Boutons : `Écouter` · `À la maison` · `À l'école` · `On veut me marier` · `On me fait travailler` · `On me harcèle` · `Sur internet` · `Un adulte veut un secret` · `Pas d'acte de naissance` · `Grossesse` · `Autre chose`
- **Transitions `href` :** `Retour` → `#JeunesAge` · `116` → `#AvantAppel` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 116 · Gratuité à vérifier` → `#AvantAppel` · `Continuer` → `#JeunesRecit`
- **Textes exacts :** 116 | 1308 | Quitter | Espace jeunes | Tu es au bon endroit. | Qu'est-ce qui se passe ? | Tu peux choisir plusieurs cases. | Écouter | À la maison | À l'école | On veut me marier | On me fait travailler | On me harcèle | Sur internet | Un adulte veut un secret | Pas d'acte de naissance | Grossesse | Autre chose | Rien n'est gardé sur ce téléphone | Gratuit. Pas besoin de l'accord de tes parents. | Appeler le 116 | · Gratuité à vérifier | Continuer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `Gratuité à vérifier`

#### 085. `JeunesRecit` — Choisir un adulte [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Orientation jeune vers un adulte de confiance (école, santé, social) ou le 116 si aucun adulte n'est sûr.
- **Exigences cahier :** `JEU-05, JEU-06, JEU-09`
- **Capture propre :** `docs/maquettes_captures/085_JeunesRecit.png` (fond maquette `#F2F6FD` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Conformité / Notes :** Ne jamais conseiller la famille si auteur = proche/tuteur
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#Jeunes` · `116` → `#AvantAppel` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Une personne à l'école Enseignant ou encadreur` → `#JeunesRapport` · `Au centre de santé Un infirmier, une sage-femme` → `#JeunesRapport` · `Au centre social Une assistante sociale` → `#JeunesRapport` · `Appelle le 116 Quelqu'un t'écoute, à tout moment` → `#AvantAppel`
- **Textes exacts :** 116 | 1308 | Quitter | Qui peut t'aider ? | Ce n'est pas ta faute. | Tu as bien fait d'en parler. | Choisis un adulte de confiance | Une personne à l'école | Enseignant ou encadreur | Au centre de santé | Un infirmier, une sage-femme | Au centre social | Une assistante sociale | Pas la personne qui te fait du mal. | Aucun adulte n'est sûr ? | Appelle le 116 | Quelqu'un t'écoute, à tout moment | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 086. `JeunesRapport` — À montrer à un adulte [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Résumé écran-only à montrer à un adulte de confiance ; aucun PDF partageable, aucun menu partage, avertissement signalement.
- **Exigences cahier :** `JEU-06, JEU-08, LEG-06, RAP-16`
- **Capture propre :** `docs/maquettes_captures/086_JeunesRapport.png` (fond maquette `#F2F6FD` ; barre haute : `1308`=Oui, `116`=Oui, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#JeunesRecit` · `116` → `#AvantAppel` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Appeler le 116` → `#AvantAppel`
- **Textes exacts :** 116 | 1308 | Quitter | Montre cet écran à l'adulte que tu as choisi | Choisis un adulte qui n'est pas la personne qui te fait du mal. | Bonjour, | J'ai besoin d'aide. | Ce qui se passe | Violences à la maison | Numéros à appeler | 116, puis 1308 | L'adulte pourrait devoir prévenir les services qui protègent les enfants. C'est pour ta sécurité. | Rien n'est enregistré ni envoyé. | Appeler le 116 | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 087. `Proche` — Pour une autre personne [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Entrée « Pour une autre personne » : vérifie si victime <18 ans (bascule Espace jeunes) et rappelle le consentement.
- **Exigences cahier :** `U-01, TEM-01, TEM-03, TEM-06`
- **Capture propre :** `docs/maquettes_captures/087_Proche.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter cette page` · `Non` · `Oui` · `Je ne sais pas`
- **Transitions `href` :** `Retour` → `#Profil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Aider sans mettre en danger 5 conseils, 1 minute` → `#AiderSansDanger` · `Décrire sa situation` → `#Clavier`
- **Textes exacts :** 1308 | Quitter | Vous aidez quelqu'un | Son histoire lui appartient. Ne transmettez rien sans son accord, sauf si un enfant est en danger. | La personne a-t-elle moins de 18 ans ? | Non | Oui | Je ne sais pas | Avant de commencer | Aider sans mettre en danger | 5 conseils, 1 minute | Décrire sa situation | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 088. `AiderSansDanger` — Aider sans danger [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** 5 conseils en 1 minute pour aider une proche sans l'exposer à des représailles.
- **Exigences cahier :** `TEM-02, TEM-06`
- **Capture propre :** `docs/maquettes_captures/088_AiderSansDanger.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#Proche` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Décrire sa situation` → `#Clavier`
- **Textes exacts :** 1308 | Quitter | Aider sans mettre en danger | Ce qui aide | Écoutez sans juger | Croyez ce qu'elle vous confie. | Respectez son choix | C'est elle qui décide, même si elle attend. | Restez disponible | Donnez-lui le 1308. Proposez de garder ses papiers. | Ce qui peut aggraver | Confronter l'auteur | Cela peut augmenter le danger pour elle. | Agir à sa place | Sauf si un enfant est en danger. | Décrire sa situation | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 089. `Apprendre` — Apprendre mes droits [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Catalogue « Apprendre mes droits » : fiches audio/texte sans récit personnel, lexique et écoute en groupe.
- **Exigences cahier :** `APP-01..04, ACC-05`
- **Capture propre :** `docs/maquettes_captures/089_Apprendre.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Violences conjugales 2 min` → `#Fiche` · `Harcèlement sexuel 2 min` → `#Fiche` · `Mariage forcé 3 min` → `#Fiche` · `Pension alimentaire 2 min` → `#Fiche` · `Héritage 3 min` → `#Fiche` · `Images intimes diffusées 2 min` → `#Fiche` · `Mots de tous les jours, mots de la loi` → `#Lexique` · `Écoute en groupe Pour une association ou une causerie` → `#Groupe`
- **Textes exacts :** 1308 | Quitter | Apprendre mes droits | Sans raconter votre situation. | Chercher un thème | Fiches | Violences conjugales | 2 min | Harcèlement sexuel | 2 min | Mariage forcé | 3 min | Pension alimentaire | 2 min | Héritage | 3 min | Images intimes diffusées | 2 min | Outils | Mots de tous les jours, mots de la loi | Écoute en groupe | Pour une association ou une causerie | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 090. `Fiche` — Fiche : violences conjugales [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Fiche thématique type (ex. Violences conjugales) : résumé audio 2 min, texte officiel, options et services.
- **Exigences cahier :** `APP-01, APP-02, DRO-04`
- **Capture propre :** `docs/maquettes_captures/090_Fiche.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [NUMÉRO], [Extrait...], [date], Texte à vérifier
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#Apprendre` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Voir les 5 options` → `#Options` · `Trouver un service Abidjan` → `#Aide`
- **Textes exacts :** 1308 | Quitter | Violences conjugales | Fiche | 2 min à écouter | En bref | Les violences dans le couple peuvent être punies. Elles peuvent toucher le corps, les paroles ou l'argent. Une protection pourrait être demandée. | Le texte | Loi n° 2021-894, article [NUMÉRO] | [Extrait officiel recopié mot pour mot par le code depuis la base signée] | Texte à vérifier | Version : [date] | Et ensuite ? | Voir les 5 options | Trouver un service | Abidjan | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[Extrait officiel recopié mot pour mot par le code depuis la base signée]`, `[NUMÉRO]`, `[date]`, `Texte à vérifier`

#### 091. `Lexique` — Lexique [P2]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Lexique bilingue courant -> juridique (« mots de tous les jours, mots de la loi »).
- **Exigences cahier :** `APP-04, BJ-26`
- **Capture propre :** `docs/maquettes_captures/091_Lexique.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Correspondances à relire par Aïcha
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#Apprendre` · `1308` → `#AvantAppel` · `Quitter` → `#Main`
- **Textes exacts :** 1308 | Quitter | Mots de tous les jours, mots de la loi | « Il me frappe » | Violences physiques | « Il prend mon argent » | Violences économiques | « On me force à me marier » | Mariage forcé | « Il ne donne rien pour les enfants » | Abandon de famille | « On m'a chassée de la maison » | Expulsion du domicile conjugal | Correspondances à relire par la référente juridique. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 092. `Groupe` — Écoute en groupe [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 14. Jeunes, Proche & Apprendre
- **Rôle :** Mode « Écoute en groupe » pour causeries/sensibilisations : lecture continue, gros caractères, micro coupé.
- **Exigences cahier :** `APP-03`
- **Capture propre :** `docs/maquettes_captures/092_Groupe.png` (fond maquette `#0F1A2E` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Fiche précédente` · `Lire la fiche` · `Fiche suivante`
- **Transitions `href` :** `Retour` → `#Apprendre` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Terminer la séance` → `#Apprendre`
- **Textes exacts :** 1308 | Quitter | Écoute en groupe | 1 / 15 | Violences conjugales | Les violences dans le couple peuvent être punies par la loi. | Micro coupé. Aucune voix n'est enregistrée. | Terminer la séance | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.


### Section : 9. Réglages, mentions et états d'erreur

#### 093. `Reglages` — Réglages [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Paramètres de l'appli (confidentialité, discrétion, langue, genre, packs, aide, à propos, tout effacer).
- **Exigences cahier :** `M-02, M-11, U-05, SEC-02, SEC-07, SEC-20, SEC-29`
- **Capture propre :** `docs/maquettes_captures/093_Reglages.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Adapter en feuille montante Venice L1 + L2
- **Éléments UI :** Boutons : `Toujours hors ligne` · `Texte seulement Aucun son envoyé` · `Secouer pour quitter`
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Mode en ligne Accord` → `#EnLigne` · `Apparence et codes Notes` → `#Discretion` · `Effacement auto 5 min` → `#Inactivite` · `Langue Français` → `#Langue` · `Genre des textes Féminin` → `#Genre` · `Packs hors ligne 1 sur 3` → `#TestAppareil` · `Utiliser l'appli en sécurité` → `#GuideSecurite` · `À propos` → `#APropos` · `Effacer toutes les données` → `#ConfirmerEffacement`
- **Textes exacts :** 1308 | Quitter | Réglages | Confidentialité | Toujours hors ligne | Texte seulement | Aucun son envoyé | Mode en ligne | Accord | Discrétion | Apparence et codes | Notes | Secouer pour quitter | Effacement auto | 5 min | Général | Langue | Français | Genre des textes | Féminin | Packs hors ligne | 1 sur 3 | Aide | Utiliser l'appli en sécurité | À propos | Effacer toutes les données | Récit, dossiers gardés et réglages. Aucun retour possible. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 094. `Genre` — Genre des textes [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Réglage du genre grammatical des textes affichés (Féminin par défaut, Masculin, Neutre).
- **Exigences cahier :** `U-05`
- **Capture propre :** `docs/maquettes_captures/094_Genre.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Féminin « Êtes-vous seule ? »` · `Masculin « Êtes-vous seul ? »` · `Neutre « Êtes-vous sans personne ? »`
- **Transitions `href` :** `Retour` → `#Reglages` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Valider` → `#Reglages`
- **Textes exacts :** 1308 | Quitter | Genre des textes | L'appli s'adresse à toute personne. Choisissez comment elle vous parle. | Féminin | « Êtes-vous seule ? » | Masculin | « Êtes-vous seul ? » | Neutre | « Êtes-vous sans personne ? » | L'annuaire indique aussi les services qui reçoivent les hommes et les garçons. | Valider | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 095. `ConfirmerEffacement` — Confirmer l'effacement [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Modale de confirmation d'effacement total (précise que le journal d'appels du téléphone n'est pas effacé).
- **Exigences cahier :** `SEC-29, SEC-59, §12.7`
- **Capture propre :** `docs/maquettes_captures/095_ConfirmerEffacement.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Boutons : `Toujours hors ligne` · `Texte seulement Aucun son envoyé` · `Secouer pour quitter`
- **Transitions `href` :** `Retour` → `#Reglages` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Mode en ligne Accord` → `#EnLigne` · `Apparence et codes Notes` → `#Discretion` · `Effacement auto 5 min` → `#Inactivite` · `Langue Français` → `#Langue` · `Genre des textes Féminin` → `#Genre` · `Packs hors ligne 1 sur 3` → `#TestAppareil` · `Utiliser l'appli en sécurité` → `#GuideSecurite` · `À propos` → `#APropos` · `Effacer toutes les données` → `#ConfirmerEffacement` · `Annuler` → `#Reglages` · `Tout effacer` → `#Efface` · `Annuler` → `#Reglages`
- **Textes exacts :** 1308 | Quitter | Réglages | Confidentialité | Toujours hors ligne | Texte seulement | Aucun son envoyé | Mode en ligne | Accord | Discrétion | Apparence et codes | Notes | Secouer pour quitter | Effacement auto | 5 min | Général | Langue | Français | Genre des textes | Féminin | Packs hors ligne | 1 sur 3 | Aide | Utiliser l'appli en sécurité | À propos | Effacer toutes les données | Récit, dossiers gardés et réglages. Aucun retour possible. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives. | Effacer toutes les données ? | Aucun retour possible. | Le récit en cours | Les dossiers gardés 7 jours | Les réglages et les packs | Le journal d'appels du téléphone n'est pas effacé par l'appli. | Tout effacer | Annuler | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 096. `APropos` — À propos [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Informations de version, variante (hackathon/pilote), date de base juridique et liens légaux.
- **Exigences cahier :** `SEC-45, LEG-03..05, TEC-13, TEC-21`
- **Capture propre :** `docs/maquettes_captures/096_APropos.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [V], [DATE]
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Reglages` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Mentions légales` → `#MentionsLegales` · `Conditions d'utilisation` → `#Conditions` · `Confidentialité` → `#Confidentialite` · `Licences` → `#Licences`
- **Textes exacts :** 1308 | Quitter | Mon juriste | Information et orientation juridique | Version [V], variante hackathon | Informations | Mentions légales | Conditions d'utilisation | Confidentialité | Licences | Projet présenté au hackathon Tech4Her 2026. Base juridique à jour au [DATE]. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DATE]`, `[V]`

#### 097. `MentionsLegales` — Mentions légales [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Mentions légales obligatoires (éditeur, publication, hébergeur/pays, contact).
- **Exigences cahier :** `LEG-03, GOV-01, TEC-11`
- **Capture propre :** `docs/maquettes_captures/097_MentionsLegales.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Placeholders [NOM], [NOM ET PAYS], [ADRESSE DE CONTACT]
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#APropos` · `1308` → `#AvantAppel` · `Quitter` → `#Main`
- **Textes exacts :** 1308 | Quitter | Mentions légales | Éditeur | L'équipe du projet, 3 membres | Directeur de la publication | [NOM] | Hébergeur | [NOM ET PAYS] | Contact | [ADRESSE DE CONTACT] | Prototype présenté au hackathon Tech4Her 2026. Non validé par le MFFE. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[ADRESSE DE CONTACT]`, `[NOM ET PAYS]`, `[NOM]`

#### 098. `Conditions` — Conditions d'utilisation [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Conditions d'utilisation courtes en texte et audio (information générale, limites, droit ivoirien).
- **Exigences cahier :** `INS-08, LEG-01, LEG-04`
- **Capture propre :** `docs/maquettes_captures/098_Conditions.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Contient [DATE]
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#APropos` · `1308` → `#AvantAppel` · `Quitter` → `#Main`
- **Textes exacts :** 1308 | Quitter | Conditions d'utilisation | Mis à jour le [DATE] | 1 min à écouter | Les numéros d'urgence restent accessibles sans accepter ces conditions. | Ce qu'est l'appli | Une information juridique et une orientation. Ce n'est pas une consultation. | Pas de garantie | Le résultat d'une démarche n'est jamais promis. | Limites | Un téléphone espionné ou une erreur de reconnaissance vocale peuvent fausser l'usage. | Votre choix | Vous décidez de ce que vous transmettez. | Droit applicable | Droit ivoirien. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DATE]`

#### 099. `Confidentialite` — Confidentialité [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Politique de confidentialité transparente par niveau (zéro compte, zéro traceur, pseudonymisation, droits).
- **Exigences cahier :** `INS-08, LEG-05, LEG-08, SEC-51`
- **Capture propre :** `docs/maquettes_captures/099_Confidentialite.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Placeholders [DATE], [FOURNISSEUR, PAYS], [RESPONSABLE DE TRAITEMENT]
- **Éléments UI :** Boutons : `Écouter cette page`
- **Transitions `href` :** `Retour` → `#APropos` · `1308` → `#AvantAppel` · `Quitter` → `#Main`
- **Textes exacts :** 1308 | Quitter | Confidentialité | Mis à jour le [DATE] | 1 min à écouter | Sans compte | Sans traceur | Sans pub | Sur votre téléphone | Le récit et le dossier sont effacés par défaut. | En ligne, si vous l'acceptez | Le texte est masqué deux fois, puis envoyé à [FOURNISSEUR, PAYS]. | Vos droits | Lire, corriger et effacer, directement sur l'appareil. | Contact | [RESPONSABLE DE TRAITEMENT] | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DATE]`, `[FOURNISSEUR, PAYS]`, `[RESPONSABLE DE TRAITEMENT]`

#### 100. `Licences` — Licences [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Attributions des bibliothèques, voix, jeux de données et copie des conditions Gemma / Notice.
- **Exigences cahier :** `TEC-13, LEG-13, LIV-04`
- **Capture propre :** `docs/maquettes_captures/100_Licences.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Placeholders [LICENCE], [LISTE COMPLÈTE]
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#APropos` · `1308` → `#AvantAppel` · `Quitter` → `#Main`
- **Textes exacts :** 1308 | Quitter | Licences | Modèles et voix | Whisper | [LICENCE] | Qwen | [LICENCE] | Piper | [LICENCE] | omniASR | [LICENCE] | Données | Koumankan | CC-BY-SA-4.0 | Common Voice baoulé | CC0 | Recherche et bibliothèques | EmbeddingGemma | Conditions Gemma | Bibliothèques | [LISTE COMPLÈTE] | Le fichier Notice complet est inclus dans l'appli. | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[LICENCE]`, `[LISTE COMPLÈTE]`

#### 101. `ErreurMicro` — Micro refusé [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Écran dédié si permission micro refusée : permet d'écrire, choisir une image ou autoriser.
- **Exigences cahier :** `INS-06, TEC-14, UX-07`
- **Capture propre :** `docs/maquettes_captures/101_ErreurMicro.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Écrire mon récit` → `#Clavier` · `Choisir une image` → `#Situations`
- **Textes exacts :** 1308 | Quitter | Le micro n'est pas autorisé | Vous pouvez écrire votre récit ou toucher une image. | Écrire mon récit | Choisir une image | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 102. `ErreurReseau` — Connexion coupée [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Écran dédié si connexion coupée : bascule hors ligne sans perdre ce qui a été saisi.
- **Exigences cahier :** `M-05, TEC-09, TEC-14, UX-07`
- **Capture propre :** `docs/maquettes_captures/102_ErreurReseau.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Continuer hors ligne` → `#Droits` · `Réessayer` → `#Analyse`
- **Textes exacts :** 1308 | Quitter | Connexion coupée | Votre récit est gardé pour cette session. L'appli continue hors ligne, en version simple. | Continuer hors ligne | Réessayer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 103. `ErreurAucunTexte` — Aucun texte fiable [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Repli honnête si aucun texte fiable n'est trouvé : zéro invention, orientation vers aide juridique.
- **Exigences cahier :** `DRO-07, REF-03, IA-10, UX-07`
- **Capture propre :** `docs/maquettes_captures/103_ErreurAucunTexte.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Trouver une aide juridique` → `#Aide` · `Raconter autrement` → `#Clavier`
- **Textes exacts :** 1308 | Quitter | Aucun texte fiable trouvé | Je préfère ne rien inventer. Une personne qualifiée pourrait vous aider. | Trouver une aide juridique | Raconter autrement | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 104. `ErreurLangue` — Langue non reconnue [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Repli en cas de langue ou parole non comprise : choix par images ou nouvel essai vocal.
- **Exigences cahier :** `ECO-06, LNG-08, UX-07`
- **Capture propre :** `docs/maquettes_captures/104_ErreurLangue.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Choisir une image` → `#Situations` · `Parler à nouveau` → `#Ecoute`
- **Textes exacts :** 1308 | Quitter | Je n'ai pas bien compris | Touchez une image, ou parlez à nouveau plus près du téléphone. | Choisir une image | Parler à nouveau | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 105. `ErreurMemoire` — Mémoire pleine [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Alerte stockage insuffisant (<200 Mo) : désactive « Garder 7 jours » et téléchargements sans bloquer le reste.
- **Exigences cahier :** `SOB-07, TEC-14, UX-07`
- **Capture propre :** `docs/maquettes_captures/105_ErreurMemoire.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Continuer` → `#Accueil` · `Libérer de la place` → `#TestAppareil`
- **Textes exacts :** 1308 | Quitter | Le téléphone manque de place | Garder un dossier et télécharger sont désactivés. Le reste fonctionne. | Continuer | Libérer de la place | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 106. `HorsCI` — Faits hors de Côte d'Ivoire [P1]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Avis si faits hors Côte d'Ivoire : aucune qualification CI, orientation 1308 et services consulaires.
- **Exigences cahier :** `DRO-09, QUA-01`
- **Capture propre :** `docs/maquettes_captures/106_HorsCI.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#Accueil` · `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Voir les services` → `#Aide` · `Revenir à mon récit` → `#Verifier`
- **Textes exacts :** 1308 | Quitter | Le droit ivoirien pourrait ne pas s'appliquer | Le 1308 ou les services consulaires peuvent vous orienter. | Voir les services | Revenir à mon récit | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 107. `Inactivite` — Session bientôt effacée [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Avertissement silencieux à 4 min 30 (compte à rebours 30 s) avant effacement automatique de session.
- **Exigences cahier :** `SEC-07, FIN-02`
- **Capture propre :** `docs/maquettes_captures/107_Inactivite.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Conformité / Notes :** Aucun son joué
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Je suis là` → `#Accueil`
- **Textes exacts :** 1308 | Quitter | 30 | secondes | Toujours là ? | Sans réponse, la session s'efface. Aucun son ne sera joué. | Je suis là | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.

#### 108. `Pause` — Pause [P0]
- **Périmètre :** Dans le périmètre Flutter (Usager)
- **Archétype :** 15. Réglages, Mentions & Erreurs
- **Rôle :** Verrouillage volontaire pendant la session (10 min max, suspend le délai d'inactivité) avec code 4 chiffres.
- **Exigences cahier :** `QUE-07, SEC-06, SEC-07`
- **Capture propre :** `docs/maquettes_captures/108_Pause.png` (fond maquette `#F2F4F7` ; barre haute : `1308`=Oui, `116`=Non, `Quitter`=Oui)
- **Éléments UI :** Champs : `<input type="password" placeholder="• • • •">`
- **Transitions `href` :** `1308` → `#AvantAppel` · `Quitter` → `#Main` · `Reprendre` → `#Question1`
- **Textes exacts :** 1308 | Quitter | Session en pause | Entrez votre code de session pour reprendre. Verrouillage 10 minutes au plus. | Reprendre | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.


### Section : 10. Mode professionnel Android

#### 109. `ProEnrolement` — Enrôlement [OOB]
- **Périmètre :** **HORS PÉRIMÈTRE (`ORIGINAL_REQUEST.md` §3.3)**
- **Archétype :** OOB — Mode professionnel Android
- **Rôle :** Activation du mode pro Android par QR d'enrôlement signé (hors périmètre §3.3).
- **Exigences cahier :** `PRF-16`
- **Capture propre :** `docs/maquettes_captures/109_ProEnrolement.png` (fond maquette `#EEF1F6` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Hors périmètre §3.3
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#ProConnexion` · `Se déconnecter` → `#ProConnexion` · `Simuler le scan` → `#ProConnexion`
- **Textes exacts :** Se déconnecter | Espace professionnel | · | Première activation | Enrôler ce téléphone | Placez le QR dans le cadre | QR attendu | Signé par l'administrateur | Verrouillage d'écran | Obligatoire | Durée de validité du QR | [DURÉE] | Simuler le scan | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[DURÉE]`

#### 110. `ProConnexion` — Mode professionnel [OOB]
- **Périmètre :** **HORS PÉRIMÈTRE (`ORIGINAL_REQUEST.md` §3.3)**
- **Archétype :** OOB — Mode professionnel Android
- **Rôle :** Connexion nominative avec second facteur TOTP (hors périmètre §3.3).
- **Exigences cahier :** `PRF-01, PRF-13`
- **Capture propre :** `docs/maquettes_captures/110_ProConnexion.png` (fond maquette `#EEF1F6` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Hors périmètre §3.3
- **Éléments UI :** Champs : `<input type="text" placeholder="prenom.nom (fictif)">`, `<input type="tel" placeholder="6 chiffres">`
- **Transitions `href` :** `Se déconnecter` → `#ProConnexion` · `Se connecter (simulé)` → `#ProAccueil` · `Activer avec un QR d'enrôlement` → `#ProEnrolement`
- **Textes exacts :** Se déconnecter | Espace professionnel | · | Compte de test nominatif | Connexion | Identifiant nominatif | Code de l'appli d'authentification | Second facteur | Appli TOTP ou clé, jamais SMS | Session | Fermée après 15 min d'inactivité | Activation | QR d'enrôlement signé | Se connecter (simulé) | Activer avec un QR d'enrôlement | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `simulé`

#### 111. `ProAccueil` — Recevoir un dossier [OOB]
- **Périmètre :** **HORS PÉRIMÈTRE (`ORIGINAL_REQUEST.md` §3.3)**
- **Archétype :** OOB — Mode professionnel Android
- **Rôle :** Accueil pro : QR d'accueil, dossiers reçus et aide à la qualification (hors périmètre §3.3).
- **Exigences cahier :** `PRF-03, PRF-08, PRF-09`
- **Capture propre :** `docs/maquettes_captures/111_ProAccueil.png` (fond maquette `#EEF1F6` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Hors périmètre §3.3
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#ProConnexion` · `Se déconnecter` → `#ProConnexion` · `Dossier 0001 Reçu à 10:42 À valider` → `#ProDossier` · `Dossier 0000 Reçu à 09:15 Signé` → `#ProDossier` · `Aide à la qualification Résumé sans nom, pour l'écoutante` → `#ProQualification` · `Scanner un dossier (simulé)` → `#ProDossier`
- **Textes exacts :** Se déconnecter | Espace professionnel | · | Juriste, structure fictive | Recevoir un dossier | Session : 14 min restantes | Hors ligne | QR d'accueil | À montrer à la personne présente. Elle scanne, puis vous scannez son dossier. | Reçus aujourd'hui | Dossier 0001 | Reçu à 10:42 | À valider | Dossier 0000 | Reçu à 09:15 | Signé | Outils | Aide à la qualification | Résumé sans nom, pour l'écoutante | Aucune recherche globale. Vous voyez seulement ce que vous avez reçu. | Scanner un dossier (simulé) | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `simulé`, `À valider`

#### 112. `ProQualification` — Aide à la qualification [OOB]
- **Périmètre :** **HORS PÉRIMÈTRE (`ORIGINAL_REQUEST.md` §3.3)**
- **Archétype :** OOB — Mode professionnel Android
- **Rôle :** Aide à la qualification pour écoutante du 1308 (hors périmètre §3.3).
- **Exigences cahier :** `PRF-08`
- **Capture propre :** `docs/maquettes_captures/112_ProQualification.png` (fond maquette `#EEF1F6` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Hors périmètre §3.3
- **Éléments UI :** Champs : `<textarea type="textarea" placeholder="">`
- **Transitions `href` :** `Retour` → `#ProAccueil` · `Se déconnecter` → `#ProConnexion` · `Valider les pistes` → `#ProDossier`
- **Textes exacts :** Se déconnecter | Espace professionnel | · | Écoutante | Aide à la qualification | Résumé sans nom | Femme, violences répétées du conjoint, enfants au domicile. | Le résumé est traité comme une donnée et masqué avant analyse. | Pistes proposées | Violences physiques au sein du couple | Texte, services, options | Correspond | Violences psychologiques | Préciser la fréquence | À vérifier | Enfants exposés | Orientation possible vers le 116 | À vérifier | Valider les pistes | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `À vérifier`

#### 113. `ProDossier` — Valider les pistes [OOB]
- **Périmètre :** **HORS PÉRIMÈTRE (`ORIGINAL_REQUEST.md` §3.3)**
- **Archétype :** OOB — Mode professionnel Android
- **Rôle :** Validation/correction/rejet des pistes d'un dossier reçu (hors périmètre §3.3).
- **Exigences cahier :** `PRF-04, PRF-06`
- **Capture propre :** `docs/maquettes_captures/113_ProDossier.png` (fond maquette `#EEF1F6` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Hors périmètre §3.3
- **Éléments UI :** Boutons : `Validée` · `Corrigée` · `Rejetée` · `Validée` · `Corrigée` · `Rejetée`
- **Transitions `href` :** `Retour` → `#ProAccueil` · `Se déconnecter` → `#ProConnexion` · `Signer la validation` → `#ProSigne`
- **Textes exacts :** Se déconnecter | Espace professionnel | · | Validation des pistes | Dossier 0001 | Reçu | Aujourd'hui, 10:42 | Signature et empreinte | Vérifiées | Faits déclarés | [PERSONNE 1] déclare des violences répétées. Enfants concernés. | Pistes à valider | Violences physiques | Correspond | Validée | Corrigée | Rejetée | Violences économiques | À vérifier | Validée | Corrigée | Rejetée | Corriger demande un texte. Rejeter demande un motif. La base n'est jamais modifiée. | Signer la validation | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[PERSONNE 1]`, `À vérifier`, `à valider`

#### 114. `ProSigne` — QR de statut [OOB]
- **Périmètre :** **HORS PÉRIMÈTRE (`ORIGINAL_REQUEST.md` §3.3)**
- **Archétype :** OOB — Mode professionnel Android
- **Rôle :** Affichage du QR de statut signé pour l'usagère (hors périmètre §3.3).
- **Exigences cahier :** `PRF-05, FIN-03`
- **Capture propre :** `docs/maquettes_captures/114_ProSigne.png` (fond maquette `#EEF1F6` ; barre haute : `1308`=Non, `116`=Non, `Quitter`=Non)
- **Conformité / Notes :** Hors périmètre §3.3
- **Éléments UI :** Contenu statique / liens de navigation
- **Transitions `href` :** `Retour` → `#ProDossier` · `Se déconnecter` → `#ProConnexion` · `Terminer` → `#ProAccueil`
- **Textes exacts :** Se déconnecter | Espace professionnel | · | Dossier 0001 | Validation signée | Montrez ce QR à la personne | Codes de statut seulement, aucun texte libre. | Contenu signé | Violences physiques | Validée | Violences économiques | Preuves à préciser | Corrigée | Signé | Aujourd'hui, 10:51 | Clé professionnelle | [EMPREINTE] | Terminer | FICTIF | Prototype non officiel, non validé par le MFFE. Données fictives.
- **Marqueurs à valider (`A_VALIDER_JURIDIQUE.md`) :** `[EMPREINTE]`
