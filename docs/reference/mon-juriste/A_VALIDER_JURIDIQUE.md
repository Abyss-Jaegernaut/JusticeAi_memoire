# Éléments à valider sur les plans juridique, médical et réglementaire (`A_VALIDER_JURIDIQUE.md`)

**Statut du document :** Inventaire exhaustif issu du `Cahier des charges · Mon juriste (Défi 5 Tech4Her 2026) · V2` (`docs/cahier_des_charges.pdf`), des `Termes de référence` (`docs/tdr.pdf`) et des 114 écrans de la maquette (`docs/maquettes.html`, dont la liste de contrôle de la section 0).

**Règle absolue (Principes 2.2, `DRO-04`, `DEM-03`, `QUA-08`, `QUA-11`, `QUA-12`, prompt §1) :**
Aucune règle de droit, aucun numéro d'article, aucun extrait officiel, aucun délai, aucune peine, aucun numéro d'urgence, aucune gratuité, aucune adresse de service et aucune traduction en langue locale ne doit être inventée ou présentée comme validée tant que la vérification correspondante n'a pas été effectuée et signée.

---

## 1. Intervenants de validation requis

| Code cahier | Rôle | Périmètre de validation |
|---|---|---|
| `QUA-08` / §0.4 | **Référente juridique** (OUATTARA Lagnon Aïcha, étudiante en droit UFHB ; ne se présente pas comme juriste diplômée) | Relecture de tous les textes de l'interface, fiches « En clair », lexique, règles de délais (`BJ-24`), comparaisons au Journal officiel (`DRO-04`, `BJ-12`), règles mineurs (`JEU-08`), numéros/gratuité (`ACC-02`). |
| `QUA-12` / §0.4 | **Juriste diplômé extérieur** (avocat, enseignant de droit ou juriste de clinique juridique) | Relecture avant le 2 décembre 2026 : fiches « En clair », modèle de requête d'ordonnance de protection (`BRO-01`), règles de délais, cadrage `LEG-01` (information vs consultation). Cosignature systématique en pilote `[Lot 2]`. |
| `QUA-11` / §0.4 | **Professionnelle de santé extérieure** (médecin, sage-femme ou psychologue) | Relecture et signature des cartes `Suicide` (`URG-05`), `Medical` (`URG-06`), `Colere` (`URG-07`), de la fiche certificat médical, du lexique d'idées suicidaires, et de la situation `BJ-28` (« Mineure enceinte »). |
| `LEG-11` / `QUA-13` | **Autorités & gouvernance pilote** (`[Lot 2]` avant toute ouverture au public) | Déclaration/autorisation ARTCI, désignation du responsable de traitement (convention MFFE/structure `LEG-07`), avis Ordre des avocats / Ministère de la Justice (`LEG-01`), accord d'un comité d'éthique (`QUA-13`). |

---

## 2. Liste de contrôle explicite de la Section 0 de `docs/maquettes.html`

La section 0 de `docs/maquettes.html` (« À faire valider par Aïcha (référente juridique) avant le développement du front ») liste 7 points bloquants :
1. **Chaque texte juridique affiché** : fiches « En clair », réponse de l'assistant, options, démarches, explication de l'union, lexique — toujours au conditionnel, sans verdict, sans conseil de porter plainte ou non.
2. **Références juridiques** : loi n° 2021-894 et ses articles 4 et 5, numéros d'articles `[NUMÉRO]`, extraits officiels, badge `Texte à vérifier` tant que la comparaison au Journal officiel n'est pas faite.
3. **Cinq options (`OPT-01`..`OPT-04`)** : textes de longueur égale (écart <= 20 %), ordre fixe, aucune mise en avant.
4. **Questions (`QUE-01`..`QUE-09`)** : formulation sans jugement, liste « Qui a fait cela ? » (`QuestionLien`), formes d'union (`Question4` / `UnionInfo`), seuils d'ITT (`Question5`), et **question manquante dans la maquette sur l'âge de la victime au moment des faits (`QUE-02`)**.
5. **Mineures et requête** : règles pour les mineures (Espace jeunes, obligation de signalement `LEG-06` / `JEU-08`) et modèle de requête (`Brouillon` / `BRO-01` relu par un juriste diplômé).
6. **Numéros d'urgence et santé** : numéros d'urgence, gratuité, horaires, et numéros `[À VALIDER]` avec la professionnelle de santé (`QUA-11`).
7. **Phrases ajoutées en maquettage** : cartes d'urgence, messages d'erreur, bulles de conversation de l'assistant.

---

## 3. Numéros d'urgence, gratuité et protocoles de santé (`ACC-02`, `URG-05`..`URG-08`, `QUA-11`)

| Élément / Marqueur | Écrans concernés | Exigence | Validation requise & repli obligatoire |
|---|---|---|---|
| **`116` — `gratuité à vérifier` / `Gratuité à vérifier`** | Bandeau urgence (`ACC-02`), `Urgences`, `Enfant`, `Jeunes`, `Aide` | `ACC-02`, `URG-07`, `JEU-02` | Ne jamais afficher « gratuit » pour le `116` tant que la gratuité effective multi-opérateurs n'est pas vérifiée avant publication. Conserver `gratuité à vérifier`. |
| **`1308`, `110`, `111`, `170`, `185` (SAMU), `180` (Pompiers)** | `Accueil`, `Urgences`, `Danger`, `Suicide`, `Medical`, `Enfant`, `Colere`, `Jeunes*`, `Aide` | `ACC-02`, `AID-02` | Revérifier les numéros, horaires (24h/24 ou non) et gratuité avant chaque version. |
| **Contacts écrits (SMS / WhatsApp) pour personnes sourdes/malentendantes** | Cartes d'urgence, `Service` | `ACS-13`, `AID-09` | Existence et numéros SMS/WhatsApp officiels des services d'urgence et structures à vérifier ; sinon afficher « Montrez cet écran à quelqu'un qui peut appeler pour vous » (présent sur `Danger`, `Suicide`, `Medical`, `Enfant`, `Colere`). |
| **`[NUMÉRO À VALIDER par la professionnelle de santé]`** | `Suicide` (Écoute psychologique d'urgence), `Colere` (Soutien psychologique) | `URG-05`, `URG-07`, `QUA-11` | **Ne jamais inventer de numéro.** Valider le service officiel d'écoute psychologique / psychiatrie d'urgence en Côte d'Ivoire avec la professionnelle de santé. |
| **Délai 72 h PEP VIH, contraception d'urgence et texte exact (`URG-06`)** | `Medical`, fiche certificat médical, `BJ-28` | `URG-06`, `QUA-11` | La maquette `Medical` affiche actuellement la version minimale (« Allez vite dans un centre de santé. Ou appelez de l'aide maintenant. »). **Sans signature `QUA-11`**, le texte sur les 72 h (VIH / contraception) ne doit PAS être activé ; seule la version minimale est autorisée. |
| **Situation `BJ-28` (« Mineure enceinte »)** | `Jeunes` (carte `Grossesse`), `Droits` / `Fiche` | `BJ-28`, `QUA-11` | Doit être relue par la référente juridique ET la professionnelle de santé (relations sexuelles avec mineure selon l'âge, interruption médicale de grossesse en cas de viol/inceste — loi récente de 2024 à vérifier au JO). Sinon bascule en `[Lot 2]`. |
| **Lexique d'urgence / idées suicidaires (FR, Nouchi, Dioula, Baoulé)** | Moteur de détection (`URG-03`, `URG-05`) | `URG-03`, `URG-05`, `QUA-01` | Formulations à faire relire par la référente et une professionnelle de santé mentale. |

---

## 4. Textes de loi, citations et conformité au Journal officiel (`DRO-04`, `BJ-*`, `OPT-01`)

| Élément / Marqueur | Écrans concernés | Exigence | Validation requise & repli obligatoire |
|---|---|---|---|
| **`[NUMÉRO]`** (numéros d'articles) | `Reponse`, `Droits`, `Article`, `Fiche` | `DRO-04`, `IA-12`, `BJ-12` | Remplir uniquement depuis la base juridique SQLite signée et comparée au Journal officiel. Zéro numéro généré ou mémorisé par l'IA. |
| **`[Extrait officiel recopié mot pour mot depuis la base]`** et **`[Extrait officiel recopié mot pour mot par le code depuis la base signée]`** | `Article`, `Fiche` | `DRO-04`, `BJ-12`, `BJ-30` | Copie au caractère près par le code depuis un texte officiel du Journal officiel ou d'un site public autorisant la reprise (jamais d'éditeur privé sans accord, `LEG-13`). |
| **`[Explication à rédiger et faire relire par la référente juridique]`** | `Article` | `DRO-01`, `BJ-18`, `QUA-08` | Rédiger en français simple (<= 15 mots/phrase si « En clair »), au conditionnel, relu par la référente. |
| **Badge `Texte à vérifier` / `À vérifier` / `texte à vérifier`** | `Droits`, `Article`, `BaseAncienne`, `OptionDetail`, `Brouillon`, `Rapport`, `Fiche`, `Masquage` | `DRO-04` | Le badge `Texte conforme au Journal officiel` ne peut être affiché **que** si `BJ-12` contient la date, la référence JO et le nom de la référente ayant comparé l'article. Sinon afficher obligatoirement `Texte à vérifier`. |
| **`[date]` / `[DATE]`** (date de version de texte / date de mise à jour de base) | `Menu`, `Droits`, `Article`, `Service`, `Rapport`, `StatutRecu`, `Urgences`, `Fiche`, `APropos`, `Conditions`, `Confidentialite` | `DRO-04`, `DRO-08`, `ADM-11` | Alimenter par la date réelle de version/publication signée ; au-delà de 6 mois déclencher `BaseAncienne`, au-delà de 18 mois retirer les badges JO (`ADM-11`). |
| **Loi n° 2021-894 du 21 décembre 2021, art. 4 & 5** (« sans plainte pénale préalable ni certificat médical », « statuerait dans les 24 h ») | `OptionDetail`, `OptionPlainte`, `OptionCivile`, `Demarches`, `Article` | `OPT-01`, Annexe B | Maintenu en V2 mais explicitement marqué **« à vérifier au Journal officiel par la référente »** (`OptionDetail` et `Demarches` affichent `Texte à vérifier` / `à vérifier`). |
| **Points spécifiques du corpus `BJ-01`..`BJ-10` à vérifier au JO** | Base juridique (`BJ-*`), `Droits`, `Article` | §10.1 (p. 36–37), `BJ-07`, `BJ-08`, `BJ-10`, `BJ-28` | 1) Loi de 2024 sur l'interruption médicale de grossesse ; 2) Prescription pour infractions sur mineurs ; 3) **Réforme pénale de septembre 2026** ; 4) Articles abrogés ou modifiés ; 5) Référence exacte de la **loi de 2016 sur la traite** (`BJ-07`) ; 6) Déclaration de naissance / jugement supplétif / procédure MFFE de protection de l'enfant (`BJ-08`) ; 7) Texte réglementant la consultation juridique (`LEG-01`) ; 8) Articles de la loi n° 2013-450 sur le transfert de données hors CI (`SEC-35`) ; 9) Protection des personnes étrangères sur le territoire (`AID-10`). |

---

## 5. Questionnaire, seuils et écarts maquette ↔ cahier (`QUE-*`, `U-*`)

| Élément / Écart observé | Écrans concernés | Exigence | Validation requise & correction front |
|---|---|---|---|
| **Écart maquette `QuestionAge` vs `QUE-02` (Signalé en Section 0 de la maquette)** | `QuestionAge` | `U-02` & `QUE-02` | Dans la maquette, `QuestionAge` demande uniquement `As-tu moins de 18 ans ?` (`Oui` / `Non` / `Je préfère ne pas répondre`, ce qui correspond à `U-02`). La question sur **l'âge de la victime au moment des faits** (`moins de 15 ans`, `15 à 17 ans`, `adulte`, exigée par `QUE-02` pour la qualification pénale/prescription) manque dans la maquette et doit être validée avec Aïcha puis ajoutée au parcours de questions. |
| **Seuils d'ITT (`< 8 jours`, `8 à 20 jours`, `> 20 jours`) + discordance de libellé** | `Question5` | `QUE-02` | 1) Les seuils d'ITT (`< 8 j`, `8–20 j`, `> 20 j`) sont explicitement marqués **« seuils à vérifier au Journal officiel par la référente »** (`QUE-02`). 2) **Discordance détectée :** le cahier (`QUE-02`) écrit « incapacité **temporaire** de travail (ITT) », tandis que la maquette (`Question5`) écrit « incapacité **totale** de travail ». Aïcha doit trancher le terme exact selon le Code pénal/CPP ivoirien. |
| **`[Texte rédigé et relu par la référente juridique]`** (« Ce que la loi reconnaît » / « Ce qu'elle ne reconnaît pas ») | `UnionInfo` | `QUE-09`, `BJ-27` | Rédaction non jugeante sur mariage coutumier, mariage religieux, union libre ; mention obligatoire « Points incertains : à vérifier par un professionnel. ». |
| **Situations complémentaires `BJ-27`** (union non enregistrée, polygamie de fait, dot/restitution, lévirat/sororat, veuvage/spoliation) | `UnionInfo`, `Droits` | `BJ-27` | Relecture complète par la référente + mention « à vérifier par un professionnel » ; tout point non relu au 2 décembre bascule en `[Lot 2]`. |
| **Liste des 15 liens avec l'auteur & questionnement centré survivante** | `QuestionLien`, `Question1`..`Question6`, `Soutien` | `QUE-07`, `QUE-08`, `UX-06` | Vérifier l'absence totale de « pourquoi », de doute ou de reproche, et la neutralité de genre des 15 catégories d'auteur. |

---

## 6. Options, démarches, délais et brouillon de requête (`OPT-*`, `DEM-*`, `BRO-*`)

| Élément / Marqueur | Écrans concernés | Exigence | Validation requise & repli obligatoire |
|---|---|---|---|
| **Égalité stricte des 5 options** | `Options`, `OptionDetail`, `OptionPlainte`, `OptionCivile`, `OptionAccompagnement`, `OptionInfo` | `OPT-01`..`OPT-04` | Valider l'ordre fixe (`Ordonnance de protection`, `Plainte pénale`, `Voie civile`, `Accompagnement sans justice`, `Simple information`), l'absence de mise en avant et l'écart de longueur <= 20 % entre les 5 textes. |
| **Délais et prescriptions (`24 h (à vérifier)`, délais civils/pénaux)** | `Demarches`, `OptionDetail`, `OptionPlainte`, `OptionCivile` | `DEM-03`, `BJ-24` | **Aucun délai ne peut être calculé ou affiché sans règle signée par la référente (`BJ-24`).** En l'absence de règle signée, afficher obligatoirement : « Délai à vérifier auprès d'un professionnel selon les circonstances précises ». |
| **Contenus `Preuves` et `PlanSecurite`** | `Preuves`, `PlanSecurite` | `DEM-04`, `DEM-05`, `BJ-23`, `QUA-08` | Relecture par la référente (et idéalement une accompagnatrice VBG) sur réquisitions, certificat médical, main courante, conservation hors téléphone. |
| **Brouillon d'ordonnance de protection (`Texte à vérifier`, `[PERSONNE 1]`, `[À REMPLIR À LA MAIN]`)** | `Brouillon` | `BRO-01`..`BRO-04`, `QUA-12` | Modèle fixe loi n° 2021-894 rédigé par Aïcha et **obligatoirement relu par un juriste diplômé (`QUA-12`)**. Tant qu'il n'est pas relu par un juriste diplômé, afficher `Non relu par un professionnel du droit` (et `Texte à vérifier`) + filigrane `BROUILLON à faire valider par un professionnel`. |

---

## 7. Espace jeunes, proche, « Apprendre mes droits » et langues (`JEU-*`, `TEM-*`, `APP-*`, `LNG-*`)

| Élément / Marqueur | Écrans concernés | Exigence | Validation requise & repli obligatoire |
|---|---|---|---|
| **Règles mineurs, signalement et mode en ligne (`LEG-06`, `JEU-08`, `JEU-10`)** | `JeunesAge`, `JeunesPetit`, `Jeunes`, `JeunesRecit`, `JeunesRapport` | `JEU-06`, `JEU-08`, `JEU-10`, `LEG-06` | Relecture par la référente du chantier 5 (obligation de signalement, consentement des mineurs, loi n° 2013-450 pour l'Espace jeunes). Tant que non validé, l'Espace jeunes reste **100 % hors ligne**. |
| **Fiches « Apprendre mes droits » & Lexique (`Correspondances à relire par la référente juridique`)** | `Apprendre`, `Fiche`, `Lexique`, `Groupe` | `APP-01`..`APP-04`, `BJ-18`, `BJ-26` | Fiches thématiques (3–4 phrases), extraits officiels (`[NUMÉRO]`, `[date]`, `Texte à vérifier`) et correspondances du lexique à relire avant enregistrement audio. |
| **Fiches audio et traductions en Dioula, Baoulé, Wolof** | `Langue`, `Droits`, `Ecoute`, `Verifier`, `Apprendre`, `Groupe` | `UX-03`, `LNG-04`, `LNG-09`, `LNG-10`, `LNG-14`, `LNG-15`, `QUA-09` | **Aucune traduction en langue locale ne doit être inventée** (laisser vide / `à traduire`). Chaque phrase audio locale doit être enregistrée par une locutrice ayant signé `LEG-02` et réécoutée par une seconde locutrice (`QUA-09`). |
| **Profil Proche (`Proche`, `AiderSansDanger`)** | `Proche`, `AiderSansDanger` | `TEM-01`..`TEM-06` | Relecture de la formulation 3e personne, des 5 conseils sans danger et des mentions de consentement. |

---

## 8. Annuaire, rapport, mentions légales, confidentialité et licences (`AID-*`, `RAP-*`, `LEG-*`, `TEC-13`)

| Élément / Marqueur | Écrans concernés | Exigence | Validation requise |
|---|---|---|---|
| **`[PERSONNE]`, `[Adresse vérifiée]`, `[Horaires vérifiés]`, `[Gratuité]`, `[Langues]`, `[Accessibilité]`, `[DATE]`** | `Aide`, `Service`, `Region` | `AID-04`, `AID-07`, `AID-11` | Chaque fiche de service (nationaux + district d'Abidjan en Lot 1) doit être vérifiée par appel téléphonique (date + nom du vérificateur). Aucun portable personnel sans accord écrit. Signaler si > 6 mois sans revérification. |
| **`[PERSONNE 1]`, `[LIEU 1]`, `[V]`, `[DATE]`, `À vérifier`, `texte à vérifier`** | `Masquage`, `Rapport` | `RAP-02`..`RAP-11`, `SEC-50` | En-tête de version réel, mentions `FICTIF` + avertissement `RAP-03` sur chaque page, statuts vérifiés par le code. |
| **`[Contact]`, `[Durée fixée par la structure]`** | `Confirmer` | `FIN-05`, `LEG-07` | Renseigner le contact réel de la structure destinataire et la durée de conservation convenue (`LEG-07`). |
| **`[TAILLE]`**, **`[NOM DU FOURNISSEUR]`**, **`[V]`** | `TestAppareil`, `EnLigne`, `APropos` | `M-03`, `M-07`..`M-09`, `SEC-45`, `SEC-51` | Taille réelle mesurée des packs ; nom réel + pays + durée de rétention nulle du fournisseur payant en mode en ligne ; version et variante (`hackathon` / `pilote`). |
| **`[NOM]`, `[NOM ET PAYS]`, `[ADRESSE DE CONTACT]`** | `MentionsLegales` | `LEG-03`, `GOV-01`, `TEC-11` | Identité de l'éditeur (équipe au hackathon / structure porteuse en pilote), directeur de publication, hébergeur réel et pays, contact. |
| **`[FOURNISSEUR, PAYS]`, `[RESPONSABLE DE TRAITEMENT]`**, `[DATE]` | `Confidentialite`, `Conditions` | `LEG-04`, `LEG-05`, `LEG-11` | Liste exacte des fournisseurs de modèles, pays d'hébergement, responsable de traitement désigné, droit ivoirien applicable. |
| **`[LICENCE]`, `[LISTE COMPLÈTE]`** | `Licences` | `TEC-13`, `LIV-04` | Liste complète des paquets, polices, icônes, modèles et jeux de données avec licences exactes + copie intégrale des conditions Gemma et fichier `Notice` (`EmbeddingGemma`). |
| **Conformité générale « Prototype non officiel, non validé par le MFFE. Données fictives. »** | Tous les écrans usagers | `ACC-06`, `LEG-12`, `SEC-45` | Zéro logo ou armoiries du MFFE sans accord écrit (`LEG-12`). Mention obligatoire tant que `LEG-11` n'est pas satisfait. |
