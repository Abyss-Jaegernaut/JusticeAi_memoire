import type { Metadata } from "next";
import BiblioTexte from "@/components/BiblioTexte";

export const metadata: Metadata = { title: "Justice AI · Texte de loi" };

export default function Page() {
  return <BiblioTexte />;
}
