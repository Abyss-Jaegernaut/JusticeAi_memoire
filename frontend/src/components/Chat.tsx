"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { PUCES } from "@/config/accueil";
import { analyser, ErreurApi } from "@/lib/api";
import type { Reponse } from "@/lib/types";
import Coque from "./Coque";
import Resultat from "./Resultat";

type Pour = "moi" | "proche";

interface Echange {
  id: number;
  texte: string;
  pour: Pour;
  reponse: Reponse | null;
  reponses: Record<string, string>;
  occupe: boolean;
  erreur: string;
}

const HAUTEUR_MAX = 176;

function defiler() {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: calme ? "auto" : "smooth" }));
}

// Chat JusticeAi : le fil vit dans la page seulement (rien n'est enregistre).
export default function Chat() {
  const [fil, setFil] = useState<Echange[]>([]);
  const [texte, setTexte] = useState("");
  const [pour, setPour] = useState<Pour>("moi");
  const compteur = useRef(0);
  const champ = useRef<HTMLTextAreaElement>(null);

  function maj(id: number, modif: Partial<Echange>) {
    setFil((f) => f.map((e) => (e.id === id ? { ...e, ...modif } : e)));
  }

  async function interroger(e: Echange, situationId: string | null, reponses: Record<string, string>, refus = false) {
    maj(e.id, { occupe: true, erreur: "" });
    defiler();
    try {
      const r = await analyser(e.texte, e.pour, { situation_id: situationId, reponses, refus });
      maj(e.id, { reponse: r, reponses, occupe: false });
    } catch (err) {
      maj(e.id, { occupe: false, erreur: err instanceof ErreurApi ? err.message : "Impossible de joindre le serveur." });
    }
    defiler();
  }

  function envoyer() {
    const question = texte.trim();
    if (!question) return;
    const echange: Echange = { id: ++compteur.current, texte: question, pour, reponse: null, reponses: {}, occupe: true, erreur: "" };
    setFil((f) => [...f, echange]);
    setTexte("");
    if (champ.current) champ.current.style.height = "auto";
    void interroger(echange, null, {});
  }

  function nouvelle() {
    setFil([]); setTexte("");
    champ.current?.focus();
    window.scrollTo({ top: 0 });
  }

  function ajuster(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, HAUTEUR_MAX)}px`;
  }

  const occupe = fil.some((e) => e.occupe);

  return (
    <Coque onNouvelle={fil.length ? nouvelle : undefined}>
      <div className="chat">
        {fil.length === 0 ? (
          <div className="accueil-chat">
            <span className="hero-icone" aria-hidden="true">⚖</span>
            <h1 className="mj-hero-serif">Comment puis-je vous aider ?</h1>
            <p className="mj-body-secondary">Travail, terrain, affaires, famille : posez votre question avec vos mots. Rien n&apos;est enregistré.</p>
            <ul className="chips" aria-label="Exemples de questions">
              {PUCES.map((p) => (
                <li key={p.libelle}>
                  <button type="button" className="chip" onClick={() => { setTexte(p.phrase); champ.current?.focus(); }}>{p.libelle}</button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="fil" aria-live="polite" aria-label="Conversation">
            {fil.map((e) => (
              <div key={e.id} className="echange">
                <div className="msg-moi">
                  {e.pour === "proche" && <span className="etiquette">Pour un proche</span>}
                  <p className="mj-body">{e.texte}</p>
                </div>
                <div className="msg-ia">
                  <span className="avatar" aria-hidden="true">⚖</span>
                  <div className="msg-ia-corps">
                    {e.reponse && (
                      <Resultat reponse={e.reponse} reponses={e.reponses} occupe={e.occupe}
                        onConfirmer={(id) => interroger(e, id, e.reponses)}
                        onRefuser={() => interroger(e, null, {}, true)}
                        onRepondre={(q, choix) => interroger(e, e.reponse?.situation_id ?? null, { ...e.reponses, [q]: choix })} />
                    )}
                    {e.occupe && !e.reponse && <span className="points" role="status" aria-label="JusticeAi réfléchit"><i /><i /><i /></span>}
                    {e.erreur && (
                      <p className="erreur" role="alert">{e.erreur}{" "}
                        <button type="button" className="lien" onClick={() => interroger(e, e.reponse?.situation_id ?? null, e.reponses)}>Réessayer</button>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <form className="composeur" onSubmit={(ev) => { ev.preventDefault(); if (!occupe) envoyer(); }}>
          <label htmlFor="recit" className="visuellement-cache">Votre question</label>
          <textarea id="recit" ref={champ} value={texte} rows={1} maxLength={2000} autoComplete="off" spellCheck
            placeholder="Posez votre question ici, avec vos mots"
            onChange={(ev) => { setTexte(ev.target.value); ajuster(ev.target); }}
            onKeyDown={(ev) => {
              if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing) { ev.preventDefault(); if (!occupe) envoyer(); }
            }} />
          <div className="composeur-bas">
            <div className="saisie-pour" role="group" aria-label="Pour qui ?">
              <button type="button" aria-pressed={pour === "moi"} onClick={() => setPour("moi")}>Pour moi</button>
              <button type="button" aria-pressed={pour === "proche"} onClick={() => setPour("proche")}>Pour un proche</button>
            </div>
            <div className="composeur-actions">
              <button type="button" className="micro" disabled title="La voix (dioula, baoulé, agni) arrive bientôt" aria-label="Saisie vocale, bientôt disponible">🎙</button>
              <Link href="/live" className="live live-icone" title="Parler à JusticeAi en direct, à voix haute" aria-label="Live, conversation vocale en direct">
                <span className="live-point" aria-hidden="true" />
              </Link>
              <button type="submit" className="envoyer" disabled={occupe || !texte.trim()} aria-label="Envoyer">↑</button>
            </div>
          </div>
        </form>
        <p className="mj-prototype-footer pied">Prototype non officiel, non validé par un juriste. Ne remplace ni un avocat ni un juge. <Link href="/a-propos">À propos</Link></p>
      </div>
    </Coque>
  );
}