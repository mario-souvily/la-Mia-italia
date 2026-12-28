import { notFound } from "next/navigation";
import { LeconAdulte } from "@/composants/LeconAdulte";
import { LECONS_ADULTE, leconAdulte } from "@/contenus/adulte";

// Export statique : une page par leçon du cours de l'adulte, générée au build (ADR-044).
export const dynamicParams = false;
export function generateStaticParams() {
  return LECONS_ADULTE.map((l) => ({ lecon: l.id }));
}

export default async function Page({ params }: { params: Promise<{ lecon: string }> }) {
  const { lecon } = await params;
  if (!leconAdulte(lecon)) notFound();
  return <LeconAdulte id={lecon} />;
}
