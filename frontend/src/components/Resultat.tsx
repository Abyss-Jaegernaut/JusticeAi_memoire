"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { DOMAINES } from "@/config/domaines";
import { NUMERO_ECOUTE_VBG } from "@/config/vbg";
import { lireDetails } from "@/lib/api";
import { joliTitre, lienArticle } from "@/lib/biblio";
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
const nomCourt = (loi: string) => joliTitre(loi.replace(/\s*\(.*$/, "").replace(/\s+/g, " ").trim());

// Gras **comme ceci** et renvois [1] vers les sources.
function enLigne(texte: string, cle: string): ReactNode[] {
  return texte.split(/(\*\*[^*]+\*\*|\[\d{1,2}\])/g).filter(Boolean).map((m, i) => {
    if (/^\*\*[^*]+\*\*$/.test(m)) return <strong key={`${cle}-${i}`}>{m.slice(2, -2)}</strong>;
    const n = /^\[(\d{1,2})\]$/.exec(m);
    if (n) return <span key={`${cle}-${i}`} className="ref" title={`Source ${n[1]}`}>{n[1]}</span>;
    return m;
  });
}

// Paragraphes, listes a puces et gras d'une reponse ecrite.
function Texte({ texte }: { texte: string }) {
  const blocs: ReactNode[] = [];
  let para: string[] = [];
  let liste: string[] = [];
  const viderPara = () => { if (para.length) { const k = `p${blocs.length}`; blocs.push(<p key={k}>{enLigne(para.join(" "), k)}</p>); para = []; } };
  const viderListe = () => { if (liste.length) { const k = `l${blocs.length}`; blocs.push(<ul key={k}>{liste.map((x, i) => <li key={i}>{enLigne(x, `${k}-${i}`)}</li>)}</ul>); liste = []; } };
  for (const ligne of texte.split("\n")) {
    const t = ligne.trim();
    const puce = /^[-*\u2022]\s+(.*)$/.exec(t);
    if (!t) { viderPara(); viderListe(); }
    else if (puce) { viderPara(); liste.push(puce[1]); }
    else if (/^\d+[.)]\s/.test(t)) { viderPara(); viderListe(); const k = `e${blocs.length}`; blocs.push(<p key={k} className="etape">{enLigne(t, k)}</p>); }
    else { viderListe(); para.push(t); }
  }
  viderPara(); viderListe();
  return <>{blocs}</>;
}

// Une reponse de Justice AI : l'essentiel d'abord, puis chaque point avec le texte de loi qui le fonde ; ou situation proposee et questions.
export default function Resultat({ reponse: r, reponses, occupe, onConfirmer, onRefuser, onRepondre }: Props) {
  const [details, setDetails] = useState<Details | null>(null);
  const ex = r.explicatif;
  const aLire = r.direct ? r.direct.sources.map((s) => s.id) : r.confirmee ? r.articles.map((a) => a.id) : r.a_verifier;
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

  if (r.direct) {
    return (
      <div className="reponse-ia" aria-busy={occupe}>
        {r.danger_possible && (
          <p className="danger" role="alert">
            Si vous ou un proche êtes en danger maintenant, appelez le <a href={`tel:${NUMERO_ECOUTE_VBG}`}>{NUMERO_ECOUTE_VBG}</a> (gratuit) ou la police (110, 111, 170).
          </p>
        )}
        <div className="direct"><Texte texte={r.direct.texte} /></div>
        {(r.direct.a_verifier?.length ?? 0) > 0 && <p className="note-chiffres">À vérifier, ne vient pas d’un article cité : {r.direct.a_verifier!.join(", ")}.</p>}
        {r.direct.sources.length > 0 && (
          <div className="sources-direct">
            <h2 className="sous-titre">Sources</h2>
            <ol>
              {r.direct.sources.map((s, i) => {
                const det = article(s.id);
                return (
                  <li key={s.id}>
                    <span className="ref">{i + 1}</span>
                    <div className="source">
                      <div className="source-tete">
                        <span className="source-nom"><b>{det ? det.reference : "Article"}</b>{det && <span>{nomCourt(det.loi)}</span>}</span>
                        <Link className="source-lien" href={lienArticle(s.id)} target="_blank" rel="noopener">Lire l&apos;article</Link>
                      </div>
                      {s.extrait
                        ? <blockquote className="citation">« {s.extrait} »</blockquote>
                        : det && <details><summary>Voir le texte</summary><div className="texte-complet">{det.texte}</div></details>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="reponse-ia" aria-busy={occupe}>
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
          <h2 className="sous-titre">{r.confirmee ? "Textes de loi concernés" : "Textes proches de votre question"}</h2>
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
