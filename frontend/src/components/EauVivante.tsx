"use client";

import { useImageFixe, useMoment, useTheme } from "@/lib/theme";

const FONDS = {
  aube: { video: "/video/dawn_water.mp4", image: "/images/vbg/dawn_still.jpg" },
  jour: { video: "/video/day_water.mp4", image: "/images/vbg/day_still.jpg" },
  crepuscule: { video: "/video/dusk_water.mp4", image: "/images/vbg/dusk_still.jpg" },
  nuit: { video: "/video/water_loop.mp4", image: "/images/vbg/water_still.jpg" },
} as const;

// Fond d'eau vivante : la video suit le moment de la journee (aube, jour, crepuscule, nuit) ;
// le theme clair garde l'eau de jour, le theme sombre garde l'eau sombre en journee. Image fixe si l'on reduit les animations ou economise ses donnees.
export default function EauVivante() {
  const theme = useTheme();
  const moment = useMoment();
  const fixe = useImageFixe();
  const { video, image } = FONDS[theme === "light" ? "jour" : moment === "jour" ? "nuit" : moment];

  return (
    <div className="eau" aria-hidden="true">
      {fixe ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="eau-media" src={image} alt="" />
      ) : (
        <video key={video} className="eau-media" src={video} poster={image} autoPlay muted loop playsInline preload="auto" />
      )}
      <div className="eau-voile" />
    </div>
  );
}