"use client";
/**
 * Adulte.tsx — Accueil de « Il mio italiano », le cours d'italien de l'ADULTE (ADR-044).
 *
 * RÔLE : montre la série de jours, la leçon du jour (la première pas encore faite, à partir du niveau de départ),
 *   les outils (révision des mots, mémo, test de départ), le rappel quotidien et la liste des leçons, avec un bilan
 *   à la fin de chaque niveau (ADR-050, ADR-051, ADR-052).
 * OÙ : /adulte/, ouvert depuis l'espace parent (derrière la barrière des parents) : aucun lien depuis l'espace enfant.
 * DONNÉES : contenus/adulte.ts (les leçons) ; stockage.ts → lireAdulte() (progrès, clé lmi.adulte).
 * RÈGLE : on peut ouvrir n'importe quelle leçon (un adulte choisit) ; l'ordre est seulement conseillé.
 * Les textes sont en français : c'est la langue de l'élève. Pas de traduction espagnole ici.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { LECONS_ADULTE, NIVEAUX_ADULTE, leconSuivante, nombreDeMotsARevoir, SEUIL_BILAN } from "@/contenus/adulte";
import { aujourdhui, ecrireRappel, lireAdulte, lireRappel, numeroJour, surChangement, type ProgresAdulte, type Rappel } from "@/donnees/stockage";
import { programmerRappel, type EtatRappel } from "@/metier/rappel";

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

/**
 * Le réglage du rappel quotidien (ADR-052). L'heure se choisit dans une liste (pas de clavier). Changer l'heure ou
 * cocher la case reprogramme tout de suite la notification ; l'état affiché vient de la réponse du téléphone.
 */
function ReglageRappel() {
  const [r, setR] = useState<Rappel | null>(null);
  const [etat, setEtat] = useState<EtatRappel | null>(null);
  useEffect(() => {
    const lire = () => setR(lireRappel());
    lire();
  }, []);
  if (!r) return null;
  const changer = async (n: Rappel) => {
    setR(n);
    const e = await programmerRappel(n);
    setEtat(e);
    // Refusé ou impossible : on ne garde pas « actif », sinon l'écran promettrait un rappel qui ne viendra pas.
    const garde = e === "ok" ? n : { ...n, actif: false };
    ecrireRappel(garde);
    if (e !== "ok") setR(garde);
  };
  return (
    <section data-adulte-rappel className="w-full bg-white rounded-[24px] p-4 flex flex-col gap-2 shadow-[0_5px_0_#CFE3F5]">
      <label className="flex items-center gap-3 text-[17px] font-bold text-encre">
        <input type="checkbox" data-rappel-actif checked={r.actif} onChange={(e) => void changer({ ...r, actif: e.target.checked })} className="w-6 h-6" />
        Me rappeler ma leçon chaque jour
      </label>
      <label className="flex items-center gap-3 text-[16px]">
        à
        <select data-rappel-heure value={`${r.heure}:${r.minute}`} onChange={(e) => { const [h, m] = e.target.value.split(":").map(Number); void changer({ ...r, heure: h, minute: m }); }} className="h-11 px-3 rounded-[14px] border-2 border-[#9ACFE3] bg-white text-[17px]">
          {Array.from({ length: 34 }, (_, i) => ({ h: 6 + Math.floor(i / 2), m: (i % 2) * 30 })).map(({ h, m }) => <option key={`${h}:${m}`} value={`${h}:${m}`}>{h} h {m ? "30" : "00"}</option>)}
        </select>
      </label>
      {etat === "indisponible" && <p data-rappel-etat="indisponible" className="text-[15px] text-[#3D5A78]">Le rappel marche seulement dans l’appli installée sur un téléphone ou une tablette.</p>}
      {etat === "refuse" && <p data-rappel-etat="refuse" className="text-[15px] text-corail">Les notifications sont refusées. Autorise-les dans les réglages du téléphone (Applications → La mia Italia → Notifications), puis coche de nouveau la case.</p>}
      {etat === "ok" && r.actif && <p data-rappel-etat="ok" className="text-[15px] text-feuille">Rappel programmé chaque jour.</p>}
    </section>
  );
}

export function Adulte() {
  const [p, setP] = useState<ProgresAdulte | null>(null); // null = pas encore lu (le stockage n'existe pas au build)
  useEffect(() => {
    const lire = () => setP(lireAdulte());
    lire();
    return surChangement(lire);
  }, []);
  const faites = p ? LECONS_ADULTE.filter((l) => p.lecons[l.id]).length : 0;
  const suivante = p ? leconSuivante(p.lecons, p.depart) : null;
  const motsDus = p ? nombreDeMotsARevoir(Object.keys(p.lecons), p.mots, numeroJour()) : 0;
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

      <nav data-adulte-outils className="w-full grid grid-cols-2 gap-3">
        <Link href="/adulte/parole/" data-adulte-parole className="bg-white rounded-[24px] p-4 shadow-[0_5px_0_#CFE3F5] active:translate-y-1">
          <span className="titre block text-[19px] text-encre">🗂️ Le mie parole</span>
          <span className="block text-[15px] text-[#3D5A78]">{motsDus > 0 ? `${motsDus} mot${motsDus > 1 ? "s" : ""} à revoir` : "Rien à revoir aujourd’hui"}</span>
        </Link>
        <Link href="/adulte/memo/" data-adulte-memo className="bg-white rounded-[24px] p-4 shadow-[0_5px_0_#CFE3F5] active:translate-y-1">
          <span className="titre block text-[19px] text-encre">📖 Mémo</span>
          <span className="block text-[15px] text-[#3D5A78]">Chercher un mot, une règle</span>
        </Link>
      </nav>
      {p && faites === 0 && (
        <Link href="/adulte/test/" data-adulte-test className="w-full bg-[#FFF4D6] rounded-[24px] p-4 text-[16px] active:translate-y-1">
          <b>Tu as déjà des bases ?</b> Fais le test de départ (5 minutes) : il te dit à quel niveau commencer.{p.depart ? ` Niveau conseillé : ${p.depart}.` : ""}
        </Link>
      )}
      <ReglageRappel />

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
            {(() => {
              const b = p?.bilans[niveau];
              return (
                <Link href={`/adulte/bilan-${niveau.toLowerCase()}/`} data-adulte-bilan={niveau} className="w-full bg-[#FFF4D6] rounded-[24px] p-4 flex items-center gap-4 shadow-[0_5px_0_#EBD9A8] active:translate-y-1">
                  <span className={`titre w-12 h-12 shrink-0 rounded-full flex items-center justify-center text-[20px] text-white ${b && b.score >= SEUIL_BILAN ? "bg-feuille" : "bg-[#F08A3C]"}`}>{b && b.score >= SEUIL_BILAN ? "✓" : "?"}</span>
                  <span className="flex-1 min-w-0">
                    <span className="titre block text-[20px] text-encre leading-tight">Bilan du niveau {niveau}</span>
                    <span className="block text-[15px] text-[#3D5A78]">20 questions pour savoir si tu peux passer à la suite{b ? ` · meilleur score : ${b.score} %` : ""}</span>
                  </span>
                </Link>
              );
            })()}
          </div>
        ))}
        <p className="text-[15px] text-[#3D5A78]">Le cours est complet : cinq niveaux, du A1 au C1, 120 leçons. Refais les leçons dont le score est bas : dix minutes par jour suffisent.</p>
      </section>
    </main>
  );
}
