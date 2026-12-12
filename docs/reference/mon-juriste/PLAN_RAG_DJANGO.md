> **Note de reprise (JusticeAi).** Ce plan decrit le depot d'origine (VBG). Dans JusticeAi, pi/, ag/ et ia/ sont devenus ackend/apps/api, ackend/apps/rag et ackend/apps/llm, et 	ests_rag/ est devenu evaluation/rag/. Le texte ci-dessous n'est pas modifie.

# Mon juriste : plan du RAG (hors ligne et en ligne) et du back-end Django

Version du 30/11/2026. Ce document remplace le plan précédent. Il rassemble toutes les décisions validées. Une relecture critique a été faite le même jour : ses 18 corrections sont intégrées.

**Mise à jour du 30/11/2026 (décision de l'équipe) :**
- **en ligne**, l'IA est une **API** (Gemini ou une autre, à fournir), appelée par Django ;
- **hors ligne**, une **petite IA légère tourne directement sur le téléphone** (partie 5.6).

Les fiches préparées restent le filet de sécurité dans les deux cas.

**État du code au 30/11/2026** (branche `feat/rag-django`) :

| Partie | État |
|---|---|
| Cerveau commun, 10 fiches | Codé. **Fiches pas encore relues** : elles sont marquées « à valider » à l'écran. |
| Moteur hors ligne, branché au chat, au rapport et à la page d'article | Codé et testé sur PC. |
| Modèle de sens dans l'application | Codé et vérifié en version publiée sur émulateur (chargé, 92 ms pour une question de 14 jetons ; application à environ 192 Mo de mémoire, mesure globale). **Pas encore mesuré sur un vrai téléphone.** |
| Django (`/sante`, `/analyser`), IA interchangeable, contrôle | Codé. **Essayé avec de vraies clés** : Gemini (`gemini-3.5-flash-lite`, 4 clés en rotation), secours OpenRouter. Sur 10 situations confirmées, 9 à 10 explications acceptées par le contrôle, 1,7 s en médiane. |
| Masquage, orchestrateur en ligne | Codé et essayé dans le navigateur avec la vraie IA. Le soulignement des mots dans la zone de saisie (7.2) reste à faire. |
| Petite IA du téléphone (5.6) | **Écartée pour l'instant, après essais** : les petits modèles libres écrivent des textes dangereux (5.6). L'emplacement du code et le banc d'essai restent. |
| Voix en français (partie 9) | Codée : lecture des réponses et des questions, dictée sur le téléphone. **À essayer sur un vrai téléphone.** PDF et QR : pas dans ce chantier. |

**Pour qui :** toute l'équipe. Les parties 1 et 2 s'expliquent sans connaissances techniques. Les parties 3 à 11 servent aux développeurs.

**Les passages marqués `À COMPLÉTER` attendent des éléments que l'équipe doit fournir** : clés d'API, hébergement, voix, contenu des fiches, relecture juridique.

---

## Sommaire

1. [Le RAG expliqué simplement](#1-le-rag-expliqué-simplement)
2. [Ce que la personne vit à l'écran](#2-ce-que-la-personne-vit-à-lécran)
3. [Vue d'ensemble technique](#3-vue-densemble-technique)
4. [Le cerveau commun](#4-le-cerveau-commun)
5. [Le moteur hors ligne (dans l'application)](#5-le-moteur-hors-ligne-dans-lapplication)
6. [Le back-end Django (en ligne)](#6-le-back-end-django-en-ligne)
7. [Passer du hors ligne au en ligne sans que ça se voie](#7-passer-du-hors-ligne-au-en-ligne-sans-que-ça-se-voie)
8. [Sécurité, confidentialité, loi et déclarations](#8-sécurité-confidentialité-loi-et-déclarations)
9. [Dans le même chantier : rapport PDF, QR et voix](#9-dans-le-même-chantier--rapport-pdf-qr-et-voix)
10. [Tests et mesures](#10-tests-et-mesures)
11. [Ordre de réalisation](#11-ordre-de-réalisation)
12. [À compléter par l'équipe](#12-à-compléter-par-léquipe)
13. [Ce qui a changé par rapport à la première proposition](#13-ce-qui-a-changé-par-rapport-à-la-première-proposition)
14. [Glossaire](#14-glossaire)

---

## 1. Le RAG expliqué simplement

**RAG** veut dire « recherche, puis réponse » : l'assistant ne répond pas de mémoire. Il cherche d'abord les bons textes de loi dans notre base, puis il répond **seulement à partir de ces textes**.

Une image : un **bibliothécaire** et un **rédacteur**.

1. La personne raconte sa situation.
2. Le **bibliothécaire** cherche, dans les 132 articles de loi de la base d'Aïcha, ceux qui correspondent.
3. Le **rédacteur** explique ces articles simplement, au conditionnel, sans rien inventer.
4. Un **contrôleur** vérifie que le rédacteur n'a cité que les articles trouvés, et aucun chiffre inventé.

Mon juriste a deux modes :

| | Hors ligne (sans internet) | En ligne (avec internet et accord) |
|---|---|---|
| Bibliothécaire | Sur le téléphone | Sur notre serveur Django, le même |
| Rédacteur | Une **petite IA sur le téléphone** qui personnalise l'explication, à partir de la fiche et des articles trouvés. Sur un téléphone trop faible, ou si l'IA n'est pas installée : la réponse **préparée et relue** de la fiche. | Une **API d'IA** (Gemini ou autre) qui personnalise l'explication |
| Contrôleur | Sur le téléphone, avec les mêmes règles que le serveur. Si le texte de l'IA est refusé, on garde la réponse de la fiche. Sans fiche correspondante, l'assistant ne conclut pas : il montre des textes « à vérifier » et oriente vers un humain. | Sur notre serveur, il vérifie chaque réponse de l'IA |
| Quand | Toujours, par défaut | Seulement si la personne a activé le mode en ligne |

**Dans les deux modes, l'IA n'est que le rédacteur.** Les articles sont choisis par notre moteur de recherche et par la confirmation de la personne, jamais par l'IA seule.

**Les textes de loi affichés viennent toujours de notre base**, jamais de l'IA. L'IA choisit et explique ; elle ne réécrit pas la loi.

**Ce que l'assistant ne fait jamais** (cadrage, partie 5.1) : décider à la place de la personne, conclure sans texte fiable, remplacer un professionnel. Quand il n'est pas sûr, il le dit et oriente vers le 1308, le 116 ou un professionnel.

---

## 2. Ce que la personne vit à l'écran

1. Elle écrit ou dicte : « Mon mari me frappe et veut me mettre dehors. »
2. **Si un danger immédiat est détecté**, l'application montre d'abord les numéros d'urgence.
3. L'application propose une situation et **demande toujours confirmation en un geste** : « Est-ce bien votre situation ? Coups du conjoint » [Oui] [Non, autre chose].
4. Elle pose une ou deux questions qui changent la réponse : « Êtes-vous mariés civilement ? », « Des enfants sont-ils présents ? »
5. Elle répond, avec :
   - les **droits** et les **articles** (texte officiel consultable) ;
   - les **démarches** possibles ;
   - les **pièces utiles** ;
   - le **service à contacter** ;
   - la possibilité de faire un **rapport** (PDF, QR temporaire).

6. Hors ligne, la réponse préparée s'affiche tout de suite. Si la petite IA du téléphone est installée, une **explication personnalisée** s'écrit ensuite sous les yeux de la personne, en quelques secondes ou plus, selon le téléphone.

**Hors ligne et en ligne, l'écran est le même.** En ligne, l'explication est plus fine et les longs récits sont mieux compris : l'API d'IA est bien plus puissante que la petite IA du téléphone.

**Réservé au mode en ligne :**
- les longs récits avec plusieurs problèmes ;
- les explications personnalisées ;
- **plus tard, les langues locales (baoulé, dioula)**. Pour le moment, tout est en français (partie 12).

Hors ligne, ces options affichent « disponible avec connexion ».

---

## 3. Vue d'ensemble technique

```
                    ┌──────────────────────────────────────────┐
                    │  CERVEAU COMMUN (fabriqué par un script)  │
                    │  132 articles · fiches situations ·       │
                    │  modèle de sens (26 Mo) · index précalculés│
                    └─────────────┬───────────────┬────────────┘
                                  │ même fichier  │ même fichier
                  ┌───────────────▼───────┐   ┌───▼────────────────────┐
                  │  APPLICATION           │   │  DJANGO (serveur)      │
                  │  moteur hors ligne     │HTTPS  même moteur          │
                  │  + petite IA locale ───┼──►│  + API d'IA            │
                  │  + contrôle (Dart)     │◄──┤  + contrôle (Python)   │
                  └────────────────────────┘   └────────────────────────┘
```

**Principe central :** l'application et le serveur utilisent le **même cerveau**, le **même algorithme de recherche** et les **mêmes règles de contrôle**. Seul le rédacteur change : la petite IA du téléphone hors ligne, l'API d'IA en ligne. C'est ce qui permet aux deux modes de donner des réponses cohérentes.

### Organisation du dépôt

```
VBG/                              (projet Flutter, racine du dépôt)
├── cerveau/
│   ├── sources/fiches/*.json     fiches situations, écrites par l'équipe
│   ├── sources/services.json     identifiants des services et lien vers « Qui contacter »
│   ├── sources/regles.json       mots ignorés, terminaisons, salutations
│   ├── schema_reponse.json       format commun des réponses
│   └── build/                    GÉNÉRÉ par le script, ne pas modifier à la main
│       ├── manifest.json         versions, empreintes SHA-256
│       ├── corpus.json           132 articles citables
│       ├── fiches.json           fiches validées
│       ├── modele.onnx           modèle de sens, 26 Mo
│       ├── vocab.tsv, norm.tsv, special.json         découpage des mots
│       ├── regles.json, plier.tsv                    règles des mots, retrait des accents
│       ├── services.json                             services d'aide
│       ├── index_mots.json, index_morceaux.json      tables BM25 précalculées
│       ├── articles.f32          vecteurs des articles
│       └── phrases.f32, phrases.json                 vecteurs des phrases d'exemple
├── tools/
│   └── construire_cerveau.py     fabrique cerveau/build/
├── lib/rag/                      moteur hors ligne (Dart)
├── backend/                      Django
└── tests_rag/
    ├── cas_dev.json              phrases de réglage
    ├── cas_hors_champ.json       questions sans rapport
    ├── cas_test.json             phrases réservées, écrites par d'autres
    ├── mesurer.py                calcule les scores (moteur Python)
    └── parite.json               réponses de référence que le moteur Dart doit reproduire
```

L'application déclare `cerveau/build/` dans ses `assets` (`pubspec.yaml`). Django lit le même dossier. **Il n'y a qu'une seule copie.** Le dossier n'est pas ignoré par git (`.gitignore` ignore `/build/` à la racine seulement).

---

## 4. Le cerveau commun

### 4.1 Contenu

| Élément | Origine | Rôle |
|---|---|---|
| `corpus.json` | Corpus d'Aïcha v2.1 (138 articles) | On garde les 136 `citable: true`, moins les catégories internes `cadre_editorial` et `conformite_confidentialite` : **132 articles**. |
| `fiches.json` | `cerveau/sources/fiches/` | Les situations reconnues, avec leurs réponses relues (4.2). |
| `modele.onnx` | `paraphrase-multilingual-MiniLM-L12-v2`, réduit au vocabulaire français (10 303 pièces), compressé en int8 | Transforme une phrase en vecteur de sens. 26 Mo. |
| `vocab.tsv`, `norm.tsv`, `special.json` | Même modèle | Découper le texte en pièces exactement comme le modèle l'attend. |
| `regles.json`, `plier.tsv` | `cerveau/sources/` et script | Mots ignorés, terminaisons, salutations et retrait des accents, **lus par l'application et par Django** : les deux recherches restent identiques. |
| `index_mots.json`, `index_morceaux.json` | Script | Tables BM25 déjà calculées (fréquences et poids). Le téléphone n'a rien à construire au démarrage. |
| `articles.f32`, `phrases.f32` | Script | Vecteurs précalculés : le téléphone ne calcule que celui de la question. |
| `manifest.json` | Script | `cerveau_version`, `corpus_version`, empreinte SHA-256 de chaque fichier. |

Règles de la base :
- `text_complete: false` (circulaire 016/2016) : l'article est affiché avec la mention **« Extrait »** ;
- `review_status: "explication_corrigee_a_valider"` : l'explication attend la relecture d'un juriste. Elle peut être affichée dans la démo, mais la relecture doit être faite avant tout usage réel ;
- `citable: false` : jamais dans le cerveau.

### 4.2 Les fiches situations

Une fiche décrit une situation fréquente et sa réponse **préparée et relue**. C'est ce qui rend le mode hors ligne presque aussi bon que le mode en ligne sur les cas courants.

```json
{
  "id": "coups_conjoint",
  "titre": "Coups du conjoint ou du concubin",
  "danger_possible": true,
  "phrases_exemples": [
    "mon mari me frappe",
    "il me tape quand il a bu",
    "mon gars me bastonne"
  ],
  "articles_principaux": ["ci_cp_art383", "ci_cp_art381", "ci_loi2021_894_art1"],
  "articles_secondaires": ["ci_loi2021_894_art3", "ci_loi2021_894_art5", "ci_loi2021_894_art7"],
  "questions": [
    {
      "id": "maries",
      "texte": "Êtes-vous mariés civilement ?",
      "choix": ["oui", "non", "je ne sais pas"],
      "effet": {"oui": ["ci_mariage_art46"], "non": []}
    }
  ],
  "reponse": "D'après ce que vous décrivez, les coups portés par un conjoint ou un concubin pourraient être punis plus sévèrement… (texte au conditionnel, relu)",
  "demarches": ["…"],
  "pieces": ["Certificat médical", "Témoignages"],
  "services": ["1308", "commissariat", "plateforme_vbg"],
  "relecture": {"par": "À COMPLÉTER", "date": null, "statut": "a_relire"}
}
```

**Règles d'écriture :**
- au moins **10 phrases d'exemple**, telles que les gens parlent : français d'Abidjan, fautes, abréviations. **Ce sont ces phrases qui font la qualité** ;
- la réponse est au **conditionnel** et ne cite que les articles de la fiche ;
- les **`services`** reprennent les identifiants du corpus : `1308`, `116`, `commissariat`, `plateforme_vbg`, `aide_juridictionnelle`, `juge_famille`, `juge_protection`, `hopital`. `cerveau/sources/services.json` relie chacun au recours de l'écran « Qui contacter » ;
- chaque fiche est relue par une personne qui connaît le droit, et son nom est noté dans `relecture` ;
- on peut faire écrire un **brouillon** par une IA, puis le relire. Par défaut, un brouillon `"a_relire"` entre dans le cerveau **avec la mention « à valider »** affichée à la personne (pour la démonstration). L'option `--strict` du script l'exclut : **c'est obligatoire avant tout usage réel**.

**Fiches à écrire, dans l'ordre de priorité :**

| # | Fiche |
|---|---|
| 1 | Coups du conjoint ou du concubin |
| 2 | Menaces de mort ou de violences |
| 3 | Violences morales, harcèlement du conjoint |
| 4 | Viol, violences sexuelles sur une adulte |
| 5 | Violences sexuelles sur un enfant (attouchements, viol, inceste) |
| 6 | Maltraitance ou privation de soins d'un enfant |
| 7 | Mariage forcé ou précoce |
| 8 | Excision |
| 9 | Chassée du logement familial |
| 10 | Pension non payée, abandon de famille |
| 11 | Garde des enfants, séparation, divorce |
| 12 | Héritage, droits de la veuve |
| 13 | Photos intimes, menaces ou insultes en ligne |
| 14 | Harcèlement sexuel au travail ou à l'école |
| 15 | Licenciement pendant la grossesse |
| 16 | Travail ou exploitation d'un enfant, traite |
| 17 | Enfant retiré de l'école, report de scolarité |
| 18 | Acte de naissance manquant, reconnaissance de paternité |
| 19 | Plainte refusée, certificat médical exigé, pas d'argent pour un avocat |

Les fiches 1 à 10 suffisent pour la démonstration.

### 4.3 Le script `tools/construire_cerveau.py`

```
construire_cerveau.py [--strict] [--exporter-modele]
  ├── charger_corpus()           lit le JSON d'Aïcha, vérifie son empreinte
  ├── filtrer_citables()         garde les 132 articles
  ├── charger_fiches()           rejette une fiche avec moins de 10 phrases, un article ou
  │                              un service inconnu, ou une réponse qui échoue au contrôle
  ├── construire_table_pliage()  plier.tsv
  ├── construire_index()         index_mots, index_morceaux
  ├── exporter_modele()          seulement avec --exporter-modele (modèle et découpage)
  ├── calculer_vecteurs()        articles.f32, phrases.f32
  └── ecrire_manifest()          version et empreintes ; arrêt si un courriel s'est glissé
```

- Le script est le **seul** moyen de fabriquer le cerveau. Après une correction du corpus ou d'une fiche, on le relance, puis on commite `cerveau/build/`.
- **Il ne lit que le JSON du corpus et les fiches.** Aucun PDF ni scan du dossier d'Aïcha n'entre dans `cerveau/build/` ni dans l'APK : certains contiennent encore des coordonnées personnelles.
- **Le modèle n'est réexporté que s'il change** : un nouveau fichier de 26 Mo à chaque commit alourdirait le dépôt.
- Outils nécessaires pour le script : `torch`, `transformers`, `onnx`, `onnxruntime`. **Ni l'application ni Django n'en ont besoin à l'exécution**, à part `onnxruntime`.

---

## 5. Le moteur hors ligne (dans l'application)

### 5.1 Le chemin d'une question

```
texte de la personne
  │
  ├─1─► Détecteur de danger          (existe : LocalSafetyDetectorService)
  │       danger ? → numéros d'urgence d'abord
  │
  ├─2─► Recherche en 3 façons, en même temps
  │       a. par mots           (BM25 sur mots)
  │       b. par morceaux       (BM25 sur 3 et 4 lettres : résiste aux fautes)
  │       c. par le sens        (modèle de sens, vecteurs)
  │     puis fusion des 3 classements (RRF)
  │
  ├─3─► Reconnaître la situation      (comparer aux phrases d'exemple des fiches)
  │
  ├─4─► Décider : reconnue / à confirmer / hors champ, puis confirmer
  │
  ├─5─► Composer la réponse           (fiche + articles + réponses aux questions)
  │       → affichée tout de suite
  │
  └─6─► Explication personnalisée     (petite IA du téléphone, si installée)
          → contrôlée, puis affichée sous la réponse ; refusée → rien ne change
```

### 5.2 Fonctions clés (dossier `lib/rag/`)

| Fichier | Contenu |
|---|---|
| `cerveau.dart` | `Cerveau.charger()` : lit le cerveau hors du fil d'affichage. |
| `texte.dart`, `tokeniseur.dart` | Mots, morceaux, salutations ; découpage du modèle de sens. |
| `recherche.dart` | BM25 sur les mots et sur les morceaux de 3 et 4 lettres, fusion RRF (k = 60). |
| `sens_onnx.dart` | `EncodeurOnnx` : le modèle de sens, avec les correctifs de 5.4. Chargé à l'ouverture du chat, après le cerveau, sans bloquer la première réponse. La fonction envoyée à un isolat doit être **hors de toute fonction asynchrone** (échec vu sur Android, invisible dans les tests sur PC). |
| `situations.dart` | Note de chaque fiche, puis `decider()` : reconnue, à confirmer ou hors champ (5.3). |
| `composeur.dart`, `reponse.dart` | La réponse au format commun (6.4). |
| `moteur.dart` | `Moteur.analyser()` : le chemin complet sur le téléphone. |
| `masqueur.dart` | Masquage avant envoi (7.3). |
| `controle.dart` | Contrôle d'un texte d'IA, mêmes règles que Django (6.7). |
| `client_en_ligne.dart` | Appel de Django. |
| `ia_locale.dart` | Emplacement de la petite IA du téléphone (5.6), vide pour l'instant. |
| `orchestrateur.dart` | **Seul point d'entrée appelé par le chat** (partie 7). |
| `fournisseurs.dart` | Branchement dans l'application (Riverpod). |

Un test (`test/rag/parite_test.dart`) vérifie que les moteurs Dart et Python donnent **les mêmes** découpages, articles, notes de fiches, décisions et réponses.

### 5.3 Décider quand on ne sait pas (abstention)

Un simple seuil de score **ne marche pas** : nos mesures montrent que des questions hors sujet obtiennent parfois de meilleurs scores que de vraies situations. On combine donc :

1. **Danger** : le détecteur passe toujours en premier.
2. **Reconnue** : la meilleure fiche est nettement devant les autres.
3. **À confirmer** : deux ou trois fiches proches. On demande « Est-ce l'une de ces situations ? », avec des boutons.
4. **Hors champ** : aucune fiche et aucun mot de la base. L'assistant le dit, ne conclut pas, et oriente vers le 1308, le 116 ou un professionnel.

Deux règles ajoutées : un simple « bonjour » ou « merci » reçoit un accueil, sans recherche ; après « Non, autre chose », l'assistant montre des textes à vérifier **sans conclure**.

**Même reconnue, la situation est toujours confirmée en un geste** ([Oui] [Non, autre chose]) : le moteur classe encore mal certains cas graves (10.3).

**Les seuils** sont réglés sur `cas_dev.json` et `cas_hors_champ.json`, puis mesurés **une seule fois** sur `cas_test.json` (10.1).

### 5.4 Pièges vérifiés sur Android (à appliquer obligatoirement)

Vérifiés le 30/11/2026 avec une mini-application d'essai.

1. **Plantage en version publiée.** L'outil de réduction du code Android (R8) supprime des classes d'ONNX Runtime : `ClassNotFoundException: ai.onnxruntime.TensorInfo` dès la première question. Correctif : fichier `android/app/proguard-rules.pro` avec la ligne :
   ```
   -keep class ai.onnxruntime.** { *; }
   ```
2. **Modèle effacé par Android.** `createSessionFromAsset` copie le modèle dans le cache, qu'Android peut vider (observé sur l'émulateur). Correctif : le copier nous-mêmes dans le dossier de l'application (`getApplicationSupportDirectory`, **ajouter `path_provider` au `pubspec.yaml`**), puis `createSession(chemin)`.
3. **Fil d'affichage.** Lire le vocabulaire, les index et les vecteurs se fait hors du fil d'affichage (`Isolate.run`), sinon l'écran se fige.
4. **Téléphones à 2 Go de mémoire ou moins** (`DeviceHealthReport.isLowRam2Gb`, déjà dans l'application) : ne pas charger le modèle de sens, garder mots et morceaux.
5. **Téléphones anciens.** Si le modèle ne se charge pas, le moteur continue avec les mots et les morceaux, sans afficher d'erreur.
6. **Effacement de sécurité.** Quitter, le code de contrainte ou l'effacement doivent supprimer les données de la personne, **pas le cerveau** : il ne contient aucune donnée personnelle.
7. **Même version d'ONNX Runtime partout** (1.28) : les résultats restent presque identiques entre le téléphone et le serveur.
8. **Compilation à surveiller.** `flutter_onnxruntime` 1.10.0 déclenche un avertissement : les futures versions de Flutter refuseront le plugin Kotlin qu'il utilise. Surveiller les mises à jour du paquet, et ne pas monter de version de Flutter sans recompiler l'APK.

### 5.5 Brancher le moteur dans l'application existante

Fait :
- le chat appelle `Orchestrateur.analyser` ; plus aucune réponse juridique n'est écrite dans le code de l'application (les cartes de sécurité et les explications sur les types de documents restent) ;
- **rien n'est conclu avant l'accord** : pas d'article, pas d'analyse, rapport vide de textes ;
- le détecteur de danger passe toujours en premier ; après une alerte de danger, d'urgence médicale ou d'enfant en danger, la situation est proposée sous la carte de sécurité ;
- le rapport reprend la situation confirmée ; la page d'article montre le texte officiel ;
- une réponse en préparation ne réapparaît jamais après « Quitter ».

Reste à revoir : les écrans « Droits », « Options » et « Démarches » et les anciens dépôts de démonstration (`LegalDatabaseRepository`) affichent encore des contenus de démonstration.

### 5.6 La petite IA du téléphone (rédacteur hors ligne)

> **Résultat des essais du 30/11/2026 : ne pas l'activer.** Avec le moteur
> LiteRT-LM sur PC (même fichier que sur le téléphone) :
>
> | Modèle (libre) | Taille | Ce qu'il écrit |
> |---|---|---|
> | Qwen3 0.6B | 347 Mo | Au parent qui signale qu'un voisin a touché sa fille : « **Vous** avez touché les parties intimes de ma fille. » |
> | Qwen3.5 0.8B | 487 Mo | À la personne qui veut protéger sa sœur de l'excision : « **vous allez être punie** pour votre tentative ». Texte vide si ses réflexions ne sont pas désactivées. |
> | Qwen3 1.7B | 977 Mo | Pour l'enfant agressée : « **Je ne veux plus qu'elle soit en sécurité** ». 11 à 24 s par réponse sur PC. |
>
> **Le contrôle automatique accepte tous ces textes** (il vérifie les nombres et
> les articles, pas le sens). Comme **second avis** sur la fiche, Qwen3.5 0.8B
> rejette 28 des 41 bonnes propositions du moteur. Gemma 3 1B, meilleur en
> français, demande d'accepter la licence de Google sur un compte Hugging Face :
> à décider par l'équipe, puis à essayer avec
> `python tests_rag/essai_ia_locale.py modele.litertlm` en **lisant chaque
> réponse**. `.litertlm` demande Android 11 (arm64).
>
> **Hors ligne, l'IA de l'application est donc le modèle de sens** (qui
> comprend le récit), et les réponses viennent des fiches et du corpus.

**Son rôle, et seulement celui-là :** écrire une explication courte et personnalisée, au conditionnel, à partir de la fiche confirmée et des articles déjà choisis par le moteur.

**Ce qu'elle ne fait jamais :**
- choisir les articles ou la situation ;
- citer un article qui ne lui a pas été donné ;
- décider à la place de la personne.

**Pourquoi ce rôle limité :** un modèle de cette taille comprend moins bien qu'une API d'IA et peut inventer. Notre moteur, les fiches relues et la confirmation par la personne gardent donc les décisions importantes.

#### Modèle

| Rôle | Modèle | Fichier | Mémoire | Licence | État sur Android |
|---|---|---|---|---|---|
| **Par défaut** | **Gemma 3 1B** (int4) | 529 à 584 Mo | environ 1 Go | Conditions Gemma : téléchargement soumis à acceptation | Vérifié par le paquet, processeur et carte graphique |
| Téléphones modestes | Qwen3 0.6B (int4) | 345 Mo | moins de 1 Go | Apache 2.0, libre | Pris en charge, à vérifier |
| Alternative libre | Qwen 2.5 1.5B (int8) | 1,6 Go | environ 2 Go | Apache 2.0, libre | Vérifié par le paquet |
| Téléphones puissants (plus tard) | Gemma 4 E2B | environ 2,5 Go | plus de 3 Go | Libre (pas d'acceptation) | Vérifié par le paquet |

**Paquet Flutter :** `flutter_edge_ai`. C'est le nouveau nom de `flutter_gemma`, dont la version 1.11.4 est la dernière ([documentation des modèles](https://fluttergemma.dev/docs/models)).

**Vitesse publiée, sur un téléphone haut de gamme (Samsung S24 Ultra, processeur) :**
- Gemma 3 1B lit environ **380 jetons/s** et écrit environ **55 jetons/s** ;
- sa consigne est limitée à **2 048 jetons**.

Sur un téléphone d'entrée de gamme, comptez plusieurs fois plus lent (estimation). **À mesurer sur un vrai téléphone.**

#### Règles de fonctionnement

1. **Consigne courte** (environ 600 jetons au plus) : le récit de la personne, la fiche résumée, 3 à 4 articles avec leur explication simple. **Pas les textes de loi complets** : ils ne tiennent pas dans la limite du modèle.
2. **Réponse courte** : 120 jetons au plus, environ 80 mots.
3. **Affichage progressif** : la réponse de la fiche s'affiche tout de suite ; l'explication de l'IA s'écrit dessous, mot après mot. La personne n'attend jamais l'IA.
4. **Contrôle avant d'afficher le texte final** (`validerTexteIA`) : aucun nombre absent des articles, aucun autre article cité, longueur respectée. Refusé : le texte disparaît, la réponse de la fiche reste.
5. **Pas de format JSON demandé** : un petit modèle le respecte mal. On lui demande un texte simple, et c'est notre code qui construit la réponse au format commun.
6. **Rien ne sort du téléphone** : aucune autorisation de transfert n'est nécessaire, et le masquage n'est pas obligatoire hors ligne.

#### Installation sur le téléphone

- **Le modèle n'est pas dans l'APK** (plus de 500 Mo). Il est **téléchargé une seule fois**, après accord de la personne, de préférence en Wi-Fi. Pour un fichier de cette taille, Android exige d'afficher une notification pendant le téléchargement (service au premier plan).
- **Source :** Google demande d'accepter les conditions Gemma pour télécharger le modèle. On ne met **jamais** de jeton Hugging Face dans l'application. On héberge donc le fichier sur notre serveur, si les conditions Gemma le permettent (à vérifier). Sinon on choisit Qwen, sous licence libre, téléchargeable sans compte.
- Le fichier est gardé dans le dossier de l'application, pas dans le cache (même piège que 5.4).
- **Discrétion** : l'application déguisée en « Notes » pèsera environ 0,6 Go de plus. Il faut le dire, et permettre de supprimer l'IA dans les Réglages.

#### Selon le téléphone

| Téléphone | Ce qui tourne hors ligne |
|---|---|
| 4 Go de mémoire ou plus, IA installée | Moteur, fiches, petite IA (Gemma 3 1B) |
| Moins de 4 Go, ou IA non installée | Moteur et fiches seulement : réponses préparées |
| Modèle de sens impossible à charger | Recherche par mots et morceaux, fiches |

Le seuil de 4 Go est à confirmer par des essais.

**Points à vérifier pendant le développement :**
- les règles de conservation du code (R8) éventuellement nécessaires pour `flutter_edge_ai`, comme pour ONNX Runtime ;
- le repli de la carte graphique vers le processeur sur certains téléphones ;
- la mémoire totale quand le modèle de sens et la petite IA sont chargés ensemble.

---

## 6. Le back-end Django (en ligne)

### 6.1 Rôle

Django fait **le même travail que l'application**, avec le même cerveau, puis ajoute :
- l'appel à l'IA (Gemini) pour comprendre les récits longs et personnaliser l'explication ;
- le **contrôle** de ce que l'IA renvoie ;
- les protections : taille des textes, nombre d'appels, aucun enregistrement.

**Django n'enregistre rien** : ni compte, ni conversation, ni texte dans les journaux.

### 6.2 Dossier `backend/`

```
backend/
├── manage.py
├── requirements.txt         django, django-ninja, python-dotenv, numpy, onnxruntime, gunicorn
├── .env.exemple             modèle de configuration (sans secret)
├── .env                     vraie configuration, JAMAIS commitée
├── config/
│   ├── settings.py
│   └── urls.py
├── rag/                     LE moteur Python (aussi utilisé par le script et les mesures)
│   ├── cerveau.py           Cerveau (vérifie les empreintes), EncodeurSens
│   ├── texte.py, tokeniseur.py
│   ├── recherche.py         BM25, fusion RRF
│   ├── situations.py        notes des fiches, decider()
│   ├── composeur.py, moteur.py
│   └── controle.py          contrôle d'un texte d'IA
├── ia/
│   ├── fournisseur.py       Gemini, API compatible OpenAI, factice
│   ├── consignes.py         instructions données à l'IA, schéma JSON attendu
│   ├── validation.py        valider_reponse_ia()
│   └── analyse.py           enrichir() : ajoute la réponse de l'IA validée
├── api/
│   ├── schemas.py, routes.py, services.py
│   └── protections.py       limite d'appels, second masquage, journal sans contenu
└── tests/
```

**Réglages (`settings.py`) :**
- `DEBUG = False`, `ALLOWED_HOSTS` limité au domaine du serveur ;
- pas d'applications `admin`, `auth` ni `sessions`, aucun modèle de base de données ;
- journaux : code de réponse et durée seulement, **jamais le texte reçu** ;
- **CORS : aucun**, l'API n'est pas appelée par un navigateur ;
- **CSRF : sans objet**, il n'y a pas de session ;
- **limite d'appels** maison (`limite_appels()`), par adresse IP, dans le cache de Django. Derrière un proxy, ne lire `X-Forwarded-For` que s'il vient du proxy de confiance. Avec plusieurs processus, utiliser un cache partagé, sinon chaque processus compte à part.

Le cerveau est chargé **une seule fois au démarrage**. Le modèle occupe environ 84 Mo de mémoire avec `onnxruntime` seul, sans PyTorch.

### 6.3 Les deux routes

**`GET /api/v1/sante`**

```json
{ "etat": "ok", "cerveau_version": "2026.11.30-1", "corpus_version": "2026.11-ci-vbg-enfant-v2.1" }
```

**`POST /api/v1/analyser`**

Requête :
```json
{
  "cerveau_version": "2026.11.30-1",
  "texte": "Mon mari [PERSONNE 1] me frappe à [LIEU 1]",
  "pour": "moi",
  "contexte": {
    "situation_id": "coups_conjoint",
    "reponses": { "maries": "oui" }
  }
}
```

- `texte` est **déjà masqué** par l'application (7.3). Limite : 2 000 caractères.
- `pour` vaut `moi` ou `proche`.
- `contexte` est facultatif : il contient la situation confirmée et les réponses aux questions.

Réponse : le **format commun** (6.4), avec `"source": "en_ligne"`.

Le contexte accepte aussi `"refus": true` (« Non, autre chose »).

Erreurs : `409` si `cerveau_version` diffère, `413` si le texte est trop long, `429` si trop d'appels. Si l'IA est en panne ou refusée, la réponse est `200` avec le résultat du moteur et `"ia_utilisee": false`. **L'application ne montre aucune erreur** : elle garde sa réponse hors ligne.

### 6.4 Le format commun des réponses (`cerveau/schema_reponse.json`)

L'application et Django produisent **exactement la même structure**. C'est la clé pour que l'écran soit identique dans les deux modes.

```json
{
  "statut": "reconnue | a_confirmer | hors_champ",
  "confirmee": false,
  "situation_id": "coups_conjoint",
  "situations_proposees": [],
  "articles": [ { "id": "ci_cp_art383", "pourquoi": "…" } ],
  "explication": "…",
  "questions": [ { "id": "enfants_presents", "texte": "…", "choix": ["oui", "non"] } ],
  "demarches": ["…"],
  "pieces": ["…"],
  "services": ["1308", "commissariat"],
  "a_verifier": ["…"],
  "a_valider": true,
  "danger_possible": true,
  "source": "hors_ligne | en_ligne",
  "ia_utilisee": false,
  "cerveau_version": "2026.11.30-1"
}
```

L'application affiche le **texte officiel** de chaque article à partir de son propre `corpus.json`, à partir de l'`id`.

### 6.5 Ce que fait `analyser()`, étape par étape

```
1. protections      taille, nombre d'appels, version du cerveau
2. masquage_secours retire encore les numéros de téléphone et les e-mails oubliés
3. chercher_candidats()   même recherche que l'application : 8 articles, 3 fiches
4. composer_reponse()     réponse hors ligne du serveur : servira de secours
5. ia.analyser()          l'IA reçoit le texte masqué, les 3 fiches, les 8 articles
                          (référence, explication, extrait) et les réponses aux questions
6. valider_reponse_ia()   contrôle (6.7) ; si refus → on garde la réponse de l'étape 4
7. renvoyer              format commun, "source": "en_ligne"
```

### 6.6 L'IA : un fournisseur interchangeable

Trois fournisseurs dans `ia/fournisseur.py`, choisis par `IA_FOURNISSEUR` :
- `gemini` : appel REST de l'**Interactions API**, sans bibliothèque Google, avec **`store: false`**. Sans lui, Google garde les échanges (55 jours en version payante, 1 jour en version gratuite, d'après sa documentation) ;
- `openai_compatible` : toute API au format OpenAI (`IA_URL`) ;
- `factice` : réponses fixes pour les tests ; `aucun` : pas d'IA.

- Le fournisseur et le modèle se choisissent dans `.env` : **les API que l'équipe fournira se branchent ici** (partie 12).
- Modèle conseillé au départ : `gemini-3.5-flash-lite` (rapide, peu coûteux), à comparer avec `gemini-3.8-flash` sur nos tests. **Ne pas utiliser `gemini-2.5-flash`** : à partir du 1er décembre 2026, Google redirige ses appels vers `gemini-3.5-flash-lite`.
- **Version payante obligatoire** : selon les conditions de Google, la version gratuite peut réutiliser les textes, avec relecture humaine.
- Réglages : température basse (0 à 0,2), réponse JSON imposée par un schéma, **délai maximal de 8 s côté serveur**, aucune recherche web. Tous réglables, à mesurer avec le vrai réseau.

**Consignes données à l'IA** (résumé de `consignes.py`) :
- répondre en français simple, au conditionnel ;
- choisir **uniquement** parmi les articles et les fiches fournis ; répondre `hors_champ` si rien ne convient ;
- ne jamais citer une peine, un montant ou un délai qui n'est pas dans les articles fournis ;
- ne jamais décider à la place de la personne ; recommander un professionnel ;
- ne jamais demander ni répéter un nom, un lieu ou un numéro.

### 6.7 Le contrôle `valider_reponse_ia()`

La réponse de l'IA est **refusée** si :
- elle cite un article qui n'est pas parmi les 8 candidats, ou une fiche qui n'est pas parmi les 3 ;
- son explication contient un nombre (peine, montant, délai, âge) absent des articles cités ;
- elle dépasse la longueur prévue (environ 150 mots) ;
- elle ne respecte pas le schéma JSON.

En cas de refus, on renvoie la réponse composée à l'étape 4, avec l'ordre des articles validés si possible. **La personne ne voit jamais d'erreur.**

### 6.8 Mettre le serveur en ligne

- **Développement :** `python manage.py runserver`, puis `adb reverse tcp:8000 tcp:8000` et `flutter build apk --release --dart-define=MJ_API_URL=http://127.0.0.1:8000 …`. **Sans `MJ_API_URL`, l'application reste hors ligne.** Le code réseau de Dart ne suit pas `usesCleartextTraffic` : c'est l'application qui refuse tout HTTP non chiffré hors `127.0.0.1` (`ClientHttp.adresseSure`).
- **Démonstration et production :** HTTPS obligatoire. Un serveur de 512 Mo à 1 Go devrait suffire (estimation). Hébergeur : `À COMPLÉTER`, de préférence en Côte d'Ivoire (partie 8).
- **La clé de l'IA reste sur le serveur.** Un jeton placé dans l'APK n'est pas un secret. Ce qui protège : la limite d'appels, les **quotas d'appels** et les **alertes de budget** chez le fournisseur. Une alerte de budget ne coupe pas la dépense à elle seule : vérifier s'il existe un vrai blocage automatique.

---

## 7. Passer du hors ligne au en ligne sans que ça se voie

### 7.1 L'orchestrateur (`Orchestrateur.analyser`)

```
1. Détecteur de danger                                  (toujours, sur le téléphone)
2. Réponse hors ligne                                   (toujours, < 1 s)
3. Mode en ligne activé et accord donné ?
     non → afficher la réponse hors ligne ;
           si la petite IA du téléphone est installée, ajouter son explication
           personnalisée dessous, au fur et à mesure (5.6). Fin.
     oui → masquer le texte, appeler /analyser
            réponse valide en moins de 4 s → afficher la réponse en ligne
            pas de réponse à 4 s          → afficher la réponse hors ligne ;
                                            si la réponse en ligne arrive avant 10 s,
                                            ajouter un court message « Précision »
            erreur ou rien à 10 s         → garder la réponse hors ligne, sans message
```

**Délais, tous réglables :** affichage à 4 s, « Précision » acceptée jusqu'à 10 s, IA coupée à 8 s côté serveur. À ajuster après des essais avec le vrai réseau.

**Règles :**
- même présentation des réponses dans les deux modes ;
- jamais de message d'erreur réseau, seulement un petit indicateur discret quand l'analyse en ligne a servi ;
- si `cerveau_version` diffère, l'application reste hors ligne ;
- aucune réponse n'est gardée en mémoire après la conversation.

### 7.2 L'accord de la personne

Les réglages existent déjà dans `SessionState` (`offlineOnly`, vrai par défaut, et `onlineConsentGranted`).

*Fait : en ligne seulement avec l'accord ; le texte masqué envoyé est affiché sous la réponse. À faire : le soulignement dans la zone de saisie.*

1. **Une seule activation**, dans les Réglages ou à la première proposition, avec une explication claire : ce qui part, où, ce qui est masqué, rien n'est gardé.
2. **Pendant la saisie**, en mode en ligne, les noms, lieux et numéros détectés sont **soulignés** dans la zone de saisie. La personne peut toucher un mot pour le masquer aussi.
3. **Appuyer sur Envoyer vaut accord** pour ce message. La bulle affichée montre la version masquée.

Ainsi, pas d'écran en plus, mais la personne voit ce qui part.

### 7.3 Le masquage (`Masqueur.masquer`)

Il faut améliorer celui qui existe (`FakeReportCryptoService.pseudonymize`). Nos essais avec des phrases inventées montrent qu'il laisse passer « Koffi », « Awa », « Anyama » et les textes en minuscules.

**Format unique**, celui déjà utilisé par le code : `[PERSONNE 1]`, `[LIEU 1]`, `[NUMÉRO MASQUÉ]`, `[EMAIL MASQUÉ]`.

À ajouter :
- **listes de prénoms et noms fréquents** en Côte d'Ivoire (Koffi, Kouassi, Yao, Awa, Aminata, Konan, N'Guessan, Traoré, Coulibaly…), en majuscules comme en minuscules ;
- **liste des villes, communes et quartiers** (Abidjan, Yopougon, Anyama, Gesco…) ;
- numéros de téléphone, e-mails, dates précises ;
- noms d'écoles, d'entreprises, de pharmacies (« pharmacie Sainte Marie »).

Django refait un **second filtre** sur les numéros et les e-mails, au cas où.

**Ne jamais envoyer :** photos, documents, son, historique de conversation. Seul le texte masqué part.

---

## 8. Sécurité, confidentialité, loi et déclarations

**Loi n° 2013-450 sur les données personnelles** (présente dans notre corpus) :
- **art. 21** : traiter des données sur la vie sexuelle ou la santé est interdit, sauf exceptions **autorisées et contrôlées par l'ARTCI** ;
- **art. 26** : un transfert vers un pays étranger demande une **autorisation préalable de l'ARTCI**. Cela vaut pour Gemini (serveurs de Google) **et pour notre serveur Django s'il est hébergé à l'étranger**. Préférer un hébergement en Côte d'Ivoire, sinon l'inclure dans la démarche ;
- **art. 7** : le traitement de numéros de téléphone demande aussi une autorisation préalable.

**Conséquences :**
- **hors ligne par défaut** : rien ne sort du téléphone, **même avec la petite IA**, qui tourne sur l'appareil ;
- en ligne : texte **anonymisé**, accord de la personne, rien d'enregistré, version payante de l'IA ;
- **dictée** : forcer la reconnaissance vocale **sur le téléphone** (`speech_to_text`, `onDevice: true`). Sinon le son peut partir chez Google **avant** tout masquage. Si le pack français hors ligne manque, proposer la saisie, jamais l'envoi du son ;
- hackathon : **données fictives uniquement** (TDR, art. 8) ;
- avant un vrai déploiement : démarche auprès de l'ARTCI.

Ces points sont à faire confirmer par un juriste.

**À dire honnêtement au jury** (TDR, art. 6 : pas de présentation trompeuse) :
- « les textes de loi ne sont jamais réécrits par l'IA », mais **pas** « 0 % d'erreur » : l'IA peut mal choisir ou mal expliquer, d'où le contrôle et l'orientation vers un professionnel ;
- notre serveur ne garde rien, mais Google conserve les échanges pendant une durée limitée, même en version payante ;
- les explications des fiches et du corpus sont relues ou **marquées « à valider »** ;
- le PDF et le dossier ne sont pas « chiffrés AES-256 » tant que ce n'est pas réel (partie 9).

**À déclarer dans la fiche technique** (TDR, art. 5 et 6 : ressources et outils d'IA réutilisés) :
- modèle `paraphrase-multilingual-MiniLM-L12-v2` (licence Apache 2.0, à vérifier) ;
- ONNX Runtime (licence MIT) et le paquet `flutter_onnxruntime` ;
- la petite IA du téléphone : Gemma 3 1B (conditions d'utilisation Gemma) ou Qwen (Apache 2.0), et le paquet `flutter_edge_ai` (MIT) ;
- l'API d'IA en ligne (Gemini ou autre) ;
- Django et Django Ninja ;
- paquets `pdf`, `qr_flutter`, `speech_to_text`, `flutter_tts` s'ils sont utilisés ;
- sources du corpus : Recueil officiel du MFFE, éditions d'ivoire-juriste.com (Code pénal, Code civil), scan officiel de l'Union africaine (Protocole de Maputo) ;
- idées reprises du projet Justice-AI : recherche hybride et Django Ninja. Écartés : ChromaDB, conversations enregistrées, recherche web, DeepSeek.

**Prérequis à corriger dans l'application** (relevés pendant l'analyse) :
- la branche de départ avait 2 tests en échec (compteur d'écrans, mention « Connexion requise ») ;
- des mentions de chiffrement sont inexactes : le dossier « chiffré » n'est qu'un brouillage réversible, et le « PDF AES-256 » est simulé ;
- le baoulé et le dioula sont encore proposés dans les Réglages : les marquer « bientôt, avec connexion » ou les masquer.

---

## 9. Dans le même chantier : rapport PDF, QR et voix

Ces éléments ne dépendent pas du mode en ligne. Ils remplacent des simulations actuelles.

**Voix, faite le 30/11/2026** (`lib/data/services/platform_speech_service.dart`) :
- lecture par la voix française **hors ligne** du téléphone (`flutter_tts`), la même en ligne et hors ligne : aucun texte envoyé pour le son ;
- numéros d'urgence dits chiffre par chiffre ; bouton « Arrêter » ; écoute de la question et des réponses possibles ;
- « Lire les réponses à voix haute » **coupée par défaut** (quelqu'un pourrait entendre), recoupée en quittant ; lecture arrêtée quand l'application passe au second plan ;
- dictée **sur le téléphone seulement** (`speech_to_text`, `onDevice`) ; permission micro demandée au premier appui.

| Élément | Paquet | Ce qu'il faut savoir |
|---|---|---|
| **Vrai PDF** du rapport | `pdf` | Fabriqué sur le téléphone, à partir de la réponse (articles, démarches, pièces, services). **Le paquet n'offre pas de chiffrement prêt à l'emploi** : ne pas annoncer « AES-256 ». En attendant, le PDF ne contient que du texte masqué. |
| **Vrai QR** scannable | `qr_flutter` | Sans serveur, un QR ne contient qu'un **court résumé** : références des articles, démarches, aucun nom. Les **2 minutes** limitent l'affichage, **pas une photo déjà prise** : le dire dans l'application. |
| **Dictée en français** | `speech_to_text` | Reconnaissance **sur le téléphone** obligatoire (`onDevice: true`, partie 8). Pack français absent : saisie au clavier. |
| **Lecture à voix haute** | `flutter_tts` | Voix française d'Android, souvent disponible hors ligne. |

Les langues locales viendront plus tard, en ligne seulement (partie 12).

---

## 10. Tests et mesures

### 10.1 Jeux de phrases (`tests_rag/`)

| Fichier | Contenu | Règle |
|---|---|---|
| `cas_dev.json` | Phrases pour régler le moteur : à ce jour **56 phrases écrites** par l'équipe de développement **et 28 versions « tapées vite »** générées automatiquement (sans accents, abréviations, fautes). À enrichir. | On peut les regarder pendant le réglage. |
| `cas_hors_champ.json` | Questions sans rapport (passeport, météo, impôts…). | Pour régler et mesurer l'abstention. |
| `cas_test.json` | Phrases **écrites par d'autres personnes**, jamais vues pendant le réglage. | **Ne jamais régler le moteur dessus** : elles mesurent la vraie qualité, une seule fois. |

Format :
```json
{ "texte": "mon gars me bastonne quand il a bu", "situation": "coups_conjoint",
  "articles_attendus": ["ci_cp_art383", "ci_cp_art381"] }
```

### 10.2 Ce qu'on mesure (`tests_rag/mesurer.py`)

- un bon article dans les **3** premiers, puis dans les **8** premiers ;
- la bonne situation reconnue ;
- le bon comportement sur les phrases hors champ ;
- la **parité** entre l'application et Django :
  - découpage des mots identique ;
  - mêmes tables BM25 (`index_mots.json`, `index_morceaux.json`) et mêmes mots ignorés ;
  - au moins 7 des 8 premiers articles en commun. Les petits écarts viennent d'arrondis de calcul entre le téléphone et le PC.

### 10.3 Résultats déjà mesurés (indicatifs)

Ces chiffres viennent des 84 phrases de `cas_dev` (56 écrites et 28 « tapées vite »), sur PC. Ils devront être refaits sur `cas_test.json`.

| Moteur | Bon article dans les 3 premiers (sur 84) | Dans les 8 premiers |
|---|---|---|
| Mots seuls | 53 | 68 |
| Mots + morceaux | 61 | 71 |
| Mots + morceaux + sens (modèle complet) | 69 | 74 |
| **Mots + morceaux + sens (modèle réduit, retenu)** | **68** | **76** |

**Moteur codé, fiches comprises** (84 phrases de réglage, version `2026.11-4f1f545d2b`) :

| Mesure | Avec le sens | Sans le sens |
|---|---|---|
| Bon article dans les 3 premiers / les 8 premiers (sur 84) | 68 / 76 | 61 / 71 |
| Bonne fiche classée en tête, avant la décision (42 phrases couvertes) | 39 | 38 |
| Bonne fiche proposée à la personne (sur 42) | 41 | 36 |
| Aucune fiche proposée, sujet sans fiche (sur 29) | 15 | 10 |
| Aucune fiche proposée, hors sujet (sur 20) | 14 | 10 |

**Ces chiffres sont optimistes** : les fiches et les phrases de réglage ont été écrites par la même personne. Et sur un sujet sans fiche, le moteur propose encore souvent une fiche voisine : **la confirmation par la personne est indispensable**.

**Essai sur Android** (émulateur, 30/11/2026), modèle réduit :

| Mesure | Résultat |
|---|---|
| Découpage Dart identique à notre algorithme Python | 16 sur 16 |
| Notre algorithme Python identique au découpeur officiel | 198 sur 198 (vocabulaire complet, sur PC) |
| Trois premiers articles identiques à Python | 14 sur 16 (seul le 3e change, à score très proche) |
| Temps par question | 50 ms en médiane, 107 ms au maximum |
| Mémoire en plus | 121 Mo |
| Chargement | 2 à 5 s sur émulateur (vocabulaire, puis modèle), à faire au déverrouillage |
| Bibliothèques natives | compatibles avec les pages mémoire de 16 Ko |

Taille de l'APK : environ **70 Mo** au lieu de 25 (moteur ONNX 29 Mo, modèle 17 Mo une fois compressé). Estimation.

**Reste à mesurer sur un vrai téléphone** (vitesse et mémoire) : `À COMPLÉTER`.

**Limite connue :** même avec le meilleur moteur, certaines phrases restent mal classées, par exemple « le tonton de la cour a déshabillé ma petite fille ». **C'est pourquoi on ne montre jamais directement les 3 premiers résultats** : les fiches et la confirmation (5.3) sont indispensables.

---

## 11. Ordre de réalisation

Livrables du hackathon attendus le **1er décembre 2026 à 12 h**. Chaque lot doit pouvoir se démontrer seul.

| Lot | Contenu | Fini quand |
|---|---|---|
| 0 | Prérequis : 2 tests, mentions de chiffrement inexactes, baoulé et dioula dans les Réglages | `flutter analyze` et `flutter test` sont propres. |
| 1 | Cerveau commun : script, format des fiches, **fiches 1 à 10** (brouillons relus) | `cerveau/build/` est généré et vérifié. |
| 2 | Moteur hors ligne en Dart : mots, morceaux, fiches, décision, composeur ; branché au chat et au rapport | Une démo complète sans internet, avec les vrais articles. |
| 3 | Modèle de sens dans l'application, avec les correctifs de 5.4 | Mesures sur un vrai téléphone, aucune régression. |
| 3 bis | Petite IA du téléphone (5.6) : téléchargement, explication progressive, contrôle, repli sur la fiche | Sur un vrai téléphone : explication contrôlée, et aucun blocage si l'IA est lente ou absente. |
| 4 | Django, recherche sans IA : `/sante`, `/analyser` avec `FournisseurFactice` | Tests de parité réussis. |
| 5 | IA et contrôle : `FournisseurGemini`, `valider_reponse_ia()` | Clé reçue ; tests de refus réussis. |
| 6 | Orchestrateur en ligne invisible et masquage dans la zone de saisie | Coupure réseau pendant une question : aucune erreur visible. |
| 7 | Rapport PDF, QR et voix en français (partie 9) | PDF et QR réels, dictée sur le téléphone. |
| 8 | Démonstration : serveur HTTPS, APK, vidéo de 2 minutes | La démo tourne en ligne et hors ligne. |

**État au 30/11/2026 :** lots 0 (tests ; il reste des mentions de chiffrement inexactes), 1 (fiches à relire), 2, 3 (à mesurer sur un vrai téléphone), 4, 5 (clé non reçue) et 6 (sans le soulignement) codés. Restent 3 bis, 7 et 8.

**Si le temps manque**, les lots 0 à 2 donnent déjà un vrai RAG hors ligne solide. Les lots suivants seront alors présentés honnêtement comme « en cours ».

---

## 12. À compléter par l'équipe

| Sujet | Ce qu'il faut | Qui |
|---|---|---|
| **IA en ligne** | Fournisseur, modèle, clé d'API, quotas et alertes de budget. **La clé se met dans `backend/.env`, jamais dans le dépôt ni dans une discussion.** | À COMPLÉTER |
| **Hébergement** | Hébergeur (de préférence en Côte d'Ivoire), nom de domaine, HTTPS | À COMPLÉTER |
| **Voix en français** | Choix et réglages de la dictée et de la lecture (partie 9) | À COMPLÉTER |
| **Langues locales, en ligne seulement** | Baoulé et dioula : reconnaissance, traduction, lecture. Pour le dioula, des modèles de voix existent (Meta MMS) ; pour le baoulé, aucun trouvé pour l'instant. **Pour le moment, tout est en français.** | À COMPLÉTER |
| **Phrases d'exemple des fiches** | Au moins 10 phrases par fiche, comme les gens parlent | Équipe, Aïcha |
| **Phrases de test réservées** | 10 par fiche, écrites par d'autres personnes, gardées à part | À COMPLÉTER |
| **Relecture juridique** | Les 60 explications « à valider » du corpus, et chaque fiche | À COMPLÉTER (expert droit du hackathon) |
| **Téléphone de test** | Mesures sur un vrai téléphone Android d'entrée de gamme | À COMPLÉTER |
| **Petite IA du téléphone** | Choix final du modèle (Gemma 3 1B ou Qwen) après essai sur un vrai téléphone ; où héberger le fichier du modèle ; lecture des conditions Gemma | À COMPLÉTER |

---

## 13. Ce qui a changé par rapport à la première proposition

| Proposition initiale | Décision |
|---|---|
| Proxy Cloudflare Worker | **Django**, avec le même moteur que l'application |
| Vecteurs précalculés seulement, sans modèle sur le téléphone | **Modèle de sens réduit (26 Mo) sur le téléphone**, vérifié sur Android |
| S'abstenir selon un score | **Danger, fiches, confirmation, hors champ** |
| Réponse hors ligne générée à partir des articles | **Fiches situations relues**, complétées par la petite IA du téléphone |
| Gemma sur le téléphone | **Retenu comme rédacteur hors ligne** (Gemma 3 1B ou Qwen), avec un rôle limité, un contrôle et un repli sur la fiche (5.6). Téléchargé après installation, pas dans l'APK. |
| Gemini 2.5 Flash | `gemini-3.5-flash-lite` ou `gemini-3.8-flash`, dans `.env` |
| Anonymisation automatique seule | Masquage amélioré, visible pendant la saisie, plus un second filtre sur le serveur |
| « 0 % hallucination », « 0 log » | Formulations honnêtes (partie 8) |
| Base de vecteurs (ChromaDB) | Inutile : 132 articles tiennent en mémoire |
| Voix, PDF et QR réels | Gardés, avec leurs limites (partie 9) |

---

## 14. Glossaire

| Mot | Sens simple |
|---|---|
| **RAG** | Chercher les bons textes, puis répondre seulement avec eux. |
| **IA (modèle de langage)** | Un programme qui écrit du texte. En ligne : une API puissante. Hors ligne : une petite IA sur le téléphone. |
| **Jeton** | Petit morceau de texte (une syllabe ou un mot court) : la vitesse d'une IA se compte en jetons par seconde. |
| **Corpus** | La base de textes de loi d'Aïcha (138 articles, dont 132 utilisés). |
| **Fiche situation** | Une situation fréquente avec sa réponse préparée et relue. |
| **BM25** | Une méthode classique pour retrouver un texte à partir de ses mots. |
| **Morceaux (n-grammes)** | Des bouts de 3 ou 4 lettres : ils retrouvent un mot même mal écrit. |
| **Vecteur, modèle de sens** | Une suite de nombres qui représente le sens d'une phrase. Deux phrases de même sens ont des vecteurs proches. |
| **RRF** | Une façon simple de fusionner plusieurs classements. |
| **ONNX, ONNX Runtime** | Un format de modèle et le moteur qui le fait tourner, sur téléphone comme sur serveur. |
| **int8, compression** | Stocker les nombres du modèle en version courte : le modèle passe de 470 à 26 Mo. |
| **Découpage (tokeniseur)** | Couper une phrase en petites pièces que le modèle comprend. |
| **Abstention** | Savoir dire « je ne sais pas » et orienter vers un humain. |
| **Masquage** | Remplacer noms, lieux et numéros par [PERSONNE 1], [LIEU 1]… avant tout envoi. |
| **ARTCI** | L'Autorité de régulation des télécommunications/TIC de Côte d'Ivoire, qui joue le rôle d'autorité de protection des données. |
