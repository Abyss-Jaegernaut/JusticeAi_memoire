// Numeros du domaine actif (VBG pour l'instant). Toujours visible sous la barre du haut, jamais cache dans un menu (DESIGN.md 2.1).
import { URGENCES_VBG } from "@/config/vbg";

export default function BandeauUrgences() {
  return (
    <nav className="bandeau" aria-label="Numéros d'urgence">
      <span className="bandeau-titre">Urgences :</span>
      {URGENCES_VBG.map((u) => <a key={u.numero} href={`tel:${u.numero}`}>{u.libelle}</a>)}
    </nav>
  );
}
