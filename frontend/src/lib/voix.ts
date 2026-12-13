"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ErreurApi } from "./api";
import type { Reponse } from "./types";

// Voix : le micro enregistre, le serveur transcrit ; une reponse se lit a voix haute par le serveur.
// Rien n'est garde : l'enregistrement part au serveur puis disparait, le son de la lecture n'est pas stocke.
export const SECONDES_MAX = 55;
// Écoute automatique (Live) : on s'arrête après ce silence suivant la parole, ou si personne ne parle du tout.
export const SILENCE_MS = 2000;
export const ATTENTE_MAX_MS = 20000;

// Niveau sonore du moment (0 à 1), micro ou lecture : la mascotte s'en sert pour sa bouche et son antenne.
export const niveauVoix = { valeur: 0 };
let ctxAudio: AudioContext | null = null;

export function debloquerAudio() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctxAudio ??= new AC();
    if (ctxAudio.state !== "running") void ctxAudio.resume();
  } catch { /* pas de WebAudio : la mascotte bougera sans suivre le son */ }
}

// Le son ne peut démarrer qu'après un geste de la personne : on prépare l'audio dès son premier toucher.
export function amorcerAudio() {
  window.addEventListener("pointerdown", debloquerAudio, { once: true });
  window.addEventListener("keydown", debloquerAudio, { once: true });
}

function boucleNiveau(analyseur: AnalyserNode): () => void {
  const donnees = new Uint8Array(analyseur.fftSize);
  let vivant = true;
  const tour = () => {
    if (!vivant) return;
    analyseur.getByteTimeDomainData(donnees);
    let somme = 0;
    for (let i = 0; i < donnees.length; i++) { const x = (donnees[i] - 128) / 128; somme += x * x; }
    niveauVoix.valeur += (Math.min(1, Math.sqrt(somme / donnees.length) * 5) - niveauVoix.valeur) * 0.5;
    requestAnimationFrame(tour);
  };
  requestAnimationFrame(tour);
  return () => { vivant = false; niveauVoix.valeur = 0; };
}

function mesurerFlux(flux: MediaStream): () => void {
  try {
    debloquerAudio();
    if (!ctxAudio) return () => undefined;
    const an = ctxAudio.createAnalyser();
    an.fftSize = 512;
    const src = ctxAudio.createMediaStreamSource(flux);
    src.connect(an);
    const arret = boucleNiveau(an);
    return () => { arret(); src.disconnect(); };
  } catch { return () => undefined; }
}

function mesurerAudio(a: HTMLAudioElement): () => void {
  try {
    debloquerAudio();
    if (ctxAudio && ctxAudio.state === "running") {
      const an = ctxAudio.createAnalyser();
      an.fftSize = 512;
      const src = ctxAudio.createMediaElementSource(a);
      src.connect(an);
      an.connect(ctxAudio.destination);
      return boucleNiveau(an);
    }
  } catch { /* on simule ci-dessous */ }
  // Audio bloqué par le navigateur : la bouche bouge au rythme de la lecture, sans suivre le son.
  let vivant = true;
  const tour = (t: number) => {
    if (!vivant) return;
    niveauVoix.valeur = a.paused || a.ended ? 0 : 0.3 + 0.25 * Math.abs(Math.sin(t / 110));
    requestAnimationFrame(tour);
  };
  requestAnimationFrame(tour);
  return () => { vivant = false; niveauVoix.valeur = 0; };
}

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
  const [entendu, setEntendu] = useState(false);
  const [erreur, setErreur] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const occupe = useRef(false);
  const annule = useRef(false);
  const minuteur = useRef(0);
  const rappel = useRef(onTexte);
  useEffect(() => {
    rappel.current = onTexte;
  });

  useEffect(() => {
    setDispo(actif && typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia));
  }, [actif]);

  useEffect(() => () => {
    annule.current = true;
    window.clearTimeout(minuteur.current);
    if (rec.current?.state === "recording") rec.current.stop();
  }, []);

  const demarrer = useCallback(async (base: string, auto = false) => {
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
    const finNiveau = mesurerFlux(flux);
    const morceaux: Blob[] = [];
    annule.current = false;
    r.ondataavailable = (ev) => { if (ev.data.size) morceaux.push(ev.data); };
    r.onstop = async () => {
      flux.getTracks().forEach((t) => t.stop());
      finNiveau();
      window.clearTimeout(minuteur.current);
      rec.current = null;
      setEcoute(false);
      setEntendu(false);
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
    try { r.start(); }
    catch {
      flux.getTracks().forEach((piste) => piste.stop());
      finNiveau();
      rec.current = null;
      occupe.current = false;
      setErreur("Le micro n'a pas pu démarrer. Touchez le micro pour réessayer.");
      return;
    }
    setEcoute(true);
    if (auto) {
      // Détection de fin de parole : on mesure le niveau du micro ; après la parole, un silence suffisant déclenche la réponse.
      const debut = Date.now();
      let parle = false;
      let dernier = debut;
      let bruit = 0;
      const veille = window.setInterval(() => {
        if (r.state !== "recording") { window.clearInterval(veille); return; }
        const maintenant = Date.now();
        const v = niveauVoix.valeur;
        if (maintenant - debut < 500) { bruit = Math.max(bruit, v); return; } // calibrage du bruit ambiant
        const seuil = Math.min(0.25, Math.max(0.1, bruit * 2.2));
        if (v > seuil) {
          if (!parle) { parle = true; setEntendu(true); }
          dernier = maintenant;
        } else if (parle && maintenant - dernier > SILENCE_MS) {
          window.clearInterval(veille);
          r.stop();
        } else if (!parle && maintenant - debut > ATTENTE_MAX_MS) {
          window.clearInterval(veille);
          annule.current = true; // personne n'a parlé : on arrête l'écoute sans rien envoyer
          r.stop();
        }
      }, 60);
      r.addEventListener("stop", () => window.clearInterval(veille));
    }
    minuteur.current = window.setTimeout(() => { if (r.state === "recording") r.stop(); }, SECONDES_MAX * 1000);
  }, []);

  const arreter = useCallback(() => { if (rec.current?.state === "recording") rec.current.stop(); }, []);
  const annuler = useCallback(() => { annule.current = true; if (rec.current?.state === "recording") rec.current.stop(); }, []);

  return { dispo, ecoute, entendu, traitement, erreur, demarrer, arreter, annuler };
}

// Quand la voix du serveur est indisponible (quota de Gemini atteint), on lit avec la voix du navigateur, gratuite et sans limite.
let serveurMuetJusqua = 0;
function voixNavigateurDispo() {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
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
  const finNiveau = useRef<(() => void) | null>(null);
  const pausee = useRef(false);
  const attenuee = useRef(false);
  const reprise = useRef<(() => void) | null>(null);

  const arreter = useCallback(() => {
    jeton.current++;
    if (voixNavigateurDispo()) window.speechSynthesis.cancel();
    pausee.current = false;
    attenuee.current = false;
    reprise.current = null;
    audio.current?.pause();
    audio.current = null;
    finNiveau.current?.();
    finNiveau.current = null;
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
    finNiveau.current = mesurerAudio(a);
    // Voix du navigateur : le reste du texte est lu par petits morceaux ; le halo et la bouche suivent un niveau simulé.
    const avecNavigateur = (depuis: number) => {
      const morceaux = decouper(parties.slice(depuis).join(" "), 180, 180);
      const synthese = window.speechSynthesis;
      const voix = synthese.getVoices().find((v) => /^fr/i.test(v.lang));
      let parle = false;
      const minuteur = window.setInterval(() => { niveauVoix.valeur = parle && !synthese.paused ? 0.3 + 0.22 * Math.abs(Math.sin(Date.now() / 170)) * (0.65 + 0.35 * Math.sin(Date.now() / 560)) : 0; }, 60);
      finNiveau.current?.();
      finNiveau.current = () => { window.clearInterval(minuteur); niveauVoix.valeur = 0; };
      let k = 0;
      const suite = () => {
        if (jeton.current !== mon) return;
        if (k >= morceaux.length) { arreter(); return; }
        const u = new SpeechSynthesisUtterance(morceaux[k++]);
        u.lang = "fr-FR";
        if (voix) u.voice = voix;
        u.rate = 1.03;
        u.onstart = () => { parle = true; };
        u.onend = () => { parle = false; suite(); };
        u.onerror = () => { parle = false; suite(); };
        synthese.speak(u);
      };
      setCourant({ cle, etat: "lecture" });
      suite();
    };
    const jouer = async (i: number) => {
      if (jeton.current !== mon) return;
      if (i >= parties.length) { arreter(); return; }
      if (Date.now() < serveurMuetJusqua && !cle.startsWith("live-") && voixNavigateurDispo()) { avecNavigateur(i); return; }
      let blob: Blob;
      try { blob = await demander(i); }
      catch (e) {
        if (jeton.current !== mon) return;
        if (voixNavigateurDispo()) { serveurMuetJusqua = Date.now() + 90000; avecNavigateur(i); return; }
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
      const demarrer = () => {
        a.volume = attenuee.current ? 0.2 : 1;
        a.play().catch(() => { setErreur("Le son n'a pas pu démarrer. Touchez « Écouter » une nouvelle fois."); if (jeton.current === mon) arreter(); });
      };
      if (pausee.current) reprise.current = demarrer; else demarrer();
    };
    void jouer(0);
  }), [arreter]);

  // Un son qui ressemble à de la parole : on baisse la voix de Libra (ou on la met en pause) le temps de savoir.
  const attenuer = useCallback((oui: boolean) => {
    if (pausee.current) return;
    attenuee.current = oui;
    if (audio.current) audio.current.volume = oui ? 0.2 : 1;
    if (voixNavigateurDispo()) { if (oui) window.speechSynthesis.pause(); else window.speechSynthesis.resume(); }
  }, []);
  // La personne parle vraiment : Libra se tait, mais garde sa place pour reprendre si c'était un bruit.
  const mettreEnPause = useCallback(() => {
    if (!cleCourante.current) return;
    pausee.current = true;
    audio.current?.pause();
    if (voixNavigateurDispo()) window.speechSynthesis.pause();
  }, []);
  // Rend vrai si une lecture suspendue a repris (le bruit n'était pas de la parole).
  const reprendre = useCallback(() => {
    const etait = pausee.current || attenuee.current;
    pausee.current = false;
    attenuee.current = false;
    if (!etait) return false;
    if (audio.current) audio.current.volume = 1;
    const suite = reprise.current;
    reprise.current = null;
    if (suite) suite(); else void audio.current?.play().catch(() => undefined);
    if (voixNavigateurDispo()) window.speechSynthesis.resume();
    return true;
  }, []);

  // Un second toucher sur la meme reponse arrete le son.
  const basculer = useCallback((cle: string, texte: string) => {
    if (cleCourante.current === cle) arreter();
    else void lire(cle, texte);
  }, [arreter, lire]);

  return { courant, erreur, lire, arreter, basculer, attenuer, mettreEnPause, reprendre };
}
