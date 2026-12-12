"use client";

import { useEffect, useRef, useState } from "react";
import { liveDisponible } from "@/lib/api";

type Etat = "verification" | "indisponible" | "pret";

// Fenetre « Live » : on l'ouvre depuis la barre de saisie et on la coupe a tout moment (bouton, Echap ou clic a cote).
// La conversation vocale passera par une passerelle du serveur ; tant qu'elle n'est pas activee (/sante : live),
// la fenetre le dit clairement et ne simule rien.
export default function Live({ onCouper }: { onCouper: () => void }) {
  const [etat, setEtat] = useState<Etat>("verification");
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let annule = false;
    liveDisponible().then((ok) => { if (!annule) setEtat(ok ? "pret" : "indisponible"); });
    return () => { annule = true; };
  }, []);

  useEffect(() => {
    bouton.current?.focus();
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") onCouper(); };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onCouper]);

  return (
    <div className="live-fenetre" role="dialog" aria-modal="true" aria-labelledby="live-titre" onClick={(e) => { if (e.target === e.currentTarget) onCouper(); }}>
      <div className="live-carte">
        <div className={`orbe${etat === "pret" ? "" : " eteint"}`} aria-hidden="true" />
        <h2 id="live-titre">Live</h2>
        {etat === "verification" && <p role="status">Vérification du serveur…</p>}
        {etat === "indisponible" && <p role="status">Le mode Live n&apos;est pas encore activé sur ce serveur. La voix en dioula, baoulé et agni est en préparation. En attendant, écrivez votre question.</p>}
        {etat === "pret" && <p role="status">Le serveur accepte le Live. La conversation vocale arrive.</p>}
        <button ref={bouton} type="button" className="live-couper" onClick={onCouper}>
          {etat === "pret" ? "Couper le Live" : "Fermer"}
        </button>
      </div>
    </div>
  );
}
