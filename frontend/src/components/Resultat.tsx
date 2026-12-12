"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DOMAINES } from "@/config/domaines";
import { NUMERO_ECOUTE_VBG } from "@/config/vbg";
import { lireDetails } from "@/lib/api";
import { lienArticle } from "@/lib/biblio";
import type { Details, Reponse } from "@/lib/types";

interface Props {
  reponse: Reponse;
  reponses: Record<string, string>;
  occupe: boolean;
  onConfirmer: (situationId: string) => void;
  onRefuser: () => void;
  onRepondre: (questionId: string, choix: string) => void;
}

function Liste({ titre, elements }: { titre: string; elements: string[] }) {
  if (!elements.length) return null;
  return (
    <section className="carte">
      <h2>{titre}</h2>
      <ul>{elements.map((e) => <li key={e}>{e}</li>)}</ul>
    </section>
  );
}

// Nom court d'une loi : on retire la date et les precisions entre parentheses.
const nomCourt = (loi: string) => loi.replace(/\s*\(.*$/, "").replace(/\s+/g, " ").trim();

// Une reponse de Justice AI : l'essentiel d'abord, puis chaque point avec le texte de loi qui le fonde ; ou situation proposee et questions.
export default function Resultat({ reponse: r, reponses, occupe, onConfirmer, onRefuser, onRepondre }: Props) {
  const [details, setDetails] = useState<Details | null>(null);
  const ex = r.explicatif;
  const aLire = r.confirmee ? r.articles.map((a) => a.id) : r.a_verifier;
  const cle = `${aLire.join(",")}|${r.confirmee ? r.services.join(",") : ""}`;

  // Va chercher le texte des articles et le nom des services (la reponse ne porte que des identifiants).
  useEffect(() => {
    if (!cle.replace("|", "")) return;
    const [arts, servs] = cle.split("|");
    let annule = false;
    lireDetails(arts ? arts.split(",") : [], servs ? servs.split(",") : [])
      .then((d) => { if (!annule) setDetails(d); })
      .catch(() => { if (!annule) setDetails(null); });
    return () => { annule = true; };
  }, [cle]);

  const nomsServices = r.services.map((id) => details?.services.find((x) => x.id === id)?.nom ?? id);
  const propose = !r.confirmee && r.situations_proposees.length > 0;
  const article = (id: string) => details?.articles.find((x) => x.id === id);

  return (
    <div className="resultat" aria-busy={occupe}>
      {r.danger_possible && (
        <p className="danger" role="alert">
          Si vous ou un proche êtes en danger maintenant, appelez le <a href={`tel:${NUMERO_ECOUTE_VBG}`}>{NUMERO_ECOUTE_VBG}</a> (gratuit) ou la police (110, 111, 170).
        </p>
      )}

      {r.domaine && <span className="etiquette">{DOMAINES[r.domaine] ?? r.domaine}</span>}

      {ex ? (
        <>
          {ex.resume && (
            <div className="bref">
              <h2>En bref</h2>
              <p className="resume">{ex.resume}</p>
            </div>
          )}
          <h2 className="sous-titre">Ce que dit la loi</h2>
          <ol className="points">
            {ex.points.map((p) => {
              const det = article(p.id);
              return (
                <li key={p.id} className="point">
                  <p className="point-explication">{p.explication}</p>
                  <div className="source">
                    <div className="source-tete">
                      <span className="source-nom">
                        <b>{det ? det.reference : "Article"}</b>
                        {det && <span>{nomCourt(det.loi)}</span>}
                      </span>
                      <Link className="source-lien" href={lienArticle(p.id)} target="_blank" rel="noopener">Lire l&apos;article</Link>
                    </div>
                    <blockquote className="citation">« {p.extrait} »</blockquote>
                    {det?.a_valider && <span className="badge">Texte en attente de relecture par un juriste</span>}
                  </div>
                </li>
              );
            })}
          </ol>
          {ex.non_traite.length > 0 && <p className="manque">Aucun texte retrouvé pour : {ex.non_traite.join(", ")}.</p>}
          <p className="avertissement">{r.explication}</p>
        </>
      ) : propose ? (
        <>
          <p>{r.statut === "reconnue" ? "Est-ce bien votre situation ?" : "Laquelle de ces situations ressemble à la vôtre ?"}</p>
          <div className="choix">
            {r.situations_proposees.map((s) => (
              <button key={s.id} type="button" className="choix-bouton" disabled={occupe} onClick={() => onConfirmer(s.id)}>
                {r.statut === "reconnue" ? `Oui : ${s.titre}` : s.titre}
              </button>
            ))}
            <button type="button" className="choix-bouton secondaire" disabled={occupe} onClick={onRefuser}>Non, autre chose</button>
          </div>
        </>
      ) : (
        r.explication.split("\n\n").map((p, i) => <p key={i}>{p}</p>)
      )}
      {!ex && r.pour_votre_cas && <p className="pour-cas">{r.pour_votre_cas}</p>}
      {r.a_valider && r.confirmee && <span className="badge">Fiche en attente de relecture par un juriste</span>}

      {r.confirmee && r.questions.filter((q) => !(q.id in reponses)).map((q) => (
        <section key={q.id} className="carte">
          <h2>{q.texte}</h2>
          <div className="choix">
            {q.choix.map((c) => (
              <button key={c} type="button" className="choix-bouton" disabled={occupe} onClick={() => onRepondre(q.id, c)}>{c}</button>
            ))}
          </div>
        </section>
      ))}

      {!ex && aLire.length > 0 && (
        <>
          <h2 className="sous-titre">{r.confirmee ? "Textes de loi concernés" : "Textes proches, à lire et à faire vérifier"}</h2>
          <ul className="points">
            {aLire.map((id) => {
              const det = article(id);
              if (!det) return <li key={id} className="point">{id}</li>;
              return (
                <li key={id} className="point">
                  {det.explication && <p className="point-explication">{det.explication}</p>}
                  <div className="source">
                    <div className="source-tete">
                      <span className="source-nom"><b>{det.reference}</b><span>{nomCourt(det.loi)}</span></span>
                      <Link className="source-lien" href={lienArticle(id)} target="_blank" rel="noopener">Lire l&apos;article</Link>
                    </div>
                    <details>
                      <summary>Voir le texte</summary>
                      <div className="texte-complet">{det.texte}</div>
                    </details>
                    {det.a_valider && <span className="badge">Texte en attente de relecture par un juriste</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {r.confirmee && <Liste titre="Démarches" elements={r.demarches} />}
      {r.confirmee && <Liste titre="Pièces utiles" elements={r.pieces} />}
      {r.confirmee && <Liste titre="Où s'adresser" elements={nomsServices} />}
    </div>
  );
}
