"use client";

import { useEffect, useRef, useState } from "react";
import { analyser, ErreurApi } from "@/lib/api";
import { useSession, type Echange, type Pour } from "@/lib/session";
import { CARTES } from "@/config/accueil";
import { useDictee } from "@/lib/dictee";
import { noterUsage } from "@/lib/reglages";
import { Logo } from "./Coque";
import { IcEnvoyer, IcMicro, IcOndes, IcPlus } from "./Icones";
import Live from "./Live";
import Resultat from "./Resultat";

const HAUTEUR_MAX = 176;

// Chat JusticeAi : une zone de messages, une barre de saisie en verre, un bouton Live qui ouvre une fenetre.
export default function Chat() {
  const { actif, actifId, brouillon, setBrouillon, ajouter, maj } = useSession();
  const pour: Pour = "moi"; // la question est toujours posée pour soi : les conseils sont les mêmes
  const [live, setLive] = useState(false);
  const champ = useRef<HTMLTextAreaElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const fil = actif?.fil ?? [];
  const [salut, setSalut] = useState("Bonjour");
  const dictee = useDictee((t) => { setBrouillon(t); requestAnimationFrame(() => { if (champ.current) ajuster(champ.current); }); });

  // Salutation selon l'heure de l'appareil.
  useEffect(() => { const h = new Date().getHours(); setSalut(h >= 5 && h < 18 ? "Bonjour" : "Bonsoir"); }, []);

  // Descend au dernier message quand le fil change.
  useEffect(() => {
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => zone.current?.scrollTo({ top: zone.current.scrollHeight, behavior: calme ? "auto" : "smooth" }));
  }, [fil.length, fil[fil.length - 1]?.reponse, actifId]);

  async function interroger(discussionId: number, e: Echange, situationId: string | null, reponses: Record<string, string>, refus = false) {
    maj(discussionId, e.id, { occupe: true, erreur: "" });
    try {
      const debut = performance.now();
      const r = await analyser(e.texte, e.pour, { situation_id: situationId, reponses, refus });
      noterUsage(performance.now() - debut, Boolean((r as { ia_utilisee?: boolean }).ia_utilisee));
      maj(discussionId, e.id, { reponse: r, reponses, occupe: false });
    } catch (err) {
      maj(discussionId, e.id, { occupe: false, erreur: err instanceof ErreurApi ? err.message : "Impossible de joindre le serveur." });
    }
  }

  function envoyer() {
    const question = brouillon.trim();
    if (!question) return;
    dictee.arreter();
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
              <h1>{salut}, comment puis-je vous aider ?</h1>
              <p className="bienvenue">Décrivez votre situation avec vos mots, à l&apos;écrit ou à la voix : je vous explique ce que dit la loi ivoirienne et OHADA, article à l&apos;appui.</p>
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
        {fil.length === 0 && (
          <div className="puces" role="group" aria-label="Exemples de questions">
            {CARTES.map((c) => (
              <button key={c.puce} type="button" className="puce" title={c.detail} onClick={() => { setBrouillon(c.phrase); champ.current?.focus(); }}>{c.puce}</button>
            ))}
          </div>
        )}
        <form className="composeur" onSubmit={(ev) => { ev.preventDefault(); if (!occupe) envoyer(); }}>
          <button type="button" className="rond" disabled title="Joindre un document ou une photo : bientôt" aria-label="Joindre un document, bientôt disponible"><IcPlus /></button>
          <label htmlFor="recit" className="visuellement-cache">Votre question</label>
          <textarea id="recit" ref={champ} value={brouillon} rows={1} maxLength={2000} autoComplete="off" spellCheck
            placeholder={dictee.ecoute ? "Je vous écoute…" : "Votre question…"}
            onChange={(ev) => { setBrouillon(ev.target.value); ajuster(ev.target); }}
            onKeyDown={(ev) => { if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing) { ev.preventDefault(); if (!occupe) envoyer(); } }} />
          {dictee.dispo && (
            <button type="button" className={`rond micro${dictee.ecoute ? " ecoute" : ""}`} aria-pressed={dictee.ecoute}
              onClick={() => (dictee.ecoute ? dictee.arreter() : dictee.demarrer(brouillon))}
              aria-label={dictee.ecoute ? "Arrêter la dictée" : "Dicter ma question à la voix"} title={dictee.ecoute ? "Arrêter la dictée" : "Dicter à la voix"}>
              <IcMicro />
            </button>
          )}
          <button type="button" className="live-bouton" onClick={() => setLive(true)} aria-label="Ouvrir le mode Live (voix)" title="Parler à Justice AI à voix haute">
            <IcOndes /><span>Live</span>
          </button>
          <button type="submit" className="envoyer" disabled={occupe || !brouillon.trim()} aria-label="Envoyer"><IcEnvoyer /></button>
        </form>
        {dictee.erreur && <p className="mention erreur-dictee" role="alert">{dictee.erreur}</p>}
        <p className="mention">Justice AI peut se tromper : vérifiez les articles cités.</p>
      </div>
      {live && <Live onCouper={() => setLive(false)} />}
    </div>
  );
}
