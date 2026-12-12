"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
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
}

export interface Discussion { id: number; titre: string; fil: Echange[] }

interface Session {
  discussions: Discussion[];
  actifId: number | null;
  actif: Discussion | undefined;
  brouillon: string;
  setBrouillon: (t: string) => void;
  nouvelle: () => void;
  choisir: (id: number) => void;
  ajouter: (texte: string, pour: Pour) => { discussionId: number; echange: Echange };
  maj: (discussionId: number, echangeId: number, modif: Partial<Echange>) => void;
}

const Contexte = createContext<Session | null>(null);

// Les discussions vivent dans cette page seulement : rien n'est enregistre, ni dans le navigateur ni sur le serveur.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [actifId, setActifId] = useState<number | null>(null);
  const [brouillon, setBrouillon] = useState("");
  const compteur = useRef(0);

  const nouvelle = useCallback(() => { setActifId(null); setBrouillon(""); }, []);
  const choisir = useCallback((id: number) => setActifId(id), []);

  const ajouter = useCallback((texte: string, pour: Pour) => {
    const echange: Echange = { id: ++compteur.current, texte, pour, reponse: null, reponses: {}, occupe: true, erreur: "" };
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
    discussions, actifId, actif: discussions.find((d) => d.id === actifId), brouillon, setBrouillon, nouvelle, choisir, ajouter, maj,
  }), [discussions, actifId, brouillon, nouvelle, choisir, ajouter, maj]);

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useSession(): Session {
  const c = useContext(Contexte);
  if (!c) throw new Error("SessionProvider manquant");
  return c;
}
