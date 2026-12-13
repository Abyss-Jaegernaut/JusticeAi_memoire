"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { appliquer, majPrefs, prefs, usePrefs, type ThemePref } from "@/lib/reglages";
import { useSession, type Discussion } from "@/lib/session";
import FondVideo from "./FondVideo";
import { IcEpingle, IcFermer, IcImage, IcInfo, IcLivre, IcLoupe, IcMenu, IcModele, IcNouvelle, IcPanneau, IcReglages } from "./Icones";

function Logo({ className = "logo-svg" }: { className?: string }) {
  return <span className={className} style={{ display: "inline-block" }}><LogoSvg /></span>;
}

export function LogoSvg() {
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label="Justice AI">
      <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="9" r="3.2" fill="currentColor" stroke="none" />
        <path d="M10 19c8-1 14 0 22 2 8-2 14-3 22-2" />
        <path d="M32 14v36" />
        <path d="M12 21 6 38M12 21l6 17M52 21l-6 17M52 21l6 17" strokeWidth="1.8" />
        <path d="M22 54h20M26 50h12" />
      </g>
      <path d="M4 38h16c0 5-3.6 8.5-8 8.5S4 43 4 38z" fill="currentColor" opacity=".9" />
      <path d="M44 38h16c0 5-3.6 8.5-8 8.5S44 43 44 38z" fill="#3B82F6" />
      <path d="M14 58c11 4 25 4 36 0" fill="none" stroke="#3B82F6" strokeWidth="2.4" strokeLinecap="round" opacity=".85" />
    </svg>
  );
}
export { Logo };

const THEMES: [ThemePref, string][] = [["auto", "Auto"], ["light", "Clair"], ["dark", "Sombre"]];

// Habillage de toutes les pages : fond video, barre laterale plate pleine hauteur (comme ChatGPT et Gemini), zone principale.
export default function Coque({ children }: { children: ReactNode }) {
  const chemin = usePathname();
  const routeur = useRouter();
  const p = usePrefs();
  const { discussions, actifId, nouvelle, choisir, supprimer, epingler } = useSession();
  const [reduit, setReduit] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [menu, setMenu] = useState(false);
  const pied = useRef<HTMLDivElement>(null);

  // Theme automatique : on le reevalue chaque minute (clair le jour, sombre la nuit).
  useEffect(() => {
    appliquer(prefs());
    const t = setInterval(() => { if (prefs().theme === "auto") appliquer(prefs()); }, 60_000);
    return () => clearInterval(t);
  }, []);

  // Le menu du compte se ferme au clic ailleurs et avec Echap.
  useEffect(() => {
    if (!menu) return;
    const hors = (e: MouseEvent) => { if (pied.current && !pied.current.contains(e.target as Node)) setMenu(false); };
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("mousedown", hors);
    document.addEventListener("keydown", touche);
    return () => { document.removeEventListener("mousedown", hors); document.removeEventListener("keydown", touche); };
  }, [menu]);

  const filtre = recherche.trim().toLowerCase();
  const visibles = discussions.filter((d) => d.titre.toLowerCase().includes(filtre));
  const epingles = visibles.filter((d) => d.epingle);
  const recentes = visibles.filter((d) => !d.epingle);
  const fermer = () => { setOuvert(false); setMenu(false); };

  function onNouvelle() {
    nouvelle();
    if (chemin !== "/") routeur.push("/");
    fermer();
  }
  function onChoisir(id: number) {
    choisir(id);
    if (chemin !== "/") routeur.push("/");
    fermer();
  }

  const ligne = (d: Discussion) => (
    <div key={d.id} className="discussion-ligne">
      <button type="button" className="discussion" aria-current={chemin === "/" && d.id === actifId ? "true" : undefined} onClick={() => onChoisir(d.id)} title={d.titre}>
        {d.titre}
      </button>
      <span className="actions-discussion">
        <button type="button" onClick={() => epingler(d.id)} aria-label={d.epingle ? `Désépingler ${d.titre}` : `Épingler ${d.titre}`} title={d.epingle ? "Désépingler" : "Épingler"}><IcEpingle width={14} height={14} /></button>
        <button type="button" onClick={() => supprimer(d.id)} aria-label={`Supprimer la discussion ${d.titre}`} title="Supprimer"><IcFermer width={14} height={14} /></button>
      </span>
    </div>
  );

  const lien = (href: string, nom: string, icone: ReactNode) => (
    <Link href={href} className="menu-element" aria-current={chemin === href || chemin.startsWith(href + "/") ? "page" : undefined} onClick={fermer} title={nom}>
      {icone}<span>{nom}</span>
    </Link>
  );

  return (
    <div className="coque">
      <FondVideo />
      <aside className={`lateral${reduit ? " reduit" : ""}${ouvert ? " ouvert" : ""}`} aria-label="Navigation">
        <div className="lateral-tete">
          <span className="marque"><Logo /><span className="logo-nom">Justice AI</span></span>
          <button type="button" className="lateral-bascule" onClick={() => (ouvert ? fermer() : setReduit((r) => !r))}
            aria-label={ouvert ? "Fermer le menu" : reduit ? "Ouvrir la barre latérale" : "Réduire la barre latérale"} title={reduit ? "Ouvrir la barre latérale" : "Réduire la barre latérale"}>
            {ouvert ? <IcFermer width={20} height={20} /> : <IcPanneau width={20} height={20} />}
          </button>
        </div>

        <button type="button" className="menu-element menu-nouvelle" onClick={onNouvelle} title="Nouvelle discussion">
          <IcNouvelle /><span>Nouvelle discussion</span>
        </button>
        {lien("/bibliotheque", "Bibliothèque", <IcLivre />)}
        {lien("/redaction", "Rédaction", <IcModele />)}
        {lien("/documents", "Mes documents", <IcImage />)}
        {discussions.length > 0 && (
          <label className="recherche">
            <IcLoupe />
            <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher" aria-label="Rechercher une discussion" />
          </label>
        )}

        <nav className="discussions" aria-label="Discussions">
          {epingles.length > 0 && <div className="discussions-titre">Épinglés</div>}
          {epingles.map(ligne)}
          {recentes.length > 0 && <div className="discussions-titre">Récents</div>}
          {recentes.map(ligne)}
          {discussions.length > 0 && visibles.length === 0 && <p className="vide-lateral">Aucune discussion trouvée.</p>}
        </nav>

        <div className="lateral-pied" ref={pied}>
          {menu && (
            <div className="menu-compte" role="menu" aria-label="Menu Justice AI">
              <div className="menu-compte-tete">
                <span className="avatar-compte"><Logo /></span>
                <span><b>Justice AI</b><small>Droit ivoirien et OHADA</small></span>
              </div>
              <Link href="/reglages" role="menuitem" className="menu-element" onClick={fermer}><IcReglages /><span>Réglages</span></Link>
              <Link href="/a-propos" role="menuitem" className="menu-element" onClick={fermer}><IcInfo /><span>À propos</span></Link>
              <div className="menu-theme" role="group" aria-label="Apparence">
                {THEMES.map(([v, t]) => (
                  <button key={v} type="button" aria-pressed={p.theme === v} onClick={() => majPrefs({ theme: v })}>{t}</button>
                ))}
              </div>
            </div>
          )}
          <button type="button" className="compte-bouton" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu" title="Justice AI">
            <span className="avatar-compte"><Logo /></span>
            <span className="compte-texte"><b>Justice AI</b><small>Assistant juridique</small></span>
          </button>
        </div>
      </aside>
      <div className={`rideau${ouvert ? " visible" : ""}`} onClick={fermer} aria-hidden="true" />

      <div className="principal">
        <div className="barre-mobile">
          <button type="button" className="rond" onClick={() => setOuvert(true)} aria-label="Ouvrir le menu"><IcMenu /></button>
          <span className="marque"><Logo /><span className="logo-nom">Justice AI</span></span>
          <button type="button" className="rond" onClick={onNouvelle} aria-label="Nouvelle discussion"><IcNouvelle /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
