"use client";

import { useEffect, useState } from "react";
import BandeauUrgences from "./BandeauUrgences";
import { DOMAINES } from "@/config/domaines";
import { NUMERO_ECOUTE_VBG } from "@/config/vbg";
import { lireDetails } from "@/lib/api";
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
      <h2 className="mj-section-header">{titre}</h2>
      <ul>{elements.map((e) => <li key={e} className="mj-body">{e}</li>)}</ul>
    </section>
  );
}

// Une reponse de JusticeAi dans le fil : situation proposee, explication, questions, textes de loi, demarches.
export default function Resultat({ reponse: r, reponses, occupe, onConfirmer, onRefuser, onRepondre }: Props) {
  const [details, setDetails] = useState<Details | null>(null);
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

  return (
    <div className="resultat" aria-busy={occupe}>
      {r.danger_possible && (
        <p className="danger" role="alert">
          Si vous ou un proche êtes en danger maintenant, appelez le <a href={`tel:${NUMERO_ECOUTE_VBG}`}>{NUMERO_ECOUTE_VBG}</a> (gratuit) ou la police (110, 111, 170).
        </p>
      )}
      {r.danger_possible && <BandeauUrgences />}

      {r.domaine && <p className="etiquette">{DOMAINES[r.domaine] ?? r.domaine}</p>}

      {propose ? (
        <>
          <p className="mj-body">{r.statut === "reconnue" ? "Est-ce bien votre situation ?" : "Laquelle de ces situations ressemble à la vôtre ?"}</p>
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
        r.explication.split("\n\n").map((p, i) => <p key={i} className="mj-body">{p}</p>)
      )}
      {r.pour_votre_cas && <p className="mj-body-secondary">{r.pour_votre_cas}</p>}
      {r.a_valider && r.confirmee && <p className="badge">Fiche en attente de relecture par un juriste</p>}

      {r.confirmee && r.questions.filter((q) => !(q.id in reponses)).map((q) => (
        <section key={q.id} className="carte">
          <h2 className="mj-title-medium">{q.texte}</h2>
          <div className="choix">
            {q.choix.map((c) => (
              <button key={c} type="button" className="choix-bouton" disabled={occupe} onClick={() => onRepondre(q.id, c)}>{c}</button>
            ))}
          </div>
        </section>
      ))}

      {aLire.length > 0 && (
        <section className="carte">
          <h2 className="mj-section-header">{r.confirmee ? "Textes de loi concernés" : "Textes proches, à lire et à faire vérifier"}</h2>
          <ul className="articles">
            {aLire.map((id) => {
              const det = details?.articles.find((x) => x.id === id);
              if (!det) return <li key={id} className="mj-body-small">{id}</li>;
              return (
                <li key={id}>
                  <details>
                    <summary className="mj-body">{det.reference}, {det.loi}</summary>
                    {det.explication && <p className="mj-body-secondary">{det.explication}</p>}
                    <blockquote className="mj-body-small">{det.texte}</blockquote>
                    {det.a_valider && <p className="badge">Texte en attente de relecture par un juriste</p>}
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {r.confirmee && <Liste titre="Démarches" elements={r.demarches} />}
      {r.confirmee && <Liste titre="Pièces utiles" elements={r.pieces} />}
      {r.confirmee && <Liste titre="Où s'adresser" elements={nomsServices} />}
    </div>
  );
}