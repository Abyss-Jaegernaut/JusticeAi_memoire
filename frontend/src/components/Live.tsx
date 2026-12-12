"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { liveDisponible } from "@/lib/api";
import Coque from "./Coque";

type Etat = "verification" | "indisponible" | "pret";

// Page « Live » : parler à JusticeAi en direct. La conversation vocale passera par une passerelle
// du serveur ; tant que le serveur ne l'a pas activée (/sante : live), la page le dit clairement.
export default function Live() {
  const [etat, setEtat] = useState<Etat>("verification");

  useEffect(() => {
    let annule = false;
    liveDisponible().then((ok) => { if (!annule) setEtat(ok ? "pret" : "indisponible"); });
    return () => { annule = true; };
  }, []);

  return (
    <Coque>
      <div className="page-centre">
        <span className="hero-icone" aria-hidden="true">🎙</span>
        <h1 className="mj-hero-serif">Live</h1>
        <p className="mj-body-secondary">Parlez à JusticeAi, il répond à voix haute.</p>
        {etat === "verification" && <p className="mj-body-secondary">Vérification du serveur…</p>}
        {etat === "indisponible" && (
          <p className="mj-body-secondary" role="status">
            Le mode Live n&apos;est pas encore activé sur ce serveur. Vous pouvez poser votre question par écrit.
          </p>
        )}
        {etat === "pret" && <p className="mj-body-secondary" role="status">Le serveur accepte le Live. La conversation vocale arrive.</p>}
        <Link href="/" className="bouton-lien">Revenir au chat</Link>
      </div>
    </Coque>
  );
}