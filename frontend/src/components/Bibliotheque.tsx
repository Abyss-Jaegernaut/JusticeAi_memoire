"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DOMAINES } from "@/config/domaines";
import { IcLoupe } from "./Icones";
import Surligne from "./Surligne";
import {
  chercher, favoris, lienArticle, lienTexte, listerTextes,
  type ArticleResume, type Favori, type Liste,
} from "@/lib/biblio";

type Vue = "textes" | "favoris" | "chiffres";
const SUJETS = ["Stage", "Licenciement", "Préavis", "Congés payés", "Salaire", "Harcèlement", "Certificat foncier", "Titre foncier", "SARL", "Recouvrement", "Pension alimentaire", "Divorce", "Héritage", "Acte de naissance", "Vol"];
export const libelle = (d: string) => DOMAINES[d] ?? d;

// Bibliotheque : les textes de loi que Justice AI connait, a lire en entier, avec recherche, favoris et chiffres.
export default function Bibliotheque() {
  const [liste, setListe] = useState<Liste | null>(null);
  const [erreur, setErreur] = useState("");
  const [vue, setVue] = useState<Vue>("textes");
  const [q, setQ] = useState("");
  const [domaine, setDomaine] = useState("");
  const [filtres, setFiltres] = useState(false);
  const [resultats, setResultats] = useState<{ liste: ArticleResume[]; total: number; q: string; mots: string[] } | null>(null);
  const [cherche, setCherche] = useState(false);
  const [favs, setFavs] = useState<Favori[]>([]);

  useEffect(() => { listerTextes().then(setListe).catch((e: Error) => setErreur(e.message)); }, []);
  useEffect(() => { if (vue === "favoris") setFavs(favoris()); }, [vue]);

  const domaines = useMemo(() => {
    const n = new Map<string, number>();
    liste?.textes.forEach((t) => n.set(t.domaine, (n.get(t.domaine) ?? 0) + t.nb));
    return [...n.entries()].sort((a, b) => b[1] - a[1]);
  }, [liste]);

  async function lancer(ev?: React.FormEvent, force?: string) {
    ev?.preventDefault();
    const terme = (force ?? q).trim();
    if (force !== undefined) setQ(force);
    if (terme.length < 2) { setResultats(null); return; }
    setCherche(true);
    try {
      const r = await chercher(terme, domaine);
      setResultats({ liste: r.resultats, total: r.total, q: terme, mots: r.mots ?? [] });
    } catch (e) { setErreur((e as Error).message); } finally { setCherche(false); }
  }

  const textes = (liste?.textes ?? []).filter((t) => !domaine || t.domaine === domaine);
  const groupes = [...new Set(textes.map((t) => t.domaine))];

  return (
    <div className="page">
      <div className="page-verre page-large">
        <h1>Bibliothèque juridique</h1>
        <p>
          {liste ? `${liste.textes.length} textes et ${liste.total_articles.toLocaleString("fr-FR")} articles du droit ivoirien et OHADA, à lire en entier.` : "Chargement des textes…"}
        </p>

        <form className="recherche-ligne" onSubmit={lancer} role="search">
          <label className="recherche-page">
            <IcLoupe />
            <input type="search" value={q} onChange={(e) => { setQ(e.target.value); if (!e.target.value) setResultats(null); }}
              placeholder="Quel sujet ? « stage », « préavis », « titre foncier », « article 15 »…" aria-label="Rechercher dans la bibliothèque" />
          </label>
          <button type="submit" className="bouton-plein" disabled={cherche}>{cherche ? "…" : "Rechercher"}</button>
          <button type="button" className="filtre" aria-pressed={filtres} onClick={() => setFiltres(!filtres)}>Filtres</button>
        </form>
        {filtres && (
          <div className="filtres" role="group" aria-label="Filtrer par domaine">
            <button type="button" className="filtre" aria-pressed={domaine === ""} onClick={() => setDomaine("")}>Tous les domaines</button>
            {domaines.map(([d]) => (
              <button key={d} type="button" className="filtre" aria-pressed={domaine === d} onClick={() => setDomaine(domaine === d ? "" : d)}>{libelle(d)}</button>
            ))}
          </div>
        )}
        {erreur && <p className="erreur-bib" role="alert">{erreur}</p>}
        {!resultats && (
          <div className="sujets" role="group" aria-label="Sujets fréquents">
            <span className="sujets-titre">Sujets fréquents</span>
            {SUJETS.map((m) => <button key={m} type="button" className="puce" onClick={() => void lancer(undefined, m)}>{m}</button>)}
          </div>
        )}

        {resultats ? (
          <section aria-live="polite">
            <div className="titre-ligne">
              <h2>Résultats pour « {resultats.q} »</h2>
              <button type="button" className="filtre" onClick={() => { setResultats(null); setQ(""); }}>Effacer</button>
            </div>
            <p className="compte">{resultats.total} article{resultats.total > 1 ? "s" : ""}{resultats.total > resultats.liste.length ? ` (les ${resultats.liste.length} premiers)` : ""}</p>
            <ul className="livres">
              {resultats.liste.map((a) => (
                <li key={a.id}>
                  <Link className="livre" href={lienArticle(a.id)}>
                    <b>{a.reference}</b>
                    {a.loi && <span className="loi-nom">{a.loi.replace(/\s*\(.*$/, "")}</span>}
                    <span className="extrait"><Surligne texte={a.apercu} mots={resultats.mots} />…</span>
                  </Link>
                </li>
              ))}
              {resultats.liste.length === 0 && <li className="vide">Aucun article ne correspond. Essayez un mot plus simple.</li>}
            </ul>
          </section>
        ) : (
          <>
            <div className="onglets" role="tablist">
              {([["textes", "Textes de loi"], ["favoris", "Mes favoris"], ["chiffres", "En chiffres"]] as [Vue, string][]).map(([v, n]) => (
                <button key={v} type="button" role="tab" aria-selected={vue === v} className="onglet" onClick={() => setVue(v)}>{n}</button>
              ))}
            </div>

            {vue === "textes" && groupes.map((g) => (
              <section key={g}>
                <h2>{libelle(g)}</h2>
                <ul className="grille-livres">
                  {textes.filter((t) => t.domaine === g).map((t) => (
                    <li key={t.id}>
                      <Link className="livre" href={lienTexte(t.id)}>
                        <b>{t.titre}</b>
                        <span>{t.nb} article{t.nb > 1 ? "s" : ""}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {vue === "favoris" && (
              <section>
                <p className="compte">Gardés dans ce navigateur uniquement : rien n'est envoyé au serveur.</p>
                <ul className="livres">
                  {favs.map((f) => (
                    <li key={f.id}><Link className="livre" href={lienArticle(f.id)}><b>{f.reference}</b><span>{f.loi}</span></Link></li>
                  ))}
                  {favs.length === 0 && <li className="vide">Aucun favori. Ouvrez un article et choisissez « Favori ».</li>}
                </ul>
              </section>
            )}

            {vue === "chiffres" && liste && (
              <section>
                <div className="chiffres">
                  <div><b>{liste.textes.length}</b><span>textes de loi</span></div>
                  <div><b>{liste.total_articles.toLocaleString("fr-FR")}</b><span>articles</span></div>
                  <div><b>{domaines.length}</b><span>domaines</span></div>
                </div>
                <ul className="barres">
                  {domaines.map(([d, n]) => (
                    <li key={d}>
                      <span>{libelle(d)}</span>
                      <i style={{ width: `${Math.max(4, (n / domaines[0][1]) * 100)}%` }} />
                      <em>{n.toLocaleString("fr-FR")}</em>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
