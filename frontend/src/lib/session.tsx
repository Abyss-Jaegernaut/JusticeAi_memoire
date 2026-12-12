"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { prefs } from "./reglages";
import type { Reponse } from "./types";

export type Pour = "moi" | "proche";

export interface Echange {
  id: number;
  texte: string;
  pour: Pour;
  reponse: Reponse | null;
  reponses: Record<string, string>;
  occupe: boolean;
  erreur: string;
  document?: string; // texte lu dans le document joint, jamais garde dans l'historique
  fichier?: string;
}

export interface Discussion { id: number; titre: string; fil: Echange[]; epingle?: boolean }

interface Session {
  discussions: Discussion[];
  actifId: number | null;
  actif: Discussion | undefined;
  brouillon: string;
  setBrouillon: (t: string) => void;
  nouvelle: () => void;
  choisir: (id: number) => void;
  supprimer: (id: number) => void;
  epingler: (id: number) => void;
  effacerTout: () => void;
  ajouter: (texte: string, pour: Pour, joint?: { document: string; fichier: string }) => { discussionId: number; echange: Echange };
  maj: (discussionId: number, echangeId: number, modif: Partial<Echange>) => void;
}

const Contexte = createContext<Session | null>(null);
const CLE = "mj-historique";
const MAX_DISCUSSIONS = 40;

// Les discussions sont gardees dans ce navigateur (comme un assistant classique) : le serveur ne conserve rien.
// L'historique se coupe ou s'efface dans les Reglages.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [actifId, setActifId] = useState<number | null>(null);
  const [brouillon, setBrouillon] = useState("");
  const [charge, setCharge] = useState(false);
  const compteur = useRef(0);

  // Relit l'historique du navigateur une fois la page affichee.
  useEffect(() => {
    try {
      if (prefs().historique) {
        const lues = JSON.parse(localStorage.getItem(CLE) || "[]") as Discussion[];
        const propres = lues.map((d) => ({
          ...d,
          fil: d.fil.map((e) => (e.occupe ? { ...e, occupe: false, erreur: "Cette réponse a été interrompue. Posez de nouveau la question." } : e)),
        }));
        compteur.current = propres.reduce((m, d) => Math.max(m, d.id, ...d.fil.map((e) => e.id)), 0);
        setDiscussions(propres);
      }
    } catch { /* historique illisible : on repart de zero */ }
    setCharge(true);
  }, []);

  // Enregistre a chaque changement, sauf pendant qu'une reponse est attendue.
  useEffect(() => {
    if (!charge) return;
    try {
      if (!prefs().historique) { localStorage.removeItem(CLE); return; }
      if (discussions.some((d) => d.fil.some((e) => e.occupe))) return;
      localStorage.setItem(CLE, JSON.stringify(discussions.slice(0, MAX_DISCUSSIONS).map((d) => ({ ...d, fil: d.fil.map((e) => ({ ...e, document: undefined })) }))));
    } catch { /* quota atteint ou stockage indisponible */ }
  }, [discussions, charge]);

  const nouvelle = useCallback(() => { setActifId(null); setBrouillon(""); }, []);
  const choisir = useCallback((id: number) => setActifId(id), []);
  const supprimer = useCallback((id: number) => {
    setDiscussions((d) => d.filter((x) => x.id !== id));
    setActifId((a) => (a === id ? null : a));
  }, []);
  const epingler = useCallback((id: number) => {
    setDiscussions((d) => d.map((x) => (x.id === id ? { ...x, epingle: !x.epingle } : x)));
  }, []);
  const effacerTout = useCallback(() => {
    setDiscussions([]); setActifId(null);
    try { localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
  }, []);

  const ajouter = useCallback((texte: string, pour: Pour, joint?: { document: string; fichier: string }) => {
    const echange: Echange = { id: ++compteur.current, texte, pour, reponse: null, reponses: {}, occupe: true, erreur: "", ...(joint ?? {}) };
    let cible = actifId;
    if (cible === null) {
      cible = ++compteur.current;
      const titre = texte.length > 44 ? `${texte.slice(0, 44).trim()}…` : texte;
      const id = cible;
      setDiscussions((d) => [{ id, titre, fil: [echange] }, ...d]);
      setActifId(id);
    } else {
      const id = cible;
      setDiscussions((d) => d.map((x) => (x.id === id ? { ...x, fil: [...x.fil, echange] } : x)));
    }
    return { discussionId: cible, echange };
  }, [actifId]);

  const maj = useCallback((discussionId: number, echangeId: number, modif: Partial<Echange>) => {
    setDiscussions((d) => d.map((x) => (x.id !== discussionId ? x
      : { ...x, fil: x.fil.map((e) => (e.id === echangeId ? { ...e, ...modif } : e)) })));
  }, []);

  const valeur = useMemo<Session>(() => ({
    discussions, actifId, actif: discussions.find((d) => d.id === actifId), brouillon, setBrouillon, nouvelle, choisir,
    supprimer, epingler, effacerTout, ajouter, maj,
  }), [discussions, actifId, brouillon, nouvelle, choisir, supprimer, epingler, effacerTout, ajouter, maj]);

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useSession(): Session {
  const c = useContext(Contexte);
  if (!c) throw new Error("SessionProvider manquant");
  return c;
}
