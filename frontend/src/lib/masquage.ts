// Masque les numeros de telephone et les courriels AVANT l'envoi : le serveur ne doit jamais les recevoir.
// Meme logique que backend/apps/api/protections.py (qui masque une seconde fois par precaution).
const TELEPHONE = /(?<![\w])(?:\+|00)?(?:225[\s.-]?)?\d{2}(?:[\s.-]?\d{2}){3,4}(?!\d)/g;
const COURRIEL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

export function masquer(texte: string): string {
  return texte.replace(COURRIEL, "[EMAIL MASQUÉ]").replace(TELEPHONE, "[NUMÉRO MASQUÉ]");
}