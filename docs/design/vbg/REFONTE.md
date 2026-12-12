# Refonte « Mon juriste » — plan de simplification

Branche : `refonte/ui-urgence` · Démarrée le 2026-11-28 · Statut : **plan validé, en cours**

## Principe

Une personne en danger doit pouvoir, en moins de 3 gestes : parler à l'assistant, appeler à l'aide, ou faire disparaître l'application.
Tout ce qui ne sert pas l'une des trois fonctionnalités du dossier Tech4Her (analyse, rapport, bouclier) sort du parcours principal.

Règles de conception :

- Un écran = une action principale, un seul gros bouton.
- Les détails s'ouvrent en feuille (bottom sheet), pas en nouvelle page.
- Les erreurs et alertes appareil s'affichent dans la page (bandeau, message), jamais en page dédiée.
- Cibles tactiles d'au moins 56 dp pour les actions principales, texte court.
- Le thème suit le téléphone par défaut (Réglages › Général › Affichage : Automatique / Clair / Sombre). Clair : vidéo `Wall.mp4` de Justice AI recadrée en portrait (`day_water.mp4`), voile crème. Sombre : l'eau de nuit actuelle.
- Les garanties de sécurité du dossier restent toutes : Quitter, leurre, code secret, code de contrainte, aucun compte, masquage des données avant l'IA.

## De 107 écrans à environ 20

| Zone | Écrans actuels | Après refonte |
|---|---|---|
| **Entrée discrète** | Leurre, LeurreCalc, Code, PinErreur, LeurreVide | Leurre (Notes ou Calculatrice) → Code (l'erreur s'affiche dans la page) → LeurreVide (code de contrainte). **3 écrans** |
| **Premier lancement** | Langue, Accueil1-3, Discretion, Apparence, GuideSecurite, CreerCode, Profil, Telechargement | 3 étapes : Langue → Apparence + code secret → Consignes de sécurité (une page). **3 écrans** |
| **Vérifications appareil** | TracesInstallation, TestAppareil, Surveillance, LecteurEcran, Risque, BatterieFaible | Bandeaux discrets dans l'Accueil et les Réglages. **0 écran** |
| **Accueil** | Accueil, Menu | Un seul écran : « Parler » / « Écrire », bouton Urgence, bouton Quitter toujours visible. Le menu devient une feuille. **1 écran** |
| **Analyse (fonction 1)** | Conversation, Reponse, Situations, EnLigne, Ecoute, Reformulation, Clavier, Verifier, Soutien, Question1-6, UnionInfo, QuestionLien, QuestionAge | Une seule conversation : la voix, le clavier, la reformulation et les questions s'affichent dans le fil, avec des réponses en boutons. **1 écran** |
| **Résultat** | Analyse, PlusieursSituations, Droits, Article, BaseAncienne, Options, OptionDetail, OptionPlainte, OptionCivile, OptionAccompagnement, OptionInfo, Demarches, Preuves, PlanSecurite | Une page Résultat en sections (Vos droits · Vos options · Prochaines étapes). Article et option détaillée en feuille. **1 écran** |
| **Aide** | Aide, Region, Service | Annuaire : une page avec filtre région, fiche service en feuille. **1 écran** |
| **Rapport (fonction 2)** | Masquage, Rapport, Brouillon, Garde, CreerCode, OuvrirDossier, AucunDossier, Fin, Efface | Relire le rapport → Enregistrer (avec code) ou effacer. Le masquage est une étape de la relecture. **2 écrans** |
| **Partage** | Scanner, QRInconnu, Confirmer, QRDossier, PDFProtege, StatutRecu | Partager (QR ou PDF protégé) + Scanner. **2 écrans** |
| **Urgences** | Urgences, Danger, Suicide, Medical, Enfant, Colere, AvantAppel, Refus | Une page de gros boutons d'appel. Les situations particulières en filtres, la confirmation d'appel en feuille. **1 écran** |
| **Proche** | Proche, AiderSansDanger | Un choix « pour moi / pour un proche » au début de la conversation. **0 écran** |
| **Jeunes** | JeunesAge, JeunesPetit, Jeunes, JeunesRecit, JeunesRapport | Le dossier cible les adultes : **à décider** (retirer, ou garder un seul écran d'orientation 116). |
| **Apprendre** | Apprendre, Fiche, Lexique, Groupe | Hors des 3 fonctionnalités : une page secondaire depuis le menu. **1 écran** |
| **Réglages** | Reglages, Genre, ConfirmerEffacement, Pause, Inactivite | Réglages en une page. Confirmations en boîte de dialogue. **1 écran** |
| **Légal** | APropos, MentionsLegales, Conditions, Confidentialite, Licences | Une page « À propos » en sections repliables. **1 écran** |
| **Erreurs** | ErreurMicro, ErreurReseau, ErreurAucunTexte, ErreurLangue, ErreurMemoire, HorsCI | Messages dans la page concernée. **0 écran** |

## Gestes du bouclier

| Geste | Action | Source |
|---|---|---|
| Bouton **Quitter** (toujours visible) | Ferme l'app, l'enlève des récentes, efface la session non enregistrée | Dossier Tech4Her |
| **Trois secousses fortes** | Même chose que Quitter | Dossier Tech4Her (à garder : c'est un engagement écrit) |
| **Retourner le téléphone** (écran contre la table ou la main) | Bascule tout de suite sur le leurre. Le code secret ramène à la même page. | Nouveau, inspiré de « retourner pour couper le son » de Samsung |
| **Volume bas × 3** | Même chose que Quitter | Déjà émis par Android, désormais écouté |

Les deux gestes sont lus en natif (`MotionGestureDetector` dans `MainActivity.kt`, accéléromètre), sans nouvelle dépendance, uniquement quand l'app est au premier plan.

## Ordre de travail proposé

1. ✅ Thème clair (eau de jour) + sombre (eau de nuit), suit le téléphone.
2. ✅ Gestes natifs : retourner pour masquer (actif par défaut), trois secousses pour quitter (option), triple volume bas pour quitter.
3. Entrée discrète + premier lancement.
4. Accueil + conversation unifiée.
5. Résultat, rapport, partage.
6. Urgences, annuaire, réglages, à propos.
7. Nettoyage du routeur, des tests et des captures.
