"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { analyser, ErreurApi, lireDocument } from "@/lib/api";
import { useDictee } from "@/lib/dictee";
import type { Reponse } from "@/lib/types";
import { amorcerAudio, texteLisible, useEnregistrement, useLecture, voixDisponible } from "@/lib/voix";
import { garderDocument, lireDocumentStocke } from "@/lib/documents";
import { useSession, type Echange, type Pour } from "@/lib/session";
import { CARTES } from "@/config/accueil";
import { noterUsage } from "@/lib/reglages";
import { Logo } from "./Coque";
import { IcAppareil, IcCoche, IcEnvoyer, IcFermer, IcFichier, IcHautParleur, IcMicro, IcOndes, IcPlus, IcStop } from "./Icones";
import Live from "./Live";
import Resultat from "./Resultat";

const HAUTEUR_MAX = 176;

interface Piece { nom: string; etat: "lecture" | "ok" | "erreur"; texte: string; message: string }

// Chat Justice AI : la saisie se resume a « + », le texte, le micro et un bouton qui est Live quand on n'a rien ecrit, Envoyer sinon.
// Les derniers messages de la discussion, avant l'echange en cours.
function historiqueDe(fil: Echange[], courant: number) {
  const h: { role: "moi" | "ia"; texte: string }[] = [];
  for (const x of fil) {
    if (x.id === courant) break;
    h.push({ role: "moi", texte: x.texte });
    const r = x.reponse;
    const t = r ? (r.direct?.texte ?? r.explicatif?.resume ?? r.explication) : "";
    if (t) h.push({ role: "ia", texte: t });
  }
  return h.slice(-6);
}

export default function Chat() {
  const { actif, actifId, brouillon, setBrouillon, ajouter, maj } = useSession();
  const pour: Pour = "moi"; // la question est toujours posée pour soi : les conseils sont les mêmes
  const [live, setLive] = useState(false);
  const [menuPlus, setMenuPlus] = useState(false);
  const [piece, setPiece] = useState<Piece | null>(null);
  const [salut, setSalut] = useState("Bonjour");
  const champ = useRef<HTMLTextAreaElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const plus = useRef<HTMLDivElement>(null);
  const fichierRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const fil = actif?.fil ?? [];
  const vide = fil.length === 0;
  const [voixOk, setVoixOk] = useState(false);
  useEffect(() => { void voixDisponible().then(setVoixOk); amorcerAudio(); }, []);
  const surTexte = (t: string) => { setBrouillon(t); requestAnimationFrame(() => { if (champ.current) ajuster(champ.current); }); };
  // Si le serveur a la voix, le micro enregistre et le serveur transcrit (tous navigateurs) ; sinon, dictée du navigateur.
  const enreg = useEnregistrement(surTexte, voixOk);
  const navigateur = useDictee(surTexte);
  const dictee = enreg.dispo ? enreg : navigateur;
  const traitement = enreg.dispo && enreg.traitement;
  const lecture = useLecture();

  // Salutation selon l'heure de l'appareil.
  useEffect(() => { const h = new Date().getHours(); setSalut(h >= 5 && h < 18 ? "Bonjour" : "Bonsoir"); }, []);

  // Un document choisi dans « Mes documents » revient ici, pret a recevoir une question.
  useEffect(() => {
    let id: string | null = null;
    try { id = sessionStorage.getItem("mj-joindre"); sessionStorage.removeItem("mj-joindre"); } catch { /* stockage indisponible */ }
    if (!id) return;
    void lireDocumentStocke(id).then((d) => {
      if (d) setPiece({ nom: d.nom, etat: "ok", texte: d.texte, message: `${d.pages} page${d.pages > 1 ? "s" : ""} lue${d.pages > 1 ? "s" : ""}` });
    }).catch(() => undefined);
  }, []);

  // Descend au dernier message quand le fil change.
  useEffect(() => {
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => zone.current?.scrollTo({ top: zone.current.scrollHeight, behavior: calme ? "auto" : "smooth" }));
  }, [fil.length, fil[fil.length - 1]?.reponse, actifId]);

  // Le menu « + » se ferme au clic ailleurs et avec Echap.
  useEffect(() => {
    if (!menuPlus) return;
    const hors = (e: MouseEvent) => { if (plus.current && !plus.current.contains(e.target as Node)) setMenuPlus(false); };
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuPlus(false); };
    document.addEventListener("mousedown", hors);
    document.addEventListener("keydown", touche);
    return () => { document.removeEventListener("mousedown", hors); document.removeEventListener("keydown", touche); };
  }, [menuPlus]);

  async function interroger(discussionId: number, e: Echange, situationId: string | null, reponses: Record<string, string>, refus = false, vocal = false): Promise<Reponse | null> {
    maj(discussionId, e.id, { occupe: true, erreur: "" });
    try {
      const debut = performance.now();
      const r = await analyser(e.texte, e.pour, { situation_id: situationId, reponses, refus }, e.document, historiqueDe(fil, e.id), vocal);
      noterUsage(performance.now() - debut, Boolean((r as { ia_utilisee?: boolean }).ia_utilisee));
      maj(discussionId, e.id, { reponse: r, reponses, occupe: false });
      return r;
    } catch (err) {
      maj(discussionId, e.id, { occupe: false, erreur: err instanceof ErreurApi ? err.message : "Impossible de joindre le serveur." });
      return null;
    }
  }

  // Question dite dans la fenêtre Live : elle rejoint la discussion, et on rend le texte de la réponse pour le lire.
  async function poserLive(texte: string): Promise<string> {
    const { discussionId, echange } = ajouter(texte, pour);
    const r = await interroger(discussionId, echange, null, {}, false, true); // vocal : réponse courte, lue à voix haute
    return r ? texteLisible(r) : "";
  }

  const pret = Boolean(brouillon.trim()) || piece?.etat === "ok";
  const occupe = fil.some((e) => e.occupe);

  function envoyer() {
    if (!pret || piece?.etat === "lecture" || traitement || (enreg.dispo && enreg.ecoute)) return;
    dictee.arreter();
    lecture.arreter();
    const question = brouillon.trim();
    const joint = piece?.etat === "ok" ? piece : null;
    const { discussionId, echange } = ajouter(question || "Que dit la loi sur ce document ?", pour, joint ? { document: joint.texte, fichier: joint.nom } : undefined);
    setBrouillon("");
    setPiece(null);
    if (champ.current) champ.current.style.height = "auto";
    void interroger(discussionId, echange, null, {});
  }

  async function joindre(f: File | undefined) {
    setMenuPlus(false);
    if (!f) return;
    setPiece({ nom: f.name, etat: "lecture", texte: "", message: "" });
    try {
      const r = await lireDocument(f);
      void garderDocument(r.fichier, r.texte, r.pages).catch(() => undefined);
      setPiece({ nom: f.name, etat: "ok", texte: r.texte, message: `${r.pages} page${r.pages > 1 ? "s" : ""} lue${r.pages > 1 ? "s" : ""}${r.confiance !== null && r.confiance < 60 ? " · image peu nette, vérifiez le texte" : ""}${r.tronque ? " · début du document seulement" : ""}` });
    } catch (e) {
      setPiece({ nom: f.name, etat: "erreur", texte: "", message: e instanceof ErreurApi ? e.message : "Impossible de lire ce fichier." });
    }
  }

  // La barre grandit avec le texte jusqu'à HAUTEUR_MAX, puis défile ; la barre de défilement n'apparaît qu'à ce moment-là.
  function ajuster(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, HAUTEUR_MAX)}px`;
    el.style.overflowY = el.scrollHeight > HAUTEUR_MAX ? "auto" : "hidden";
    // Sur téléphone, dès que le texte passe sur plusieurs lignes il prend toute la largeur et les boutons descendent
    // (le mode ne se défait que quand la barre est vidée, pour éviter tout va-et-vient pendant la frappe).
    if (!el.value) el.dataset.multi = "0";
    else if (el.scrollHeight > 44) el.dataset.multi = "1";
  }

  // Quelle que soit l'origine du texte (frappe, exemple touché, dictée, brouillon repris), la barre se redimensionne.
  useLayoutEffect(() => {
    if (champ.current) ajuster(champ.current);
  }, [brouillon, vide]);

  // Et quand la largeur change (rotation du téléphone, fenêtre redimensionnée, panneau latéral), les lignes se recalculent.
  useEffect(() => {
    const el = champ.current;
    if (!el) return;
    let largeur = el.clientWidth;
    const obs = new ResizeObserver(() => {
      if (el.clientWidth === largeur) return;
      largeur = el.clientWidth;
      ajuster(el);
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [vide]);

  const saisie = (
    <form className={`composeur${dictee.ecoute ? " dictee" : ""}`} onSubmit={(ev) => { ev.preventDefault(); if (!occupe) envoyer(); }}>
      {piece && (
        <div className={`piece ${piece.etat}`} role="status">
          <span className="piece-icone"><IcFichier /></span>
          <span className="piece-texte"><b>{piece.nom}</b><small>{piece.etat === "lecture" ? "Lecture du document…" : piece.message}</small></span>
          {piece.etat === "lecture" && <i className="tourne" aria-hidden="true" />}
          <button type="button" className="piece-retirer" onClick={() => setPiece(null)} aria-label="Retirer le document"><IcFermer width={14} height={14} /></button>
        </div>
      )}
      <div className="composeur-ligne">
        <div className="plus-zone" ref={plus}>
          <button type="button" className="rond" onClick={() => setMenuPlus((m) => !m)} aria-expanded={menuPlus} aria-haspopup="menu" aria-label="Joindre un document ou une photo" title="Joindre un document ou une photo"><IcPlus /></button>
          {menuPlus && (
            <div className="menu-plus" role="menu">
              <button type="button" role="menuitem" onClick={() => fichierRef.current?.click()}><IcFichier /><span>Joindre un document<small>PDF, Word, texte ou image</small></span></button>
              <button type="button" role="menuitem" onClick={() => photoRef.current?.click()}><IcAppareil /><span>Prendre une photo<small>d&apos;un contrat, d&apos;une lettre…</small></span></button>
            </div>
          )}
          <input ref={fichierRef} type="file" hidden accept="application/pdf,.pdf,.docx,.txt,text/plain,image/*" onChange={(e) => { void joindre(e.target.files?.[0]); e.target.value = ""; }} />
          <input ref={photoRef} type="file" hidden accept="image/*" capture="environment" onChange={(e) => { void joindre(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        <label htmlFor="recit" className="visuellement-cache">Votre question</label>
        <textarea id="recit" ref={champ} value={brouillon} rows={1} maxLength={2000} autoComplete="off" spellCheck
          placeholder={traitement ? "Transcription…" : dictee.ecoute ? "Je vous écoute…" : piece?.etat === "ok" ? "Votre question ?" : "Posez votre question"}
          onChange={(ev) => { setBrouillon(ev.target.value); ajuster(ev.target); }}
          onKeyDown={(ev) => { if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing) { ev.preventDefault(); if (!occupe) envoyer(); } }} />
        {traitement ? (
          <span className="rond" role="status" aria-label="Transcription en cours"><i className="tourne" /></span>
        ) : dictee.ecoute ? (
          <>
            <span className="barres-voix" aria-hidden="true"><i /><i /><i /><i /></span>
            <button type="button" className="rond" onClick={dictee.annuler} aria-label="Annuler la dictée" title="Annuler"><IcFermer /></button>
            <button type="button" className="rond valider" onClick={dictee.arreter} aria-label="Valider la dictée" title="Valider"><IcCoche /></button>
          </>
        ) : (
          <>
            {dictee.dispo && (
              <button type="button" className="rond" onClick={() => dictee.demarrer(brouillon)} aria-label="Dicter ma question à la voix" title="Dicter à la voix"><IcMicro /></button>
            )}
            {pret ? (
              <button type="submit" className="envoyer" disabled={occupe || piece?.etat === "lecture"} aria-label="Envoyer"><IcEnvoyer /></button>
            ) : (
              <button type="button" className="live-bouton" onClick={() => setLive(true)} aria-label="Ouvrir le mode Live (voix)" title="Live : parler à Justice AI"><IcOndes /></button>
            )}
          </>
        )}
      </div>
    </form>
  );

  return (
    <div className={`chat${vide ? " vide" : ""}`}>
      {vide ? (
        <div className="accueil-centre">
          <Logo className="logo-grand" />
          <h1>{salut}, comment puis-je vous aider ?</h1>
          {saisie}
          <div className="puces" role="group" aria-label="Exemples de questions">
            {CARTES.map((c) => (
              <button key={c.puce} type="button" className="puce" title={c.detail} onClick={() => { setBrouillon(c.phrase); champ.current?.focus(); }}>{c.puce}</button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="defilement" ref={zone}>
            <div className="colonne">
              <div className="conversation" aria-live="polite" aria-label="Conversation">
                {fil.map((e) => (
                  <div key={e.id} className="echange">
                    <div className="msg-moi">
                      {e.fichier && <span className="fichier-joint"><IcFichier width={14} height={14} />{e.fichier}</span>}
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
                        {voixOk && e.reponse && !e.occupe && texteLisible(e.reponse) && (() => {
                          const cle = `e${e.id}`;
                          const etat = lecture.courant?.cle === cle ? lecture.courant.etat : null;
                          return (
                            <button type="button" className="ecouter" aria-pressed={etat === "lecture"} onClick={() => lecture.basculer(cle, texteLisible(e.reponse!))}
                              aria-label={etat ? "Arrêter la lecture" : "Écouter la réponse à voix haute"}>
                              {etat === "chargement" ? <i className="tourne" /> : etat === "lecture" ? <IcStop /> : <IcHautParleur />}
                              <span>{etat === "chargement" ? "Préparation…" : etat === "lecture" ? "Arrêter" : "Écouter"}</span>
                            </button>
                          );
                        })()}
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
            </div>
          </div>
          <div className="saisie-zone">{saisie}</div>
        </>
      )}
      {(dictee.erreur || lecture.erreur) && <p className="mention erreur-dictee" role="alert">{dictee.erreur || lecture.erreur}</p>}
      <p className="mention">Justice AI peut se tromper : vérifiez les articles cités.</p>
      {live && <Live onCouper={() => setLive(false)} onQuestion={poserLive} />}
    </div>
  );
}
