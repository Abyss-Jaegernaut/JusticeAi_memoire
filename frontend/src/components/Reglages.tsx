"use client";

import { useEffect, useState } from "react";
import { effacerUsage, lireUsage, majPrefs, themeResolu, usePrefs, type Prefs, type Usage } from "@/lib/reglages";
import { useSession } from "@/lib/session";

interface Sante { ia: boolean; modele?: string; secours?: string; live: boolean; cerveau_version: string; articles?: number }

function Choix<T extends string>({ valeur, options, onChange, nom }: { valeur: T; options: [T, string][]; onChange: (v: T) => void; nom: string }) {
  return (
    <div className="onglets" role="radiogroup" aria-label={nom}>
      {options.map(([v, texte]) => (
        <button key={v} type="button" role="radio" aria-checked={valeur === v} className="onglet" aria-selected={valeur === v} onClick={() => onChange(v)}>{texte}</button>
      ))}
    </div>
  );
}

// Reglages : apparence, taille du texte, fond, historique, modeles utilises et usage constate sur cet appareil.
export default function Reglages() {
  const p = usePrefs();
  const { discussions, effacerTout } = useSession();
  const [sante, setSante] = useState<Sante | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [note, setNote] = useState("");
  const [resolu, setResolu] = useState("");

  useEffect(() => {
    fetch("/api/v1/sante", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(setSante).catch(() => setSante(null));
    setUsage(lireUsage());
  }, []);

  useEffect(() => { setResolu(themeResolu(p.theme, new Date()) === "light" ? "clair" : "sombre"); }, [p.theme]);

  const dire = (m: string) => { setNote(m); setTimeout(() => setNote(""), 2400); };
  const moyenne = usage && usage.questions ? (usage.ms / usage.questions / 1000).toFixed(1) : "–";
  const aujourdhui = usage?.aujourdhui ?? 0;
  const maj = (m: Partial<Prefs>) => majPrefs(m);

  return (
    <div className="page">
      <div className="page-verre page-large">
        <h1>Réglages</h1>
        <p>Ces choix restent dans ce navigateur.</p>

        <section className="bloc-reglage">
          <h2>Apparence</h2>
          <Choix nom="Thème" valeur={p.theme} onChange={(theme) => maj({ theme })}
            options={[["auto", "Automatique"], ["light", "Clair"], ["dark", "Sombre"]]} />
          <p className="compte">Automatique : clair de 6 h à 18 h, sombre le reste du temps. Maintenant : {resolu}.</p>
          <Choix nom="Taille du texte" valeur={p.taille} onChange={(taille) => maj({ taille })}
            options={[["normal", "Normal"], ["grand", "Grand"], ["tres-grand", "Très grand"]]} />
          <Choix nom="Fond" valeur={p.fond} onChange={(fond) => maj({ fond })}
            options={[["video", "Vidéo animée"], ["image", "Image fixe (économie de données)"]]} />
        </section>

        <section className="bloc-reglage">
          <h2>Historique</h2>
          <Choix nom="Historique" valeur={p.historique ? "oui" : "non"} onChange={(v) => maj({ historique: v === "oui" })}
            options={[["oui", "Garder mes discussions"], ["non", "Ne rien garder"]]} />
          <p className="compte">{discussions.length} discussion{discussions.length > 1 ? "s" : ""} gardée{discussions.length > 1 ? "s" : ""} sur cet appareil. Le serveur ne conserve ni vos questions ni vos réponses.</p>
          <div className="actions-article">
            <button type="button" className="filtre" disabled={discussions.length === 0} onClick={() => { effacerTout(); dire("Historique effacé."); }}>Effacer l&apos;historique</button>
            <span className="note" role="status">{note}</span>
          </div>
        </section>

        <section className="bloc-reglage">
          <h2>Intelligence artificielle</h2>
          {sante ? (
            <ul className="liste-reglage">
              <li><span>État</span><b>{sante.ia ? "Active" : "Désactivée : réponses du moteur seul"}</b></li>
              {sante.modele && <li><span>Modèle principal</span><b>{sante.modele}</b></li>}
              {sante.secours && <li><span>Modèle de secours</span><b>{sante.secours}</b></li>}
              <li><span>Voix (Live)</span><b>{sante.live ? "Disponible" : "Pas encore activée"}</b></li>
              <li><span>Textes de loi</span><b>{sante.articles ? `${sante.articles.toLocaleString("fr-FR")} articles` : "—"}</b></li>
            </ul>
          ) : <p className="compte">Le serveur ne répond pas.</p>}
          <h2>Utilisation sur cet appareil</h2>
          <ul className="liste-reglage">
            <li><span>Questions posées</span><b>{usage?.questions ?? 0}</b></li>
            <li><span>Aujourd&apos;hui</span><b>{aujourdhui}</b></li>
            <li><span>Réponses expliquées par l&apos;IA</span><b>{usage?.avecIa ?? 0}</b></li>
            <li><span>Temps moyen d&apos;une réponse</span><b>{moyenne} s</b></li>
          </ul>
          <p className="compte">Le décompte des jetons (texte lu et écrit par les modèles) n&apos;est pas encore suivi.</p>
          <div className="actions-article">
            <button type="button" className="filtre" onClick={() => { effacerUsage(); setUsage(lireUsage()); }}>Remettre à zéro</button>
          </div>
        </section>

        <section className="bloc-reglage">
          <h2>Confidentialité</h2>
          <p>Vos questions sont envoyées au serveur de Justice AI et au modèle d&apos;IA pour préparer la réponse ; les numéros de téléphone et les courriels sont masqués avant l&apos;envoi. Comme pour tout assistant, évitez d&apos;y écrire des informations dont vous n&apos;avez pas besoin.</p>
        </section>
      </div>
    </div>
  );
}
