/**
 * bilan.ts — Le bilan de la semaine pour le parent (ADR-027) : jours joués, leçons, mots acquis, mots qui
 * bloquent, et trois petites phrases italiennes à dire à la maison avec les mots que l'enfant connaît.
 *
 * SOURCE : le journal des progrès (stockage.ts, `journal`, rempli à chaque partie depuis le 25/12/2026).
 * Avant cette date il n'y a pas de journal : le bilan le dit (« pas encore de partie cette semaine »).
 * Fonction pure : testée sans navigateur (tests/recompenses.test.ts).
 * PHRASES : un modèle par catégorie, écrit pour rester correct avec TOUS les mots de la catégorie
 * (pas d'article devant un mot qui n'en prend pas). Si tu ajoutes une catégorie, ajoute son modèle,
 * sinon le modèle général « Ditelo insieme » est utilisé.
 */
import { TOUS_LES_MOTS, type Mot } from "@/contenus/vocabulaire";
import type { Progres } from "@/donnees/stockage";

export interface Phrase {
  it: string;
  fr: string;
  /** la même explication en espagnol (langue de la famille, ADR-035) */
  es: string;
}
type Modele = (m: Mot) => Phrase;
const fr = (m: Mot) => m.fr.replace(/\s*\(.*\)/, "");
const note = (m: Mot) => `(${m.it} : ${fr(m)})`;
const es = (m: Mot) => (m.es ?? m.fr).replace(/\s*\(.*\)/, "");
const noteEs = (m: Mot) => `(${m.it}: ${es(m)})`;
/** « gatto » → « Gatto » (début de phrase). */
const maj = (t: string) => t[0].toUpperCase() + t.slice(1);
// MODÈLES ITALIENS : écrits SANS article ni accord devant le mot (« il / la / lo / l' / i / le », « -o / -a ») : l'appli ne
// connaît pas le genre des mots. N'écris jamais « il ${m.it} » : ce serait faux une fois sur deux.
const ouEst: Modele = (m) => ({ it: `Dov'è? Guarda: ${m.it}!`, fr: `Où est… ? Regarde ! ${note(m)}`, es: `¿Dónde está…? ¡Mira! ${noteEs(m)}` });
const aManger: Modele = (m) => ({ it: `Gnam, ${m.it}! Ne vuoi?`, fr: `Miam ! Tu en veux ? ${note(m)}`, es: `¡Ñam! ¿Quieres? ${noteEs(m)}` });
const MODELES: Record<string, Modele> = {
  couleurs: (m) => ({ it: `Di che colore è? È ${m.it}!`, fr: `C'est de quelle couleur ? C'est ${fr(m)} !`, es: `¿De qué color es? ¡Es ${es(m)}!` }),
  chiffres: (m) => ({ it: `Quanti sono? ${maj(m.it)}!`, fr: `Combien ? ${fr(m)} !`, es: `¿Cuántos? ¡${es(m)}!` }),
  animaux: ouEst, ferme: ouEst, sauvages: ouEst, mer: ouEst, "petites-betes": ouEst,
  fruits: aManger, legumes: aManger, aliments: aManger, gouter: aManger,
  vetements: (m) => ({ it: `Che cosa ti metti? ${maj(m.it)}!`, fr: `Qu'est-ce que tu mets ? ${note(m)}`, es: `¿Qué te pones? ${noteEs(m)}` }),
  corps: (m) => ({ it: `Fammi vedere: ${m.it}!`, fr: `Montre-moi… ${note(m)}`, es: `Enséñame… ${noteEs(m)}` }),
  famille: (m) => ({ it: `Chi è? ${maj(m.it)}!`, fr: `Qui est-ce ? ${note(m)}`, es: `¿Quién es? ${noteEs(m)}` }),
  emotions: (m) => ({ it: `Come ti senti? ${maj(m.it)}?`, fr: `Comment tu te sens ? ${note(m)}`, es: `¿Cómo te sientes? ${noteEs(m)}` }),
  verbes: (m) => ({ it: `È ora di ${m.it}!`, fr: `C'est l'heure de… ${note(m)}`, es: `Es la hora de… ${noteEs(m)}` }),
  meteo: (m) => ({ it: `Guarda fuori! Com'è il tempo? ${maj(m.it)}?`, fr: `Regarde dehors ! Quel temps fait-il ? ${note(m)}`, es: `¡Mira fuera! ¿Qué tiempo hace? ${noteEs(m)}` }),
  maison: ouEst, objets: ouEst, repas: ouEst, transports: ouEst,
};
// Repérés par leur clé d'image (ADR-042) : « Dov'è? Guarda: colazione! » sonne faux.
const SANS_OU: string[] = ["breakfast", "lunch", "dinner", "rainbow"];
const general: Modele = (m) => ({ it: `Ditelo insieme: «${m.it}»`, fr: `Dites-le ensemble : « ${fr(m)} »`, es: `Decidlo juntos: «${es(m)}»` });
export function phrasePour(m: Mot): Phrase {
  if (SANS_OU.includes(m.img ?? m.it)) return general(m);
  return (MODELES[m.cat] ?? general)(m);
}

export interface Bilan {
  /** jours joués sur les 7 derniers jours */
  jours: number;
  lecons: number;
  /** mots réussis cette semaine (du premier coup, dans un jeu) */
  acquis: Mot[];
  /** mots ratés cette semaine et pas réussis depuis */
  bloquent: Mot[];
  phrases: Phrase[];
}

const cleJour = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const motDe = (it: string) => TOUS_LES_MOTS.find((m) => m.it === it);

/** Bilan des 7 derniers jours (aujourd'hui compris). `hasard` permet des tests reproductibles. */
export function bilanSemaine(p: Progres, maintenant = new Date(), hasard: () => number = Math.random): Bilan {
  const jours: string[] = [];
  for (let i = 6; i >= 0; i--) jours.push(cleJour(new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - i)));
  let lecons = 0;
  const etat = new Map<string, boolean>(); // dernier résultat connu de chaque mot dans la semaine
  for (const j of jours) {
    const x = p.journal?.[j];
    if (!x) continue;
    lecons += x.lecons ?? 0;
    for (const m of x.ko ?? []) etat.set(m, false);
    for (const m of x.ok ?? []) etat.set(m, true);
  }
  const acquis: Mot[] = [];
  const bloquent: Mot[] = [];
  for (const [it, ok] of etat) {
    const m = motDe(it);
    if (m) (ok ? acquis : bloquent).push(m);
  }
  // Phrases : avec les mots acquis de la semaine ; à défaut, avec les mots les mieux connus depuis le début.
  const connus = acquis.length
    ? acquis
    : Object.entries(p.mots ?? {})
        .filter(([, s]) => s.ok > 0)
        .sort((a, b) => b[1].ok - a[1].ok)
        .map(([it]) => motDe(it))
        .filter((m): m is Mot => !!m)
        .slice(0, 12);
  const phrases: Phrase[] = [];
  const cats = new Set<string>();
  const melange = [...connus].sort(() => hasard() - 0.5);
  // D'abord une phrase par catégorie différente (plus varié), puis on complète.
  for (const passe of [0, 1])
    for (const m of melange) {
      if (phrases.length >= 3) break;
      const ph = phrasePour(m);
      if (phrases.some((x) => x.it === ph.it) || (passe === 0 && cats.has(m.cat))) continue;
      cats.add(m.cat);
      phrases.push(ph);
    }
  return { jours: jours.filter((j) => (p.jours ?? []).includes(j)).length, lecons, acquis, bloquent, phrases };
}
