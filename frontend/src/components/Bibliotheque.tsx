"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { DOMAINES } from "@/config/domaines";
import { IcChevron, IcFermer, IcFiltre, IcLoupe } from "./Icones";
import Surligne from "./Surligne";
import {
  chercher, favoris, joliTitre, lienArticle, lienTexte, listerTextes,
  type ArticleResume, type Favori, type Liste,
} from "@/lib/biblio";

type Vue = "textes" | "favoris";
const SUJETS = ["Stage", "Licenciement", "Préavis", "Congés payés", "Salaire", "Titre foncier", "SARL", "Pension alimentaire"];
export const libelle = (d: string) => DOMAINES[d] ?? d;

// Bibliotheque : les textes de loi que Justice AI connait, a lire en entier. Un champ de recherche, des textes rangés par domaine.
function Contenu() {
  const depart = useSearchParams().get("q") ?? "";
  const [liste, setListe] = useState<Liste | null>(null);
  const [erreur, setErreur] = useState("");
  const [vue, setVue] = useState<Vue>("textes");
  const [q, setQ] = useState(depart);
  const [domaine, setDomaine] = useState("");
  const [filtres, setFiltres] = useState(false);
  const [resultats, setResultats] = useState<{ liste: ArticleResume[]; total: number; q: string; mots: string[] } | null>(null);
  const [favs, setFavs] = useState<Favori[]>([]);

  useEffect(() => { listerTextes().then(setListe).catch((e: Error) => setErreur(e.message)); }, []);
  useEffect(() => { if (vue === "favoris") setFavs(favoris()); }, [vue]);

  // La recherche part toute seule apres une courte pause de frappe : pas de bouton.
  useEffect(() => {
    const terme = q.trim();
    if (terme.length < 2) { setResultats(null); return; }
    let annule = false;
    const minuteur = setTimeout(() => {
      chercher(terme, domaine)
        .then((r) => { if (!annule) setResultats({ liste: r.resultats, total: r.total, q: terme, mots: r.mots ?? [] }); })
        .catch((e: Error) => { if (!annule) setErreur(e.message); });
    }, 300);
    return () => { annule = true; clearTimeout(minuteur); };
  }, [q, domaine]);

  const domaines = useMemo(() => {
    const n = new Map<string, number>();
    liste?.textes.forEach((t) => n.set(t.domaine, (n.get(t.domaine) ?? 0) + t.nb));
    return [...n.entries()].sort((a, b) => b[1] - a[1]);
  }, [liste]);

  const textes = (liste?.textes ?? []).filter((t) => !domaine || t.domaine === domaine);
  const groupes = [...new Set(textes.map((t) => t.domaine))];

  return (
    <div className="page">
      <div className="page-verre page-large biblio">
        <header className="biblio-tete">
          <h1>Bibliothèque</h1>
          {liste && <span className="compte">{liste.textes.length} textes · {liste.total_articles.toLocaleString("fr-FR")} articles</span>}
        </header>

        <div className="biblio-recherche" role="search">
          <IcLoupe />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un sujet" aria-label="Rechercher dans la bibliothèque" />
          {q && <button type="button" className="icone-simple" onClick={() => setQ("")} aria-label="Effacer la recherche"><IcFermer width={16} height={16} /></button>}
          <button type="button" className="icone-simple" aria-pressed={filtres || Boolean(domaine)} onClick={() => setFiltres(!filtres)} aria-label="Filtrer par domaine" title="Filtrer par domaine">
            <IcFiltre width={18} height={18} />{domaine && <i className="point-actif" />}
          </button>
        </div>

        {filtres && (
          <div className="rangee-puces" role="group" aria-label="Filtrer par domaine">
            <button type="button" className="puce" aria-pressed={domaine === ""} onClick={() => setDomaine("")}>Tous</button>
            {domaines.map(([d]) => (
              <button key={d} type="button" className="puce" aria-pressed={domaine === d} onClick={() => setDomaine(domaine === d ? "" : d)}>{libelle(d)}</button>
            ))}
          </div>
        )}
        {erreur && <p className="erreur-bib" role="alert">{erreur}</p>}
        {vue === "textes" && !liste && !erreur && <p className="chargement-bib" role="status">Chargement des textes de loi…</p>}

        {resultats ? (
          <section aria-live="polite">
            <p className="compte">{resultats.total} article{resultats.total > 1 ? "s" : ""} pour « {resultats.q} »{resultats.total > resultats.liste.length ? ` (les ${resultats.liste.length} premiers)` : ""}</p>
            <ul className="resultats">
              {resultats.liste.map((a) => (
                <li key={a.id}>
                  <Link className="resultat" href={lienArticle(a.id)}>
                    <span className="resultat-tete"><b>{a.reference}</b>{a.loi && <span className="loi-nom">{joliTitre(a.loi.replace(/\s*\(.*$/, ""))}</span>}</span>
                    <span className="extrait"><Surligne texte={a.apercu} mots={resultats.mots} />…</span>
                  </Link>
                </li>
              ))}
              {resultats.liste.length === 0 && <li className="vide">Aucun article ne correspond. Essayez un mot plus simple.</li>}
            </ul>
          </section>
        ) : (
          <>
            <div className="rangee-puces" role="group" aria-label="Sujets fréquents">
              {SUJETS.map((m) => <button key={m} type="button" className="puce" onClick={() => setQ(m)}>{m}</button>)}
            </div>

            <div className="onglets-ligne" role="tablist">
              {([["textes", "Textes de loi"], ["favoris", "Favoris"]] as [Vue, string][]).map(([v, n]) => (
                <button key={v} type="button" role="tab" aria-selected={vue === v} className="onglet-ligne" onClick={() => setVue(v)}>{n}</button>
              ))}
            </div>

            {vue === "textes" && groupes.map((g) => (
              <section key={g} className="groupe">
                <h2>{libelle(g)}</h2>
                <ul className="lignes">
                  {textes.filter((t) => t.domaine === g).map((t) => (
                    <li key={t.id}>
                      <Link className="ligne-texte" href={lienTexte(t.id)}>
                        <span className="ligne-titre">{joliTitre(t.titre)}</span>
                        <span className="ligne-nb">{t.nb}</span>
                        <IcChevron width={16} height={16} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {vue === "favoris" && (
              <section className="groupe">
                <p className="compte">Gardés sur cet appareil uniquement.</p>
                <ul className="lignes">
                  {favs.map((f) => (
                    <li key={f.id}>
                      <Link className="ligne-texte" href={lienArticle(f.id)}>
                        <span className="ligne-titre"><b>{f.reference}</b> · {joliTitre(f.loi)}</span>
                        <IcChevron width={16} height={16} />
                      </Link>
                    </li>
                  ))}
                  {favs.length === 0 && <li className="vide">Aucun favori. Ouvrez un article et choisissez « Favori ».</li>}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function Bibliotheque() {
  return <Suspense fallback={<div className="page"><div className="page-verre"><p>Chargement…</p></div></div>}><Contenu /></Suspense>;
}
