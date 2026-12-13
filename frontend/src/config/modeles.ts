// Modeles de documents : des trames usuelles a remplir, pour preparer un contrat ou un courrier sans partir d'une page blanche.
// Ce sont des modeles indicatifs : ils ne remplacent pas le conseil d'un avocat ou d'un notaire.
export interface Champ { id: string; label: string; type?: "text" | "textarea" | "date"; aide?: string; groupe: string }
export interface Section { titre?: string; texte: string }
export interface Lien { nom: string; href: string }
export interface Modele {
  id: string;
  titre: string;
  resume: string;
  categorie: "Contrats" | "Courriers" | "Attestations";
  champs: Champ[];
  generer: (v: Record<string, string>) => { titre: string; sections: Section[] };
  liens: Lien[];
  remarque?: string;
}

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
type V = Record<string, string>;

// Valeur saisie, ou un blanc visible « [ … ] » a completer.
const t = (v: V, id: string, nom: string) => (v[id]?.trim() ? v[id].trim() : `[${nom}]`);
const d = (v: V, id: string, nom: string) => {
  const s = v[id]?.trim();
  const m = s && /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? `${Number(m[3]) === 1 ? "1er" : Number(m[3])} ${MOIS[Number(m[2]) - 1]} ${m[1]}` : `[${nom}]`;
};
const fait = (v: V) => `Fait à ${t(v, "ville", "ville")}, le ${d(v, "date", "date de signature")}, en deux exemplaires originaux, un pour chaque partie.`;
const signatures = (a: string, b: string): Section => ({ texte: `${a}\t\t\t\t\t${b}\n(signature précédée de « Lu et approuvé »)` });
const lienArt = (id: string) => `/bibliotheque/article?id=${encodeURIComponent(id)}`;
const lienRecherche = (q: string) => `/bibliotheque?q=${encodeURIComponent(q)}`;

const ville_date: Champ[] = [
  { id: "ville", label: "Fait à (ville)", groupe: "Signature" },
  { id: "date", label: "Date de signature", type: "date", groupe: "Signature" },
];

export const MODELES: Modele[] = [
  {
    id: "bail-habitation",
    titre: "Contrat de bail d'habitation",
    resume: "Louer un logement : loyer, durée, garantie, état des lieux, fin du bail.",
    categorie: "Contrats",
    champs: [
      { id: "bailleur", label: "Nom du bailleur (propriétaire)", groupe: "Bailleur" },
      { id: "bailleur_adresse", label: "Adresse du bailleur", groupe: "Bailleur" },
      { id: "locataire", label: "Nom du locataire", groupe: "Locataire" },
      { id: "locataire_adresse", label: "Adresse actuelle du locataire", groupe: "Locataire" },
      { id: "bien", label: "Adresse du logement loué", groupe: "Logement" },
      { id: "description", label: "Description du logement", aide: "Ex. appartement de 3 pièces, cuisine, douche", type: "textarea", groupe: "Logement" },
      { id: "debut", label: "Début du bail", type: "date", groupe: "Conditions" },
      { id: "duree", label: "Durée", aide: "Ex. 12 mois renouvelables", groupe: "Conditions" },
      { id: "loyer", label: "Loyer mensuel (FCFA)", groupe: "Conditions" },
      { id: "charges", label: "Charges mensuelles (eau, électricité…)", aide: "Ou « à la charge du locataire »", groupe: "Conditions" },
      { id: "jour", label: "Paiement le … de chaque mois", aide: "Ex. 5", groupe: "Conditions" },
      { id: "garantie", label: "Dépôt de garantie (FCFA)", groupe: "Conditions" },
      { id: "preavis", label: "Préavis de départ", aide: "Ex. 3 mois", groupe: "Conditions" },
      ...ville_date,
    ],
    generer: (v) => ({
      titre: "CONTRAT DE BAIL À USAGE D'HABITATION",
      sections: [
        { titre: "Entre les soussignés", texte: `${t(v, "bailleur", "nom du bailleur")}, demeurant à ${t(v, "bailleur_adresse", "adresse du bailleur")}, ci-après « le Bailleur »,\n\net\n\n${t(v, "locataire", "nom du locataire")}, demeurant à ${t(v, "locataire_adresse", "adresse du locataire")}, ci-après « le Locataire ».\n\nIl a été convenu ce qui suit.` },
        { titre: "Article 1 — Objet", texte: `Le Bailleur donne en location au Locataire, qui l'accepte, le logement situé à ${t(v, "bien", "adresse du logement")}, décrit ainsi : ${t(v, "description", "description du logement")}. Le logement est loué à usage exclusif d'habitation.` },
        { titre: "Article 2 — Durée", texte: `Le bail est conclu pour une durée de ${t(v, "duree", "durée")}, à compter du ${d(v, "debut", "date de début")}.` },
        { titre: "Article 3 — Loyer", texte: `Le loyer mensuel est fixé à ${t(v, "loyer", "montant du loyer")} FCFA. Il est payable d'avance, le ${t(v, "jour", "jour")} de chaque mois, contre quittance remise par le Bailleur.` },
        { titre: "Article 4 — Charges", texte: `Les charges (eau, électricité et autres consommations) sont fixées ainsi : ${t(v, "charges", "charges")}.` },
        { titre: "Article 5 — Dépôt de garantie", texte: `Le Locataire verse au Bailleur, à la signature, un dépôt de garantie de ${t(v, "garantie", "montant du dépôt")} FCFA. Il sera restitué en fin de bail, après déduction des sommes éventuellement dues pour loyers, charges ou réparations locatives.` },
        { titre: "Article 6 — État des lieux", texte: "Un état des lieux est établi contradictoirement à l'entrée et à la sortie du Locataire, et signé par les deux parties." },
        { titre: "Article 7 — Obligations du Locataire", texte: "Le Locataire paie le loyer et les charges aux échéances, use du logement en bon père de famille, l'entretient et assure les réparations locatives. Il ne sous-loue pas et ne cède pas le bail sans l'accord écrit du Bailleur." },
        { titre: "Article 8 — Obligations du Bailleur", texte: "Le Bailleur remet le logement en bon état d'usage, en assure la jouissance paisible et effectue les grosses réparations." },
        { titre: "Article 9 — Fin du bail", texte: `Chaque partie peut mettre fin au bail en prévenant l'autre par écrit, avec un préavis de ${t(v, "preavis", "durée du préavis")}. Le non-paiement du loyer à l'échéance peut entraîner la résiliation du bail, après mise en demeure restée sans effet.` },
        { titre: "Article 10 — Litiges", texte: "Les parties cherchent d'abord une solution amiable. À défaut, le litige est porté devant la juridiction compétente du lieu de situation du logement." },
        { texte: fait(v) },
        signatures("Le Bailleur", "Le Locataire"),
      ],
    }),
    liens: [{ nom: "Textes sur le bail", href: lienRecherche("bail") }],
    remarque: "Avant de fixer le dépôt de garantie et les avances de loyer, vérifiez les plafonds prévus par la loi ivoirienne sur le bail d'habitation.",
  },
  {
    id: "vente-marchandises",
    titre: "Contrat de vente de marchandises",
    resume: "Vendre ou acheter des marchandises : prix, paiement, livraison, retards.",
    categorie: "Contrats",
    champs: [
      { id: "vendeur", label: "Nom du vendeur", groupe: "Vendeur" },
      { id: "vendeur_adresse", label: "Adresse du vendeur", groupe: "Vendeur" },
      { id: "acheteur", label: "Nom de l'acheteur", groupe: "Acheteur" },
      { id: "acheteur_adresse", label: "Adresse de l'acheteur", groupe: "Acheteur" },
      { id: "marchandise", label: "Marchandises vendues", aide: "Nature, qualité, marque…", type: "textarea", groupe: "Vente" },
      { id: "quantite", label: "Quantité", groupe: "Vente" },
      { id: "prix", label: "Prix total (FCFA)", groupe: "Vente" },
      { id: "paiement", label: "Modalités de paiement", aide: "Ex. 50 % à la commande, solde à la livraison", type: "textarea", groupe: "Vente" },
      { id: "lieu", label: "Lieu de livraison", groupe: "Livraison" },
      { id: "delai", label: "Date ou délai de livraison", groupe: "Livraison" },
      { id: "penalite", label: "Pénalité de retard", aide: "Ex. 1 % du prix par semaine de retard", groupe: "Livraison" },
      ...ville_date,
    ],
    generer: (v) => ({
      titre: "CONTRAT DE VENTE DE MARCHANDISES",
      sections: [
        { titre: "Entre les soussignés", texte: `${t(v, "vendeur", "nom du vendeur")}, demeurant à ${t(v, "vendeur_adresse", "adresse du vendeur")}, ci-après « le Vendeur »,\n\net\n\n${t(v, "acheteur", "nom de l'acheteur")}, demeurant à ${t(v, "acheteur_adresse", "adresse de l'acheteur")}, ci-après « l'Acheteur ».` },
        { titre: "Article 1 — Objet", texte: `Le Vendeur vend à l'Acheteur, qui l'accepte, les marchandises suivantes : ${t(v, "marchandise", "marchandises")}, en quantité de ${t(v, "quantite", "quantité")}.` },
        { titre: "Article 2 — Prix", texte: `Le prix total est de ${t(v, "prix", "prix")} FCFA.` },
        { titre: "Article 3 — Paiement", texte: `Le paiement s'effectue ainsi : ${t(v, "paiement", "modalités de paiement")}. Un reçu est remis pour chaque versement.` },
        { titre: "Article 4 — Livraison", texte: `Le Vendeur livre les marchandises à ${t(v, "lieu", "lieu de livraison")}, au plus tard le ${t(v, "delai", "date ou délai")}. Les risques passent à l'Acheteur à la remise des marchandises.` },
        { titre: "Article 5 — Conformité", texte: "À la livraison, l'Acheteur vérifie la quantité et l'état des marchandises et signale par écrit tout défaut ou manquant sans délai. Le Vendeur répond de la conformité des marchandises à leur description." },
        { titre: "Article 6 — Retard", texte: `En cas de retard de livraison, le Vendeur doit une pénalité de ${t(v, "penalite", "pénalité")}. En cas de retard de paiement, l'Acheteur doit un intérêt au taux légal, après mise en demeure.` },
        { titre: "Article 7 — Force majeure", texte: "Aucune partie n'est responsable d'un manquement causé par un événement imprévisible et irrésistible, à condition d'en informer l'autre sans délai." },
        { titre: "Article 8 — Litiges", texte: "Les parties cherchent d'abord une solution amiable. À défaut, le litige est porté devant la juridiction compétente." },
        { texte: fait(v) },
        signatures("Le Vendeur", "L'Acheteur"),
      ],
    }),
    liens: [
      { nom: "Vente commerciale, art. 234 (champ d'application)", href: lienArt("ohada-audcg-2010#article-234") },
      { nom: "Vente commerciale, art. 252 (livraison)", href: lienArt("ohada-audcg-2010#article-252") },
      { nom: "Vente commerciale, art. 271 (paiement)", href: lienArt("ohada-audcg-2010#article-271") },
    ],
    remarque: "Entre commerçants, la vente de marchandises relève de l'Acte uniforme OHADA sur le droit commercial général.",
  },
  {
    id: "prestation-services",
    titre: "Contrat de prestation de services",
    resume: "Confier ou réaliser une mission : travaux, conseil, création, livrables, paiement.",
    categorie: "Contrats",
    champs: [
      { id: "prestataire", label: "Nom du prestataire", groupe: "Prestataire" },
      { id: "prestataire_adresse", label: "Adresse du prestataire", groupe: "Prestataire" },
      { id: "client", label: "Nom du client", groupe: "Client" },
      { id: "client_adresse", label: "Adresse du client", groupe: "Client" },
      { id: "mission", label: "Description de la mission", type: "textarea", groupe: "Mission" },
      { id: "livrables", label: "Ce qui sera remis au client", type: "textarea", groupe: "Mission" },
      { id: "debut", label: "Début de la mission", type: "date", groupe: "Mission" },
      { id: "delai", label: "Durée ou date de fin", groupe: "Mission" },
      { id: "prix", label: "Prix (FCFA)", groupe: "Prix" },
      { id: "paiement", label: "Modalités de paiement", aide: "Ex. 30 % à la signature, solde à la remise", type: "textarea", groupe: "Prix" },
      { id: "preavis", label: "Préavis de résiliation", aide: "Ex. 15 jours", groupe: "Prix" },
      ...ville_date,
    ],
    generer: (v) => ({
      titre: "CONTRAT DE PRESTATION DE SERVICES",
      sections: [
        { titre: "Entre les soussignés", texte: `${t(v, "prestataire", "nom du prestataire")}, demeurant à ${t(v, "prestataire_adresse", "adresse du prestataire")}, ci-après « le Prestataire »,\n\net\n\n${t(v, "client", "nom du client")}, demeurant à ${t(v, "client_adresse", "adresse du client")}, ci-après « le Client ».` },
        { titre: "Article 1 — Objet", texte: `Le Client confie au Prestataire la mission suivante : ${t(v, "mission", "description de la mission")}.` },
        { titre: "Article 2 — Livrables", texte: `Le Prestataire remet au Client : ${t(v, "livrables", "livrables")}.` },
        { titre: "Article 3 — Durée", texte: `La mission commence le ${d(v, "debut", "date de début")} et se termine : ${t(v, "delai", "durée ou date de fin")}.` },
        { titre: "Article 4 — Prix et paiement", texte: `Le prix de la mission est de ${t(v, "prix", "prix")} FCFA, payable ainsi : ${t(v, "paiement", "modalités de paiement")}.` },
        { titre: "Article 5 — Obligations du Prestataire", texte: "Le Prestataire exécute la mission avec soin, dans les délais convenus, et tient le Client informé de l'avancement. Il est libre de son organisation : il n'est pas lié au Client par un lien de subordination." },
        { titre: "Article 6 — Obligations du Client", texte: "Le Client fournit au Prestataire les informations et accès nécessaires et paie le prix aux échéances prévues." },
        { titre: "Article 7 — Propriété des livrables", texte: "Les livrables sont cédés au Client après paiement intégral du prix. Le Prestataire conserve le droit de mentionner la mission dans ses références, sauf avis contraire du Client." },
        { titre: "Article 8 — Confidentialité", texte: "Chaque partie garde confidentielles les informations reçues de l'autre dans le cadre du contrat, pendant sa durée et après son terme." },
        { titre: "Article 9 — Résiliation", texte: `Chaque partie peut résilier le contrat par écrit avec un préavis de ${t(v, "preavis", "préavis")}. Les travaux déjà réalisés restent dus.` },
        { titre: "Article 10 — Litiges", texte: "Les parties cherchent d'abord une solution amiable. À défaut, le litige est porté devant la juridiction compétente." },
        { texte: fait(v) },
        signatures("Le Prestataire", "Le Client"),
      ],
    }),
    liens: [{ nom: "Textes sur les contrats", href: lienRecherche("contrat") }],
  },
  {
    id: "reconnaissance-dette",
    titre: "Reconnaissance de dette",
    resume: "Écrire qu'on doit une somme, avec les échéances de remboursement.",
    categorie: "Contrats",
    champs: [
      { id: "debiteur", label: "Nom du débiteur (celui qui doit)", groupe: "Débiteur" },
      { id: "debiteur_adresse", label: "Adresse du débiteur", groupe: "Débiteur" },
      { id: "debiteur_piece", label: "Pièce d'identité du débiteur", aide: "Type et numéro", groupe: "Débiteur" },
      { id: "creancier", label: "Nom du créancier (celui qui prête)", groupe: "Créancier" },
      { id: "creancier_adresse", label: "Adresse du créancier", groupe: "Créancier" },
      { id: "montant", label: "Montant en chiffres (FCFA)", groupe: "Dette" },
      { id: "montant_lettres", label: "Montant en lettres", groupe: "Dette" },
      { id: "origine", label: "Origine de la dette", aide: "Ex. prêt remis en espèces le …", type: "textarea", groupe: "Dette" },
      { id: "remboursement", label: "Modalités de remboursement", aide: "Ex. 5 versements de 100 000 FCFA, le 5 de chaque mois", type: "textarea", groupe: "Dette" },
      { id: "interets", label: "Intérêts", aide: "Ex. sans intérêts", groupe: "Dette" },
      ...ville_date,
    ],
    generer: (v) => ({
      titre: "RECONNAISSANCE DE DETTE",
      sections: [
        { texte: `Je soussigné(e) ${t(v, "debiteur", "nom du débiteur")}, demeurant à ${t(v, "debiteur_adresse", "adresse du débiteur")}, titulaire de la pièce d'identité ${t(v, "debiteur_piece", "pièce d'identité")}, reconnais devoir à ${t(v, "creancier", "nom du créancier")}, demeurant à ${t(v, "creancier_adresse", "adresse du créancier")}, la somme de ${t(v, "montant", "montant")} FCFA (${t(v, "montant_lettres", "montant en lettres")} francs CFA).` },
        { titre: "Origine de la dette", texte: t(v, "origine", "origine de la dette") },
        { titre: "Remboursement", texte: `Je m'engage à rembourser cette somme ainsi : ${t(v, "remboursement", "modalités de remboursement")}.` },
        { titre: "Intérêts", texte: t(v, "interets", "intérêts") },
        { titre: "Défaut de paiement", texte: "En cas de non-paiement d'une échéance à sa date, la totalité de la somme restant due devient immédiatement exigible, après mise en demeure restée sans effet." },
        { texte: fait(v).replace(", en deux exemplaires originaux, un pour chaque partie", "") },
        { texte: `Mention manuscrite à recopier par le débiteur : « Bon pour la somme de ${t(v, "montant_lettres", "montant en lettres")} francs CFA ».\n\nSignature du débiteur :` },
      ],
    }),
    liens: [{ nom: "Textes sur les dettes", href: lienRecherche("dette") }],
    remarque: "Le débiteur écrit lui-même la mention « Bon pour… » et signe. Chaque partie garde un exemplaire.",
  },
  {
    id: "mise-en-demeure",
    titre: "Lettre de mise en demeure",
    resume: "Réclamer un paiement ou l'exécution d'une obligation avant d'aller plus loin.",
    categorie: "Courriers",
    champs: [
      { id: "expediteur", label: "Votre nom", groupe: "Vous" },
      { id: "expediteur_adresse", label: "Votre adresse", groupe: "Vous" },
      { id: "destinataire", label: "Nom du destinataire", groupe: "Destinataire" },
      { id: "destinataire_adresse", label: "Adresse du destinataire", groupe: "Destinataire" },
      { id: "objet", label: "Ce qui est dû", aide: "Ex. paiement de la facture n° 12 du 3 octobre", type: "textarea", groupe: "Demande" },
      { id: "montant", label: "Montant réclamé (FCFA)", groupe: "Demande" },
      { id: "delai", label: "Délai accordé", aide: "Ex. 8 jours", groupe: "Demande" },
      ...ville_date,
    ],
    generer: (v) => ({
      titre: "MISE EN DEMEURE",
      sections: [
        { texte: `${t(v, "expediteur", "votre nom")}\n${t(v, "expediteur_adresse", "votre adresse")}\n\nÀ l'attention de ${t(v, "destinataire", "nom du destinataire")}\n${t(v, "destinataire_adresse", "adresse du destinataire")}\n\n${t(v, "ville", "ville")}, le ${d(v, "date", "date")}` },
        { titre: "Objet : mise en demeure", texte: "Lettre remise contre décharge ou envoyée avec accusé de réception." },
        { texte: `Madame, Monsieur,\n\nJe constate que ${t(v, "objet", "ce qui est dû")} n'a pas été exécuté à ce jour, malgré mes demandes précédentes.\n\nJe vous mets donc en demeure de vous acquitter de la somme de ${t(v, "montant", "montant")} FCFA dans un délai de ${t(v, "delai", "délai")} à compter de la réception de cette lettre.` },
        { texte: "À défaut, je me réserve le droit d'engager toute procédure utile pour obtenir le paiement, y compris devant la juridiction compétente, et de vous en réclamer les frais.\n\nJe reste disponible pour trouver une solution amiable avant l'expiration de ce délai.\n\nVeuillez agréer, Madame, Monsieur, mes salutations distinguées." },
        { texte: `${t(v, "expediteur", "votre nom")}\n(signature)` },
      ],
    }),
    liens: [{ nom: "Textes sur la mise en demeure", href: lienRecherche("mise en demeure") }],
    remarque: "Gardez une preuve de l'envoi ou de la remise (accusé de réception, décharge signée).",
  },
  {
    id: "attestation-hebergement",
    titre: "Attestation d'hébergement",
    resume: "Certifier sur l'honneur qu'on héberge quelqu'un à son domicile.",
    categorie: "Attestations",
    champs: [
      { id: "hebergeur", label: "Nom de la personne qui héberge", groupe: "Hébergeur" },
      { id: "hebergeur_naissance", label: "Date et lieu de naissance", groupe: "Hébergeur" },
      { id: "hebergeur_adresse", label: "Adresse du logement", groupe: "Hébergeur" },
      { id: "hebergeur_piece", label: "Pièce d'identité", aide: "Type et numéro", groupe: "Hébergeur" },
      { id: "heberge", label: "Nom de la personne hébergée", groupe: "Hébergé" },
      { id: "heberge_naissance", label: "Date et lieu de naissance", groupe: "Hébergé" },
      { id: "depuis", label: "Hébergée depuis le", type: "date", groupe: "Hébergé" },
      ...ville_date,
    ],
    generer: (v) => ({
      titre: "ATTESTATION D'HÉBERGEMENT",
      sections: [
        { texte: `Je soussigné(e) ${t(v, "hebergeur", "nom de l'hébergeur")}, né(e) ${t(v, "hebergeur_naissance", "date et lieu de naissance")}, demeurant à ${t(v, "hebergeur_adresse", "adresse du logement")}, titulaire de la pièce d'identité ${t(v, "hebergeur_piece", "pièce d'identité")},\n\natteste sur l'honneur héberger à mon domicile ${t(v, "heberge", "nom de la personne hébergée")}, né(e) ${t(v, "heberge_naissance", "date et lieu de naissance")}, depuis le ${d(v, "depuis", "date")}.` },
        { texte: "Cette attestation est établie pour servir et valoir ce que de droit." },
        { texte: `Fait à ${t(v, "ville", "ville")}, le ${d(v, "date", "date")}.\n\nSignature :` },
      ],
    }),
    liens: [],
    remarque: "Joignez une copie de la pièce d'identité de l'hébergeur et un justificatif de domicile récent si l'administration le demande.",
  },
];
