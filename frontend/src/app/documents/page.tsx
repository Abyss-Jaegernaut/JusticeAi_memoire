import type { Metadata } from "next";
import Documents from "@/components/Documents";

export const metadata: Metadata = { title: "Justice AI · Mes documents" };

export default function Page() {
  return <Documents />;
}
