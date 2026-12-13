"use client";

import { usePrefs } from "@/lib/reglages";
import { useImageFixe, useTheme } from "@/lib/theme";

// Fond : la mer doree (video lourde) en theme sombre, le mur et l'eau claire (video legere) en theme clair.
// Image fixe si les animations sont reduites ou si l'economie de donnees est activee.
const FONDS = {
  dark: { video: "/video/fond-sombre.mp4", image: "/images/fond/sombre.jpg" },
  light: { video: "/video/fond-clair.mp4", image: "/images/fond/clair.jpg" },
} as const;

export default function FondVideo() {
  const theme = useTheme();
  const prefs = usePrefs();
  const fixe = useImageFixe() || prefs.fond === "image";
  const f = FONDS[theme];
  return (
    <div className="fond" aria-hidden="true">
      {fixe ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={f.image} alt="" />
      ) : (
        <video key={theme} autoPlay muted loop playsInline preload="auto" poster={f.image}>
          <source src={f.video} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
