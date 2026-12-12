import type { Metadata } from "next";
import Bibliotheque from "@/components/Bibliotheque";

export const metadata: Metadata = { title: "Justice AI · Bibliothèque" };

export default function Page() {
  return <Bibliotheque />;
}
