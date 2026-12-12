import { masquer } from "./masquage";
import type { Contexte, Details, Reponse } from "./types";

export class ErreurApi extends Error {
  constructor(public code: number, message: string) { super(message); }
}

let versionCache: string | null = null;

export async function versionCerveau(): Promise<string> {
  if (versionCache) return versionCache;
  const r = await fetch("/api/v1/sante", { cache: "no-store" });
  if (!r.ok) throw new ErreurApi(r.status, "Le serveur ne répond pas.");
  versionCache = (await r.json()).cerveau_version as string;
  return versionCache;
}

export async function analyser(texte: string, pour: "moi" | "proche", contexte: Contexte): Promise<Reponse> {
  const corps = { cerveau_version: await versionCerveau(), texte: masquer(texte), pour, contexte };
  const r = await fetch("/api/v1/analyser", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(corps),
  });
  if (r.status === 409) { versionCache = null; throw new ErreurApi(409, "Le serveur a été mis à jour. Réessayez."); }
  if (r.status === 429) throw new ErreurApi(429, "Trop de demandes. Patientez une minute.");
  if (r.status === 413) throw new ErreurApi(413, "Le texte est vide ou trop long.");
  if (!r.ok) throw new ErreurApi(r.status, "Une erreur est survenue. Réessayez.");
  return (await r.json()) as Reponse;
}
// Texte des articles et noms des services cités : n'envoie que des identifiants.
export async function lireDetails(articles: string[], services: string[]): Promise<Details> {
  const r = await fetch("/api/v1/details", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ cerveau_version: await versionCerveau(), articles, services }),
  });
  if (r.status === 409) versionCache = null;
  if (!r.ok) throw new ErreurApi(r.status, "Détails indisponibles.");
  return (await r.json()) as Details;
}
// Le mode Live (conversation vocale en direct) n'est propose que si le serveur l'a active.
export async function liveDisponible(): Promise<boolean> {
  try {
    const r = await fetch("/api/v1/sante", { cache: "no-store" });
    return r.ok && Boolean((await r.json()).live);
  } catch {
    return false;
  }
}