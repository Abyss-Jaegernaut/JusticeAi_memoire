"use client";

import { useEffect, useRef, useState } from "react";
import { useEnregistrement, useLecture, voixDisponible } from "@/lib/voix";
import Mascotte from "./Mascotte";

// Fenetre « Live » : on parle, Justice AI repond a voix haute. Un toucher pour parler, un autre pour finir ; on la coupe
// a tout moment (bouton, Echap ou clic a cote). Elle ne s'ouvre pour de bon que si le serveur a la voix (/sante : voix).

export default function Live({ onCouper, onQuestion }: { onCouper: () => void; onQuestion: (texte: string) => Promise<string> }) {
  const [dispo, setDispo] = useState<boolean | null>(null);
  const [reflechit, setReflechit] = useState(false);
  const [dit, setDit] = useState("");
  const [souci, setSouci] = useState("");
  const principal = useRef<HTMLButtonElement>(null);
  const ferme = useRef<HTMLButtonElement>(null);
  const vivant = useRef(true);
  const lecture = useLecture();

  async function traiter(t: string) {
    setDit(t);
    setSouci("");
    setReflechit(true);
    try {
      const reponse = await onQuestion(t);
      if (reponse && vivant.current) { setReflechit(false); await lecture.lire("live", reponse); }
    } catch {
      setSouci("Je n'ai pas pu répondre. Réessayez.");
    } finally {
      setReflechit(false);
    }
  }

  const rec = useEnregistrement((t) => { void traiter(t); }, dispo === true);

  useEffect(() => {
    vivant.current = true;
    voixDisponible().then((ok) => { if (vivant.current) setDispo(ok); });
    return () => { vivant.current = false; };
  }, []);

  useEffect(() => {
    (principal.current ?? ferme.current)?.focus();
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") onCouper(); };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onCouper, dispo, rec.dispo]);

  const etat = dispo === null ? "verification"
    : !dispo || !rec.dispo ? "indisponible"
    : rec.ecoute ? "ecoute"
    : rec.traitement ? "transcription"
    : reflechit || lecture.courant?.etat === "chargement" ? "reflexion"
    : lecture.courant ? "lecture"
    : "attente";
  const message = souci || rec.erreur || lecture.erreur;

  return (
    <div className="live-fenetre" role="dialog" aria-modal="true" aria-labelledby="live-titre" onClick={(e) => { if (e.target === e.currentTarget) onCouper(); }}>
      <div className="live-carte">
        <Mascotte className="grande" etat={etat === "ecoute" ? "ecoute" : etat === "transcription" || etat === "reflexion" ? "reflexion" : etat === "lecture" ? "parole" : "repos"} />
        <h2 id="live-titre">Live</h2>
        {etat === "verification" && <p role="status">Vérification du serveur…</p>}
        {etat === "indisponible" && <p role="status">La voix n&apos;est pas disponible ici (serveur sans voix, micro absent ou page non sécurisée). La voix en dioula, baoulé et agni est en préparation. En attendant, écrivez votre question.</p>}
        {etat === "attente" && <p role="status">Touchez « Parler », posez votre question, puis « J&apos;ai fini ». Justice AI vous répond à voix haute.</p>}
        {etat === "ecoute" && <p role="status">Je vous écoute…</p>}
        {etat === "transcription" && <p role="status">Je transcris votre question…</p>}
        {etat === "reflexion" && <p role="status">Justice AI prépare sa réponse…</p>}
        {etat === "lecture" && <p role="status">Justice AI vous répond…</p>}
        {dit && etat !== "indisponible" && <p className="live-dit">Vous : {dit}</p>}
        {message && <p className="live-souci" role="alert">{message}</p>}
        {etat === "attente" && <button ref={principal} type="button" className="live-parler" onClick={() => void rec.demarrer("")}>Parler</button>}
        {etat === "ecoute" && <button ref={principal} type="button" className="live-parler" onClick={rec.arreter}>J&apos;ai fini</button>}
        {etat === "lecture" && <button ref={principal} type="button" className="live-parler" onClick={lecture.arreter}>Interrompre</button>}
        <button ref={ferme} type="button" className="live-couper" onClick={onCouper}>
          {etat === "indisponible" || etat === "verification" ? "Fermer" : "Couper le Live"}
        </button>
      </div>
    </div>
  );
}
