"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { IcFermer, IcFichier, IcLoupe } from "./Icones";
import { estImage, estPdf, listerDocuments, supprimerDocument, tailleLisible, type DocStocke } from "@/lib/documents";

const jour = (t: number) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

function Miniature({ d }: { d: DocStocke }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!estImage(d)) return;
    const u = URL.createObjectURL(d.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [d]);
  if (url) return <span className="doc-vignette" style={{ backgroundImage: `url(${url})` }} role="img" aria-label={d.nom} />;
  return <span className="doc-vignette doc-vignette-icone"><IcFichier width={30} height={30} /><small>{estPdf(d) ? "PDF" : d.nom.split(".").pop()?.toUpperCase()}</small></span>;
}

// Historique des documents envoyes : gardes sur cet appareil, avec le texte lu par l'OCR.
export default function Documents() {
  const routeur = useRouter();
  const [docs, setDocs] = useState<DocStocke[] | null>(null);
  const [q, setQ] = useState("");
  const [ouvert, setOuvert] = useState<DocStocke | null>(null);
  const [urlOuvert, setUrlOuvert] = useState("");

  useEffect(() => { listerDocuments().then(setDocs).catch(() => setDocs([])); }, []);
  useEffect(() => {
    if (!ouvert) { setUrlOuvert(""); return; }
    const u = URL.createObjectURL(ouvert.blob);
    setUrlOuvert(u);
    return () => URL.revokeObjectURL(u);
  }, [ouvert]);

  const filtres = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (docs ?? []).filter((d) => !t || d.nom.toLowerCase().includes(t) || d.texte.toLowerCase().includes(t));
  }, [docs, q]);

  async function retirer(d: DocStocke) {
    await supprimerDocument(d.id);
    setDocs((x) => (x ?? []).filter((y) => y.id !== d.id));
    setOuvert(null);
  }
  function reposer(d: DocStocke) {
    try { sessionStorage.setItem("mj-joindre", d.id); } catch { /* stockage indisponible */ }
    routeur.push("/");
  }

  return (
    <div className="page">
      <div className="page-verre page-large biblio">
        <header className="biblio-tete">
          <h1>Mes documents</h1>
          <span className="compte">Gardés sur cet appareil uniquement</span>
        </header>

        {docs && docs.length > 0 && (
          <div className="biblio-recherche">
            <IcLoupe />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un document" aria-label="Chercher dans mes documents" />
            {q && <button type="button" className="icone-simple" onClick={() => setQ("")} aria-label="Effacer la recherche"><IcFermer width={16} height={16} /></button>}
          </div>
        )}

        {docs === null && <p className="compte">Chargement…</p>}
        {docs && docs.length === 0 && (
          <div className="etat-vide">
            <IcFichier width={36} height={36} />
            <p><b>Aucun document pour l&apos;instant</b></p>
            <p className="compte">Les contrats et photos que vous joignez avec le « + » du chat apparaissent ici, avec le texte lu.</p>
            <Link href="/" className="bouton-lien">Poser une question</Link>
          </div>
        )}

        <ul className="docs-grille">
          {filtres.map((d) => (
            <li key={d.id}>
              <button type="button" className="doc-carte" onClick={() => setOuvert(d)}>
                <Miniature d={d} />
                <span className="doc-nom">{d.nom}</span>
                <span className="doc-meta">{jour(d.date)} · {d.pages} page{d.pages > 1 ? "s" : ""}</span>
              </button>
            </li>
          ))}
        </ul>
        {docs && docs.length > 0 && filtres.length === 0 && <p className="vide">Aucun document ne correspond.</p>}
      </div>

      {ouvert && (
        <div className="fenetre-fond" onClick={() => setOuvert(null)}>
          <div className="fenetre" role="dialog" aria-modal="true" aria-label={ouvert.nom} onClick={(e) => e.stopPropagation()}>
            <div className="fenetre-tete">
              <span><b>{ouvert.nom}</b><small>{jour(ouvert.date)} · {tailleLisible(ouvert.taille)}</small></span>
              <button type="button" className="icone-simple" onClick={() => setOuvert(null)} aria-label="Fermer"><IcFermer /></button>
            </div>
            <div className="fenetre-corps">
              {estImage(ouvert) && urlOuvert && <img className="fenetre-image" src={urlOuvert} alt={ouvert.nom} />}
              {estPdf(ouvert) && urlOuvert && <iframe className="fenetre-pdf" src={urlOuvert} title={ouvert.nom} />}
              <h2>Texte lu</h2>
              <pre className="texte-lu">{ouvert.texte}</pre>
            </div>
            <div className="fenetre-pied">
              <button type="button" className="bouton-plein" onClick={() => reposer(ouvert)}>Poser une question</button>
              <a className="filtre" href={urlOuvert} download={ouvert.nom}>Télécharger</a>
              <button type="button" className="filtre danger" onClick={() => void retirer(ouvert)}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
