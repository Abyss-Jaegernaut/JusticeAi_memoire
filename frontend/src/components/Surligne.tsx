import { Fragment } from "react";

// Surligne les mots cherches dans un extrait, sans tenir compte des accents ni des majuscules.
const CLASSES: Record<string, string> = { a: "[aàâä]", e: "[eéèêë]", i: "[iîï]", o: "[oôö]", u: "[uùûü]", c: "[cç]" };
const motif = (m: string) => m.split("").map((c) => CLASSES[c] ?? c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("");

export default function Surligne({ texte, mots }: { texte: string; mots?: string[] }) {
  const utiles = (mots ?? []).filter((m) => m.length > 2 && !/^\d+$/.test(m));
  if (utiles.length === 0) return <>{texte}</>;
  const re = new RegExp(`(${utiles.map(motif).join("|")})`, "gi");
  const morceaux = texte.split(re);
  return (
    <>
      {morceaux.map((m, i) => (i % 2 === 1 ? <mark key={i}>{m}</mark> : <Fragment key={i}>{m}</Fragment>))}
    </>
  );
}
