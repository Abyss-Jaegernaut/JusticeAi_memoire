import Link from "next/link";
import Coque from "@/components/Coque";

export default function NotFound() {
  return (
    <Coque>
      <div className="page-centre">
        <span className="hero-icone" aria-hidden="true">⚖</span>
        <h1 className="mj-hero-serif">Page introuvable</h1>
        <p className="mj-body-secondary">Cette page n&apos;existe pas ou a été déplacée.</p>
        <Link href="/" className="bouton-lien">Revenir au chat</Link>
      </div>
    </Coque>
  );
}