import type { ReactNode } from "react";
import BarreHaute from "./BarreHaute";
import EauVivante from "./EauVivante";

// Habillage commun : eau vivante, barre du haut, pied de page. Toutes les pages passent par la.
export default function Coque({ children, onNouvelle, large = false }: { children: ReactNode; onNouvelle?: () => void; large?: boolean }) {
  return (
    <div className="coque">
      <EauVivante />
      <BarreHaute onNouvelle={onNouvelle} />
      <main className={large ? "corps corps-large" : "corps"}>{children}</main>
    </div>
  );
}