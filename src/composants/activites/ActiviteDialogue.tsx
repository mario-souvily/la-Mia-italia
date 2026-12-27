"use client";
/**
 * ActiviteDialogue.tsx — Niveau 3 : un dialogue entre Lily (la chatte rose) et Max (le chien), puis « À toi ».
 *
 * 1. ÉCOUTE : les répliques une par une ; la bulle montre la phrase italienne et sa traduction ; flèches pour avancer
 *    ou revenir, bouton pour réécouter, micro pour répéter et s'écouter (Enregistreur.tsx).
 * 2. À TOI : une question est posée ; l'enfant touche une réponse pour l'ÉCOUTER (il ne sait pas forcément lire),
 *    puis valide avec le bouton vert. Mauvaise réponse : elle se grise et la question est redite.
 *    Question « libre » (« Do you like chocolate? ») : toutes les réponses sont justes, c'est l'avis de l'enfant.
 * Niveau « petit » : deux réponses au choix seulement.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { Compagnon } from "@/composants/Compagnon";
import { Enregistreur } from "@/composants/Enregistreur";
import { ImageMot } from "@/composants/ImageMot";
import type { Dialogue, QuestionDialogue } from "@/contenus/dialogues";
import { morceauxConsigne, sousTitre } from "@/metier/consignes";
import { melanger } from "@/metier/jeu";
import { langueFamille } from "@/metier/langue";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { dire, direSuite, type Morceau } from "@/metier/voix";
import { pointsAvancement, type PropsActivite } from "./commun";

const AMIS = { lily: { animal: "cat", couleur: "#F58FB5", nom: "Lily" }, max: { animal: "dog", couleur: "#D9A066", nom: "Max" } } as const;

export function ActiviteDialogue({ dialogue, niveau, mode, onFin }: PropsActivite & { dialogue: Dialogue }) {
  const [phase, setPhase] = useState<"ecoute" | "atoi">("ecoute");
  const [i, setI] = useState(0);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [rates, setRates] = useState<string[]>([]);
  const [gagne, setGagne] = useState(false);
  const erreurs = useRef(0);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  const plusTard = (f: () => void, ms: number) => void minuteries.current.push(setTimeout(f, ms));
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);
  const langue = langueFamille();
  // Réponses mélangées une fois par question ; niveau « petit » : la bonne et une seule autre.
  const questions = useMemo(() => dialogue.questions.map((q) => ({ q, choix: melanger(niveau === "petit" ? q.choix.slice(0, 2) : q.choix) })), [dialogue, niveau]);
  const replique = dialogue.repliques[i];
  /** Lily a la voix principale ; Max (et les questions, posées par Max) ont la voix d'homme. */
  const parole = (qui: "lily" | "max", it: string): Morceau => (qui === "max" ? [it, "it", "m"] : [it, "it"]);
  const question: { q: QuestionDialogue; choix: QuestionDialogue["choix"] } | undefined = questions[i];

  useEffect(() => {
    const t = setTimeout(() => {
      if (phase === "ecoute") void direSuite(i === 0 ? [...morceauxConsigne("dialogue", mode), parole(replique.qui, replique.it)] : [parole(replique.qui, replique.it)]);
      else if (question) void direSuite(i === 0 ? [...morceauxConsigne("atoi", mode), parole("max", question.q.it)] : [parole("max", question.q.it)]);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on redit seulement quand la réplique ou la question change
  }, [phase, i]);

  if (phase === "ecoute") {
    const dernier = i + 1 >= dialogue.repliques.length;
    return (
      <div className="flex flex-col items-center gap-4 w-full" data-dialogue={dialogue.id} data-replique={i}>
        <div className="flex gap-1.5 w-full">{pointsAvancement(dialogue.repliques.length, i).map((c, k) => <span key={k} className={`h-3 flex-1 rounded-full ${c}`} />)}</div>
        {mode !== "it" && <p className="text-[15px] font-bold text-[#3D5A78] text-center">{sousTitre("dialogue", mode)}</p>}
        <div className="w-full flex items-end justify-between px-2">
          {(["lily", "max"] as const).map((qui) => (
            <div key={qui} className={`flex flex-col items-center transition-all ${replique.qui === qui ? "scale-110" : "opacity-50"}`}>
              <Compagnon animal={AMIS[qui].animal} couleur={AMIS[qui].couleur} taille={96} />
              <span className="titre text-[18px] text-encre">{AMIS[qui].nom}</span>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => direSuite([parole(replique.qui, replique.it)])} aria-label="Réécouter" className={`w-full bg-white rounded-[30px] shadow-[0_8px_0_#CFE3F5] px-5 py-5 flex flex-col gap-2 ${replique.qui === "lily" ? "items-start text-left rounded-tl-[6px]" : "items-end text-right rounded-tr-[6px]"}`}>
          <span className="titre text-[clamp(24px,7vw,34px)] leading-tight text-encre">{replique.it}</span>
          {mode !== "it" && <span className="text-[17px] font-bold text-[#3D5A78]">{replique[langue]}</span>}
        </button>
        <div className="flex items-center gap-3 w-full">
          <button type="button" aria-label="Réplique précédente" disabled={i === 0} onClick={() => setI(i - 1)} className="titre w-[62px] h-[62px] shrink-0 rounded-full bg-[#F08A3C] shadow-[0_7px_0_#B85F1C] text-white text-[30px] active:translate-y-1 disabled:opacity-30 disabled:shadow-none">←</button>
          <BoutonSon taille={62} onClick={() => direSuite([parole(replique.qui, replique.it)])} etiquette="Réécouter" />
          <Enregistreur modele={replique.it} taille={62} />
          <button type="button" data-suite onClick={() => { if (dernier) { setPhase("atoi"); setI(0); } else setI(i + 1); }} className="titre flex-1 h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[22px] whitespace-nowrap active:translate-y-1">
            {dernier ? "Tocca a te!" : "Avanti →"}
          </button>
        </div>
      </div>
    );
  }

  if (!question) return null;
  const { q, choix } = question;
  const bonne = q.choix[0].it;
  function valider() {
    if (!choisi || gagne) return;
    if (q.libre || choisi === bonne) {
      sonBravo();
      setGagne(true);
      plusTard(() => dire(choisi), 300);
      plusTard(() => {
        setGagne(false);
        setChoisi(null);
        setRates([]);
        if (i + 1 < questions.length) setI(i + 1);
        else onFin({ resultats: [], erreurs: erreurs.current });
      }, 1900);
    } else {
      sonEssaieEncore();
      erreurs.current += 1;
      setRates([...rates, choisi]);
      setChoisi(null);
      plusTard(() => direSuite([...morceauxConsigne("rate", mode), parole("max", q.it)]), 450);
    }
  }
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-question={i} data-bonne={bonne} data-libre={q.libre ? "1" : "0"}>
      <div className="flex gap-1.5 w-full">{pointsAvancement(questions.length, i).map((c, k) => <span key={k} className={`h-3 flex-1 rounded-full ${c}`} />)}</div>
      <h1 className="titre text-[30px] leading-none text-encre">Tocca a te!</h1>
      {mode !== "it" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre("atoi", mode)}</p>}
      <div className="w-full flex items-center gap-3">
        <Compagnon animal="dog" couleur={AMIS.max.couleur} taille={76} />
        <button type="button" onClick={() => direSuite([parole("max", q.it)])} className="flex-1 bg-white rounded-[26px] rounded-bl-[6px] shadow-[0_6px_0_#CFE3F5] px-4 py-3 flex items-center gap-3 text-left">
          {q.montre && <ImageMot it={q.montre[0]} cat={q.montre[1]} taille={72} />}
          <span className="flex flex-col">
            <span className="titre text-[clamp(20px,6vw,26px)] leading-tight text-encre">{q.it}</span>
            {mode !== "it" && <span className="text-[15px] font-bold text-[#3D5A78]">{q[langue]}</span>}
          </span>
        </button>
      </div>
      <div className="flex flex-col gap-3 w-full">
        {choix.map((c) => {
          const rate = rates.includes(c.it);
          const pris = choisi === c.it;
          return (
            <button key={c.it} type="button" data-choix={c.it} disabled={rate || gagne} onClick={() => { setChoisi(c.it); void dire(c.it); }} className={`min-h-[84px] rounded-[26px] px-4 py-2 flex items-center gap-3 text-left border-[5px] transition-all ${gagne && pris ? "bg-[#DFF5E8] border-feuille" : rate ? "bg-[#EEF1F5] border-transparent opacity-40" : pris ? "bg-[#FFF6D8] border-[#F5C842]" : "bg-white border-transparent shadow-[0_6px_0_#CFE3F5]"}`}>
              {c.image ? <ImageMot it={c.image[0]} cat={c.image[1]} taille={64} /> : <span className="text-[34px]" aria-hidden="true">🔊</span>}
              <span className="titre text-[clamp(18px,5.5vw,24px)] leading-tight text-encre">{c.it}</span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-3 w-full">
        <BoutonSon taille={64} onClick={() => direSuite([parole("max", q.it)])} etiquette="Réécouter la question" />
        <button type="button" data-valider disabled={!choisi || gagne} onClick={valider} className="titre flex-1 h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[26px] active:translate-y-1 disabled:opacity-40 disabled:shadow-none">
          OK ✓
        </button>
      </div>
    </div>
  );
}
