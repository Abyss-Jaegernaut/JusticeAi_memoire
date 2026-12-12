"use client";

import Link from "next/link";
import { choisirTheme, useTheme } from "@/lib/theme";

interface Props { onNouvelle?: () => void }

export default function BarreHaute({ onNouvelle }: Props) {
  const theme = useTheme();

  // Quitter : efface ce qui est garde dans le navigateur par l'application et quitte la page.
  function quitter() {
    try { sessionStorage.clear(); localStorage.removeItem("mj-theme"); } catch { /* rien a effacer */ }
    window.location.replace("about:blank");
  }

  return (
    <header className="barre">
      <Link href="/" className="marque" aria-label="JusticeAi, accueil">
        <span className="marque-icone" aria-hidden="true">⚖</span>
        <span className="mj-hero-serif marque-nom">JusticeAi</span>
      </Link>
      <nav className="barre-droite" aria-label="Navigation">
        {onNouvelle && <button type="button" className="barre-lien" onClick={onNouvelle}>Nouvelle conversation</button>}
        <Link href="/a-propos" className="barre-lien">À propos</Link>
        <Link href="/live" className="live live-compact" title="Parler à JusticeAi en direct, à voix haute">
          <span className="live-point" aria-hidden="true" />
          <span>Live</span>
        </Link>
        <button type="button" className="barre-icone" onClick={() => choisirTheme(theme === "dark" ? "light" : "dark")}
          aria-label={theme === "dark" ? "Passer au thème clair" : "Passer au thème sombre"}>
          {theme === "dark" ? "☀" : "☾"}
        </button>
        <button type="button" className="pastille-quitter" onClick={quitter}>Quitter</button>
      </nav>
    </header>
  );
}