import type { Metadata, Viewport } from "next";
import "../../design/vbg-tokens.css";
import "./globals.css";
import "../styles/accueil.css";

export const metadata: Metadata = {
  title: "JusticeAi",
  description: "Information et orientation juridique : droit ivoirien et OHADA.",
};

export const viewport: Viewport = { themeColor: "#0E1217" };

// Applique le theme choisi (ou celui du systeme) avant le premier affichage, pour eviter un flash clair.
const themeInit = `try{var t=localStorage.getItem('mj-theme');if(!t){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}