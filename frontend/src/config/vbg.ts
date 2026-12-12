// Configuration propre au domaine « violences basées sur le genre » (reprise de Mon juriste).
// JusticeAi est plus général : tout ce qui ne vaut que pour ce domaine reste ici, pour pouvoir
// ajouter d'autres domaines (travail, foncier, OHADA...) sans toucher aux composants.

export interface Urgence { numero: string; libelle: string }

export const URGENCES_VBG: Urgence[] = [
  { numero: "1308", libelle: "1308 (gratuit)" },
  { numero: "116", libelle: "116 (gratuité à vérifier)" },
  { numero: "110", libelle: "Police 110 / 111 / 170" },
  { numero: "185", libelle: "SAMU 185" },
  { numero: "180", libelle: "Pompiers 180" },
];

export const NUMERO_ECOUTE_VBG = "1308";

export const SITUATIONS_VBG = [
  "Coups du conjoint", "Menaces", "Violences morales", "Violences sexuelles", "Enfant maltraité",
  "Mariage forcé", "Excision", "Chassé du logement", "Pension non payée",
];