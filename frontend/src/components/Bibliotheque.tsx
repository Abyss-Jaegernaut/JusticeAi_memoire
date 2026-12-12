"use client";

import { useMemo, useState } from "react";
import { IcLoupe } from "./Icones";

export interface Texte { id: string; titre: string; groupe: string; annee: string; fiabilite: string; disponible: boolean }

// Bibliotheque : les textes de loi que Justice AI connait, par domaine, avec recherche.
export default function Bibliotheque({ textes }: { textes: Texte[] }) {
  const groupes = useMemo(() => {
    const n = new Map<string, number>();
    textes.forEach((t) => n.set(t.groupe, (n.get(t.groupe) ?? 0) + 1));
    return [...n.entries()].sort((a, b) => b[1] - a[1]);
  }, [textes]);
  const [groupe, setGroupe] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const visibles = textes.filter((t) => (!groupe || t.groupe === groupe) && t.titre.toLowerCase().includes(q.trim().toLowerCase()));
  const disponibles = textes.filter((t) => t.disponible).length;

  return (
    <div className="page">
      <div className="page-verre">
        <h1>Bibliothèque juridique</h1>
        <p>{disponibles} textes de loi sont intégrés à Justice AI (droit ivoirien et OHADA). {textes.length - disponibles} autres sont en cours de collecte.</p>
        <label className="recherche-page">
          <IcLoupe />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un texte (code, loi, décret…)" aria-label="Rechercher un texte" />
        </label>
        <div className="filtres" role="group" aria-label="Filtrer par domaine">
          <button type="button" className="filtre" aria-pressed={groupe === null} onClick={() => setGroupe(null)}>Tout ({textes.length})</button>
          {groupes.map(([g, n]) => (
            <button key={g} type="button" className="filtre" aria-pressed={groupe === g} onClick={() => setGroupe(groupe === g ? null : g)}>{g} ({n})</button>
          ))}
        </div>
        <p className="compte">{visibles.length} résultat{visibles.length > 1 ? "s" : ""}</p>
        <ul className="livres">
          {visibles.map((t) => (
            <li key={t.id} className="livre">
              <b>{t.titre}</b>
              <span>{t.groupe}{t.annee ? ` · ${t.annee}` : ""}{t.fiabilite ? ` · ${t.fiabilite}` : ""}{t.disponible ? "" : " · bientôt disponible"}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
