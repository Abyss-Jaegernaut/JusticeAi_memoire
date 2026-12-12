"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { libelle } from "./Bibliotheque";
import {
  basculerFavori, copier, estFavori, imprimer, lienArticle, lienTexte, lireArticle, telechargerWord,
  type ArticleDetail,
} from "@/lib/biblio";

function Contenu() {
  const id = useSearchParams().get("id") ?? "";
  const [a, setA] = useState<ArticleDetail | null>(null);
  const [erreur, setErreur] = useState("");
  const [fav, setFav] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!id) return;
    setA(null);
    lireArticle(id).then((x) => { setA(x); setFav(estFavori(x.id)); }).catch((e: Error) => setErreur(e.message));
  }, [id]);

  function dire(m: string) { setNote(m); setTimeout(() => setNote(""), 2200); }

  return (
    <div className="page">
      <div className="page-verre page-large">
        {erreur && <p className="erreur-bib" role="alert">{erreur}</p>}
        {a && (
          <>
            <nav className="fil" aria-label="Fil d'Ariane">
              <Link href="/bibliotheque">Bibliothèque</Link> › <Link href={lienTexte(a.doc)}>{a.loi}</Link> › <span>{a.reference}</span>
            </nav>
            <h1>{a.reference}</h1>
            <p className="meta"><span className="pastille">{libelle(a.domaine)}</span> <span className="compte">{a.loi} · article {a.position} sur {a.sur}</span></p>
            {a.a_valider && <p className="avis">Ce texte est en cours de relecture par un juriste.</p>}
            <article className="texte-loi">{a.texte}</article>

            <div className="actions-article" role="group" aria-label="Actions sur l'article">
              <button type="button" className="filtre" onClick={async () => dire((await copier(a)) ? "Article copié." : "Copie impossible.")}>Copier</button>
              <button type="button" className="filtre" onClick={() => telechargerWord(a)}>Word</button>
              <button type="button" className="filtre" onClick={() => imprimer(a)}>PDF / Imprimer</button>
              <button type="button" className="filtre" aria-pressed={fav} onClick={() => { const v = basculerFavori({ id: a.id, reference: a.reference, loi: a.loi }); setFav(v); dire(v ? "Ajouté aux favoris." : "Retiré des favoris."); }}>
                {fav ? "★ Favori" : "☆ Favori"}
              </button>
              <span className="note" role="status">{note}</span>
            </div>

            <div className="voisins">
              {a.precedent ? <Link className="livre" href={lienArticle(a.precedent.id)}><span>Précédent</span><b>{a.precedent.reference}</b></Link> : <span />}
              {a.suivant ? <Link className="livre droite" href={lienArticle(a.suivant.id)}><span>Suivant</span><b>{a.suivant.reference}</b></Link> : <span />}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function BiblioArticle() {
  return <Suspense fallback={<div className="page"><div className="page-verre"><p>Chargement…</p></div></div>}><Contenu /></Suspense>;
}
