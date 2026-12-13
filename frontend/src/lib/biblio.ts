// Bibliotheque : acces en lecture aux textes de loi du serveur, favoris gardes dans ce navigateur seulement.
export interface TexteResume { id: string; titre: string; domaine: string; nb: number }
export interface ArticleResume { id: string; reference: string; apercu: string; loi?: string; domaine?: string }
export interface Liste { textes: TexteResume[]; total_articles: number }
export interface Section { avant: string; titre: string }
export interface TexteDetail { id: string; titre: string; domaine: string; articles: ArticleResume[]; sections?: Section[] }
export interface Voisin { id: string; reference: string }
export interface ArticleDetail {
  id: string; loi: string; reference: string; domaine: string; texte: string; a_valider: boolean;
  doc: string; position: number; sur: number; precedent: Voisin | null; suivant: Voisin | null;
}

async function lire<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status === 404 ? "Introuvable." : "Le serveur ne répond pas.");
  return (await r.json()) as T;
}

export const listerTextes = () => lire<Liste>("/api/v1/bibliotheque");
export const lireTexte = (doc: string) => lire<TexteDetail>(`/api/v1/bibliotheque/texte?doc=${encodeURIComponent(doc)}`);
export const lireArticle = (id: string) => lire<ArticleDetail>(`/api/v1/bibliotheque/article?id=${encodeURIComponent(id)}`);
export const chercher = (q: string, domaine = "", doc = "") =>
  lire<{ resultats: ArticleResume[]; total: number; mots?: string[] }>(`/api/v1/bibliotheque/recherche?q=${encodeURIComponent(q)}${domaine ? `&domaine=${encodeURIComponent(domaine)}` : ""}${doc ? `&doc=${encodeURIComponent(doc)}` : ""}`);

export const lienArticle = (id: string) => `/bibliotheque/article?id=${encodeURIComponent(id)}`;
export const lienTexte = (id: string) => `/bibliotheque/texte?doc=${encodeURIComponent(id)}`;

// ---- Favoris : stockes dans ce navigateur, jamais envoyes au serveur.
const CLE = "mj-favoris";
export interface Favori { id: string; reference: string; loi: string }

export function favoris(): Favori[] {
  try { return JSON.parse(localStorage.getItem(CLE) || "[]") as Favori[]; } catch { return []; }
}
export function estFavori(id: string): boolean { return favoris().some((f) => f.id === id); }
export function basculerFavori(f: Favori): boolean {
  const liste = favoris();
  const present = liste.some((x) => x.id === f.id);
  const suite = present ? liste.filter((x) => x.id !== f.id) : [f, ...liste];
  try { localStorage.setItem(CLE, JSON.stringify(suite.slice(0, 200))); } catch { /* stockage indisponible */ }
  return !present;
}

// ---- Export d'un article.
const echapper = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));
const PIED = "Source : Justice AI.";

function page(a: ArticleDetail): string {
  return `<h1>${echapper(a.reference)}</h1><h3>${echapper(a.loi)}</h3><p style="white-space:pre-wrap;line-height:1.6">${echapper(a.texte)}</p><hr><small>${PIED}</small>`;
}

export function imprimer(a: ArticleDetail) {
  const f = window.open("", "_blank", "noopener,noreferrer,width=800,height=900");
  if (!f) return;
  f.document.write(`<!doctype html><meta charset="utf-8"><title>${echapper(a.reference)}</title><body style="font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px">${page(a)}</body>`);
  f.document.close();
  f.focus();
  f.print();
}

export function telechargerWord(a: ArticleDetail) {
  const html = `<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${echapper(a.reference)}</title></head><body style="font-family:Georgia,serif">${page(a)}</body></html>`;
  const url = URL.createObjectURL(new Blob(["﻿", html], { type: "application/msword" }));
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `${a.reference.replace(/[^\w.-]+/g, "_")}.doc`;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function copier(a: ArticleDetail): Promise<boolean> {
  try { await navigator.clipboard.writeText(`${a.reference} — ${a.loi}\n\n${a.texte}\n\n${PIED}`); return true; } catch { return false; }
}

// Titres du registre : « Decret-1999-594-application-domaine-foncier-rural » devient « Décret n° 1999-594 : application domaine foncier rural ».
export function joliTitre(t: string): string {
  let s = t.trim().replace(/\.pdf?$/i, "").replace(/-\d+-\d+$/, "").replace(/-[0-9a-f]{6}$/, "");
  if (!/\s/.test(s) || (s.match(/-/g) ?? []).length >= 3) s = s.replace(/-/g, " ").replace(/\s+/g, " ");
  const m = /^(decret|loi|arrete|ordonnance)[ -](\d{4})[ -](\d+)[ -]?(.*)$/i.exec(s);
  if (m) {
    const nom = { decret: "Décret", loi: "Loi", arrete: "Arrêté", ordonnance: "Ordonnance" }[m[1].toLowerCase() as "decret"];
    s = `${nom} n° ${m[2]}-${m[3]}${m[4] ? " : " + m[4].replace(/-/g, " ") : ""}`;
  }
  if (s === s.toUpperCase() && /[A-Z]{3}/.test(s)) s = s.charAt(0) + s.slice(1).toLowerCase();
  return s;
}
