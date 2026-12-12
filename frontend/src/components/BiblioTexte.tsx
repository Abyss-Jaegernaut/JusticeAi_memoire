"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { IcLoupe } from "./Icones";
import { libelle } from "./Bibliotheque";
import { lienArticle, lireTexte, type TexteDetail } from "@/lib/biblio";

const PAGE = 100;

function Contenu() {
  const doc = useSearchParams().get("doc") ?? "";
  const [t, setT] = useState<TexteDetail | null>(null);
  const [erreur, setErreur] = useState("");
  const [q, setQ] = useState("");
  const [n, setN] = useState(PAGE);

  useEffect(() => { if (doc) lireTexte(doc).then(setT).catch((e: Error) => setErreur(e.message)); }, [doc]);

  const terme = q.trim().toLowerCase();
  const visibles = (t?.articles ?? []).filter((a) => !terme || a.reference.toLowerCase().includes(terme) || a.apercu.toLowerCase().includes(terme));

  return (
    <div className="page">
      <div className="page-verre page-large">
        <nav className="fil" aria-label="Fil d'Ariane"><Link href="/bibliotheque">Bibliothèque</Link> › <span>{t ? libelle(t.domaine) : "…"}</span></nav>
        {erreur && <p className="erreur-bib" role="alert">{erreur}</p>}
        {t && (
          <>
            <h1 className="titre-texte">{t.titre}</h1>
            <p className="compte">{t.articles.length} article{t.articles.length > 1 ? "s" : ""}</p>
            <label className="recherche-page">
              <IcLoupe />
              <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE); }} placeholder="Chercher dans ce texte : un numéro, un mot…" aria-label="Chercher dans ce texte" />
            </label>
            <ul className="livres">
              {visibles.slice(0, n).map((a) => (
                <li key={a.id}><Link className="livre" href={lienArticle(a.id)}><b>{a.reference}</b><span>{a.apercu}…</span></Link></li>
              ))}
              {visibles.length === 0 && <li className="vide">Aucun article ne correspond.</li>}
            </ul>
            {visibles.length > n && <button type="button" className="bouton-plein" onClick={() => setN(n + PAGE)}>Afficher la suite ({visibles.length - n})</button>}
          </>
        )}
      </div>
    </div>
  );
}

export default function BiblioTexte() {
  return <Suspense fallback={<div className="page"><div className="page-verre"><p>Chargement…</p></div></div>}><Contenu /></Suspense>;
}
