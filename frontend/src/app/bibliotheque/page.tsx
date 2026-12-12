import type { Metadata } from "next";
import Bibliotheque, { type Texte } from "@/components/Bibliotheque";
import textes from "@/config/bibliotheque.json";

export const metadata: Metadata = { title: "Justice AI · Bibliothèque" };

export default function Page() {
  return <Bibliotheque textes={textes as Texte[]} />;
}
