// Mes documents : les photos et fichiers envoyes au chat sont gardes sur cet appareil (IndexedDB), jamais sur le serveur.
export interface DocStocke { id: string; nom: string; type: string; taille: number; date: number; texte: string; pages: number; blob: Blob }

const BASE = "mj-documents";
const MAGASIN = "fichiers";

function ouvrir(): Promise<IDBDatabase> {
  return new Promise((ok, ko) => {
    if (typeof indexedDB === "undefined") { ko(new Error("Stockage indisponible")); return; }
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(MAGASIN, { keyPath: "id" }); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error ?? new Error("Stockage indisponible"));
  });
}

async function operation<T>(mode: IDBTransactionMode, f: (m: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const bd = await ouvrir();
  return new Promise<T>((ok, ko) => {
    const tx = bd.transaction(MAGASIN, mode);
    const req = f(tx.objectStore(MAGASIN));
    req.onsuccess = () => ok(req.result);
    req.onerror = () => ko(req.error ?? new Error("Erreur de stockage"));
    tx.oncomplete = () => bd.close();
  });
}

export async function garderDocument(fichier: File, texte: string, pages: number): Promise<string> {
  const id = (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const doc: DocStocke = { id, nom: fichier.name, type: fichier.type, taille: fichier.size, date: Date.now(), texte, pages, blob: fichier };
  await operation("readwrite", (m) => m.put(doc));
  return id;
}

export async function listerDocuments(): Promise<DocStocke[]> {
  const tous = await operation<DocStocke[]>("readonly", (m) => m.getAll());
  return tous.sort((a, b) => b.date - a.date);
}

export const lireDocumentStocke = (id: string) => operation<DocStocke | undefined>("readonly", (m) => m.get(id));
export const supprimerDocument = (id: string) => operation("readwrite", (m) => m.delete(id));

export const estImage = (d: Pick<DocStocke, "type">) => d.type.startsWith("image/");
export const estPdf = (d: Pick<DocStocke, "type" | "nom">) => d.type === "application/pdf" || d.nom.toLowerCase().endsWith(".pdf");

export function tailleLisible(o: number): string {
  if (o < 1024) return `${o} o`;
  if (o < 1024 * 1024) return `${Math.round(o / 1024)} Ko`;
  return `${(o / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}
