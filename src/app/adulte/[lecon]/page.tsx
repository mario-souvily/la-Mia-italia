import { notFound } from "next/navigation";
import { BilanAdulte } from "@/composants/BilanAdulte";
import { LeconAdulte } from "@/composants/LeconAdulte";
import { MemoAdulte } from "@/composants/MemoAdulte";
import { ParoleAdulte } from "@/composants/ParoleAdulte";
import { LECONS_ADULTE, NIVEAUX_ADULTE, leconAdulte, type Niveau } from "@/contenus/adulte";

// Export statique : une page par leçon du cours de l'adulte, générée au build (ADR-044), PLUS les écrans annexes
// du cours (ADR-050, ADR-051), rangés dans la même route pour n'avoir qu'un seul dossier dynamique :
//   /adulte/parole/ (révision des mots), /adulte/memo/, /adulte/test/ (test de départ), /adulte/bilan-a1/ … bilan-c1/.
// PIÈGE : ces noms ne doivent jamais être l'identifiant d'une leçon (les leçons s'appellent « a1-01 »…).
const ANNEXES = ["parole", "memo", "test", ...NIVEAUX_ADULTE.map(([n]) => `bilan-${n.toLowerCase()}`)];
export const dynamicParams = false;
export function generateStaticParams() {
  return [...LECONS_ADULTE.map((l) => l.id), ...ANNEXES].map((lecon) => ({ lecon }));
}

export default async function Page({ params }: { params: Promise<{ lecon: string }> }) {
  const { lecon } = await params;
  if (lecon === "parole") return <ParoleAdulte />;
  if (lecon === "memo") return <MemoAdulte />;
  if (lecon === "test") return <BilanAdulte />;
  const niveau = NIVEAUX_ADULTE.map(([n]) => n).find((n) => lecon === `bilan-${n.toLowerCase()}`) as Niveau | undefined;
  if (niveau) return <BilanAdulte niveau={niveau} />;
  if (!leconAdulte(lecon)) notFound();
  return <LeconAdulte id={lecon} />;
}
