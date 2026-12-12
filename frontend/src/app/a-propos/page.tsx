import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Justice AI · À propos" };

export default function Page() {
  return (
    <div className="page">
      <article className="page-verre">
        <h1>À propos de Justice AI</h1>
        <p>
          Justice AI est un assistant d&apos;information juridique pour le droit ivoirien et les actes uniformes de l&apos;OHADA.
          Vous décrivez votre situation avec vos mots, ou vous collez les clauses d&apos;un contrat ; il vous explique ce que disent les textes de loi
          et vous renvoie à l&apos;article exact.
        </p>

        <h2>Ce qu&apos;il couvre</h2>
        <ul>
          <li>Travail et protection sociale : contrat, stage, licenciement, salaire, congés, CNPS.</li>
          <li>Foncier : terrain rural et urbain, certificat foncier, procédures.</li>
          <li>OHADA et affaires : sociétés, commerce, sûretés, recouvrement.</li>
          <li>Famille et violences : situations guidées, avec les services à contacter.</li>
        </ul>

        <h2>Comment il répond</h2>
        <p>
          Il cherche dans les textes, rédige une explication en langage simple et relie chaque point à un article dont il copie l&apos;extrait.
          Un programme vérifie que l&apos;extrait figure bien dans la loi, puis une seconde lecture écarte tout ce qui dirait plus que le texte.
          Quand aucun texte ne convient, il le dit plutôt que de deviner.
        </p>

        <h2>Ses limites</h2>
        <ul>
          <li>C&apos;est un prototype, non validé par un juriste : il ne remplace ni un avocat ni un juge.</li>
          <li>Une partie des textes vient de reproductions dont l&apos;origine reste à confirmer avec le Journal officiel ; ils sont signalés « en attente de relecture ».</li>
          <li>La voix en dioula, baoulé et agni est en préparation (bouton Live).</li>
        </ul>

        <h2>Vos données</h2>
        <p>
          Comme pour un assistant classique, vos discussions sont gardées dans votre navigateur pour que vous puissiez les retrouver ; vous pouvez les effacer ou couper l&apos;historique dans les Réglages. Le serveur de Justice AI ne conserve ni vos questions ni vos réponses. Les numéros de téléphone et les courriels que vous écrivez sont masqués avant l&apos;envoi.
        </p>

        <Link href="/" className="bouton-lien">Poser une question</Link>
      </article>
    </div>
  );
}
