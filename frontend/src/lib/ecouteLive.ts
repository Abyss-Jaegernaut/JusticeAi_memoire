"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { niveauVoix } from "./voix";

// Écoute continue pour le mode Live : le micro reste ouvert, on détecte quand la personne parle et quand elle s'arrête.
// Le son est lu par un AudioWorklet (hors du fil principal, donc sans coupure quand la page est chargée),
// gardé 700 ms en arrière pour ne pas manquer le début du premier mot, et rendu en WAV 16 kHz mono (aucune compression).
// Parler pendant que Libra répond l'interrompt : on est alors plus exigeant (seuil plus haut, parole plus longue)
// pour que sa propre voix, qui revient un peu dans le micro, ne la coupe pas.
export const SILENCE_FIN_MS = 1200;
const PREROULEMENT_MS = 700;
const PAROLE_MIN_MS = 350;
const ENONCE_MAX_S = 40;
const DEBUT_NORMAL_MS = 150;
const DEBUT_INTERRUPTION_MS = 450;
const SOUPCON_MS = 120;

const MODULE = `
class CapteurLive extends AudioWorkletProcessor {
  constructor() {
    super();
    this.tampon = new Float32Array(1024); this.n = 0;
    this.xp = 0; this.hp = 0; this.lp = 0; this.se = 0;
    this.a = Math.exp(-2 * Math.PI * 180 / sampleRate);
    this.k = 1 - Math.exp(-2 * Math.PI * 3400 / sampleRate);
  }
  process(entrees) {
    const c = entrees[0] && entrees[0][0];
    if (c) {
      for (let i = 0; i < c.length; i++) {
        const x = c[i];
        this.hp = this.a * (this.hp + x - this.xp); this.xp = x;
        this.lp += this.k * (this.hp - this.lp);
        this.se += this.lp * this.lp;
        this.tampon[this.n++] = x;
        if (this.n === this.tampon.length) {
          this.port.postMessage({ b: this.tampon.slice(0), e: Math.sqrt(this.se / this.n) });
          this.n = 0; this.se = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor("capteur-live", CapteurLive);
`;

function enWav16k(blocs: Float32Array[], cadence: number): Blob {
  let total = 0;
  for (const b of blocs) total += b.length;
  const x = new Float32Array(total);
  let p = 0;
  for (const b of blocs) { x.set(b, p); p += b.length; }
  const cible = 16000;
  let y: Float32Array = x;
  if (cadence !== cible) {
    const rapport = cadence / cible;
    const n = Math.floor(x.length / rapport);
    y = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i * rapport);
      const b = Math.max(a + 1, Math.min(x.length, Math.floor((i + 1) * rapport)));
      let s = 0;
      for (let j = a; j < b; j++) s += x[j];
      y[i] = s / (b - a);
    }
  }
  const octets = new ArrayBuffer(44 + y.length * 2);
  const v = new DataView(octets);
  const texte = (d: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(d + i, t.charCodeAt(i)); };
  texte(0, "RIFF"); v.setUint32(4, 36 + y.length * 2, true); texte(8, "WAVE");
  texte(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, cible, true); v.setUint32(28, cible * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  texte(36, "data"); v.setUint32(40, y.length * 2, true);
  for (let i = 0; i < y.length; i++) {
    const s = Math.max(-1, Math.min(1, y[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([octets], { type: "audio/wav" });
}

export type RappelsEcoute = {
  // La parole commence. `interruption` : Libra était en train de parler (ou de lire) à ce moment.
  surDebutParole: (interruption: boolean) => void;
  // Un son ressemble à de la parole pendant que Libra parle : on baisse sa voix en attendant de savoir (vrai) ou on la remonte (faux).
  surSoupcon?: (actif: boolean) => void;
  // La personne a fini : voici ce qu'elle a dit.
  surEnonce: (wav: Blob) => void;
  // Vrai tant que Libra parle : on exige alors une parole plus nette pour l'interrompre.
  libraParle: () => boolean;
};

export function useEcouteContinue(actif: boolean, rappels: RappelsEcoute) {
  const [pret, setPret] = useState(false);
  const [parle, setParle] = useState(false);
  const [muet, setMuet] = useState(false);
  const [erreur, setErreur] = useState("");
  const [supporte] = useState(() => typeof window !== "undefined" && typeof AudioWorkletNode !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia));
  const rap = useRef(rappels);
  const muetRef = useRef(false);
  const terminerRef = useRef<() => void>(() => undefined);
  const pisteRef = useRef<MediaStreamTrack | null>(null);

  useEffect(() => { rap.current = rappels; });

  useEffect(() => {
    if (!actif || !supporte) return;
    let arret = false;
    let nettoyer: () => void = () => undefined;

    (async () => {
      let flux: MediaStream;
      try {
        flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      } catch (e) {
        if (!arret) setErreur((e as DOMException).name === "NotFoundError" ? "Aucun micro détecté." : "Autorisez le micro dans votre navigateur pour parler à Libra.");
        return;
      }
      if (arret) { flux.getTracks().forEach((t) => t.stop()); return; }
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      let ctx: AudioContext;
      let source: MediaStreamAudioSourceNode;
      try {
        ctx = new AC({ sampleRate: 16000 });
        source = ctx.createMediaStreamSource(flux);
      } catch {
        ctx = new AC();
        source = ctx.createMediaStreamSource(flux);
      }
      const url = URL.createObjectURL(new Blob([MODULE], { type: "application/javascript" }));
      let noeud: AudioWorkletNode;
      try {
        await ctx.resume();
        await ctx.audioWorklet.addModule(url);
        noeud = new AudioWorkletNode(ctx, "capteur-live");
      } catch {
        URL.revokeObjectURL(url);
        flux.getTracks().forEach((t) => t.stop());
        void ctx.close();
        if (!arret) setErreur("Le micro ne peut pas être lu sur cet appareil.");
        return;
      }
      URL.revokeObjectURL(url);
      const muetSortie = ctx.createGain();
      muetSortie.gain.value = 0;
      source.connect(noeud);
      noeud.connect(muetSortie);
      muetSortie.connect(ctx.destination);
      pisteRef.current = flux.getAudioTracks()[0] ?? null;
      const cadence = ctx.sampleRate;

      let bruit = 0.01;
      let calibrage = 0;
      let anneau: Float32Array[] = [];
      let anneauMs = 0;
      let enParole = false;
      let enonce: Float32Array[] = [];
      let auDessus = 0;
      let voixMs = 0;
      let silenceMs = 0;
      let totalMs = 0;
      let interrompu = false;
      let soupcon = false;
      let echo = 0;

      const remettre = () => { soupcon = false; enParole = false; enonce = []; auDessus = 0; voixMs = 0; silenceMs = 0; totalMs = 0; interrompu = false; setParle(false); };
      const finaliser = () => {
        const voix = voixMs;
        const blocs = enonce;
        remettre();
        if (voix >= PAROLE_MIN_MS) rap.current.surEnonce(enWav16k(blocs, cadence));
      };
      terminerRef.current = () => { if (enParole) finaliser(); };

      noeud.port.onmessage = (ev: MessageEvent<{ b: Float32Array; e: number }>) => {
        const bloc = ev.data.b;
        // `bande` : énergie entre 180 Hz et 3,4 kHz, là où se trouve la voix. Un souffle, un ronflement ou un claquement y pèsent peu.
        const bande = ev.data.e;
        const dt = (bloc.length / cadence) * 1000;
        let s = 0;
        for (let i = 0; i < bloc.length; i++) s += bloc[i] * bloc[i];
        const rms = Math.sqrt(s / bloc.length);
        if (muetRef.current) { if (enParole) remettre(); anneau = []; anneauMs = 0; return; }
        const libra = rap.current.libraParle();
        if (!libra) niveauVoix.valeur += (Math.min(1, rms * 5) - niveauVoix.valeur) * 0.4;

        const vocal = rms > 0 && bande / rms > 0.68;
        if (!enParole && (calibrage < 20 || bande < bruit * 2.5 + 0.003)) { bruit += (bande - bruit) * (calibrage < 20 ? 0.2 : 0.02); calibrage++; }
        const seuil = Math.min(0.08, Math.max(0.012, bruit * 3.5));
        // Pendant que Libra parle, sa propre voix revient un peu dans le micro : on retient son niveau et on exige bien plus fort.
        const seuilLibra = Math.min(0.25, Math.max(0.05, bruit * 6, echo * 1.8));
        const seuilActuel = libra && !enParole ? seuilLibra : seuil;
        if (!libra) echo *= 0.9;
        else if (!enParole && bande < seuilActuel) echo = Math.max(bande, echo * 0.99);

        if (!enParole) {
          anneau.push(bloc);
          anneauMs += dt;
          while (anneauMs > PREROULEMENT_MS && anneau.length > 1) { anneauMs -= (anneau[0].length / cadence) * 1000; anneau.shift(); }
          auDessus = bande > seuilActuel && vocal ? auDessus + dt : Math.max(0, auDessus - dt * 0.5);
          const douteux = libra && auDessus >= SOUPCON_MS;
          if (douteux !== soupcon) { soupcon = douteux; rap.current.surSoupcon?.(douteux); }
          if (auDessus >= (libra ? DEBUT_INTERRUPTION_MS : DEBUT_NORMAL_MS)) {
            enParole = true;
            soupcon = false;
            interrompu = libra;
            enonce = anneau;
            anneau = [];
            anneauMs = 0;
            voixMs = auDessus;
            silenceMs = 0;
            totalMs = enonce.reduce((a, b) => a + (b.length / cadence) * 1000, 0);
            setParle(true);
            rap.current.surDebutParole(interrompu);
          }
          return;
        }
        enonce.push(bloc);
        totalMs += dt;
        if (bande > seuil * 0.8) { silenceMs = 0; voixMs += dt; } else silenceMs += dt;
        if (silenceMs >= SILENCE_FIN_MS || totalMs > ENONCE_MAX_S * 1000) finaliser();
      };

      nettoyer = () => {
        noeud.port.onmessage = null;
        try { source.disconnect(); noeud.disconnect(); } catch { /* déjà détaché */ }
        flux.getTracks().forEach((t) => t.stop());
        void ctx.close();
        niveauVoix.valeur = 0;
      };
      if (arret) { nettoyer(); return; }
      setPret(true);
    })();

    return () => { arret = true; pisteRef.current = null; terminerRef.current = () => undefined; nettoyer(); };
  }, [actif, supporte]);

  const basculerMuet = useCallback(() => {
    muetRef.current = !muetRef.current;
    setMuet(muetRef.current);
    if (pisteRef.current) pisteRef.current.enabled = !muetRef.current;
  }, []);
  const terminer = useCallback(() => terminerRef.current(), []);

  return { supporte, pret, parle, muet, erreur, basculerMuet, terminer };
}
