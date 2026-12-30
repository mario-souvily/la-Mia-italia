"use client";
/**
 * LeconAdulte.tsx — Une leçon du cours de l'adulte (ADR-044), en 4 temps puis un bilan :
 *   « ascolta » (dialogue) → « parole » (vocabulaire) → « grammatica » → « esercizi » → « bilan ».
 *
 * DONNÉES : contenus/adulte.ts (leconAdulte, exercicesDe). VOIX : metier/voix.ts → dire() (fichiers enregistrés).
 * PROGRÈS : enregistrerLeconAdulte(id, score) à l'arrivée sur le bilan, UNE fois (réf `enregistre`).
 * SCORE : pourcentage d'exercices DE LA LEÇON réussis DU PREMIER COUP. Une erreur n'arrête rien : on voit la bonne
 *   réponse, on continue, et l'exercice raté revient UNE fois à la fin (il ne compte plus dans le score).
 * RÉVISION (ADR-047, demande de Mario) : un exercice raté est noté « à revoir » (stockage.ts, aRevoir). Au début des
 *   exercices de la leçon SUIVANTE (n'importe laquelle), jusqu'à 5 exercices à revoir passent en premier, avec le
 *   rappel de leur règle. Réussi : il sort de la liste. Raté de nouveau : il y reste et reviendra à la leçon d'après.
 *   Les révisions ne comptent pas dans le score de la leçon.
 * UN EXERCICE : ExerciceAdulte.tsx (UnExercice), partagé avec les bilans. Depuis le 30/12/2026 (ADR-050) une leçon
 *   finit par trois exercices actifs : écrire un mot, une dictée, dire une phrase.
 * BOUTON « TORTUE » : redit la réplique lentement (voix.ts → VITESSE_LENTE).
 */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { bouton, BoutonLent, parler, UnExercice } from "@/composants/ExerciceAdulte";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { exercicesDe, leconAdulte, revisionsPour, LECONS_ADULTE, type Exercice, type Revision } from "@/contenus/adulte";
import { enregistrerLeconAdulte, lireAdulte } from "@/donnees/stockage";
import { arreter } from "@/metier/voix";

// Le mélange fixe vit maintenant dans ExerciceAdulte.tsx ; réexporté ici pour les tests qui l'importent d'ici.
export { melanger } from "@/composants/ExerciceAdulte";

type Temps = "ascolta" | "parole" | "grammatica" | "esercizi" | "bilan";
const TEMPS: Temps[] = ["ascolta", "parole", "grammatica", "esercizi", "bilan"];
const TITRES: Record<Temps, string> = { ascolta: "Ascolta", parole: "Parole", grammatica: "Grammatica", esercizi: "Esercizi", bilan: "Bravo!" };
/** Un exercice dans la file : ceux de la leçon, précédés des exercices ratés dans les leçons d'avant (`revision`). */
interface Element { cle: string; e: Exercice; revision?: Revision }

export function LeconAdulte({ id }: { id: string }) {
  const lecon = leconAdulte(id)!; // la page (app/adulte/[lecon]) a déjà vérifié que la leçon existe
  const [revisions, setRevisions] = useState<Revision[]>([]); // lues sur l'appareil après le premier affichage
  // La file : d'abord ce qu'il faut revoir (ADR-047), puis les exercices de la leçon.
  const elements = useMemo<Element[]>(
    () => [...revisions.map((r) => ({ cle: r.cle, e: r.exercice, revision: r })), ...exercicesDe(lecon).map((e, i) => ({ cle: `${lecon.id}#${i}`, e }))],
    [lecon, revisions],
  );
  const total = elements.length - revisions.length; // exercices de la leçon : seuls eux comptent dans le score
  const [temps, setTemps] = useState<Temps>("ascolta");
  const [file, setFile] = useState<number[]>([]); // rangs (dans `elements`) restant à faire ; remplie en entrant dans « esercizi »
  const [rates, setRates] = useState<number[]>([]); // ratés au premier passage (rangs dans `elements`)
  const [passe, setPasse] = useState(0); // change à chaque exercice : remet UnExercice à zéro
  const enregistre = useRef(false);
  const ratesLecon = rates.filter((i) => !elements[i].revision);
  const score = Math.round((100 * (total - ratesLecon.length)) / total);
  const suivante = LECONS_ADULTE[LECONS_ADULTE.findIndex((l) => l.id === id) + 1];

  useEffect(() => () => void arreter(), []); // on quitte la leçon : la voix se tait
  useEffect(() => {
    const lire = () => setRevisions(revisionsPour(lireAdulte().aRevoir, id));
    lire();
  }, [id]);
  useEffect(() => {
    if (temps !== "bilan" || enregistre.current) return;
    enregistre.current = true;
    const cles = (rangs: number[]) => rangs.map((i) => elements[i].cle);
    enregistrerLeconAdulte(id, score, cles(rates), cles(elements.map((_, i) => i).filter((i) => !rates.includes(i))));
  }, [temps, id, score, rates, elements]);

  const fini = (ok: boolean) => {
    const [courant, ...reste] = file;
    const premierPassage = !rates.includes(courant);
    // Raté : il est noté « à revoir ». Un exercice DE LA LEÇON revient en plus une fois à la fin ; une révision ratée
    // ne revient pas tout de suite (elle reviendra à la leçon suivante).
    const revient = !ok && premierPassage && !elements[courant].revision;
    if (!ok && premierPassage) setRates([...rates, courant]);
    const suite = revient ? [...reste, courant] : reste;
    setFile(suite);
    setPasse(passe + 1);
    if (suite.length === 0) setTemps("bilan");
  };
  const etape = TEMPS.indexOf(temps);
  const avancer = () => {
    if (TEMPS[etape + 1] === "esercizi") setFile(elements.map((_, i) => i));
    setTemps(TEMPS[etape + 1]);
  };
  const courant = file.length ? elements[file[0]] : null;

  return (
    <main className="flex-1 flex flex-col items-center gap-5 px-5 pt-5 pb-10 max-w-[720px] w-full mx-auto">
      <header className="w-full flex items-center gap-3">
        <BoutonRetour vers="/adulte/" />
        <div className="flex-1 min-w-0">
          <p className="text-[14px] text-[#3D5A78]">{lecon.titre} · {TITRES[temps]}</p>
          <h1 className="titre text-[24px] text-encre leading-tight">{lecon.titreIt}</h1>
        </div>
      </header>
      <div aria-hidden="true" className="w-full flex gap-2">
        {TEMPS.slice(0, 4).map((t, i) => <span key={t} className={`flex-1 h-2 rounded-full ${i < etape || temps === "bilan" ? "bg-feuille" : i === etape ? "bg-[#F08A3C]" : "bg-[#CFE3F5]"}`} />)}
      </div>

      <section data-temps={temps} className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-4 shadow-[0_6px_0_#CFE3F5]">
        {temps === "ascolta" && (
          <>
            <p className="text-[16px] text-[#3D5A78]"><b>Objectif :</b> {lecon.objectif} Écoute chaque réplique et répète-la à voix haute.</p>
            {lecon.dialogue.map((r, i) => (
              <div key={i} className="flex items-start gap-3">
                <BoutonSon onClick={() => parler(r.it)} taille={44} etiquette={`Écouter : ${r.it}`} />
                <BoutonLent texte={r.it} taille={36} />
                <p className="flex-1"><span className="text-[14px] font-bold text-[#3D5A78]">{r.qui}</span><br /><span className="titre text-[19px] text-encre">{r.it}</span><br /><span className="text-[15px] text-[#3D5A78]">{r.fr}</span></p>
              </div>
            ))}
          </>
        )}
        {temps === "parole" && (
          <>
            <p className="text-[16px] text-[#3D5A78]">Touche un mot pour l’entendre. Répète-le, puis cache le français avec ta main et retrouve-le.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {lecon.vocabulaire.map((m) => (
                <button key={m.it} type="button" data-parola={m.it} onClick={() => parler(m.it)} className="text-left rounded-[18px] border-2 border-[#CFE3F5] px-4 py-2 active:bg-[#EAF6FF]">
                  <span className="titre block text-[19px] text-encre">🔊 {m.it}</span>
                  <span className="block text-[15px] text-[#3D5A78]">{m.fr}</span>
                </button>
              ))}
            </div>
          </>
        )}
        {temps === "grammatica" && (
          <>
            <h2 className="titre text-[22px] text-encre">{lecon.grammaire.titre}</h2>
            <ul className="list-disc pl-5 flex flex-col gap-2 text-[16px]">{lecon.grammaire.lignes.map((l) => <li key={l}>{l}</li>)}</ul>
            <table className="w-full text-[16px] border-separate border-spacing-y-1">
              <tbody>
                {lecon.grammaire.tableau.map(([a, b]) => (
                  <tr key={a} className="bg-[#EAF6FF]">
                    <td className="titre px-3 py-2 rounded-l-[12px] text-encre">{a}</td>
                    <td className="px-3 py-2 rounded-r-[12px]">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        {temps === "esercizi" && courant && (
          <>
            {courant.revision ? (
              // Un exercice raté dans une leçon d'avant : on rappelle d'où il vient et quelle règle il travaille.
              <div data-revision={courant.cle} className="rounded-[18px] bg-[#FFF4D6] px-4 py-3 text-[15px]">
                <b>À revoir</b> · leçon « {courant.revision.lecon.titreIt} »<br />
                <span className="text-[#3D5A78]">Rappel ({courant.revision.lecon.grammaire.titre}) : {courant.revision.lecon.grammaire.lignes[0]}</span>
              </div>
            ) : (
              <p className="text-[14px] text-[#3D5A78]">{rates.includes(file[0]) ? "Exercice à refaire" : `Exercice ${Math.min(passe + 1 - revisions.length, total)} sur ${total}`}</p>
            )}
            <UnExercice key={passe} e={courant.e} onFini={fini} />
          </>
        )}
        {temps === "bilan" && (
          <>
            <h2 className="titre text-[26px] text-encre">Leçon terminée : {score} %</h2>
            <p className="text-[17px]">{rates.length === 0 ? "Aucune erreur. Complimenti!" : `${rates.length} exercice${rates.length > 1 ? "s" : ""} à revoir : tu les retrouveras au début de ta prochaine leçon.`}</p>
            <div className="flex flex-wrap gap-3">
              {suivante && <Link href={`/adulte/${suivante.id}/`} data-adulte-suite className={`${bouton} bg-feuille shadow-[0_5px_0_#1C6646]`}>Leçon suivante</Link>}
              <Link href="/adulte/" className={`${bouton} bg-encre shadow-[0_5px_0_#0B2440]`}>Mes leçons</Link>
            </div>
          </>
        )}
        {etape < 3 && <button type="button" data-avancer onClick={avancer} className={`${bouton} bg-feuille shadow-[0_5px_0_#1C6646] self-end`}>Continuer</button>}
      </section>
    </main>
  );
}
