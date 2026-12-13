import phrases from "./reactions.json";

// Phrases courtes préenregistrées : Libra réagit à voix haute dès que la question est comprise,
// pendant que la vraie réponse se prépare. Le choix se fait sur les mots de la question (pas sur le ton de la voix).
export const PREFIXE_REACTION = "live-reac-";

type Categorie = keyof typeof phrases;

function normaliser(texte: string) {
  return texte.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
}

const THEMES: [Categorie, RegExp][] = [
  ["agacement", /\b(marre|agace|agacant|enerve|enervant|ras le bol|n importe quoi|inadmissible|scandale|arnaque|abus|injuste|pas normal|toujours pas|encore une fois|fatigue de)/],
  ["urgent", /\b(police|gendarmerie|garde a vue|prison|tribunal|convoqu|plainte|menace|urgent|urgence|expuls|saisi|licencie|viol|agress|violence|danger|harcel)/],
  ["famille", /\b(divorce|heritage|succession|enfant|pension|mariage|epoux|epouse|mari|filiation|veuve|veuf)/],
  ["travail", /\b(salaire|licenci|employeur|contrat de travail|conge|demission|travail|patron|preavis|cnps|embauche|heures sup)/],
  ["logement", /\b(loyer|bail|locataire|proprietaire|logement|caution|bailleur|maison|terrain|titre foncier)/],
  ["entreprise", /\b(societe|sarl|entreprise|commerce|commercant|ohada|creance|faillite|associe|statuts|rccm)/],
];

// « Merci », « super merci beaucoup »… : un simple remerciement, sans question à chercher.
export function estRemerciement(texte: string) {
  return /^((ok|bon|alors|super|parfait|d accord|tres bien|genial|excellent) )*(merci|je vous remercie|je te remercie)( (beaucoup|bien|infiniment|mille fois|libra|pour tout|pour votre aide|c est gentil))*$/.test(normaliser(texte));
}

export function choisirReaction(texte: string, derniere = ""): { cle: string; phrase: string } {
  const t = normaliser(texte);
  const categorie: Categorie = estRemerciement(texte) ? "merci" : THEMES.find(([, motif]) => motif.test(t))?.[0] ?? "neutre";
  const liste: string[] = phrases[categorie];
  const choix = liste.map((phrase, i) => ({ phrase, i })).filter((x) => x.phrase !== derniere);
  const pris = choix[Math.floor(Math.random() * choix.length)] ?? { phrase: liste[0], i: 0 };
  return { cle: `${PREFIXE_REACTION}${categorie}-${pris.i}`, phrase: pris.phrase };
}
