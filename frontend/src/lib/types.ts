export type Statut = "reconnue" | "a_confirmer" | "hors_champ";

export interface Question { id: string; texte: string; choix: string[] }
export interface Situation { id: string; titre: string }
export interface ArticleCite { id: string; pourquoi: string }

// Reponse commune du backend (cerveau/schema_reponse.json).
export interface Reponse {
  statut: Statut;
  confirmee: boolean;
  situation_id: string | null;
  situations_proposees: Situation[];
  articles: ArticleCite[];
  explication: string;
  pour_votre_cas?: string;
  direct?: { texte: string; sources: { id: string; extrait: string }[]; a_verifier?: string[] };
  explicatif?: { resume: string; points: { id: string; extrait: string; explication: string }[]; non_traite: string[] };
  questions: Question[];
  demarches: string[];
  pieces: string[];
  services: string[];
  a_verifier: string[];
  a_valider?: boolean;
  danger_possible?: boolean;
  domaine?: string;
  source: "hors_ligne" | "en_ligne";
  ia_utilisee: boolean;
  cerveau_version: string;
}

export interface Contexte {
  situation_id?: string | null;
  reponses?: Record<string, string>;
  refus?: boolean;
}
export interface ArticleDetail {
  id: string;
  loi: string;
  reference: string;
  texte: string;
  explication: string;
  a_valider: boolean;
}

export interface ServiceDetail {
  id: string;
  nom: string;
  numero: string | null;
}

export interface Details {
  articles: ArticleDetail[];
  services: ServiceDetail[];
}
