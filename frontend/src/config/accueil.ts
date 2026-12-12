// Puces de l'accueil : des exemples de questions, un par domaine du droit couvert.
// Cliquer sur une puce remplit la zone de saisie avec la phrase, que la personne peut modifier.
export interface Puce { libelle: string; phrase: string; domaine: "travail" | "foncier" | "affaires" | "famille" | "vbg" }

export const PUCES: Puce[] = [
  { libelle: "Licenciement", phrase: "Mon employeur m'a licencié sans préavis ni motif.", domaine: "travail" },
  { libelle: "Salaire impayé", phrase: "Mon employeur ne me paie pas mon salaire depuis deux mois.", domaine: "travail" },
  { libelle: "Litige de terrain", phrase: "Quelqu'un a vendu mon terrain sans mon accord.", domaine: "foncier" },
  { libelle: "Certificat foncier", phrase: "Comment obtenir un certificat foncier pour mon terrain au village ?", domaine: "foncier" },
  { libelle: "Créer une société", phrase: "Je veux créer une société, quelles sont les règles ?", domaine: "affaires" },
  { libelle: "Dettes d'une entreprise", phrase: "Notre entreprise a des dettes, que prévoit la loi ?", domaine: "affaires" },
  { libelle: "Pension non payée", phrase: "Le père de mes enfants ne verse pas la pension.", domaine: "famille" },
  { libelle: "Violences", phrase: "Mon conjoint me frappe.", domaine: "vbg" },
];