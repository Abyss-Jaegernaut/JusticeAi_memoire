import { useSyncExternalStore } from "react";

// Reglages de l'application : gardes dans ce navigateur (localStorage), appliques a la page entiere.
export type ThemePref = "auto" | "light" | "dark";
export interface Prefs {
  theme: ThemePref;
  taille: "normal" | "grand" | "tres-grand";
  fond: "video" | "image";
  historique: boolean;
}

const CLE = "mj-prefs";
const DEFAUT: Prefs = { theme: "auto", taille: "normal", fond: "video", historique: true };
const ecouteurs = new Set<() => void>();
let cache: Prefs | null = null;

function lire(): Prefs {
  try { return { ...DEFAUT, ...(JSON.parse(localStorage.getItem(CLE) || "{}") as Partial<Prefs>) }; } catch { return DEFAUT; }
}

export function prefs(): Prefs {
  if (!cache) cache = lire();
  return cache;
}

// Automatique : clair de 6 h a 18 h, sombre le reste du temps (heure locale).
export function themeResolu(p: ThemePref, maintenant: Date): "light" | "dark" {
  if (p !== "auto") return p;
  const h = maintenant.getHours();
  return h >= 6 && h < 18 ? "light" : "dark";
}

export function appliquer(p: Prefs) {
  const el = document.documentElement;
  el.dataset.theme = themeResolu(p.theme, new Date());
  el.dataset.taille = p.taille;
}

export function majPrefs(modif: Partial<Prefs>) {
  cache = { ...prefs(), ...modif };
  try { localStorage.setItem(CLE, JSON.stringify(cache)); } catch { /* stockage indisponible */ }
  appliquer(cache);
  ecouteurs.forEach((f) => f());
}

function abonner(rappel: () => void) {
  ecouteurs.add(rappel);
  return () => { ecouteurs.delete(rappel); };
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(abonner, prefs, () => DEFAUT);
}

// ---- Usage de l'IA constate sur cet appareil (rien n'est envoye pour le calculer).
const CLE_USAGE = "mj-usage";
export interface Usage { questions: number; ms: number; avecIa: number; jours: Record<string, number>; aujourdhui?: number }

export function lireUsage(): Usage {
  try {
    const u = { questions: 0, ms: 0, avecIa: 0, jours: {} as Record<string, number>, ...(JSON.parse(localStorage.getItem(CLE_USAGE) || "{}") as Partial<Usage>) };
    return { ...u, aujourdhui: u.jours[new Date().toISOString().slice(0, 10)] ?? 0 };
  }
  catch { return { questions: 0, ms: 0, avecIa: 0, jours: {} }; }
}

export function noterUsage(ms: number, avecIa: boolean) {
  const u = lireUsage();
  const jour = new Date().toISOString().slice(0, 10);
  const jours = { ...u.jours, [jour]: (u.jours[jour] ?? 0) + 1 };
  const garde = Object.fromEntries(Object.entries(jours).sort().slice(-14));
  try { localStorage.setItem(CLE_USAGE, JSON.stringify({ questions: u.questions + 1, ms: u.ms + ms, avecIa: u.avecIa + (avecIa ? 1 : 0), jours: garde })); } catch { /* stockage indisponible */ }
}

export function effacerUsage() {
  try { localStorage.removeItem(CLE_USAGE); } catch { /* stockage indisponible */ }
}
