// Export d'un document redige : copier, Word, PDF (impression). Tout se fait dans le navigateur.
import type { Section } from "@/config/modeles";

const echapper = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));

export function enTexte(titre: string, sections: Section[]): string {
  return [titre, ...sections.map((s) => (s.titre ? `${s.titre}\n${s.texte}` : s.texte))].join("\n\n");
}

function enHtml(titre: string, sections: Section[]): string {
  const corps = sections.map((s) => `${s.titre ? `<h3>${echapper(s.titre)}</h3>` : ""}<p style="white-space:pre-wrap">${echapper(s.texte)}</p>`).join("");
  return `<h1 style="text-align:center;font-size:20px">${echapper(titre)}</h1>${corps}`;
}

export async function copierDocument(titre: string, sections: Section[]): Promise<boolean> {
  try { await navigator.clipboard.writeText(enTexte(titre, sections)); return true; } catch { return false; }
}

export function imprimerDocument(titre: string, sections: Section[]) {
  const f = window.open("", "_blank", "noopener,noreferrer,width=820,height=960");
  if (!f) return;
  f.document.write(`<!doctype html><meta charset="utf-8"><title>${echapper(titre)}</title><body style="font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.55;font-size:14px">${enHtml(titre, sections)}</body>`);
  f.document.close();
  f.focus();
  f.print();
}

export function telechargerWordDocument(titre: string, sections: Section[]) {
  const html = `<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${echapper(titre)}</title></head><body style="font-family:Georgia,serif;line-height:1.5">${enHtml(titre, sections)}</body></html>`;
  const url = URL.createObjectURL(new Blob(["﻿", html], { type: "application/msword" }));
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `${titre.toLowerCase().replace(/[^a-z0-9àâçéèêëîïôûùüÿ]+/g, "-").replace(/^-|-$/g, "")}.doc`;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
