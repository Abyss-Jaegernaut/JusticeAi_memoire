"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { choisirTheme, useTheme } from "@/lib/theme";
import { appliquer, prefs } from "@/lib/reglages";
import { useSession } from "@/lib/session";
import FondVideo from "./FondVideo";
import { IcFermer, IcInfo, IcLivre, IcLune, IcMenu, IcNouvelle, IcPanneau, IcSoleil, IcLoupe, IcReglages } from "./Icones";

function Logo({ className = "logo-svg" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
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

// Habillage de toutes les pages : fond video, barre laterale en verre (comme ChatGPT ou Claude), zone principale.
export default function Coque({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const chemin = usePathname();
  const routeur = useRouter();
  const { discussions, actifId, nouvelle, choisir, supprimer } = useSession();
  const [reduit, setReduit] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const [recherche, setRecherche] = useState("");

  // Theme automatique : on le reevalue chaque minute (clair le jour, sombre la nuit).
  useEffect(() => {
    appliquer(prefs());
    const t = setInterval(() => { if (prefs().theme === "auto") appliquer(prefs()); }, 60_000);
    return () => clearInterval(t);
  }, []);

  const visibles = discussions.filter((d) => d.titre.toLowerCase().includes(recherche.trim().toLowerCase()));
  const fermer = () => setOuvert(false);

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

  return (
    <div className="coque">
      <FondVideo />
      <aside className={`lateral${reduit ? " reduit" : ""}${ouvert ? " ouvert" : ""}`} aria-label="Navigation">
        <div className="lateral-tete">
          <button type="button" className="logo-bouton" onClick={() => setReduit((r) => !r)} aria-label={reduit ? "Ouvrir la barre latérale" : "Réduire la barre latérale"}>
            <Logo />
            <span className="logo-nom">Justice AI</span>
          </button>
          <button type="button" className="lateral-ouvrir" onClick={() => setReduit(false)} aria-label="Ouvrir la barre latérale"><IcPanneau width={20} height={20} /></button>
          <button type="button" className="lateral-fermer" onClick={() => (ouvert ? fermer() : setReduit(true))} aria-label="Fermer la barre latérale">
            {ouvert ? <IcFermer width={20} height={20} /> : <IcPanneau width={20} height={20} />}
          </button>
        </div>

        <button type="button" className="menu-element menu-nouvelle" onClick={onNouvelle} title="Nouvelle discussion">
          <IcNouvelle /><span>Nouvelle discussion</span>
        </button>
        <Link href="/bibliotheque" className="menu-element" aria-current={chemin === "/bibliotheque" ? "page" : undefined} onClick={fermer} title="Bibliothèque juridique">
          <IcLivre /><span>Bibliothèque</span>
        </Link>
        <label className="recherche">
          <IcLoupe />
          <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher une discussion" aria-label="Rechercher une discussion" />
        </label>

        <nav className="discussions" aria-label="Discussions">
          <div className="discussions-titre">Récentes</div>
          {discussions.length === 0 && <p className="vide-lateral">Vos discussions apparaîtront ici.</p>}
          {discussions.length > 0 && visibles.length === 0 && <p className="vide-lateral">Aucune discussion trouvée.</p>}
          {visibles.map((d) => (
            <div key={d.id} className="discussion-ligne">
              <button type="button" className="discussion" aria-current={chemin === "/" && d.id === actifId ? "true" : undefined} onClick={() => onChoisir(d.id)} title={d.titre}>
                {d.titre}
              </button>
              <button type="button" className="supprimer-discussion" onClick={() => supprimer(d.id)} aria-label={`Supprimer la discussion ${d.titre}`} title="Supprimer"><IcFermer width={14} height={14} /></button>
            </div>
          ))}
        </nav>

        <div className="lateral-pied">
          <Link href="/a-propos" className="menu-element" aria-current={chemin === "/a-propos" ? "page" : undefined} onClick={fermer} title="À propos">
            <IcInfo /><span>À propos</span>
          </Link>
          <button type="button" className="menu-element" onClick={() => choisirTheme(theme === "dark" ? "light" : "dark")} title="Changer de thème">
            {theme === "dark" ? <IcSoleil /> : <IcLune />}<span>{theme === "dark" ? "Thème clair" : "Thème sombre"}</span>
          </button>
          <Link href="/reglages" className="menu-element" aria-current={chemin === "/reglages" ? "page" : undefined} onClick={fermer} title="Réglages">
            <IcReglages /><span>Réglages</span>
          </Link>
        </div>
      </aside>
      <div className={`rideau${ouvert ? " visible" : ""}`} onClick={fermer} aria-hidden="true" />

      <div className="principal">
        <div className="barre-mobile">
          <button type="button" className="rond" onClick={() => setOuvert(true)} aria-label="Ouvrir le menu"><IcMenu /></button>
          <span className="logo-bouton"><Logo /><span className="logo-nom">Justice AI</span></span>
          <button type="button" className="rond" onClick={onNouvelle} aria-label="Nouvelle discussion"><IcNouvelle /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
