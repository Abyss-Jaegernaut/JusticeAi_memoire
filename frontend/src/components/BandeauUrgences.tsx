// Toujours visible sous la barre du haut, jamais cache dans un menu (DESIGN.md 2.1).
export default function BandeauUrgences() {
  return (
    <nav className="bandeau" aria-label="Numéros d'urgence">
      <span className="bandeau-titre">Urgences :</span>
      <a href="tel:1308">1308 (gratuit)</a>
      <a href="tel:116">116 (gratuité à vérifier)</a>
      <a href="tel:110">Police 110 / 111 / 170</a>
      <a href="tel:185">SAMU 185</a>
      <a href="tel:180">Pompiers 180</a>
    </nav>
  );
}