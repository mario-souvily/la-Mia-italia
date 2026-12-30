"use client";
/**
 * MemoAdulte.tsx — Le MÉMO du cours de l'adulte (ADR-051). Route /adulte/memo/.
 *
 * DEUX PARTIES :
 *   1. CHERCHER UN MOT : dans tout le vocabulaire du cours (italien ou français), sans tenir compte des accents ni
 *      des majuscules. Toucher un résultat le fait entendre ; le lien mène à sa leçon.
 *   2. LA GRAMMAIRE, niveau par niveau : la règle et le tableau de chaque leçon, repliés (balise <details>).
 * TOUT le cours est consultable, même les leçons pas encore faites : c'est un mémo, pas une récompense.
 * Rien n'est enregistré ici. Aucune donnée nouvelle : tout vient de contenus/adulte.ts.
 * LIMITE : 40 résultats affichés au plus (au-delà, on demande de préciser) ; rien tant qu'on a tapé moins de 2 lettres.
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { parler } from "@/composants/ExerciceAdulte";
import { LECONS_ADULTE, NIVEAUX_ADULTE } from "@/contenus/adulte";
import { arreter } from "@/metier/voix";

const net = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'");
const MAX = 40;

export function MemoAdulte() {
  const [recherche, setRecherche] = useState("");
  useEffect(() => () => void arreter(), []);
  // Tous les mots du cours, une seule fois chacun (le premier endroit où il apparaît).
  const mots = useMemo(() => {
    const vus = new Set<string>();
    return LECONS_ADULTE.flatMap((l) => l.vocabulaire.filter((m) => !vus.has(m.it) && vus.add(m.it)).map((m) => ({ ...m, lecon: l.id, titre: l.titreIt, cle: `${net(m.it)}|${net(m.fr)}` })));
  }, []);
  const q = net(recherche.trim());
  const trouves = useMemo(() => (q.length < 2 ? [] : mots.filter((m) => m.cle.includes(q))), [q, mots]);

  return (
    <main className="flex-1 flex flex-col items-center gap-5 px-5 pt-5 pb-10 max-w-[720px] w-full mx-auto">
      <header className="w-full flex items-center gap-3">
        <BoutonRetour vers="/adulte/" />
        <div>
          <h1 className="titre text-[28px] text-encre leading-tight">Mémo</h1>
          <p className="text-[15px] text-[#3D5A78]">Retrouve un mot ou une règle, sans refaire la leçon.</p>
        </div>
      </header>

      <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
        <label className="titre text-[20px] text-encre" htmlFor="memo-recherche">Chercher un mot</label>
        <input id="memo-recherche" data-memo-recherche type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="en italien ou en français" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="w-full h-14 px-4 rounded-[18px] border-2 border-[#9ACFE3] bg-white text-[18px] text-encre" />
        {q.length >= 2 && <p data-memo-nombre className="text-[15px] text-[#3D5A78]">{trouves.length === 0 ? "Aucun mot trouvé dans le cours." : trouves.length > MAX ? `${trouves.length} mots : les ${MAX} premiers. Précise ta recherche.` : `${trouves.length} mot${trouves.length > 1 ? "s" : ""}.`}</p>}
        <ul className="flex flex-col gap-2">
          {trouves.slice(0, MAX).map((m) => (
            <li key={m.it} data-memo-mot={m.it} className="rounded-[16px] border-2 border-[#CFE3F5] px-4 py-2 flex items-center gap-3">
              <button type="button" onClick={() => parler(m.it)} className="flex-1 text-left">
                <span className="titre block text-[19px] text-encre">🔊 {m.it}</span>
                <span className="block text-[15px] text-[#3D5A78]">{m.fr}</span>
              </button>
              <Link href={`/adulte/${m.lecon}/`} className="text-[14px] text-[#2B6CB0] underline shrink-0 max-w-[40%] text-right">{m.titre}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="w-full flex flex-col gap-3">
        <h2 className="titre text-[22px] text-encre">La grammaire du cours</h2>
        {NIVEAUX_ADULTE.map(([niveau, sousTitre]) => (
          <details key={niveau} data-memo-niveau={niveau} className="w-full bg-white rounded-[24px] p-4 shadow-[0_5px_0_#CFE3F5]">
            <summary className="titre text-[20px] text-encre cursor-pointer">Niveau {niveau} · {sousTitre}</summary>
            <div className="flex flex-col gap-2 mt-3">
              {LECONS_ADULTE.filter((l) => l.niveau === niveau).map((l) => (
                <details key={l.id} data-memo-lecon={l.id} className="rounded-[16px] bg-[#EAF6FF] px-4 py-2">
                  <summary className="cursor-pointer text-[16px]"><b>{l.grammaire.titre}</b> <span className="text-[#3D5A78]">· {l.titreIt}</span></summary>
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-[15px] mt-2">{l.grammaire.lignes.map((x) => <li key={x}>{x}</li>)}</ul>
                  <table className="w-full text-[15px] border-separate border-spacing-y-1 mt-2">
                    <tbody>
                      {l.grammaire.tableau.map(([a, b]) => (
                        <tr key={a} className="bg-white"><td className="titre px-3 py-1 rounded-l-[10px] text-encre">{a}</td><td className="px-3 py-1 rounded-r-[10px]">{b}</td></tr>
                      ))}
                    </tbody>
                  </table>
                  <Link href={`/adulte/${l.id}/`} className="inline-block mt-2 text-[14px] text-[#2B6CB0] underline">Ouvrir la leçon</Link>
                </details>
              ))}
            </div>
          </details>
        ))}
      </section>
    </main>
  );
}
