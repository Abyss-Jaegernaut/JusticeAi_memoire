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

export interface MessageAnterieur { role: "moi" | "ia"; texte: string }

export async function analyser(texte: string, pour: "moi" | "proche", contexte: Contexte, document = "", historique: MessageAnterieur[] = [], vocal = false): Promise<Reponse> {
  const corps = { cerveau_version: await versionCerveau(), texte, pour, contexte, ...(document ? { document } : {}), ...(historique.length ? { historique } : {}), ...(vocal ? { vocal } : {}) };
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
// Document ou photo joint a la question : le serveur en lit le texte (OCR local) et ne garde rien.
export interface DocumentLu { texte: string; pages: number; confiance: number | null; ocr: boolean; tronque: boolean }

// Reduit une photo de telephone avant l'envoi : plus rapide et assez nette pour la lecture.
async function reduire(f: File): Promise<File> {
  if (!f.type.startsWith("image/") || f.type === "image/gif") return f;
  try {
    const bmp = await createImageBitmap(f);
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")?.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.9));
    return blob ? new File([blob], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
  } catch { return f; }
}

export async function lireDocument(fichier: File): Promise<DocumentLu & { fichier: File }> {
  const f = await reduire(fichier);
  if (f.size > 8 * 1024 * 1024) throw new ErreurApi(413, "Fichier trop lourd (8 Mo au maximum).");
  const forme = new FormData();
  forme.append("fichier", f, f.name);
  let r: Response;
  try { r = await fetch("/api/v1/document", { method: "POST", body: forme }); }
  catch { throw new ErreurApi(0, "Impossible de joindre le serveur."); }
  if (!r.ok) {
    let message = "Ce document n'a pas pu être lu.";
    try { message = ((await r.json()) as { erreur?: string }).erreur ?? message; } catch { /* corps vide */ }
    throw new ErreurApi(r.status, message);
  }
  return { ...((await r.json()) as DocumentLu), fichier: f };
}
