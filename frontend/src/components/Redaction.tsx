"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { MODELES, type Modele } from "@/config/modeles";
import { copierDocument, imprimerDocument, telechargerWordDocument } from "@/lib/export";
import { IcChevron, IcModele } from "./Icones";

// Les blancs « [ … ] » restent visibles en surbrillance tant qu'ils ne sont pas remplis.
function Texte({ texte }: { texte: string }) {
  return <>{texte.split(/(\[[^\]]+\])/g).map((m, i) => (/^\[[^\]]+\]$/.test(m) ? <mark key={i} className="blanc">{m}</mark> : <Fragment key={i}>{m}</Fragment>))}</>;
}

function Atelier({ modele, retour }: { modele: Modele; retour: () => void }) {
  const [v, setV] = useState<Record<string, string>>({});
  const [onglet, setOnglet] = useState<"remplir" | "apercu">("remplir");
  const [note, setNote] = useState("");
  const doc = useMemo(() => modele.generer(v), [modele, v]);
  const groupes = useMemo(() => [...new Set(modele.champs.map((c) => c.groupe))], [modele]);
  const dire = (m: string) => { setNote(m); setTimeout(() => setNote(""), 2200); };

  return (
    <div className="page-verre page-large biblio">
      <button type="button" className="retour" onClick={retour}><IcChevron width={16} height={16} style={{ transform: "rotate(180deg)" }} /> Tous les modèles</button>
      <header className="biblio-tete texte-tete">
        <h1>{modele.titre}</h1>
        <span className="compte">{modele.resume}</span>
      </header>

      <div className="onglets-ligne redac-onglets" role="tablist">
        <button type="button" role="tab" aria-selected={onglet === "remplir"} className="onglet-ligne" onClick={() => setOnglet("remplir")}>Remplir</button>
        <button type="button" role="tab" aria-selected={onglet === "apercu"} className="onglet-ligne" onClick={() => setOnglet("apercu")}>Aperçu</button>
      </div>

      <div className="redac-grille" data-onglet={onglet}>
        <form className="redac-form" onSubmit={(e) => e.preventDefault()}>
          {groupes.map((g) => (
            <fieldset key={g}>
              <legend>{g}</legend>
              {modele.champs.filter((c) => c.groupe === g).map((c) => (
                <label key={c.id} className="champ">
                  <span>{c.label}</span>
                  {c.type === "textarea"
                    ? <textarea rows={2} value={v[c.id] ?? ""} placeholder={c.aide} onChange={(e) => setV({ ...v, [c.id]: e.target.value })} />
                    : <input type={c.type === "date" ? "date" : "text"} value={v[c.id] ?? ""} placeholder={c.aide} onChange={(e) => setV({ ...v, [c.id]: e.target.value })} />}
                </label>
              ))}
            </fieldset>
          ))}
        </form>

        <div className="redac-apercu">
          <article className="feuille" aria-label="Aperçu du document">
            <h2>{doc.titre}</h2>
            {doc.sections.map((s, i) => (
              <section key={i}>
                {s.titre && <h3>{s.titre}</h3>}
                <p><Texte texte={s.texte} /></p>
              </section>
            ))}
          </article>
          <div className="actions-article" role="group" aria-label="Exporter le document">
            <button type="button" className="filtre" onClick={async () => dire((await copierDocument(doc.titre, doc.sections)) ? "Document copié." : "Copie impossible.")}>Copier</button>
            <button type="button" className="filtre" onClick={() => telechargerWordDocument(doc.titre, doc.sections)}>Word</button>
            <button type="button" className="filtre" onClick={() => imprimerDocument(doc.titre, doc.sections)}>PDF / Imprimer</button>
            <span className="note" role="status">{note}</span>
          </div>
          {modele.remarque && <p className="redac-note">{modele.remarque}</p>}
          {modele.liens.length > 0 && (
            <div className="redac-liens">
              <span className="compte">Textes de loi liés</span>
              {modele.liens.map((l) => <Link key={l.href} className="lien-simple" href={l.href}>{l.nom}</Link>)}
            </div>
          )}
          <p className="redac-note">Modèle indicatif à adapter à votre situation. Pour un enjeu important, faites-le relire par un avocat ou un notaire.</p>
        </div>
      </div>
    </div>
  );
}

// Aide a la redaction : des modeles de contrats et de courriers a remplir, avec apercu, export et textes de loi lies.
export default function Redaction() {
  const [choix, setChoix] = useState<Modele | null>(null);
  const categories = [...new Set(MODELES.map((m) => m.categorie))];

  return (
    <div className="page">
      {choix ? <Atelier modele={choix} retour={() => setChoix(null)} /> : (
        <div className="page-verre page-large biblio">
          <header className="biblio-tete">
            <h1>Rédaction</h1>
            <span className="compte">Préparez un contrat ou un courrier à partir d&apos;un modèle, sans partir d&apos;une page blanche.</span>
          </header>
          {categories.map((cat) => (
            <section key={cat} className="groupe">
              <h2>{cat}</h2>
              <ul className="modeles-grille">
                {MODELES.filter((m) => m.categorie === cat).map((m) => (
                  <li key={m.id}>
                    <button type="button" className="modele-carte" onClick={() => setChoix(m)}>
                      <span className="modele-icone"><IcModele width={20} height={20} /></span>
                      <span className="modele-texte"><b>{m.titre}</b><small>{m.resume}</small></span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
