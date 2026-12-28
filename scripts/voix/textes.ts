// textes.ts — Liste TOUS les textes italiens que l'appli dit (espace enfant ET cours de l'adulte), pour les enregistrer (scripts/voix/generer_voix.py).
//   npx tsx scripts/voix/textes.ts > /tmp/textes-voix.json
// Sortie : [{ texte, voix: "f" | "m", sorte: "mot" | "phrase" | "histoire" }] ; « m » = voix de Max (dialogues).
// SOURCES : le vocabulaire (niveaux 1 et 2, saisons), les titres, les consignes, les dialogues, les lettres et
// chiffres, les histoires, les jeux (Simon, coloriage), et les phrases écrites en dur dans les composants.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { textesItaliensAdulte } from "../../src/contenus/adulte";
import { DIALOGUES } from "../../src/contenus/dialogues";
import { HISTOIRES_SIMPLES } from "../../src/contenus/histoires-simples";
import { COLORIAGES, ORDRES, PHRASES_APPLI, consigneZone, simonDit } from "../../src/contenus/jeux-plus";
import { GROUPES, NIVEAUX } from "../../src/contenus/parcours";
import { ILES } from "../../src/contenus/vocabulaire";
import { CONSIGNES } from "../../src/metier/consignes";

export type Entree = { texte: string; voix: "f" | "m"; sorte: "mot" | "phrase" | "histoire" };
/** La liste complète (aussi utilisée par tests/recompenses.test.ts pour vérifier que rien ne manque). */
export function textesAEnregistrer(): Entree[] {
const vus = new Set<string>();
const liste: Entree[] = [];
function ajouter(texte: string, voix: "f" | "m" = "f", sorte?: Entree["sorte"]) {
  const t = texte.trim();
  if (!t || /[{}$]/.test(t) || vus.has(`${voix}|${t}`)) return;
  vus.add(`${voix}|${t}`);
  liste.push({ texte: t, voix, sorte: sorte ?? (t.split(/\s+/).length <= 2 ? "mot" : "phrase") });
}
for (const ile of ILES) for (const l of ile.lecons) for (const m of l.mots) ajouter(m.it);
for (const g of GROUPES) ajouter(g.titreIt);
for (const n of NIVEAUX) ajouter(n.titreIt);
for (const c of Object.values(CONSIGNES)) ajouter(c.it);
for (const d of DIALOGUES) {
  ajouter(d.titreIt);
  for (const r of d.repliques) ajouter(r.it, r.qui === "max" ? "m" : "f");
  for (const q of d.questions) {
    ajouter(q.it, "m");
    for (const c of q.choix) ajouter(c.it);
  }
}
for (const l of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") ajouter(l, "f", "mot");
for (const h of HISTOIRES_SIMPLES) {
  ajouter(h.titreIt);
  for (const p of h.pages) {
    for (const [t, langue] of p.morceaux) if (langue === "it") ajouter(t, "f", "histoire");
    if (p.dire) ajouter(p.dire);
  }
}
for (const o of ORDRES) { ajouter(o.it); ajouter(simonDit(o)); }
for (const c of COLORIAGES) { ajouter(c.titreIt); for (const z of c.zones) ajouter(consigneZone(z)); }
for (const p of PHRASES_APPLI) ajouter(p);
// Le cours de l'adulte (ADR-044) : dialogues, vocabulaire, phrases des exercices.
for (const t of textesItaliensAdulte()) ajouter(t);
// Phrases écrites en dur dans les composants : ["…", "it"], dire("…"), voixIt: "…", titre italien des jeux.
const fichiers = (rep: string): string[] => readdirSync(rep).flatMap((f) => { const c = join(rep, f); return statSync(c).isDirectory() ? fichiers(c) : /\.tsx?$/.test(f) ? [c] : []; });
for (const f of fichiers(join(__dirname, "../../src"))) {
  const s = readFileSync(f, "utf8");
  for (const m of s.matchAll(/\["([^"\n]+)", "it"(?:, "m")?\]/g)) ajouter(m[1]);
  for (const m of s.matchAll(/\bdire\("([^"\n]+)"\)/g)) ajouter(m[1]);
  for (const m of s.matchAll(/voixIt: "([^"\n]+)"/g)) ajouter(m[1]);
}
return liste;
}
// Lancé directement (npx tsx scripts/voix/textes.ts) : écrit la liste en JSON.
if (require.main === module) console.log(JSON.stringify(textesAEnregistrer()));
