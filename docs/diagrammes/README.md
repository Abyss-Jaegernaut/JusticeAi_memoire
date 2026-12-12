# Diagrammes

Dossier reserve aux diagrammes du projet. Ils seront realises plus tard, au fil de l'avancement du code.

## Convention

- Chaque diagramme a sa **source** versionnee (`.puml` PlantUML ou `.mmd` Mermaid) et son **export** (`.png` ou `.svg`) a cote.
- Nom : `NN_sujet.ext` (`NN` = numero d'ordre dans le dossier).
- On modifie la source, jamais l'image seule.

## Contenu

| Dossier | Contenu | Etat |
|---|---|---|
| `uml/` | Cas d'utilisation, classes (donnees, moteur), sequence d'une question, activite d'ingestion | Fait (phase de cadrage) |
| `architecture/` | Vue d'ensemble : front, API Django, RAG, cerveau, voix, fournisseurs d'IA | A faire |
| `sequences/` | Parcours detailles : question ecrite, question vocale en dioula, abstention | A faire |
| `deploiement/` | Hebergement (front Vercel, API, base, poste de soutenance) | A faire |