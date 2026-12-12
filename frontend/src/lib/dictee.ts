"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Dictee vocale : transforme la voix en texte dans la zone de saisie (reconnaissance du navigateur, en francais).
// Indisponible sur certains navigateurs (Firefox) : le bouton micro est alors masque.
interface Resultat { isFinal: boolean; 0: { transcript: string } }
interface Evenement { resultIndex: number; results: ArrayLike<Resultat> }
interface Reconnaissance {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: Evenement) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
}
type Constructeur = new () => Reconnaissance;

const MESSAGES: Record<string, string> = {
  "not-allowed": "Autorisez le micro dans votre navigateur pour dicter.",
  "service-not-allowed": "Autorisez le micro dans votre navigateur pour dicter.",
  "audio-capture": "Aucun micro détecté.",
  network: "La dictée a besoin d'une connexion internet.",
};

export function useDictee(onTexte: (texte: string) => void) {
  const [dispo, setDispo] = useState(false);
  const [ecoute, setEcoute] = useState(false);
  const [erreur, setErreur] = useState("");
  const rec = useRef<Reconnaissance | null>(null);
  const rappel = useRef(onTexte);
  rappel.current = onTexte;

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: Constructeur; webkitSpeechRecognition?: Constructeur };
    setDispo(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => rec.current?.abort();
  }, []);

  const arreter = useCallback(() => { rec.current?.stop(); }, []);

  const demarrer = useCallback((base: string) => {
    const w = window as unknown as { SpeechRecognition?: Constructeur; webkitSpeechRecognition?: Constructeur };
    const C = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!C) return;
    setErreur("");
    const r = new C();
    r.lang = "fr-FR";
    r.continuous = true;
    r.interimResults = true;
    let figé = base.trim();
    r.onresult = (e) => {
      let provisoire = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) figé = `${figé} ${t.trim()}`.trim();
        else provisoire += t;
      }
      rappel.current(`${figé}${provisoire ? ` ${provisoire.trim()}` : ""}`);
    };
    r.onerror = (e) => { if (e.error !== "no-speech" && e.error !== "aborted") setErreur(MESSAGES[e.error] ?? "La dictée s'est arrêtée."); };
    r.onend = () => { setEcoute(false); rec.current = null; };
    rec.current = r;
    try { r.start(); setEcoute(true); } catch { setEcoute(false); }
  }, []);

  return { dispo, ecoute, erreur, demarrer, arreter };
}
