"use client";

import { useEffect, useRef, useState } from "react";
import { analyser, ErreurApi } from "@/lib/api";
import { useSession, type Echange, type Pour } from "@/lib/session";
import { CARTES } from "@/config/accueil";
import { Logo } from "./Coque";
import { IcEnvoyer, IcOndes, IcPlus } from "./Icones";
import Live from "./Live";
import Resultat from "./Resultat";

const HAUTEUR_MAX = 176;

// Chat JusticeAi : une zone de messages, une barre de saisie en verre, un bouton Live qui ouvre une fenetre.
export default function Chat() {
  const { actif, actifId, brouillon, setBrouillon, ajouter, maj } = useSession();
  const [pour, setPour] = useState<Pour>("moi");
  const [live, setLive] = useState(false);
  const champ = useRef<HTMLTextAreaElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const fil = actif?.fil ?? [];

  // Descend au dernier message quand le fil change.
  useEffect(() => {
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => zone.current?.scrollTo({ top: zone.current.scrollHeight, behavior: calme ? "auto" : "smooth" }));
  }, [fil.length, fil[fil.length - 1]?.reponse, actifId]);

  async function interroger(discussionId: number, e: Echange, situationId: string | null, reponses: Record<string, string>, refus = false) {
    maj(discussionId, e.id, { occupe: true, erreur: "" });
    try {
      const r = await analyser(e.texte, e.pour, { situation_id: situationId, reponses, refus });
      maj(discussionId, e.id, { reponse: r, reponses, occupe: false });
    } catch (err) {
      maj(discussionId, e.id, { occupe: false, erreur: err instanceof ErreurApi ? err.message : "Impossible de joindre le serveur." });
    }
  }

  function envoyer() {
    const question = brouillon.trim();
    if (!question) return;
    const { discussionId, echange } = ajouter(question, pour);
    setBrouillon("");
    if (champ.current) champ.current.style.height = "auto";
    void interroger(discussionId, echange, null, {});
  }

  function ajuster(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, HAUTEUR_MAX)}px`;
  }

  const occupe = fil.some((e) => e.occupe);

  return (
    <div className="chat">
      <div className="defilement" ref={zone}>
        <div className="colonne">
          {fil.length === 0 ? (
            <div className="accueil">
              <Logo className="logo-grand" />
              <h1>Comment puis-je vous aider ?</h1>
              <p>Posez votre question sur le droit ivoirien et OHADA avec vos mots, ou collez le texte d&apos;un contrat. Je vous explique ce que dit la loi et je vous montre l&apos;article.</p>
              <div className="domaines">
                {CARTES.map((c) => (
                  <button key={c.titre} type="button" className="domaine-carte" onClick={() => { setBrouillon(c.phrase); champ.current?.focus(); }}>
                    <b>{c.titre}</b><span>{c.detail}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="fil" aria-live="polite" aria-label="Conversation">
              {fil.map((e) => (
                <div key={e.id} className="echange">
                  <div className="msg-moi">
                    {e.pour === "proche" && <span className="etiquette">Pour un proche</span>}
                    <p>{e.texte}</p>
                  </div>
                  <div className="msg-ia">
                    <span className="avatar-ia"><Logo /></span>
                    <div className="msg-ia-corps">
                      {e.reponse && (
                        <Resultat reponse={e.reponse} reponses={e.reponses} occupe={e.occupe}
                          onConfirmer={(id) => interroger(actifId!, e, id, e.reponses)}
                          onRefuser={() => interroger(actifId!, e, null, {}, true)}
                          onRepondre={(q, choix) => interroger(actifId!, e, e.reponse?.situation_id ?? null, { ...e.reponses, [q]: choix })} />
                      )}
                      {e.occupe && !e.reponse && <span className="attente" role="status" aria-label="Justice AI réfléchit"><i /><i /><i /></span>}
                      {e.erreur && (
                        <p className="erreur" role="alert">{e.erreur}{" "}
                          <button type="button" className="lien" onClick={() => interroger(actifId!, e, e.reponse?.situation_id ?? null, e.reponses)}>Réessayer</button>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="saisie-zone">
        <form className="composeur" onSubmit={(ev) => { ev.preventDefault(); if (!occupe) envoyer(); }}>
          <button type="button" className="rond" disabled title="Joindre un document ou une photo : bientôt" aria-label="Joindre un document, bientôt disponible"><IcPlus /></button>
          <label htmlFor="recit" className="visuellement-cache">Votre question</label>
          <textarea id="recit" ref={champ} value={brouillon} rows={1} maxLength={2000} autoComplete="off" spellCheck
            placeholder="Posez votre question, avec vos mots"
            onChange={(ev) => { setBrouillon(ev.target.value); ajuster(ev.target); }}
            onKeyDown={(ev) => { if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing) { ev.preventDefault(); if (!occupe) envoyer(); } }} />
          <button type="button" className="pour-bouton" aria-pressed={pour === "proche"} onClick={() => setPour(pour === "moi" ? "proche" : "moi")} title="Pour qui est la question ?">
            {pour === "moi" ? "Pour moi" : "Pour un proche"}
          </button>
          <button type="button" className="live-bouton" onClick={() => setLive(true)} aria-label="Ouvrir le mode Live (voix)" title="Parler à Justice AI à voix haute">
            <IcOndes /><span>Live</span>
          </button>
          <button type="submit" className="envoyer" disabled={occupe || !brouillon.trim()} aria-label="Envoyer"><IcEnvoyer /></button>
        </form>
        <p className="mention">Justice AI informe, il ne remplace ni un avocat ni un juge. Vérifiez les articles cités.</p>
      </div>
      {live && <Live onCouper={() => setLive(false)} />}
    </div>
  );
}
