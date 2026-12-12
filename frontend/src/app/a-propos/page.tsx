import type { Metadata } from "next";
import Link from "next/link";
import Coque from "@/components/Coque";

export const metadata: Metadata = { title: "JusticeAi · À propos" };

export default function Page() {
  return (
    <Coque large>
      <article className="page-verre">
        <h1 className="mj-hero-serif">À propos de JusticeAi</h1>
        <p className="mj-body">
          JusticeAi est un assistant d&apos;information et d&apos;orientation juridique pour le droit ivoirien et les actes uniformes de l&apos;OHADA.
          Vous décrivez votre situation avec vos mots ; il vous montre les textes de loi qui s&apos;en rapprochent.
        </p>

        <h2 className="mj-section-header">Ce qu&apos;il couvre</h2>
        <ul className="mj-body">
          <li>Travail et protection sociale : contrat, licenciement, salaire, CNPS.</li>
          <li>Foncier : terrain rural et urbain, certificat foncier, procédures.</li>
          <li>OHADA et affaires : sociétés, commerce, sûretés, recouvrement.</li>
          <li>Famille et violences : situations guidées, avec les services à contacter.</li>
        </ul>

        <h2 className="mj-section-header">Comment il répond</h2>
        <p className="mj-body">
          Il cherche dans les textes, cite les articles et vous laisse les lire en entier. Il ne rend pas de verdict sur votre cas.
          Quand aucun texte ne s&apos;en rapproche assez, il préfère le dire plutôt que de deviner.
        </p>

        <h2 className="mj-section-header">Ses limites</h2>
        <ul className="mj-body">
          <li>C&apos;est un prototype, non validé par un juriste : il ne remplace ni un avocat ni un juge.</li>
          <li>Une partie des textes vient de reproductions dont l&apos;origine reste à confirmer avec le Journal officiel ; ils sont signalés « en attente de relecture ».</li>
          <li>La voix en dioula, baoulé et agni est en préparation (voir <Link href="/live">Live</Link>).</li>
        </ul>

        <h2 className="mj-section-header">Votre vie privée</h2>
        <p className="mj-body">
          Rien n&apos;est enregistré : la conversation n&apos;existe que dans votre page. Les numéros et identifiants que vous écrivez sont masqués avant l&apos;envoi.
          Le bouton « Quitter » efface ce que le navigateur garde et ferme la page.
        </p>

        <Link href="/" className="bouton-lien">Poser une question</Link>
      </article>
    </Coque>
  );
}