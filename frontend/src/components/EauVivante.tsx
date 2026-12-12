"use client";

import { useImageFixe, useTheme } from "@/lib/theme";

// Fond « eau vivante » (niveau 1 : eau bien visible sous un voile degrade 70 / 55 / 70 %).
// Image fixe a la place de la video si l'utilisateur reduit les animations ou economise ses donnees.
export default function EauVivante() {
  const theme = useTheme();
  const fixe = useImageFixe();
  const video = theme === "light" ? "/video/day_water.mp4" : "/video/water_loop.mp4";
  const image = theme === "light" ? "/images/vbg/day_still.jpg" : "/images/vbg/water_still.jpg";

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