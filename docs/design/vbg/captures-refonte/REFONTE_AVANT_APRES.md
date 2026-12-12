# Mon juriste — Refonte de l'interface : avant / après

Branche `refonte/ui-urgence` · 28/11/2026 · captures « avant » : branche `main` (`docs/captures_all_107/`), captures « après » : `docs/refonte/apres/`.

## En bref

- Objectif : une application qu'une personne en danger peut utiliser en quelques gestes, sans perdre la discrétion ni la sécurité promises dans le dossier Tech4Her.
- Accueil = conversation : écrire ou parler tout de suite, barre de saisie fixe, 1308 et Quitter toujours visibles.
- Design « verre liquide » en thème clair (eau de jour) et sombre (eau de nuit) ; le fond suit le moment de la journée (aube, jour, soir, nuit).
- Gestes de protection : retourner le téléphone pour masquer, trois secousses ou volume bas ×3 pour quitter ; un écran « Tester les gestes » permet de les vérifier sans rien déclencher.
- Leurres crédibles : Notes, Calculatrice et Météo, chacun avec son code secret.
- Pages refaites : Rapport en document, bibliothèque « Apprendre », « Qui contacter » selon le recours, navigation du dossier en bas, pavé numérique standard.
- Qualité : 132 tests automatisés verts ; tenue vérifiée à 320 dp de large et 200 % de texte.

## Écran par écran

### Accueil

![Accueil — avant / après](comparaisons/accueil.jpg)

- L'accueil devient la conversation elle-même, comme un assistant mobile : on écrit ou on parle tout de suite.
- La barre de saisie reste collée en bas et remonte avec le clavier ; seule la liste défile.
- Les numéros d'urgence restent en haut, 1308 et Quitter sont toujours à un geste.
- Petites pastilles de situations au-dessus de la saisie, et « Vous êtes en sécurité ici » animé en dessous.
- Thème clair (eau de jour) et sombre (eau de nuit), en verre liquide qui laisse voir la vidéo.

### Conversation

![Conversation — avant / après](comparaisons/conversation.jpg)

- Message de la personne dans une bulle à droite ; réponse en texte libre, sans cadre ni badges.
- La réponse arrive tout de suite sur le fond quand le sujet est reconnu, puis une seule question facultative.
- Réponses en boutons ronds ; « Écouter » et « 3 textes » (articles cités) en petites actions sous la réponse.

### Dictée vocale

![Dictée vocale — avant / après](comparaisons/dictee.jpg)

- La dictée se fait dans la barre de saisie, sans changer d'écran.
- Point rouge qui pulse, onde qui suit la voix, minuteur ; ✕ pour annuler, ✓ pour terminer.
- Le texte dicté arrive dans le champ pour être relu avant l'envoi.

### Menu latéral

![Menu latéral — avant / après](comparaisons/menu.jpg)

- Panneau en verre aux coins arrondis, « Nouvelle conversation » en pastille.
- Sections Explorer, Urgence et Mon espace ; sélection en pastille.
- Encart « Sans compte, sans nom » en bas ; plus de texte provisoire [DATE].

### Vos droits

![Vos droits — avant / après](comparaisons/droits.jpg)

- Cartes en verre liquide au lieu de blocs opaques.
- Navigation Droits · Options · Démarches · Aide · Rapport déplacée en bas, avec icônes.

### Vos options

![Vos options — avant / après](comparaisons/options.jpg)

- Même contenu (cinq options à égalité), fonds et couleurs harmonisés avec les deux thèmes.

### Démarches

![Démarches — avant / après](comparaisons/demarches.jpg)

- Étapes numérotées en verre, actions secondaires lisibles en clair comme en sombre.

### Qui contacter

![Qui contacter — avant / après](comparaisons/aide.jpg)

- Pour chaque recours (plainte, ordonnance de protection, garde et pension, aide juridictionnelle, soins, accompagnement), le service qui s'en occupe et ce qu'il est utile d'apporter.
- Les recours liés au sujet de la conversation passent en premier.
- Volontairement ni carte ni annuaire filtrable : la cartographie des services relève du défi 4.

### Rapport

![Rapport — avant / après](comparaisons/rapport.jpg)

- Le rapport devient un document à relire : faits pseudonymisés, analyse, textes cités, pièces à rassembler, démarches, service à contacter.
- États visibles (noms masqués, non enregistré), tuiles d'action, partage par QR code.

### Apprendre mes droits

![Apprendre mes droits — avant / après](comparaisons/apprendre.jpg)

- Une vraie bibliothèque : recherche, thèmes, fiche « À la une », collections.
- 9 fiches au lieu de 3, présentées comme des livres, à lire ou écouter hors ligne.

### Rouvrir un dossier

![Rouvrir un dossier — avant / après](comparaisons/ouvrir_dossier.jpg)

- Pavé numérique standard (1 2 3 / 4 5 6 / 7 8 9) à touches rondes : plus rapide en urgence que des chiffres mélangés.

### Consignes de discrétion

![Consignes de discrétion — avant / après](comparaisons/consignes.jpg)

- Une seule page remplace le guide, les traces d'installation, le test de l'appareil, les alertes de surveillance et le plan de sécurité.
- Seulement les réflexes utiles à l'assistant juridique ; la protection des traces numériques en soi relève du défi 1.

### Réglages

![Réglages — avant / après](comparaisons/reglages.jpg)

- Thème Auto / Heure / Clair / Sombre ; « Selon l'heure » par défaut (clair 6 h–18 h).
- Le fond change aussi à l'aube et au crépuscule.
- Discrétion : Retourner pour masquer, Trois secousses pour quitter, Tester les gestes.

### Leurre « Notes »

![Leurre « Notes » — avant / après](comparaisons/leurre_notes.jpg)

- Ressemble à une vraie application de notes : recherche, épinglées, couleurs, étiquettes, listes à cocher.
- Chaque note s'ouvre, se modifie ou se supprime. Le code secret tapé en titre déverrouille.

### Leurre « Calculatrice »

![Leurre « Calculatrice » — avant / après](comparaisons/leurre_calculatrice.jpg)

- Chiffres lisibles quel que soit le thème (ils disparaissaient en clair), touches rondes modernes.

### Leurre « Météo » (nouveau)

![Leurre « Météo » (nouveau) — avant / après](comparaisons/leurre_meteo.jpg)

- Nouveau camouflage : prévisions pour Abidjan, heure par heure et sur 7 jours.
- Le code secret se tape dans « Rechercher une ville ».

## Limites connues

- Les réponses de l'assistant restent simulées : aucune IA n'est encore branchée.
- L'annuaire et les textes de loi sont fictifs ou à valider ([NUMÉRO], [À VALIDER]).
- Les captures « après » sont des rendus de test : la vidéo de fond y est remplacée par son image fixe.
- Les seuils des gestes doivent encore être réglés sur de vrais téléphones.

## Refaire ce document

```
REFONTE_CAPTURES=1 flutter test test/golden/refonte_doc_captures_test.dart
python scripts/build_refonte_report.py
```
