import type { Metadata } from "next";
import Live from "@/components/Live";

export const metadata: Metadata = { title: "JusticeAi · Live" };

export default function Page() {
  return <Live />;
}