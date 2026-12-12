import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";

function souscrire(rappel: () => void) {
  const obs = new MutationObserver(rappel);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}

// Theme courant : lu dans l'attribut data-theme pose par le script du layout.
export function useTheme(): Theme {
  return useSyncExternalStore(
    souscrire,
    () => (document.documentElement.dataset.theme === "light" ? "light" : "dark"),
    () => "dark",
  );
}

export function choisirTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("mj-theme", theme); } catch { /* stockage indisponible */ }
}

function souscrireAnimations(rappel: () => void) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  calme.addEventListener("change", rappel);
  return () => calme.removeEventListener("change", rappel);
}

// Vrai si l'on doit afficher une image fixe : animations reduites ou economie de donnees.
export function useImageFixe(): boolean {
  return useSyncExternalStore(
    souscrireAnimations,
    () => {
      const economie = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      return matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(economie);
    },
    () => false,
  );
}