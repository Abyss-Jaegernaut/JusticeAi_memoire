"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { PUCES } from "@/config/accueil";
import { analyser, ErreurApi } from "@/lib/api";
import type { Reponse } from "@/lib/types";
import BarreHaute from "./BarreHaute";
import EauVivante from "./EauVivante";
import Resultat from "./Resultat";



type Phase = "saisie" | "resultat";

export default function Accueil() {
  const [texte, setTexte] = useState("");
  const [pour, setPour] = useState<"moi" | "proche">("moi");
  const [phase, setPhase] = useState<Phase>("saisie");
  const [reponse, setReponse] = useState<Reponse | null>(null);
  const [reponses, setReponses] = useState<Record<string, string>>({});
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState("");
  const champ = useRef<HTMLTextAreaElement>(null);

  async function lancer(situationId: string | null, rep: Record<string, string>, refus = false) {
    setErreur("");
    setOccupe(true);
    try {
      const r = await analyser(texte, pour, { situation_id: situationId, reponses: rep, refus });
      setReponses(rep);
      setReponse(r);
      setPhase("resultat");
    } catch (e) {
      setErreur(e instanceof ErreurApi ? e.message : "Impossible de joindre le serveur.");
    } finally {
      setOccupe(false);
    }
  }

  function envoyer(ev: React.FormEvent) {
    ev.preventDefault();
    if (texte.trim()) void lancer(null, {});
  }

  function recommencer() {
    setReponse(null); setReponses({}); setTexte(""); setErreur(""); setPhase("saisie");
    champ.current?.focus();
  }

  return (
    <div className="page">
      <EauVivante />
      <BarreHaute />
      <main className="accueil">
        {phase !== "resultat" || !reponse ? (
          <>
            <div className="hero">
              <span className="hero-icone" aria-hidden="true">⚖</span>
              <h1 className="mj-hero-serif">JusticeAi</h1>
              <p className="hero-sous-titre">Information et orientation juridique</p>
              <p className="mj-body-secondary">Travail, terrain, affaires, famille : posez votre question avec vos mots. Rien n&apos;est enregistré.</p>
            </div>
            <ul className="chips" aria-label="Exemples de questions">
              {PUCES.map((p) => (
                <li key={p.libelle}>
                  <button type="button" className="chip" onClick={() => { setTexte(p.phrase); champ.current?.focus(); }}>{p.libelle}</button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Resultat
            reponse={reponse}
            reponses={reponses}
            occupe={occupe}
            onConfirmer={(id) => lancer(id, reponses)}
            onRefuser={() => lancer(null, {}, true)}
            onRepondre={(q, choix) => lancer(reponse.situation_id, { ...reponses, [q]: choix })}
            onRecommencer={recommencer}
          />
        )}

        {erreur && <p className="erreur" role="alert">{erreur}</p>}

        {phase !== "resultat" && (
          <form className="saisie" onSubmit={envoyer}>
            <div className="saisie-pour" role="group" aria-label="Pour qui ?">
              <button type="button" aria-pressed={pour === "moi"} onClick={() => setPour("moi")}>Pour moi</button>
              <button type="button" aria-pressed={pour === "proche"} onClick={() => setPour("proche")}>Pour un proche</button>
            </div>
            <label htmlFor="recit" className="visuellement-cache">Votre question</label>
            <textarea id="recit" ref={champ} value={texte} onChange={(e) => setTexte(e.target.value)} rows={3}
              maxLength={2000} placeholder="Posez votre question ici, avec vos mots" autoComplete="off" spellCheck />
            <div className="saisie-bas">
              <button type="button" className="micro" disabled title="La voix (dioula, baoulé, agni) arrive bientôt">
                <span className="micro-rond" aria-hidden="true">🎙</span>
                <span>Voix bientôt</span>
              </button>
              <Link href="/live" className="live" title="Parler à JusticeAi en direct, à voix haute">
                <span className="live-point" aria-hidden="true" />
                <span>Live</span>
              </Link>
              <button type="submit" className="envoyer" disabled={occupe || !texte.trim()}>
                {occupe ? "Analyse…" : "Envoyer"}
              </button>
            </div>
          </form>
        )}

        <p className="mj-prototype-footer pied">Prototype non officiel, non validé par un juriste. Ne remplace ni un avocat ni un juge.</p>
      </main>
    </div>
  );
}