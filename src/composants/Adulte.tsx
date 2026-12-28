"use client";
/**
 * Adulte.tsx — Accueil de « Il mio italiano », le cours d'italien de l'ADULTE (ADR-044).
 *
 * RÔLE : montre la série de jours, la leçon du jour (la première pas encore faite) et la liste des leçons.
 * OÙ : /adulte/, ouvert depuis l'espace parent (derrière la barrière des parents) : aucun lien depuis l'espace enfant.
 * DONNÉES : contenus/adulte.ts (les leçons) ; stockage.ts → lireAdulte() (progrès, clé lmi.adulte).
 * RÈGLE : on peut ouvrir n'importe quelle leçon (un adulte choisit) ; l'ordre est seulement conseillé.
 * Les textes sont en français : c'est la langue de l'élève. Pas de traduction espagnole ici.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { LECONS_ADULTE, NIVEAUX_ADULTE } from "@/contenus/adulte";
import { aujourdhui, lireAdulte, surChangement, type ProgresAdulte } from "@/donnees/stockage";

/** Nombre de jours de suite jusqu'à aujourd'hui (ou hier : la série n'est pas perdue tant que le jour n'est pas fini). */
export function serieDeJours(jours: string[], auj: string): number {
  const faits = new Set(jours);
  const d = new Date(`${auj}T12:00:00`);
  const cle = () => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  if (!faits.has(cle())) d.setDate(d.getDate() - 1);
  let n = 0;
  while (faits.has(cle())) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function Adulte() {
  const [p, setP] = useState<ProgresAdulte | null>(null); // null = pas encore lu (le stockage n'existe pas au build)
  useEffect(() => {
    const lire = () => setP(lireAdulte());
    lire();
    return surChangement(lire);
  }, []);
  const faites = p ? LECONS_ADULTE.filter((l) => p.lecons[l.id]).length : 0;
  const suivante = p ? (LECONS_ADULTE.find((l) => !p.lecons[l.id]) ?? null) : null;
  const serie = p ? serieDeJours(p.jours, aujourdhui()) : 0;
  const faiteAujourdhui = !!p && p.jours.includes(aujourdhui());

  return (
    <main className="flex-1 flex flex-col items-center gap-5 px-5 pt-5 pb-10 max-w-[720px] w-full mx-auto">
      <header className="w-full flex items-center gap-3">
        {/* Retour à l'accueil, pas à l'espace parent : il redemanderait la multiplication de la barrière. */}
        <BoutonRetour vers="/" />
        <div>
          <h1 className="titre text-[28px] text-encre leading-tight">Il mio italiano</h1>
          <p className="text-[15px] text-[#3D5A78]">Ton cours d’italien : une leçon de 5 à 10 minutes par jour.</p>
        </div>
      </header>

      <section data-adulte-resume className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
        <p className="text-[17px]">
          <b>{faites}</b> leçon{faites > 1 ? "s" : ""} sur {LECONS_ADULTE.length} · 🔥 <b>{serie}</b> jour{serie > 1 ? "s" : ""} de suite
        </p>
        {p && p.aRevoir.length > 0 && <p data-adulte-a-revoir className="text-[16px] text-[#3D5A78]">🔁 <b>{p.aRevoir.length}</b> exercice{p.aRevoir.length > 1 ? "s" : ""} à revoir : ils passeront au début de ta prochaine leçon.</p>}
        {suivante ? (
          <Link href={`/adulte/${suivante.id}/`} data-adulte-suivante className="titre h-16 rounded-full bg-feuille shadow-[0_6px_0_#1C6646] text-white text-[22px] flex items-center justify-center text-center px-4 active:translate-y-1">
            {faiteAujourdhui ? "Encore une leçon" : "La leçon du jour"} : {suivante.titreIt}
          </Link>
        ) : (
          p && <p className="text-[17px] font-bold text-feuille">Tu as fini toutes les leçons disponibles. Refais celles dont le score est le plus bas.</p>
        )}
      </section>

      <section className="w-full flex flex-col gap-3">
        {NIVEAUX_ADULTE.map(([niveau, sousTitre]) => (
          <div key={niveau} data-adulte-niveau={niveau} className="flex flex-col gap-3">
            <h2 className="titre text-[22px] text-encre mt-2">Niveau {niveau} · {sousTitre}</h2>
            {LECONS_ADULTE.filter((l) => l.niveau === niveau).map((l) => {
              const fait = p?.lecons[l.id];
              return (
                <Link key={l.id} href={`/adulte/${l.id}/`} data-adulte-lecon={l.id} className="w-full bg-white rounded-[24px] p-4 flex items-center gap-4 shadow-[0_5px_0_#CFE3F5] active:translate-y-1">
                  <span className={`titre w-12 h-12 shrink-0 rounded-full flex items-center justify-center text-[20px] text-white ${fait ? "bg-feuille" : "bg-[#5AA9F5]"}`}>{fait ? "✓" : LECONS_ADULTE.indexOf(l) + 1}</span>
                  <span className="flex-1 min-w-0">
                    <span className="titre block text-[20px] text-encre leading-tight">{l.titreIt}</span>
                    <span className="block text-[15px] text-[#3D5A78]">{l.titre}{fait ? ` · meilleur score : ${fait.score} %` : ""}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        ))}
        <p className="text-[15px] text-[#3D5A78]">Le cours est complet : cinq niveaux, du A1 au C1, 120 leçons. Refais les leçons dont le score est bas : dix minutes par jour suffisent.</p>
      </section>
    </main>
  );
}
