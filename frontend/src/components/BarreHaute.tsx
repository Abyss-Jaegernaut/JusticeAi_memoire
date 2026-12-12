"use client";

import { NUMERO_ECOUTE_VBG } from "@/config/vbg";
import { choisirTheme, useTheme } from "@/lib/theme";

export default function BarreHaute() {
  const theme = useTheme();

  function basculer() {
    choisirTheme(theme === "dark" ? "light" : "dark");
  }

  // Quitter : efface ce qui est garde dans le navigateur par l'application et quitte la page.
  function quitter() {
    try { sessionStorage.clear(); localStorage.removeItem("mj-theme"); } catch { /* rien a effacer */ }
    window.location.replace("about:blank");
  }

  return (
    <header className="barre">
      <button type="button" className="barre-icone" onClick={basculer}
        aria-label={theme === "dark" ? "Passer au thème clair" : "Passer au thème sombre"}>
        {theme === "dark" ? "☀" : "☾"}
      </button>
      <div className="barre-droite">
        <a className="pastille-urgence" href={`tel:${NUMERO_ECOUTE_VBG}`} aria-label={`Appeler le ${NUMERO_ECOUTE_VBG}, numéro gratuit`}>
          <span aria-hidden="true">☎</span> {NUMERO_ECOUTE_VBG}
        </a>
        <button type="button" className="pastille-quitter" onClick={quitter}>Quitter</button>
      </div>
    </header>
  );
}