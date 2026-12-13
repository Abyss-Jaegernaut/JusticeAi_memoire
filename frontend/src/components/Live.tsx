"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { niveauVoix, useEnregistrement, useLecture, voixDisponible } from "@/lib/voix";
import { IcCoche, IcFermer, IcMicro, IcStop } from "./Icones";
import Mascotte, { type EtatMascotte } from "./Mascotte";

// Mode « Live » : un écran dédié à la conversation à voix haute avec Libra.
// On touche le micro, on parle, on touche « J'ai fini » ; Libra transcrit, comprend, cherche dans les textes puis répond à voix haute.
// Chaque étape a son état, son message et son animation. On coupe à tout moment (bouton, croix ou Échap).
// Il ne s'ouvre pour de bon que si le serveur a la voix (/sante : voix).

type Etat = "verification" | "indisponible" | "accueil" | "attente" | "ecoute" | "transcription" | "comprend" | "reflexion" | "lecture";

const ETAPES = ["Écoute", "Compris", "Recherche", "Réponse"];
const RANG: Partial<Record<Etat, number>> = { ecoute: 0, transcription: 0, comprend: 1, reflexion: 2, lecture: 3 };

const TEXTES: Record<Etat, [string, string]> = {
  verification: ["Un instant…", "Je vérifie que la voix est prête."],
  indisponible: ["La voix n'est pas disponible", "Le serveur n'a pas la voix, le micro est absent ou la page n'est pas sécurisée. La voix en dioula, baoulé et agni est en préparation. En attendant, écrivez votre question."],
  accueil: ["Bonjour, je suis Libra", "Je réponds à vos questions sur le droit ivoirien. Je vous écoute juste après."],
  attente: ["Posez votre question", "Touchez le micro quand vous voulez parler."],
  ecoute: ["Je vous écoute", "Parlez naturellement, je suis là."],
  transcription: ["Je note ce que vous dites", "Quelques secondes."],
  comprend: ["J'ai compris", "Voici votre question. Si ce n'est pas ça, je recommence."],
  reflexion: ["Attends, je réfléchis…", "Je cherche dans les lois ivoiriennes et les textes OHADA."],
  lecture: ["Voici ma réponse", "Je vous la lis. Touchez pour m'interrompre."],
};

const SALUT = "Bonjour, je suis Libra. Je réponds à vos questions sur le droit ivoirien. Je vous écoute, posez-moi votre question.";
const CLE_SALUT = "live-salut";
const PHRASE_ATTENTE = "Attends, je réfléchis.";
const CLE_ATTENTE = "live-attente";

const BARRES = [0.5, 0.8, 1, 0.7, 1.1, 0.75, 0.9, 0.6, 0.45];

export default function Live({ onCouper, onQuestion }: { onCouper: () => void; onQuestion: (texte: string) => Promise<string> }) {
  const [dispo, setDispo] = useState<boolean | null>(null);
  const [reflechit, setReflechit] = useState(false);
  const [comprend, setComprend] = useState(false);
  const [dit, setDit] = useState("");
  const [reponse, setReponse] = useState("");
  const [souci, setSouci] = useState("");
  const racine = useRef<HTMLDivElement>(null);
  const principal = useRef<HTMLButtonElement>(null);
  const ferme = useRef<HTMLButtonElement>(null);
  const vivant = useRef(true);
  const manche = useRef(0);
  const salue = useRef(false);
  const vides = useRef(0);
  const fil = useRef<HTMLDivElement>(null);
  const lecture = useLecture();
  // À l'écran, on retire les renvois [1] [2] des articles : ils gênent la lecture et sont déjà absents de la voix.
  const affichee = useMemo(() => reponse.replace(/\s*\[\d+(?:[\s,;-]*\d+)*\]/g, "").replace(/\s+([.,;:!?])/g, "$1").replace(/\s+-\s+(?=[A-ZÀ-Ý])/g, "\n• ").trim(), [reponse]);

  // Écoute automatique : le micro s'ouvre tout seul, et se referme après une pause dans la parole.
  const ouvrirMicro = useRef<() => void>(() => undefined);
  function ecouter() {
    window.setTimeout(() => { if (vivant.current) ouvrirMicro.current(); }, 250);
  }

  async function traiter(t: string) {
    if (!t.trim()) { setSouci("Je n'ai rien entendu. Parlez quand vous voulez, je vous écoute."); ecouter(); return; }
    vides.current = 0;
    const num = ++manche.current;
    const actuelle = () => vivant.current && manche.current === num;
    setDit(t);
    setReponse("");
    setSouci("");
    setComprend(true);
    window.setTimeout(() => { if (actuelle()) setComprend(false); }, 2200);
    setReflechit(true);
    void lecture.lire(CLE_ATTENTE, PHRASE_ATTENTE); // Libra prévient qu'elle réfléchit ; la vraie réponse la remplacera
    try {
      const texte = await onQuestion(t);
      if (texte && actuelle()) { setReponse(texte); setReflechit(false); await lecture.lire("live", texte); if (actuelle()) ecouter(); }
    } catch {
      if (actuelle()) setSouci("Je n'ai pas pu répondre. Réessayez.");
    } finally {
      if (manche.current === num) setReflechit(false);
    }
  }

  // « Ce n'est pas ça » : la question transcrite est fausse, on abandonne cette manche et on laisse la personne reparler.
  function refaire() {
    manche.current += 1;
    setComprend(false);
    setReflechit(false);
    setDit("");
    setReponse("");
    setSouci("");
    lecture.arreter();
    ecouter();
  }

  const rec = useEnregistrement((t) => { void traiter(t); }, dispo === true);
  const { demarrer } = rec;
  useEffect(() => { ouvrirMicro.current = () => { void demarrer("", true); }; }, [demarrer]);
  // Bruit sans parole reconnue : on rouvre l'écoute (trois fois au plus de suite), au lieu de laisser la personne relancer.
  useEffect(() => {
    if (rec.erreur && /rien entendu/i.test(rec.erreur) && vides.current < 3) { vides.current += 1; ecouter(); }
  }, [rec.erreur]);

  useEffect(() => {
    vivant.current = true;
    voixDisponible().then((ok) => { if (vivant.current) setDispo(ok); });
    return () => { vivant.current = false; };
  }, []);

  // À l'ouverture, Libra se présente à voix haute (une seule fois) puis laisse la parole.
  const { lire } = lecture;
  useEffect(() => {
    if (dispo === true && rec.dispo && !salue.current) {
      salue.current = true;
      void lire(CLE_SALUT, SALUT).then(() => { if (vivant.current && manche.current === 0) ecouter(); });
    }
  }, [dispo, rec.dispo, lire]);

  useEffect(() => {
    (principal.current ?? ferme.current)?.focus();
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") onCouper(); };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onCouper, dispo, rec.dispo]);

  // Quand la réponse arrive, le fil défile jusqu'au début de sa bulle : on lit Libra, pas la question.
  useEffect(() => {
    const zone = fil.current;
    const bulle = zone?.querySelector<HTMLElement>(".live-libra-dit");
    if (zone && bulle) zone.scrollTo({ top: Math.max(0, bulle.offsetTop - 6), behavior: "smooth" });
  }, [affichee]);

  // Le niveau sonore (micro ou voix de Libra) pilote les ondes, le halo et les barres via la variable CSS --n.
  useEffect(() => {
    let id = 0;
    const boucle = () => {
      racine.current?.style.setProperty("--n", niveauVoix.valeur.toFixed(3));
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, []);

  const etat: Etat = dispo === null ? "verification"
    : !dispo || !rec.dispo ? "indisponible"
    : rec.ecoute ? "ecoute"
    : rec.traitement ? "transcription"
    : comprend ? "comprend"
    : lecture.courant?.cle === CLE_SALUT ? "accueil"
    : reflechit || lecture.courant?.etat === "chargement" ? "reflexion"
    : lecture.courant && lecture.courant.cle !== CLE_ATTENTE ? "lecture"
    : "attente";
  const message = souci || rec.erreur || (etat === "reflexion" || etat === "accueil" ? "" : lecture.erreur);
  const [titre, aide] = etat === "ecoute" && rec.entendu ? ["Je vous entends", "Faites une pause et je cherche la réponse."] : TEXTES[etat];
  const rang = RANG[etat] ?? -1;
  const mascotte: EtatMascotte = etat === "ecoute" ? "ecoute"
    : etat === "comprend" ? "compris"
    : etat === "transcription" || etat === "reflexion" ? "reflexion"
    : etat === "lecture" || (etat === "accueil" && lecture.courant?.etat === "lecture") ? "parole"
    : "repos";
  const occupe = etat === "transcription" || etat === "comprend" || etat === "reflexion";
  const pret = etat === "attente" || etat === "accueil";

  function parler() {
    lecture.arreter();
    setDit("");
    setReponse("");
    setSouci("");
    void rec.demarrer("", true);
  }

  return (
    <div ref={racine} className="live-ecran" role="dialog" aria-modal="true" aria-labelledby="live-titre" data-etat={etat} data-fil={dit || affichee ? "oui" : "non"}>
      <header className="live-haut">
        <span className="live-badge"><i aria-hidden="true" />Live</span>
        {etat !== "indisponible" && etat !== "verification" && (
          <ol className="live-etapes" aria-hidden="true">
            {ETAPES.map((nom, i) => (
              <li key={nom} data-fait={i < rang} data-actif={i === rang}><i /><span>{nom}</span></li>
            ))}
          </ol>
        )}
        <button ref={ferme} type="button" className="live-x" onClick={onCouper} aria-label="Couper le Live" title="Couper le Live"><IcFermer /></button>
      </header>

      <div className="live-centre">
        <div className="live-scene">
          <span className="live-halo" aria-hidden="true" />
          <span className="live-onde" aria-hidden="true" />
          <span className="live-onde" aria-hidden="true" />
          <span className="live-onde" aria-hidden="true" />
          <Mascotte className="live-libra" etat={mascotte} />
          <span className="live-traits g" aria-hidden="true"><i /><i /><i /></span>
          <span className="live-traits d" aria-hidden="true"><i /><i /><i /></span>
          {(etat === "transcription" || etat === "reflexion") && <span className="live-pense" aria-hidden="true"><i /><i /><i /></span>}
        </div>

        <div key={etat} className="live-texte" role="status" aria-live="polite">
          <h2 id="live-titre">{titre}</h2>
          <p>{aide}</p>
          {(etat === "ecoute" || etat === "lecture" || (etat === "accueil" && lecture.courant?.etat === "lecture")) && (
            <span className="live-barres" aria-hidden="true">
              {BARRES.map((k, i) => <i key={i} style={{ "--k": k, "--i": i } as CSSProperties} />)}
            </span>
          )}
        </div>

        {message && <p className="live-souci" role="alert">{message}</p>}

        {etat !== "indisponible" && etat !== "verification" && (dit || affichee) && (
          <div ref={fil} className="live-fil">
            {dit && <p className={`live-vous${affichee && etat !== "reflexion" ? " court" : ""}`}><small>{etat === "comprend" || etat === "reflexion" ? "Vous avez dit" : "Vous"}</small>{dit}</p>}
            {affichee && etat !== "reflexion" && <p className="live-libra-dit"><small>Libra</small>{affichee}</p>}
          </div>
        )}
      </div>

      <footer className="live-bas">
        {pret && <button ref={principal} type="button" className="live-main" onClick={parler} aria-label="Parler"><IcMicro /></button>}
        {etat === "ecoute" && <button ref={principal} type="button" className="live-main actif" onClick={rec.arreter} aria-label="J'ai fini"><IcCoche /></button>}
        {etat === "lecture" && <button ref={principal} type="button" className="live-main" onClick={lecture.arreter} aria-label="Interrompre"><IcStop /></button>}
        {occupe && <span className="live-main attend" role="status" aria-label="En cours"><i className="tourne" /></span>}
        {pret && <span className="live-main-nom">Parler</span>}
        {etat === "ecoute" && <span className="live-main-nom">J&apos;ai fini</span>}
        {etat === "lecture" && <span className="live-main-nom">Interrompre</span>}
        {occupe && <span className="live-main-nom">Un instant…</span>}
        {etat === "ecoute" && <button type="button" className="live-lien" onClick={rec.annuler}>Annuler</button>}
        {(etat === "comprend" || etat === "reflexion") && <button type="button" className="live-lien" onClick={refaire}>Ce n&apos;est pas ça</button>}
        <button type="button" className="live-couper-bas" onClick={onCouper}>{etat === "indisponible" || etat === "verification" ? "Fermer" : "Couper le Live"}</button>
      </footer>
    </div>
  );
}
