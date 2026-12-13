import type { SVGProps } from "react";

function Base({ children, ...p }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
      {children}
    </svg>
  );
}

export const IcMenu = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Base>;
export const IcPanneau = (p: SVGProps<SVGSVGElement>) => <Base {...p}><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" /></Base>;
export const IcNouvelle = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M12 20h8" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Base>;
export const IcLivre = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></Base>;
export const IcLoupe = (p: SVGProps<SVGSVGElement>) => <Base {...p}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Base>;
export const IcSoleil = (p: SVGProps<SVGSVGElement>) => <Base {...p}><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Base>;
export const IcLune = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></Base>;
export const IcInfo = (p: SVGProps<SVGSVGElement>) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Base>;
export const IcUtilisateur = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Base>;
export const IcEnvoyer = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M12 19V5M5 12l7-7 7 7" /></Base>;
export const IcPlus = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M12 5v14M5 12h14" /></Base>;
export const IcOndes = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" /></Base>;
export const IcFermer = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M6 6l12 12M18 6 6 18" /></Base>;

export const IcReglages = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M4 6h9M19 6h1M4 12h3M13 12h7M4 18h11M21 18h-1" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></Base>;

export const IcEpingle = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M12 17v5M9 3h6l-1 6 3 3H7l3-3-1-6z" /></Base>;

export const IcMicro = (p: SVGProps<SVGSVGElement>) => <Base {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></Base>;

export const IcMicroCoupe = (p: SVGProps<SVGSVGElement>) => <Base {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M3.5 3.5l17 17" /></Base>;
export const IcRaccrocher = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M3 14.2c5-4.4 13-4.4 18 0l-1.7 2.7a1.2 1.2 0 0 1-1.4.5l-2.7-1a1.2 1.2 0 0 1-.8-1.3l.2-1.6c-2.2-.7-4.6-.7-6.8 0l.2 1.6a1.2 1.2 0 0 1-.8 1.3l-2.7 1a1.2 1.2 0 0 1-1.4-.5z" /></Base>;
export const IcCoche = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Base>;
export const IcFichier = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></Base>;
export const IcAppareil = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></Base>;
export const IcImage = (p: SVGProps<SVGSVGElement>) => <Base {...p}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="1.6" /><path d="m21 16-5-5-8 9" /></Base>;
export const IcModele = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" /><path d="M14 3v5h5v2" /><path d="M10 13h3M10 17h1" /><path d="m21 14-6 6-3 .6.6-3 6-6z" /></Base>;
export const IcFiltre = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></Base>;
export const IcChevron = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="m9 6 6 6-6 6" /></Base>;
export const IcHautParleur = (p: SVGProps<SVGSVGElement>) => <Base {...p}><path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></Base>;
export const IcStop = (p: SVGProps<SVGSVGElement>) => <Base {...p}><rect x="6" y="6" width="12" height="12" rx="2" /></Base>;
