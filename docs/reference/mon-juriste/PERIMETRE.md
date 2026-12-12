# Périmètre : rester dans le défi 5 (Mon_juriste_mffe)

Branche `refonte/perimetre-defi5` · 28/11/2026

Le défi 5 : *assistant juridique textuel et vocal fondé sur le droit ivoirien relatif aux droits des femmes et des enfants : analyse de cas, références aux textes applicables, génération de rapports juridiques documentés et orientation vers les services d'assistance sociale, judiciaire ou de protection.*

## La règle

**Dans le périmètre** : ce qui sert l'analyse juridique, le rapport, ou l'orientation vers le service qui correspond à un recours.
**Hors périmètre** : ce qui existe pour lui-même, comme un répertoire complet de services, un circuit de signalement, la protection des traces numériques en soi, la conservation de preuves ou la sensibilisation.

## Ce qui a été changé

| Avant | Défi touché | Maintenant |
|---|---|---|
| **Aide près de moi** : carte OpenStreetMap, repères, filtres par région, catégorie, langue, accessibilité | 4 · VBG-Orientation (« cartographie et répertoire… par région, accessibilité, langue ») | **Qui contacter** : pour chaque recours (plainte, ordonnance de protection, garde et pension, aide juridictionnelle, soins, accompagnement, 1308, 116), le type de service qui s'en occupe et ce qu'il est utile d'apporter. Les recours liés au sujet de la conversation passent en premier. Plus de carte, plus de filtres, plus d'adresses. Les paquets `flutter_map` et `latlong2` sont retirés. |
| **Transmettre à un professionnel** : scanner le QR d'une structure, puis **statut reçu** (Validée / Corrigée / Rejetée) | 1 · VBG-Signal (signalement et orientation vers les services) | **Partager mon rapport** : la personne montre elle-même un QR code ou remet un PDF protégé. Plus de scan de structure, plus de suivi de statut. |
| **Guide sécurité, traces d'installation, test de l'appareil, alertes de surveillance et de risque, plan de sécurité** | 1 · « protection des traces numériques » | **Une seule page, « Consignes de discrétion »** : 6 réflexes utiles à l'assistant (apparence neutre, sortir vite, retourner pour masquer, rien n'est gardé, écouteurs, en cas de doute appeler le 1308). La ligne « Vérifier l'appareil » est retirée des Réglages. |
| **Preuves utiles** (conserver, garder hors de portée…) et fiche en ligne « faire retirer les contenus » | 3 · CyberSafe (conservation de preuves, conseils de sécurité) | **Pièces utiles au dossier** : ce que la police, le juge ou un avocat peuvent demander (certificat médical, dates, messages reçus, témoins, actes d'état civil). La fiche et les réponses sur le cyberharcèlement restent sur l'angle juridique : textes et recours. |
| **Écoute en groupe** (mode sensibilisation) | Prévention et sensibilisation, plutôt 2 | Retirée de la bibliothèque, remplacée par « Qui contacter ». |

## Ce qui reste, et pourquoi

- **Conversation, Droits, Options, Démarches, Articles, Rapport** : c'est le cœur même du défi 5.
- **Langues locales** (baoulé, dioula) : le défi 5 est « textuel et vocal », et le dossier Tech4Her les prévoit.
- **Espace jeunes et parcours « pour un proche »** : le défi couvre « les droits des femmes et des enfants ».
- **Quitter, trois secousses, leurres avec code secret, code de contrainte, masquage des noms** : promis dans le dossier Tech4Her comme protection de l'assistant lui-même. Ils restent discrets et ne sont pas présentés comme une fonctionnalité en soi.
- **Numéros d'urgence** (1308, 116…) : sécurité de base, simple orientation.
- **Défi 6 (LeRebond)** : aucun recoupement. La fiche « Violences économiques » parle de droits, pas d'emploi.

## Ajouts depuis (restés dans le défi 5)

- **Ajouter un document** (appareil photo, photos, fichiers) : sert à l'**analyse de cas**. L'assistant explique ce que le document change pour les droits (certificat médical, convocation, décision de justice, acte d'état civil, récépissé de plainte), et le document est listé dans le rapport. Ce n'est **pas** un coffre de preuves (défi 3) : rien n'est conservé, le document est effacé quand on quitte ou qu'on démarre une nouvelle conversation.
- **Langue parlée** (français, baoulé, dioula) : le baoulé et le dioula sont des langues **orales**, donc ils passent par la voix (micro et lecture des réponses). Le clavier « lettres ivoiriennes » a été retiré. Les textes de loi restent en français.
- **Aperçu du rapport** : le rapport généré s'affiche comme un document de 2 pages, depuis la conversation ou l'onglet Rapport.

## Nettoyage du 29/11/2026 (branche `refonte/nettoyage-defi5`)

Les liens vers les écrans hors défi avaient été retirés, mais leurs fichiers et leurs routes restaient dans le code. Ils sont maintenant supprimés : **107 → 60 écrans, aucune route morte** (chaque écran restant est atteint par au moins un lien).

| Retiré | Pourquoi |
|---|---|
| **Espace jeunes** (5 écrans) et profil « J'ai moins de 18 ans » | L'utilisateur est un adulte, pour lui-même ou pour un proche (cadrage §3). Les droits de l'enfant restent dans la conversation, le rapport, Qui contacter et la page Enfant (116). |
| **Leurre Météo**, déguisements Notes vocales et Cours | Le cadrage (§5.3) ne prévoit que Notes et Calculatrice. Alias Android et icônes retirés. |
| **Wolof** | Hors contexte ivoirien : français, baoulé, dioula (cadrage §5.1). |
| **Brouillon de requête** | Le défi demande un rapport, pas la rédaction d'une requête. Remplacé dans Rapport par « Aperçu ». |
| **Ancien parcours d'analyse** (17 écrans : questions 1 à 6, écoute, clavier, reformulation, vérification, soutien, réponse…) | Doublon de la conversation. |
| **Restes défi 1** : scanner, QR inconnu, confirmation, statut reçu, service de transfert QR ; écrans d'audit de l'appareil | Signalement vers une structure et protection des traces. |
| **Reste défi 2** : écoute en groupe | Sensibilisation. |
| **Restes défi 4** : région, fiche service, données d'annuaire | Répertoire de services. |
| **Protocoles suicide, colère, médical** | Débordaient vers la prise en charge. Le détecteur renvoie vers **Urgences** (1308, 116, police, SAMU) : le relais humain reste. |
| **Proche, Aider sans danger** | « Pour un proche » ouvre directement la conversation, avec la mention « Consultation pour un proche » ; le rapport indique « récit rapporté par un tiers ». |
| Lecteur d'écran, batterie faible, 4 écrans d'erreur | Aucun lien n'y menait. |

**Finitions pour le jury** (données toujours simulées, TDR art. 8) :

- Baoulé et dioula affichent **« Connexion requise »** (choix de langue du chat et écran Langue), pour ne rien promettre de trompeur (TDR art. 6).
- **QR du rapport temporaire** : compte à rebours de 2 minutes, puis QR masqué et bouton « Régénérer le QR ».
- **Codes secret et de contrainte modifiables** dans Réglages → Discrétion → Codes d'accès. Les codes de démonstration (246800 et 009900) sont signalés comme tels. Seule une empreinte SHA-256 salée est gardée sur le téléphone.
- Plus de balises brutes visibles (`[NUMÉRO]`, `[DATE]`, `[… : À VALIDER]`) : « article à vérifier », « à vérifier avec un juriste », date de version de démonstration.

## Points encore à surveiller

- **« Retourner pour masquer »** va au-delà du dossier. Il reste défendable comme protection de l'assistant, mais il vaut mieux ne pas le mettre en avant face au jury.
- Les réponses et l'analyse des documents sont **simulées** : aucun backend d'IA n'est branché.
- Le test `test/qa/all_107_screens_qa_test.dart` et le dossier `docs/captures_all_107/` gardent leur ancien nom ; ils couvrent maintenant les 60 écrans.
