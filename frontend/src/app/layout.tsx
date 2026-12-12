import type { Metadata, Viewport } from "next";
import Coque from "@/components/Coque";
import { SessionProvider } from "@/lib/session";
import "./globals.css";
import "../styles/chat.css";

export const metadata: Metadata = {
  title: "Justice AI",
  description: "Information juridique : droit ivoirien et OHADA.",
};

export const viewport: Viewport = { themeColor: "#0C1320" };

// Applique le theme choisi (ou celui du systeme) avant le premier affichage, pour eviter un flash.
const themeInit = `try{var t=localStorage.getItem('mj-theme');if(!t){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <SessionProvider>
          <Coque>{children}</Coque>
        </SessionProvider>
      </body>
    </html>
  );
}
