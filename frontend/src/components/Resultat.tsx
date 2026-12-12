"use client";

import type { Reponse } from "@/lib/types";

interface Props {
  reponse: Reponse;
  reponses: Record<string, string>;
  occupe: boolean;
  onConfirmer: (situationId: string) => void;
  onRefuser: () => void;
  onRepondre: (questionId: string, choix: string) => void;
  onRecommencer: () => void;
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

export default function Resultat({ reponse: r, reponses, occupe, onConfirmer, onRefuser, onRepondre, onRecommencer }: Props) {
  const propose = !r.confirmee && r.situations_proposees.length > 0;
  return (
    <section className="resultat" aria-live="polite" aria-busy={occupe}>
      {r.danger_possible && (
        <p className="danger" role="alert">
          Si vous ou un proche êtes en danger maintenant, appelez le <a href="tel:1308">1308</a> (gratuit) ou la police (110, 111, 170).
        </p>
      )}

      {propose && (
        <section className="carte">
          <h2 className="mj-title-medium">{r.statut === "reconnue" ? "Est-ce votre situation ?" : "Laquelle de ces situations ressemble à la vôtre ?"}</h2>
          <p className="mj-body-secondary">{r.explication}</p>
          <div className="choix">
            {r.situations_proposees.map((s) => (
              <button key={s.id} type="button" className="choix-bouton" disabled={occupe} onClick={() => onConfirmer(s.id)}>
                {r.statut === "reconnue" ? `Oui : ${s.titre}` : s.titre}
              </button>
            ))}
            <button type="button" className="choix-bouton secondaire" disabled={occupe} onClick={onRefuser}>Non, autre chose</button>
          </div>
        </section>
      )}

      {!propose && r.explication && (
        <section className="carte">
          <h2 className="mj-title-medium">{r.confirmee ? "Ce que dit la loi" : "Information"}</h2>
          {r.explication.split("\n\n").map((p, i) => <p key={i} className="mj-body">{p}</p>)}
          {r.pour_votre_cas && <p className="mj-body-secondary">{r.pour_votre_cas}</p>}
          {r.a_valider && <p className="badge">Fiche en attente de relecture par un juriste</p>}
        </section>
      )}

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

      {r.confirmee && r.articles.length > 0 && (
        <section className="carte">
          <h2 className="mj-section-header">Textes de loi concernés</h2>
          <ul>{r.articles.map((a) => <li key={a.id} className="mj-body-small">{a.id}{a.pourquoi ? ` : ${a.pourquoi}` : ""}</li>)}</ul>
        </section>
      )}

      {r.confirmee && <Liste titre="Démarches" elements={r.demarches} />}
      {r.confirmee && <Liste titre="Pièces utiles" elements={r.pieces} />}
      {r.confirmee && <Liste titre="Où s'adresser" elements={r.services} />}
      {!r.confirmee && r.a_verifier.length > 0 && <Liste titre="Textes proches, à vérifier" elements={r.a_verifier} />}

      <button type="button" className="recommencer" onClick={onRecommencer}>Poser une autre question</button>
    </section>
  );
}