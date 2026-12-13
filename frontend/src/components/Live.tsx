"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { niveauVoix, transcrire, useLecture, voixDisponible } from "@/lib/voix";
import { useEcouteContinue } from "@/lib/ecouteLive";
import { choisirReaction, estRemerciement, estSalutation, formule, ouverture, PREFIXE_REACTION, reponseSalutation } from "@/lib/reactions";
import { IcCoche, IcFermer, IcMicro, IcMicroCoupe, IcRaccrocher, IcStop } from "./Icones";
import Mascotte, { type EtatMascotte } from "./Mascotte";

// Mode « Live » : un écran dédié à la conversation à voix haute avec Libra, mains libres.
// Le micro reste ouvert : on parle quand on veut, Libra comprend quand on fait une pause, cherche dans les textes puis répond à voix haute.
// Parler pendant qu'elle répond (ou réfléchit) l'interrompt : elle écoute la nouvelle demande. Le bouton rond coupe le micro si besoin.
// Chaque étape a son état, son message et son animation. On coupe à tout moment (bouton, croix ou Échap).
// Il ne s'ouvre pour de bon que si le serveur a la voix (/sante : voix).

type Etat = "verification" | "indisponible" | "attente" | "accueil" | "ecoute" | "muet" | "transcription" | "comprend" | "reflexion" | "lecture";

const ETAPES = ["Écoute", "Compris", "Recherche", "Réponse"];
const RANG: Partial<Record<Etat, number>> = { ecoute: 0, transcription: 0, comprend: 1, reflexion: 2, lecture: 3 };

const TEXTES: Record<Etat, [string, string]> = {
  verification: ["Un instant…", "Je vérifie que la voix est prête."],
  indisponible: ["La voix n'est pas disponible", "Le serveur n'a pas la voix, le micro est absent ou la page n'est pas sécurisée. La voix en dioula, baoulé et agni est en préparation. En attendant, écrivez votre question."],
  attente: ["J'ouvre le micro", "Autorisez-le si votre navigateur le demande."],
  accueil: ["Bonjour, je suis Libra", "Je réponds à vos questions sur le droit ivoirien. Parlez quand vous voulez, je vous écoute."],
  ecoute: ["Je vous écoute", "Parlez quand vous voulez, je réponds dès que vous faites une pause."],
  muet: ["Micro coupé", "Touchez le micro pour me parler de nouveau."],
  transcription: ["Je note ce que vous dites", "Quelques secondes."],
  comprend: ["J'ai compris", "Voici votre question. Si ce n'est pas ça, dites-le ou touchez « Ce n'est pas ça »."],
  reflexion: ["Attends, je réfléchis…", "Je cherche dans les lois ivoiriennes et les textes OHADA."],
  lecture: ["Voici ma réponse", "Parlez pour m'interrompre."],
};

const CLE_SALUT = "live-salut"; // « live-salut-jour », « -soir » ou « -retour »
const DELAI_REACTION_MS = 800; // en dessous, la réponse arrive assez vite : pas de phrase d'attente
const PHRASE_ATTENTE = "Attends, je réfléchis.";
const CLE_ATTENTE = "live-attente";
const PHRASE_STOP = "D'accord, j'arrête. De quoi voulez-vous parler maintenant ?";
const CLE_STOP = "live-stop";

// « Stop », « arrête », « ça suffit »… : Libra se tait et relance la conversation sur un autre sujet.
function estStop(texte: string) {
  const t = texte.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  return /^((non|ok|bon|alors|libra|euh|oh) )*(stop|arrete( toi| de parler| ca)?|tais toi|ca suffit|assez|chut|silence|termine)( (s il te plait|svp|libra|merci|la|maintenant))*$/.test(t);
}

const BARRES = [0.5, 0.8, 1, 0.7, 1.1, 0.75, 0.9, 0.6, 0.45];

export default function Live({ onCouper, onQuestion }: { onCouper: () => void; onQuestion: (texte: string) => Promise<string> }) {
  const [dispo, setDispo] = useState<boolean | null>(null);
  const [reflechit, setReflechit] = useState(false);
  const [comprend, setComprend] = useState(false);
  const [transcrit, setTranscrit] = useState(false);
  const [dit, setDit] = useState("");
  const [reponse, setReponse] = useState("");
  const [souci, setSouci] = useState("");
  const racine = useRef<HTMLDivElement>(null);
  const principal = useRef<HTMLButtonElement>(null);
  const ferme = useRef<HTMLButtonElement>(null);
  const vivant = useRef(true);
  const manche = useRef(0);
  const enonce = useRef(0);
  const salue = useRef(false);
  const libraParle = useRef(false);
  const derniere = useRef("");
  // Déjà présentée dans cette session : l'ouverture est plus courte, et on ne redit pas « bonjour » à chaque fois.
  const retour = useMemo(() => { try { return sessionStorage.getItem("libra-presentee") === "1"; } catch { return false; } }, []);
  const fil = useRef<HTMLDivElement>(null);
  const lecture = useLecture();
  // À l'écran, on retire les renvois [1] [2] des articles : ils gênent la lecture et sont déjà absents de la voix.
  const affichee = useMemo(() => reponse.replace(/\s*\[\d+(?:[\s,;-]*\d+)*\]/g, "").replace(/\s+([.,;:!?])/g, "$1").replace(/\s+-\s+(?=[A-ZÀ-Ý])/g, "\n• ").trim(), [reponse]);

  // Une nouvelle demande remplace ce qui était en cours : recherche, réponse lue, transcription en route.
  function annulerEnCours() {
    manche.current += 1;
    enonce.current += 1;
    setComprend(false);
    setReflechit(false);
    setTranscrit(false);
    lecture.arreter();
  }

  async function traiter(t: string) {
    const num = ++manche.current;
    const actuelle = () => vivant.current && manche.current === num;
    setDit(t);
    setReponse("");
    setSouci("");
    setComprend(true);
    window.setTimeout(() => { if (actuelle()) setComprend(false); }, 2200);
    // Un simple « bonjour » ou « merci » : Libra répond d'un mot, sans lancer de recherche.
    if (estSalutation(t) || estRemerciement(t)) {
      const mot = estSalutation(t) ? reponseSalutation(t) : choisirReaction(t, derniere.current);
      derniere.current = mot.phrase;
      await lecture.lire(mot.cle, mot.phrase);
      return;
    }
    setReflechit(true);
    let prete = false;
    const question = onQuestion(t); // la recherche part tout de suite
    question.then(() => { prete = true; }, () => { prete = true; });
    const attendre = (ms: number) => Promise.race([question.catch(() => undefined), new Promise<void>((fini) => window.setTimeout(fini, ms))]);
    try {
      // Réponse rapide : aucune phrase. Sinon une courte réaction, et « Attends, je réfléchis » seulement si cela dure encore.
      await attendre(DELAI_REACTION_MS);
      if (!actuelle()) return;
      if (!prete) {
        const reaction = choisirReaction(t, derniere.current);
        derniere.current = reaction.phrase;
        await lecture.lire(reaction.cle, reaction.phrase);
        if (!actuelle()) return;
        if (!prete) {
          await attendre(1500);
          if (!actuelle()) return;
          if (!prete) {
            await lecture.lire(CLE_ATTENTE, PHRASE_ATTENTE);
            if (!actuelle()) return;
          }
        }
      }
      const texte = await question;
      if (texte && actuelle()) { setReponse(texte); setReflechit(false); await lecture.lire("live", texte); }
    } catch {
      if (actuelle()) setSouci("Je n'ai pas pu répondre. Réessayez.");
    } finally {
      if (manche.current === num) setReflechit(false);
    }
  }

  async function recevoir(wav: Blob) {
    const mon = ++enonce.current;
    setTranscrit(true);
    setSouci("");
    try {
      const t = await transcrire(wav);
      if (!vivant.current || enonce.current !== mon) return;
      setTranscrit(false);
      if (estStop(t)) {
        annulerEnCours();
        setDit("");
        setReponse("");
        void lecture.lire(CLE_STOP, PHRASE_STOP);
        return;
      }
      annulerEnCours();
      void traiter(t);
    } catch (e) {
      if (!vivant.current || enonce.current !== mon) return;
      setTranscrit(false);
      // Ce n'était qu'un bruit qui a coupé Libra : elle reprend où elle en était, sans rien dire.
      if (lecture.reprendre()) return;
      setSouci(e instanceof Error ? e.message : "Je n'ai pas bien entendu. Pouvez-vous répéter ?");
    }
  }

  // « Ce n'est pas ça » : la question transcrite est fausse, on abandonne et on laisse la personne reparler.
  function refaire() {
    annulerEnCours();
    setDit("");
    setReponse("");
    setSouci("");
  }

  const micro = useEcouteContinue(dispo === true, {
    libraParle: () => libraParle.current,
    surSoupcon: (actif) => lecture.attenuer(actif),
    surDebutParole: (interruption) => { if (interruption) lecture.mettreEnPause(); },
    surEnonce: (wav) => { void recevoir(wav); },
  });
  useEffect(() => { libraParle.current = lecture.courant?.etat === "lecture"; });

  useEffect(() => {
    vivant.current = true;
    voixDisponible().then((ok) => { if (vivant.current) setDispo(ok); });
    return () => { vivant.current = false; };
  }, []);

  // À l'ouverture, Libra se présente à voix haute (une seule fois) pendant que le micro s'ouvre.
  const { lire } = lecture;
  useEffect(() => {
    if (dispo === true && !salue.current) {
      salue.current = true;
      const o = ouverture(retour);
      void lire(o.cle, o.phrase);
      try { sessionStorage.setItem("libra-presentee", "1"); } catch { /* stockage indisponible : pas grave */ }
    }
  }, [dispo, lire, retour]);

  useEffect(() => {
    (principal.current ?? ferme.current)?.focus();
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") onCouper(); };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [onCouper, dispo, micro.supporte]);

  // Quand la réponse arrive, le fil défile jusqu'au début de sa bulle : on lit Libra, pas la question.
  useEffect(() => {
    const zone = fil.current;
    const bulle = zone?.querySelector<HTMLElement>(".live-libra-dit");
    if (zone && bulle) zone.scrollTo({ top: Math.max(0, bulle.offsetTop - 6), behavior: "smooth" });
  }, [affichee]);

  // Le niveau sonore (micro ou voix de Libra) pilote les ondes, le halo et les barres via la variable CSS --n.
  useEffect(() => {
    let id = 0;
    let lisse = 0;
    const boucle = () => {
      // Lissé : le halo suit la voix sans trembler.
      const cible = niveauVoix.valeur;
      lisse += (cible - lisse) * (cible > lisse ? 0.28 : 0.06);
      racine.current?.style.setProperty("--n", lisse.toFixed(3));
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, []);

  const salutEnCours = !!lecture.courant?.cle.startsWith(CLE_SALUT);
  const etat: Etat = dispo === null ? "verification"
    : !dispo || !micro.supporte || micro.erreur ? "indisponible"
    : micro.parle ? "ecoute"
    : transcrit ? "transcription"
    : comprend ? "comprend"
    : salutEnCours ? "accueil"
    : reflechit || lecture.courant?.etat === "chargement" ? "reflexion"
    : lecture.courant && lecture.courant.cle !== CLE_ATTENTE ? "lecture"
    : micro.muet ? "muet"
    : !micro.pret ? "attente"
    : "ecoute";
  const message = micro.parle ? "" : souci || micro.erreur || (etat === "reflexion" || etat === "accueil" ? "" : lecture.erreur);
  const [titre, aide] = etat === "ecoute" && micro.parle ? ["Je vous entends", "Faites une pause et je cherche la réponse."]
    : etat === "accueil" ? [retour ? "Je vous écoute" : `${formule()}, je suis Libra`, TEXTES.accueil[1]] : TEXTES[etat];
  const rang = RANG[etat] ?? -1;
  const libraDit = lecture.courant?.etat === "lecture" && lecture.courant.cle !== CLE_ATTENTE;
  const reactionJoue = !micro.parle && lecture.courant?.etat === "lecture" && lecture.courant.cle.startsWith(PREFIXE_REACTION);
  const mascotte: EtatMascotte = reactionJoue ? "parole"
    : etat === "ecoute" ? "ecoute"
    : etat === "comprend" ? "compris"
    : etat === "transcription" || etat === "reflexion" ? "reflexion"
    : etat === "lecture" || (etat === "accueil" && libraDit) ? "parole"
    : "repos";
  const occupe = etat === "transcription" || etat === "comprend" || etat === "reflexion";
  const interrompre = etat === "lecture" || (etat === "accueil" && libraDit);
  const commandes = etat !== "indisponible" && etat !== "verification";
  const boutonCentre = micro.parle || interrompre;

  return (
    <div ref={racine} className="live-ecran" role="dialog" aria-modal="true" aria-labelledby="live-titre" data-etat={etat} data-fil={dit || affichee ? "oui" : "non"}>
<div className="live-ciel" aria-hidden="true"><i /></div>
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
          <span className="live-balayage" aria-hidden="true" />
          <span className="live-orbite" aria-hidden="true"><b><i /><i /><i /></b></span>
          <Mascotte className="live-libra" etat={mascotte} />
          <span className="live-traits g" aria-hidden="true"><i /><i /><i /></span>
          <span className="live-traits d" aria-hidden="true"><i /><i /><i /></span>
        </div>

        <div key={etat} className="live-texte" role="status" aria-live="polite">
          <h2 id="live-titre">{titre}</h2>
          <p>{aide}</p>
          {(etat === "ecoute" || etat === "lecture" || (etat === "accueil" && libraDit)) && (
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
        {(etat === "comprend" || etat === "reflexion") && <button type="button" className="live-lien" onClick={refaire}>Ce n&apos;est pas ça</button>}
        <div className="live-dock">
          <div className="live-slot">
            {commandes && (
              <>
                <button ref={boutonCentre ? undefined : principal} type="button" className={`live-rond${micro.muet ? " coupe" : ""}`} onClick={micro.basculerMuet} aria-pressed={micro.muet} aria-label={micro.muet ? "Réactiver le micro" : "Couper le micro"}>{micro.muet ? <IcMicroCoupe /> : <IcMicro />}</button>
                <span>{micro.muet ? "Activer" : "Micro"}</span>
              </>
            )}
          </div>
          <div className="live-slot centre">
            {micro.parle && <button ref={principal} type="button" className="live-main actif" onClick={micro.terminer} aria-label="J'ai fini"><IcCoche /></button>}
            {!micro.parle && interrompre && <button ref={principal} type="button" className="live-main" onClick={lecture.arreter} aria-label="Interrompre"><IcStop /></button>}
            {!micro.parle && occupe && <span className="live-main attend" role="status" aria-label="En cours"><i className="tourne" /></span>}
            {!micro.parle && !interrompre && !occupe && commandes && <span className="live-main veille" aria-hidden="true">{micro.muet ? <IcMicroCoupe /> : <IcMicro />}</span>}
            {micro.parle && <span>J&apos;ai fini</span>}
            {!micro.parle && interrompre && <span>Interrompre</span>}
            {!micro.parle && occupe && <span>Un instant…</span>}
            {!micro.parle && !interrompre && !occupe && commandes && <span>{micro.muet ? "Micro coupé" : "Je vous écoute"}</span>}
          </div>
          <div className="live-slot">
            <button type="button" className="live-rond quitter" onClick={onCouper} aria-label={commandes ? "Couper le Live" : "Fermer"}><IcRaccrocher /></button>
            <span>{commandes ? "Quitter" : "Fermer"}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
