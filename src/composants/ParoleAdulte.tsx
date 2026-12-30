"use client";
/**
 * ParoleAdulte.tsx — « Le mie parole » : la révision espacée du vocabulaire de l'adulte (ADR-050). Route /adulte/parole/.
 *
 * PRINCIPE : chaque mot des leçons déjà faites revient à intervalles de plus en plus longs (1, 2, 4, 8, 16, 32 jours)
 *   tant qu'on le sait ; un mot pas su retombe au début et revient le lendemain. C'est ce qui empêche d'oublier le
 *   niveau A1 une fois arrivé au B2.
 * UNE SÉANCE : 15 mots au plus (motsARevoir). On lit le FRANÇAIS, on cherche l'italien dans sa tête, on touche
 *   « Voir la réponse » (le mot est dit), puis on se juge : « Je savais » / « Je ne savais pas ».
 *   Un mot pas su repasse UNE fois à la fin de la séance (pour le fixer) ; c'est sa première réponse qui est notée.
 * ENREGISTREMENT : noterMotsAdulte(), UNE fois, à la fin de la séance (réf `note`). Quitter au milieu ne note rien :
 *   les mots reviendront tels quels.
 * La liste est lue UNE fois à l'ouverture (état `liste`) : elle ne doit pas changer pendant la séance.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { bouton, BoutonLent, parler } from "@/composants/ExerciceAdulte";
import { leconAdulte, motsARevoir, nombreDeMotsARevoir, type MotARevoir } from "@/contenus/adulte";
import { lireAdulte, noterMotsAdulte, numeroJour } from "@/donnees/stockage";
import { arreter } from "@/metier/voix";

export function ParoleAdulte() {
  const [liste, setListe] = useState<MotARevoir[] | null>(null); // null = pas encore lu
  const [aucuneLecon, setAucuneLecon] = useState(false);
  const [restant, setRestant] = useState(0); // mots encore en attente après cette séance
  const [file, setFile] = useState<number[]>([]);
  const [montre, setMontre] = useState(false);
  const [reponses, setReponses] = useState<Record<number, boolean>>({}); // première réponse à chaque mot
  const note = useRef(false);

  const ouvrir = () => {
    const p = lireAdulte();
    const faites = Object.keys(p.lecons);
    const l = motsARevoir(faites, p.mots, numeroJour());
    setAucuneLecon(faites.length === 0);
    setRestant(nombreDeMotsARevoir(faites, p.mots, numeroJour()) - l.length);
    setListe(l);
    setFile(l.map((_, i) => i));
    setReponses({});
    setMontre(false);
    note.current = false;
  };
  useEffect(() => {
    const debut = () => ouvrir();
    debut();
    return () => void arreter();
  }, []);

  const fini = liste !== null && liste.length > 0 && file.length === 0;
  useEffect(() => {
    if (!fini || note.current || !liste) return;
    note.current = true;
    noterMotsAdulte(liste.map((m, i) => ({ it: m.it, su: reponses[i] !== false })));
  }, [fini, liste, reponses]);

  const mot = liste && file.length ? liste[file[0]] : null;
  const voir = () => {
    setMontre(true);
    if (mot) parler(mot.it);
  };
  const juger = (su: boolean) => {
    const [courant, ...reste] = file;
    const premiere = !(courant in reponses);
    if (premiere) setReponses({ ...reponses, [courant]: su });
    setFile(!su && premiere ? [...reste, courant] : reste);
    setMontre(false);
  };
  const sus = Object.values(reponses).filter(Boolean).length;

  return (
    <main className="flex-1 flex flex-col items-center gap-5 px-5 pt-5 pb-10 max-w-[720px] w-full mx-auto">
      <header className="w-full flex items-center gap-3">
        <BoutonRetour vers="/adulte/" />
        <div>
          <h1 className="titre text-[28px] text-encre leading-tight">Le mie parole</h1>
          <p className="text-[15px] text-[#3D5A78]">Les mots de tes leçons reviennent juste avant que tu les oublies.</p>
        </div>
      </header>
      <section data-parole className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-4 shadow-[0_6px_0_#CFE3F5]">
        {liste === null ? null : aucuneLecon ? (
          <p data-parole-vide className="text-[17px]">Fais d’abord une leçon : ses mots viendront ici.</p>
        ) : liste.length === 0 ? (
          <p data-parole-vide className="text-[17px]">Rien à revoir aujourd’hui. Reviens demain, ou fais une nouvelle leçon.</p>
        ) : mot ? (
          <>
            <p className="text-[14px] text-[#3D5A78]">Mot {Math.min(Object.keys(reponses).length + (file[0] in reponses ? 0 : 1), liste.length)} sur {liste.length}{file[0] in reponses ? " · à refaire" : ""} · leçon « {leconAdulte(mot.lecon)?.titreIt} »</p>
            <p className="text-[15px] text-[#3D5A78]">Comment dit-on en italien ?</p>
            <p data-parole-fr className="titre text-[26px] text-encre">{mot.fr}</p>
            {montre ? (
              <>
                <div className="flex items-center gap-3">
                  <BoutonSon onClick={() => parler(mot.it)} etiquette="Réécouter le mot" />
                  <BoutonLent texte={mot.it} />
                  <p data-parole-it className="titre text-[26px] text-feuille">{mot.it}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" data-parole-su="oui" onClick={() => juger(true)} className={`${bouton} bg-feuille shadow-[0_5px_0_#1C6646]`}>Je savais</button>
                  <button type="button" data-parole-su="non" onClick={() => juger(false)} className={`${bouton} bg-encre shadow-[0_5px_0_#0B2440]`}>Je ne savais pas</button>
                </div>
              </>
            ) : (
              <button type="button" data-parole-voir onClick={voir} className={`${bouton} bg-encre shadow-[0_5px_0_#0B2440]`}>Voir la réponse</button>
            )}
          </>
        ) : (
          <>
            <h2 data-parole-fin className="titre text-[26px] text-encre">Séance terminée : {sus} sur {liste.length}</h2>
            <p className="text-[17px]">{sus === liste.length ? "Tu les savais tous. Complimenti!" : `${liste.length - sus} mot${liste.length - sus > 1 ? "s" : ""} à revoir : ils reviendront demain.`}</p>
            <div className="flex flex-wrap gap-3">
              {restant > 0 && <button type="button" data-parole-encore onClick={ouvrir} className={`${bouton} bg-feuille shadow-[0_5px_0_#1C6646]`}>Encore {Math.min(restant, 15)} mots</button>}
              <Link href="/adulte/" className={`${bouton} bg-encre shadow-[0_5px_0_#0B2440]`}>Mes leçons</Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
