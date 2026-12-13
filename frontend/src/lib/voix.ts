"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ErreurApi } from "./api";
import type { Reponse } from "./types";

// Voix : le micro enregistre, le serveur transcrit ; une reponse se lit a voix haute par le serveur.
// Rien n'est garde : l'enregistrement part au serveur puis disparait, le son de la lecture n'est pas stocke.
export const SECONDES_MAX = 55;

export async function voixDisponible(): Promise<boolean> {
  try {
    const r = await fetch("/api/v1/sante", { cache: "no-store" });
    return r.ok && Boolean((await r.json()).voix);
  } catch {
    return false;
  }
}

// Ce qu'on lit a voix haute pour une reponse.
export function texteLisible(r: Reponse): string {
  return (r.direct?.texte ?? r.explicatif?.resume ?? r.explication ?? "").trim();
}

function ecrire(v: DataView, debut: number, texte: string) {
  for (let i = 0; i < texte.length; i++) v.setUint8(debut + i, texte.charCodeAt(i));
}

// Tout navigateur enregistre dans son propre format : on le convertit en WAV 16 kHz mono, que le serveur sait lire.
async function enWav(blob: Blob): Promise<Blob> {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const contexte = new AC();
  try {
    const tampon = await contexte.decodeAudioData(await blob.arrayBuffer());
    const cadence = 16000;
    const hors = new OfflineAudioContext(1, Math.max(1, Math.ceil(tampon.duration * cadence)), cadence);
    const source = hors.createBufferSource();
    source.buffer = tampon;
    source.connect(hors.destination);
    source.start();
    const x = (await hors.startRendering()).getChannelData(0);
    const octets = new ArrayBuffer(44 + x.length * 2);
    const v = new DataView(octets);
    ecrire(v, 0, "RIFF"); v.setUint32(4, 36 + x.length * 2, true); ecrire(v, 8, "WAVE");
    ecrire(v, 12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, cadence, true); v.setUint32(28, cadence * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    ecrire(v, 36, "data"); v.setUint32(40, x.length * 2, true);
    for (let i = 0; i < x.length; i++) {
      const s = Math.max(-1, Math.min(1, x[i]));
      v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([octets], { type: "audio/wav" });
  } finally {
    void contexte.close();
  }
}

async function messageDe(r: Response, defaut: string): Promise<string> {
  try { return ((await r.json()) as { erreur?: string }).erreur ?? defaut; } catch { return defaut; }
}

export async function transcrire(audio: Blob): Promise<string> {
  const forme = new FormData();
  forme.append("fichier", audio, "question.wav");
  let r: Response;
  try { r = await fetch("/api/v1/voix/transcrire", { method: "POST", body: forme }); }
  catch { throw new ErreurApi(0, "Impossible de joindre le serveur."); }
  if (!r.ok) throw new ErreurApi(r.status, await messageDe(r, "La dictée n'a pas pu aboutir."));
  return ((await r.json()) as { texte: string }).texte;
}

// Les dernieres lectures restent en memoire : reecouter ne coute pas une nouvelle demande au serveur.
const memoire = new Map<string, Blob>();

export async function lireVoix(texte: string): Promise<Blob> {
  const connu = memoire.get(texte);
  if (connu) return connu;
  let r: Response;
  try {
    r = await fetch("/api/v1/voix/lire", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ texte }) });
  } catch { throw new ErreurApi(0, "Impossible de joindre le serveur."); }
  if (!r.ok) throw new ErreurApi(r.status, await messageDe(r, "La lecture n'a pas pu aboutir."));
  const blob = await r.blob();
  memoire.set(texte, blob);
  if (memoire.size > 6) memoire.delete(memoire.keys().next().value as string);
  return blob;
}

// Coupe un texte en morceaux a la fin des phrases : un premier court (son rapide), puis des morceaux plus longs.
export function decouper(texte: string, premier = 220, suivants = 420): string[] {
  const phrases = texte.split(/\n+|(?<=[.!?…])\s+/).map((s) => s.trim()).filter(Boolean);
  const parties: string[] = [];
  let courant = "";
  for (const p of phrases) {
    const max = parties.length === 0 ? premier : suivants;
    if (courant && courant.length + 1 + p.length > max) { parties.push(courant); courant = p; }
    else courant = courant ? `${courant} ${p}` : p;
  }
  if (courant) parties.push(courant);
  return parties.length ? parties : [texte];
}

// Dictee par le serveur : memes noms que la dictee du navigateur (demarrer, arreter, annuler), plus « traitement ».
export function useEnregistrement(onTexte: (texte: string) => void, actif: boolean) {
  const [dispo, setDispo] = useState(false);
  const [ecoute, setEcoute] = useState(false);
  const [traitement, setTraitement] = useState(false);
  const [erreur, setErreur] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const occupe = useRef(false);
  const annule = useRef(false);
  const minuteur = useRef(0);
  const rappel = useRef(onTexte);
  rappel.current = onTexte;

  useEffect(() => {
    setDispo(actif && typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia));
  }, [actif]);

  useEffect(() => () => {
    annule.current = true;
    window.clearTimeout(minuteur.current);
    if (rec.current?.state === "recording") rec.current.stop();
  }, []);

  const demarrer = useCallback(async (base: string) => {
    if (occupe.current) return;
    occupe.current = true;
    setErreur("");
    let flux: MediaStream;
    try {
      flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      occupe.current = false;
      setErreur((e as DOMException).name === "NotFoundError" ? "Aucun micro détecté." : "Autorisez le micro dans votre navigateur pour dicter.");
      return;
    }
    const r = new MediaRecorder(flux);
    const morceaux: Blob[] = [];
    annule.current = false;
    r.ondataavailable = (ev) => { if (ev.data.size) morceaux.push(ev.data); };
    r.onstop = async () => {
      flux.getTracks().forEach((t) => t.stop());
      window.clearTimeout(minuteur.current);
      rec.current = null;
      setEcoute(false);
      if (annule.current || !morceaux.length) { occupe.current = false; return; }
      setTraitement(true);
      try {
        const texte = await transcrire(await enWav(new Blob(morceaux, { type: r.mimeType })));
        rappel.current(`${base.trim()} ${texte}`.trim());
      } catch (e) {
        setErreur(e instanceof ErreurApi ? e.message : "La dictée n'a pas pu aboutir.");
      } finally {
        setTraitement(false);
        occupe.current = false;
      }
    };
    rec.current = r;
    r.start();
    setEcoute(true);
    minuteur.current = window.setTimeout(() => { if (r.state === "recording") r.stop(); }, SECONDES_MAX * 1000);
  }, []);

  const arreter = useCallback(() => { if (rec.current?.state === "recording") rec.current.stop(); }, []);
  const annuler = useCallback(() => { annule.current = true; if (rec.current?.state === "recording") rec.current.stop(); }, []);

  return { dispo, ecoute, traitement, erreur, demarrer, arreter, annuler };
}

// Lecture a voix haute : une seule a la fois. `lire` rend une promesse qui se termine quand le son s'arrete.
export function useLecture() {
  const [courant, setCourant] = useState<{ cle: string; etat: "chargement" | "lecture" } | null>(null);
  const [erreur, setErreur] = useState("");
  const audio = useRef<HTMLAudioElement | null>(null);
  const adresse = useRef("");
  const jeton = useRef(0);
  const fin = useRef<(() => void) | null>(null);
  const cleCourante = useRef<string | null>(null);

  const arreter = useCallback(() => {
    jeton.current++;
    audio.current?.pause();
    audio.current = null;
    if (adresse.current) { URL.revokeObjectURL(adresse.current); adresse.current = ""; }
    cleCourante.current = null;
    setCourant(null);
    fin.current?.();
    fin.current = null;
  }, []);

  useEffect(() => arreter, [arreter]);

  // Le texte est lu par morceaux : le premier est court pour que le son parte vite, le suivant se prepare pendant la lecture.
  const lire = useCallback((cle: string, texte: string) => new Promise<void>((fini) => {
    arreter();
    const mon = jeton.current;
    fin.current = fini;
    cleCourante.current = cle;
    setErreur("");
    setCourant({ cle, etat: "chargement" });
    const parties = decouper(texte);
    const demandes: Promise<Blob>[] = [];
    const demander = (i: number) => (demandes[i] ??= lireVoix(parties[i]));
    const a = new Audio(); // un seul lecteur pour tous les morceaux
    audio.current = a;
    const jouer = async (i: number) => {
      if (jeton.current !== mon) return;
      if (i >= parties.length) { arreter(); return; }
      let blob: Blob;
      try { blob = await demander(i); }
      catch (e) {
        if (jeton.current !== mon) return;
        setErreur(e instanceof ErreurApi ? e.message : "La lecture n'a pas pu aboutir.");
        arreter();
        return;
      }
      if (jeton.current !== mon) return;
      if (i + 1 < parties.length) demander(i + 1).catch(() => undefined);
      const avant = adresse.current;
      adresse.current = URL.createObjectURL(blob);
      if (avant) URL.revokeObjectURL(avant);
      a.src = adresse.current;
      a.onended = () => { void jouer(i + 1); };
      a.onerror = () => { setErreur("Lecture impossible sur cet appareil."); if (jeton.current === mon) arreter(); };
      setCourant({ cle, etat: "lecture" });
      a.play().catch(() => { setErreur("Le son n'a pas pu démarrer. Touchez « Écouter » une nouvelle fois."); if (jeton.current === mon) arreter(); });
    };
    void jouer(0);
  }), [arreter]);

  // Un second toucher sur la meme reponse arrete le son.
  const basculer = useCallback((cle: string, texte: string) => {
    if (cleCourante.current === cle) arreter();
    else void lire(cle, texte);
  }, [arreter, lire]);

  return { courant, erreur, lire, arreter, basculer };
}
