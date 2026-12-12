import type { Metadata } from "next";
import BiblioArticle from "@/components/BiblioArticle";

export const metadata: Metadata = { title: "Justice AI · Article" };

export default function Page() {
  return <BiblioArticle />;
}
