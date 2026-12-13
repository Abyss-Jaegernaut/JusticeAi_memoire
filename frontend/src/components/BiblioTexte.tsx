"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { IcFermer, IcLoupe } from "./Icones";
import { libelle } from "./Bibliotheque";
import Surligne from "./Surligne";
import { chercher, joliTitre, lienArticle, lireTexte, type ArticleResume, type TexteDetail } from "@/lib/biblio";

const PAGE = 100;

function Contenu() {
  const doc = useSearchParams().get("doc") ?? "";
  const [t, setT] = useState<TexteDetail | null>(null);
  const [erreur, setErreur] = useState("");
  const [q, setQ] = useState("");
  const [n, setN] = useState(PAGE);
  const [trouves, setTrouves] = useState<{ liste: ArticleResume[]; mots: string[]; q: string } | null>(null);

  useEffect(() => { if (doc) lireTexte(doc).then(setT).catch((e: Error) => setErreur(e.message)); }, [doc]);

  // Recherche dans tout le texte de la loi (pas seulement le debut de chaque article), apres une courte pause de frappe.
  useEffect(() => {
    const terme = q.trim();
    if (terme.length < 2) { setTrouves(null); return; }
    let annule = false;
    const minuteur = setTimeout(() => {
      chercher(terme, "", doc)
        .then((r) => { if (!annule) setTrouves({ liste: r.resultats, mots: r.mots ?? [], q: terme }); })
        .catch(() => { if (!annule) setTrouves(null); });
    }, 250);
    return () => { annule = true; clearTimeout(minuteur); };
  }, [q, doc]);

  // Titres de sections (Titre, Chapitre, Section...) affiches juste avant le premier article qu'ils regroupent.
  const sections = useMemo(() => {
    const m = new Map<string, string[]>();
    t?.sections?.forEach((s) => m.set(s.avant, [...(m.get(s.avant) ?? []), s.titre]));
    return m;
  }, [t]);

  const liste = trouves ? trouves.liste : (t?.articles ?? []);

  return (
    <div className="page">
      <div className="page-verre page-large biblio">
        <nav className="ariane" aria-label="Fil d'Ariane"><Link href="/bibliotheque">Bibliothèque</Link> › <span>{t ? libelle(t.domaine) : "…"}</span></nav>
        {erreur && <p className="erreur-bib" role="alert">{erreur}</p>}
        {t && (
          <>
            <header className="biblio-tete texte-tete">
              <h1>{joliTitre(t.titre)}</h1>
              <span className="compte">{t.articles.length} article{t.articles.length > 1 ? "s" : ""}</span>
            </header>
            <div className="biblio-recherche">
              <IcLoupe />
              <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE); }} placeholder="Chercher dans ce texte" aria-label="Chercher dans ce texte" />
              {q && <button type="button" className="icone-simple" onClick={() => setQ("")} aria-label="Effacer la recherche"><IcFermer width={16} height={16} /></button>}
            </div>
            {trouves && <p className="compte">{liste.length} article{liste.length > 1 ? "s" : ""} pour « {trouves.q} »</p>}
            <ul className="resultats">
              {liste.slice(0, n).map((a) => (
                <li key={a.id}>
                  {!trouves && sections.get(a.id)?.map((titre) => <div key={titre} className="section-titre">{titre}</div>)}
                  <Link className="resultat" href={lienArticle(a.id)}>
                    <span className="resultat-tete"><b>{a.reference}</b></span>
                    <span className="extrait"><Surligne texte={a.apercu} mots={trouves?.mots} />…</span>
                  </Link>
                </li>
              ))}
              {liste.length === 0 && <li className="vide">Aucun article ne correspond.</li>}
            </ul>
            {liste.length > n && <button type="button" className="bouton-plein" onClick={() => setN(n + PAGE)}>Afficher la suite ({liste.length - n})</button>}
          </>
        )}
      </div>
    </div>
  );
}

export default function BiblioTexte() {
  return <Suspense fallback={<div className="page"><div className="page-verre"><p>Chargement…</p></div></div>}><Contenu /></Suspense>;
}
