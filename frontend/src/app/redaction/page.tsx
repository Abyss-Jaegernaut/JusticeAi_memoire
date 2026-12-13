import type { Metadata } from "next";
import Redaction from "@/components/Redaction";

export const metadata: Metadata = { title: "Justice AI · Rédaction" };

export default function Page() {
  return <Redaction />;
}
