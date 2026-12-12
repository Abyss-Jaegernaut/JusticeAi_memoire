// Cartes de l'accueil : un exemple de question par domaine du droit couvert.
// Cliquer sur une carte remplit la zone de saisie avec la phrase, que la personne peut modifier avant d'envoyer.
export interface Carte { titre: string; puce: string; detail: string; phrase: string }

export const CARTES: Carte[] = [
  { titre: "Travail et CNPS", puce: "Travail", detail: "Licenciement, salaire, congés, stage, déclaration à la CNPS.", phrase: "Mon employeur m'a licencié sans préavis ni motif, quels sont mes droits ?" },
  { titre: "Terrain et foncier", puce: "Terrain", detail: "Certificat foncier, titre foncier, litige de terrain, achat au village.", phrase: "Comment obtenir un titre foncier pour mon terrain ?" },
  { titre: "Affaires et OHADA", puce: "Société", detail: "Créer une société, dettes, recouvrement, commerce.", phrase: "Je veux créer une SARL, quelles sont les règles à respecter ?" },
  { titre: "Famille", puce: "Famille", detail: "Pension alimentaire, divorce, mariage, enfants.", phrase: "Le père de mes enfants ne verse pas la pension alimentaire, que faire ?" },
  { titre: "Violences", puce: "Violences", detail: "Coups, menaces, harcèlement, mariage forcé.", phrase: "Mon conjoint me frappe et me menace." },
  { titre: "Un contrat ou un document", puce: "Mon contrat", detail: "Collez les clauses : je vous montre ce que la loi en dit.", phrase: "Dans mon contrat de stage il est écrit : le stagiaire ne perçoit aucune rémunération et travaille 50 heures par semaine. Est-ce permis ?" },
];
