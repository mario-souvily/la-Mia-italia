"use client";
/**
 * BilanAdulte.tsx — Deux écrans de questions à la suite (ADR-051) :
 *   - le BILAN de fin de niveau (/adulte/bilan-a1/ … bilan-c1/) : 20 questions, une par leçon ; 80 % = niveau validé ;
 *   - le TEST DE DÉPART (/adulte/test/) : 5 questions par niveau, du A1 au C1 ; il s'arrête au premier niveau où l'on
 *     a moins de 4 bonnes réponses sur 5 : c'est là que le cours conseille de commencer.
 *
 * QUESTIONS : contenus/adulte.ts → questionsBilan(), questionsDepart(). Elles sont FIXES (pas de hasard).
 * PAS DE SECONDE CHANCE ici (au contraire d'une leçon) : on mesure. La bonne réponse est montrée après chaque question.
 * ENREGISTREMENT, une fois, à la fin (réf `note`) :
 *   - bilan : enregistrerBilanAdulte(niveau, score, ratés) — le meilleur score est gardé, les questions ratées
 *     rejoignent les exercices à revoir (elles reviendront au début de la prochaine leçon, ADR-047) ;
 *   - test de départ : choisirDepartAdulte(niveau). Il ne marque AUCUNE leçon comme faite : il déplace seulement
 *     « la leçon du jour ». On peut toujours ouvrir n'importe quelle leçon.
 * Le test de départ n'ajoute rien aux exercices à revoir : on ne révise pas ce qu'on n'a pas encore appris.
 */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { bouton, UnExercice } from "@/composants/ExerciceAdulte";
import { leconAdulte, NIVEAUX_ADULTE, questionsBilan, questionsDepart, SEUIL_BILAN, type Niveau, type Question } from "@/contenus/adulte";
import { choisirDepartAdulte, enregistrerBilanAdulte } from "@/donnees/stockage";
import { arreter } from "@/metier/voix";

const NIVEAUX = NIVEAUX_ADULTE.map(([n]) => n);

export function BilanAdulte({ niveau }: { niveau?: Niveau }) {
  const depart = !niveau; // pas de niveau donné : c'est le test de départ
  const [palier, setPalier] = useState(0); // test de départ : rang du niveau en cours
  const questions = useMemo<Question[]>(() => (niveau ? questionsBilan(niveau) : questionsDepart(NIVEAUX[palier])), [niveau, palier]);
  const [rang, setRang] = useState(0);
  const [rates, setRates] = useState<string[]>([]); // clés des questions ratées (du palier en cours, pour le test)
  const [resultat, setResultat] = useState<Niveau | null>(null); // test de départ : niveau conseillé
  const [termine, setTermine] = useState(false);
  const note = useRef(false);
  const score = Math.round((100 * (questions.length - rates.length)) / questions.length);

  useEffect(() => () => void arreter(), []);
  useEffect(() => {
    if (!termine || note.current) return;
    note.current = true;
    if (niveau) enregistrerBilanAdulte(niveau, score, rates);
    else if (resultat) choisirDepartAdulte(resultat);
  }, [termine, niveau, score, rates, resultat]);

  const fini = (ok: boolean) => {
    const r = ok ? rates : [...rates, questions[rang].cle];
    if (!ok) setRates(r);
    if (rang + 1 < questions.length) return setRang(rang + 1);
    if (!depart) return setTermine(true);
    // Test de départ : palier réussi (4 sur 5 au moins) et il reste un niveau → on monte ; sinon on s'arrête ici.
    const reussi = questions.length - r.length >= 4;
    if (reussi && palier + 1 < NIVEAUX.length) {
      setPalier(palier + 1);
      setRang(0);
      setRates([]);
    } else {
      setResultat(NIVEAUX[palier]);
      setTermine(true);
    }
  };
  const titre = depart ? "Test de départ" : `Bilan du niveau ${niveau}`;

  return (
    <main className="flex-1 flex flex-col items-center gap-5 px-5 pt-5 pb-10 max-w-[720px] w-full mx-auto">
      <header className="w-full flex items-center gap-3">
        <BoutonRetour vers="/adulte/" />
        <div>
          <h1 className="titre text-[28px] text-encre leading-tight">{titre}</h1>
          <p className="text-[15px] text-[#3D5A78]">{depart ? "Cinq questions par niveau. Le test s’arrête là où ça devient difficile." : `${questions.length} questions, une par leçon. ${SEUIL_BILAN} % pour valider le niveau.`}</p>
        </div>
      </header>
      <section data-bilan={depart ? "depart" : niveau} className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-4 shadow-[0_6px_0_#CFE3F5]">
        {!termine ? (
          <>
            <p className="text-[14px] text-[#3D5A78]">{depart ? `Niveau ${NIVEAUX[palier]} · ` : ""}Question {rang + 1} sur {questions.length}</p>
            <UnExercice key={`${palier}-${rang}`} e={questions[rang].exercice} onFini={fini} />
          </>
        ) : depart ? (
          <>
            <h2 data-bilan-fin className="titre text-[26px] text-encre">Commence au niveau {resultat}</h2>
            <p className="text-[17px]">{resultat === "A1" ? "On part du début : c’est le meilleur moyen de ne rien laisser de côté." : `Ta « leçon du jour » sera la première du niveau ${resultat}. Les leçons d’avant restent ouvertes : fais-les si un point te manque.`}</p>
            <Link href="/adulte/" className={`${bouton} bg-feuille shadow-[0_5px_0_#1C6646]`}>Voir mes leçons</Link>
          </>
        ) : (
          <>
            <h2 data-bilan-fin className="titre text-[26px] text-encre">{score >= SEUIL_BILAN ? `Niveau ${niveau} validé : ${score} %` : `Bilan : ${score} %`}</h2>
            <p className="text-[17px]">{rates.length === 0 ? "Aucune erreur. Complimenti!" : score >= SEUIL_BILAN ? "Bravo. Les questions ratées reviendront au début de ta prochaine leçon." : `Il faut ${SEUIL_BILAN} % pour valider. Revois ces leçons, puis repasse le bilan.`}</p>
            {rates.length > 0 && (
              <ul className="flex flex-col gap-2">
                {[...new Set(rates.map((c) => c.split("#")[0]))].map((id) => (
                  <li key={id}><Link href={`/adulte/${id}/`} data-bilan-revoir={id} className="block rounded-[16px] bg-[#EAF6FF] px-4 py-2 text-[16px]"><b>{leconAdulte(id)?.titreIt}</b> · {leconAdulte(id)?.titre}</Link></li>
                ))}
              </ul>
            )}
            <Link href="/adulte/" className={`${bouton} bg-encre shadow-[0_5px_0_#0B2440]`}>Mes leçons</Link>
          </>
        )}
      </section>
    </main>
  );
}
