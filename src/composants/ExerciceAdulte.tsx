"use client";
/**
 * ExerciceAdulte.tsx — UN exercice du cours de l'adulte, quel que soit l'écran qui le montre : une leçon
 * (LeconAdulte.tsx), un bilan de niveau ou le test de départ (BilanAdulte.tsx).
 *
 * LES 7 TYPES (contenus/adulte.ts → Exercice) :
 *   choix, trou, ecoute : on touche une réponse ;        ordre : on pose les mots dans l'ordre ;
 *   ecris  : on TAPE le mot italien (ADR-050) ;           dictee : on entend, on TAPE la phrase ;
 *   parle  : on DIT la phrase, on s'enregistre, on se réécoute, et on se juge SOI-MÊME (pas de reconnaissance vocale).
 * `onFini(reussiDuPremierCoup)` est appelé quand l'adulte touche « Continuer » (ou se juge, pour « parle »).
 *
 * ORDRE DES RÉPONSES : mélangé par melanger(), un mélange FIXE calculé à partir du texte (pas Math.random) :
 *   le serveur (build) et le navigateur affichent le même ordre, et les tests sont stables.
 *   La bonne réponse est toujours choix[0] dans les données : NE COMPARE JAMAIS avec une position à l'écran.
 * EXERCICE « ordre » : la phrase est découpée aux espaces ; on compare les mots posés, joints par un espace.
 * SAISIE (ecris, dictee) : comparerSaisie() pardonne majuscules, ponctuation et ACCENTS (un clavier français les
 *   rend pénibles) ; sans les accents c'est compté juste, mais la bonne écriture est montrée. Les touches à è é ì ò ù
 *   sous le champ ajoutent la lettre. Le champ coupe la correction automatique du téléphone (elle « corrige »
 *   l'italien en français).
 * PARLER : l'enregistrement reste dans la mémoire de la page (Enregistreur.tsx, ADR-033) : rien n'est gardé ni envoyé.
 *   Sans micro (refusé, ou PC sans micro), on peut quand même dire la phrase et se juger.
 * `data-attendu`, `data-bon` : pour les robots de test (tests/robot-nouveautes.mjs). Ne les retire pas.
 */
import { useEffect, useMemo, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { Enregistreur } from "@/composants/Enregistreur";
import { comparerSaisie, phraseComplete, type Exercice } from "@/contenus/adulte";
import { dire, VITESSE_LENTE } from "@/metier/voix";

/** Les adultes écoutent à vitesse normale (les enfants : 0,65). Ne vaut que pour la voix du téléphone ; un fichier enregistré garde sa vitesse. */
const VITESSE = 0.9;
export const parler = (t: string) => void dire(t, "it", VITESSE);
/** Redit la phrase nettement plus lentement (bouton « tortue »). */
export const parlerLentement = (t: string) => void dire(t, "it", VITESSE_LENTE);

/** Mélange fixe : même texte → même ordre, partout. */
export function melanger<T>(liste: T[], graine: string): T[] {
  let h = 2166136261;
  for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = h % (i + 1);
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

export const bouton = "titre h-14 px-6 rounded-full text-white text-[20px] flex items-center justify-center active:translate-y-1 disabled:opacity-40";

/** Le bouton « tortue » : réécouter lentement. */
export function BoutonLent({ texte, taille = 44 }: { texte: string; taille?: number }) {
  return (
    <button type="button" data-lent aria-label={`Réécouter lentement : ${texte}`} onClick={() => parlerLentement(texte)} style={{ width: taille, height: taille }} className="shrink-0 rounded-full bg-white border-2 border-[#9ACFE3] text-[20px] flex items-center justify-center active:translate-y-1">
      <span aria-hidden="true">🐢</span>
    </button>
  );
}

const ACCENTS = ["à", "è", "é", "ì", "ò", "ù"];

export function UnExercice({ e, onFini }: { e: Exercice; onFini: (ok: boolean) => void }) {
  const aChoix = e.type === "choix" || e.type === "trou" || e.type === "ecoute";
  const saisie = e.type === "ecris" || e.type === "dictee";
  const cle = e.type === "trou" ? e.phrase : e.type === "choix" ? e.question : e.it;
  const choix = useMemo(() => (e.type === "ordre" ? melanger(e.it.split(" "), cle) : aChoix ? melanger(e.choix, cle) : []), [e, cle, aChoix]);
  const [reponse, setReponse] = useState<string | null>(null); // choix touché (choix, trou, ecoute)
  const [poses, setPoses] = useState<number[]>([]); // positions des mots posés (ordre)
  const [texte, setTexte] = useState(""); // ce qui est tapé (ecris, dictee)
  const [valide, setValide] = useState(false);
  const bonne = aChoix ? e.choix[0] : e.it;
  const verdict = saisie ? comparerSaisie(texte, bonne) : null;
  const juste = saisie ? verdict !== "faux" : (e.type === "ordre" ? poses.map((i) => choix[i]).join(" ") : reponse) === bonne;
  const aDire = e.type === "trou" ? phraseComplete(e) : e.type === "choix" ? null : e.it;
  const pret = e.type === "ordre" ? poses.length === choix.length : saisie ? texte.trim() !== "" : reponse !== null;

  useEffect(() => {
    if (e.type === "ecoute" || e.type === "dictee") parler(e.it); // on entend la phrase en arrivant
  }, [e]);

  const valider = () => {
    if (!pret || valide) return;
    setValide(true);
    if (aDire && e.type !== "ecoute") parler(aDire); // on entend la bonne phrase, juste ou pas
  };

  if (e.type === "parle") {
    return (
      <div data-exercice="parle" className="w-full flex flex-col gap-4">
        <p className="text-[15px] text-[#3D5A78]">Écoute, puis dis la phrase à voix haute. Touche le micro pour t’enregistrer : tu entendras le modèle, puis ta voix.</p>
        <div className="flex items-center gap-3">
          <BoutonSon onClick={() => parler(e.it)} etiquette="Écouter le modèle" />
          <BoutonLent texte={e.it} />
          <p className="flex-1"><span className="titre block text-[22px] text-encre">{e.it}</span><span className="block text-[16px] text-[#3D5A78]">{e.fr}</span></p>
        </div>
        <div className="flex items-center gap-3">
          <Enregistreur modele={e.it} taille={64} />
          <p className="text-[15px] text-[#3D5A78]">Ta voix n’est ni gardée ni envoyée. Sans micro, dis simplement la phrase.</p>
        </div>
        <p className="text-[16px] font-bold text-encre">Compare avec le modèle. C’était comment ?</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" data-parle="oui" onClick={() => onFini(true)} className={`${bouton} bg-feuille shadow-[0_5px_0_#1C6646]`}>Je l’ai bien dit</button>
          <button type="button" data-parle="non" onClick={() => onFini(false)} className={`${bouton} bg-encre shadow-[0_5px_0_#0B2440]`}>À retravailler</button>
        </div>
      </div>
    );
  }

  return (
    <div data-exercice={e.type} className="w-full flex flex-col gap-4">
      {e.type === "choix" && <p className="titre text-[22px] text-encre">{e.question}</p>}
      {e.type === "trou" && (
        <div>
          <p className="text-[15px] text-[#3D5A78]">Complète la phrase.</p>
          <p className="titre text-[24px] text-encre">{valide ? phraseComplete(e) : e.phrase}</p>
          <p className="text-[16px] text-[#3D5A78]">{e.fr}</p>
        </div>
      )}
      {e.type === "ecoute" && (
        <div className="flex items-center gap-3">
          <BoutonSon onClick={() => parler(e.it)} etiquette="Réécouter la phrase" />
          <BoutonLent texte={e.it} />
          <p className="titre text-[22px] text-encre">{valide ? e.it : "Écoute. Que veut dire cette phrase ?"}</p>
        </div>
      )}
      {e.type === "ordre" && (
        <div>
          <p className="text-[15px] text-[#3D5A78]">Traduis en remettant les mots dans l’ordre.</p>
          <p className="titre text-[22px] text-encre">{e.fr}</p>
          <div data-phrase className="min-h-[64px] mt-2 p-3 rounded-[20px] bg-[#EAF6FF] flex flex-wrap gap-2">
            {poses.map((i, rang) => (
              <button key={rang} type="button" disabled={valide} onClick={() => setPoses(poses.filter((_, r) => r !== rang))} className="h-11 px-4 rounded-full bg-white font-bold text-[18px] shadow-[0_3px_0_#CFE3F5]">{choix[i]}</button>
            ))}
          </div>
        </div>
      )}
      {e.type === "ecris" && (
        <div>
          <p className="text-[15px] text-[#3D5A78]">Écris en italien.</p>
          <p className="titre text-[24px] text-encre">{e.fr}</p>
        </div>
      )}
      {e.type === "dictee" && (
        <div className="flex items-center gap-3">
          <BoutonSon onClick={() => parler(e.it)} etiquette="Réécouter la phrase" />
          <BoutonLent texte={e.it} />
          <p className="titre text-[22px] text-encre">{valide ? e.fr : "Dictée : écris ce que tu entends."}</p>
        </div>
      )}

      {e.type === "ordre" && (
        <div className="flex flex-wrap gap-2">
          {choix.map((mot, i) => (
            <button key={i} type="button" data-mot={mot} disabled={valide || poses.includes(i)} onClick={() => setPoses([...poses, i])} className="h-11 px-4 rounded-full bg-white border-2 border-[#9ACFE3] font-bold text-[18px] disabled:opacity-25">{mot}</button>
          ))}
        </div>
      )}
      {aChoix && (
        <div className="flex flex-col gap-2">
          {choix.map((c) => {
            const etat = !valide ? (reponse === c ? "border-encre bg-[#EAF6FF]" : "border-[#CFE3F5] bg-white") : c === bonne ? "border-feuille bg-[#DFF5E8]" : reponse === c ? "border-corail bg-[#FDE8E2]" : "border-[#CFE3F5] bg-white opacity-50";
            return (
              <button key={c} type="button" data-choix={c} data-bon={c === bonne ? "oui" : undefined} disabled={valide} aria-pressed={reponse === c} onClick={() => setReponse(c)} className={`min-h-[56px] px-5 py-2 rounded-[20px] border-2 text-left text-[18px] font-bold ${etat}`}>{c}</button>
            );
          })}
        </div>
      )}
      {saisie && (
        <div className="flex flex-col gap-2">
          <input
            type="text" lang="it" data-saisie data-attendu={bonne} value={texte} readOnly={valide} aria-label="Ta réponse en italien"
            autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done"
            onChange={(ev) => setTexte(ev.target.value)} onKeyDown={(ev) => { if (ev.key === "Enter") valider(); }}
            className="w-full h-14 px-4 rounded-[18px] border-2 border-[#9ACFE3] bg-white text-[20px] font-bold text-encre"
          />
          {!valide && (
            <div className="flex flex-wrap gap-2" aria-label="Lettres accentuées">
              {ACCENTS.map((l) => <button key={l} type="button" data-accent={l} onClick={() => setTexte(texte + l)} className="w-11 h-11 rounded-full bg-white border-2 border-[#CFE3F5] text-[20px] font-bold text-encre">{l}</button>)}
            </div>
          )}
        </div>
      )}

      {valide && (
        <p role="status" data-resultat={juste ? "juste" : "faux"} className={`text-[18px] font-bold ${juste ? "text-feuille" : "text-corail"}`}>
          {!juste ? `✗ La bonne réponse : ${bonne}` : verdict === "accent" ? `✓ Giusto! Attention aux accents : ${bonne}` : saisie ? `✓ Giusto! ${bonne}` : "✓ Giusto!"}
        </p>
      )}
      {!valide ? (
        <button type="button" data-valider disabled={!pret} onClick={valider} className={`${bouton} bg-encre shadow-[0_5px_0_#0B2440]`}>Vérifier</button>
      ) : (
        <button type="button" data-continuer onClick={() => onFini(juste)} className={`${bouton} bg-feuille shadow-[0_5px_0_#1C6646]`}>Continuer</button>
      )}
    </div>
  );
}
