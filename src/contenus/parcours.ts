/**
 * parcours.ts — LE PARCOURS COMPLET, du premier « Hello! » à l'écriture (ADR-032, 26/12/2026).
 *
 * QUATRE NIVEAUX, dans l'ordre où on apprend une langue : écouter et comprendre des mots, puis de petites phrases,
 * puis parler (questions et réponses), puis lire et écrire.
 *   1. « Le mie prime parole »      : un mot, une image (vocabulaire.ts, niveau 1)          — dès 3 ans
 *   2. « Le mie piccole frasi » : groupes de mots et phrases courtes (vocabulaire.ts, niveau 2)
 *   3. « Parliamo! »         : dialogues et « À toi » (dialogues.ts)
 *   4. « Leggo e scrivo »      : premiers sons, tracer les lettres, épeler, lire, construire une phrase — 6-8 ans
 * plus les îles de saison (bonus, toujours ouvertes).
 *
 * DEUX SORTES D'ÉTAPES :
 *   - « lecon »    : leçon de mots ou de phrases (page /lecon/<enfant>/<id>/, EcranLecon.tsx) ;
 *   - « activite » : dialogue ou activité de lecture-écriture (page /activite/<enfant>/<id>/, EcranActivite.tsx).
 * Les étoiles des deux sortes sont rangées au même endroit : Progres.lecons[<id>] (stockage.ts).
 * NE CHANGE PAS les identifiants (« dialogue-bonjour », « tracer-1 »…) : ils servent dans les progrès enregistrés.
 *
 * OUVERTURE (estOuverte) :
 *   - une étape déjà réussie reste toujours ouverte (important : l'ordre des îles a changé le 26/12/2026, des leçons
 *     déjà faites se retrouvent après des leçons nouvelles) ;
 *   - dans un niveau, une étape s'ouvre quand la précédente a une étoile ;
 *   - le niveau 2 s'ouvre quand la MOITIÉ du niveau 1 est faite, le niveau 3 quand la moitié du niveau 2 est faite ;
 *   - le niveau 4 (lire et écrire) s'ouvre quand l'île « ABC » est finie (il faut connaître les lettres) ;
 *   - le parent peut tout ouvrir d'un coup (réglage « toutOuvert » de l'enfant, espace parent) : utile pour un enfant
 *     de 7 ans qui connaît déjà les mots et veut écrire.
 */
import { DIALOGUES, type Dialogue } from "@/contenus/dialogues";
import { ILES, type Mot } from "@/contenus/vocabulaire";

export type SorteActivite = "dialogue" | "sons" | "tracer" | "epeler" | "lire" | "phrase";
export interface Activite {
  id: string;
  groupe: string;
  numero: number;
  sorte: SorteActivite;
  dialogue?: Dialogue;
  /** « tracer » : les caractères à tracer, dans l'ordre (majuscule puis minuscule, ou chiffres) */
  lettres?: string[];
  /** « sons », « epeler », « lire », « phrase » : les mots ou phrases du vocabulaire utilisés */
  mots?: Mot[];
}
export interface Etape {
  id: string;
  numero: number;
  type: "lecon" | "activite";
}
export interface Groupe {
  cle: string;
  titreIt: string;
  titreFr: string;
  titreEs: string;
  couleur: string;
  emoji: string;
  niveau: 1 | 2 | 3 | 4;
  bonus?: boolean;
  mois?: number[];
  etapes: Etape[];
}

export const NIVEAUX = [
  { n: 1, titreIt: "Le mie prime parole", titreFr: "Mes premiers mots", titreEs: "Mis primeras palabras", emoji: "🌱" },
  { n: 2, titreIt: "Le mie piccole frasi", titreFr: "Mes petites phrases", titreEs: "Mis frases cortas", emoji: "🧩" },
  { n: 3, titreIt: "Parliamo!", titreFr: "Je parle", titreEs: "Hablo", emoji: "💬" },
  { n: 4, titreIt: "Leggo e scrivo", titreFr: "Je lis et j'écris", titreEs: "Leo y escribo", emoji: "✏️" },
] as const;

/** Retrouve un mot du vocabulaire par sa CLÉ D'IMAGE (ancien mot anglais, ADR-042) : m("cat", "animaux") donne « gatto ». Erreur au build si le mot n'existe pas (faute de frappe). */
function m(it: string, cat: string): Mot {
  const mot = ILES.find((i) => i.cle === cat)?.lecons.flatMap((l) => l.mots).find((x) => x.img === it);
  if (!mot) throw new Error(`parcours.ts : mot inconnu « ${it} » dans « ${cat} »`);
  return mot;
}
const liste = (texte: string): Mot[] => texte.split(",").map((x) => { const [it, cat] = x.trim().split("@"); return m(it, cat); });

/* ---------- Niveau 3 : dialogues ---------- */
const GROUPES_DIALOGUES: [string, string, string, string, string, string, string[]][] = [
  ["rencontre", "Ciao, amici!", "Faire connaissance", "Conocerse", "#FF9F6B", "👋", ["bonjour", "age", "cava"]],
  ["decouvrir", "Guarda!", "Regarde !", "¡Mira!", "#5BA8F0", "🔎", ["quest", "couleur", "combien", "ou"]],
  ["moi", "Parlo di me", "Je parle de moi", "Hablo de mí", "#EC407A", "🙋", ["aimes", "sais", "meteo"]],
  ["sorties", "In giro", "Dans la vie de tous les jours", "En el día a día", "#26875C", "🛒", ["magasin", "parc", "table", "dodo"]],
];

/* ---------- Niveau 4 : lire et écrire ---------- */
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const paquets = <T,>(l: T[], n: number): T[][] => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
/**
 * Les listes ci-dessous désignent les mots par leur CLÉ D'IMAGE (ancien mot anglais, ADR-042), suivie de « @catégorie » :
 * « cat@animaux » est le mot « gatto ». Le mot italien est écrit en commentaire au bout de chaque ligne.
 * Elles ont été REFAITES pour l'italien le 27/12/2026 (celles de l'appli d'anglais étaient choisies pour l'anglais).
 */
/**
 * Premiers sons : on entend le mot, on choisit sa première lettre. Dans chaque groupe, cinq premières lettres DIFFÉRENTES.
 * À ÉVITER en italien : un mot qui commence par H (muette), par « sc », « gn », « gl » (deux lettres pour un son) ou par
 * une lettre accentuée.
 */
const SONS = [
  "sun@temps, apple@fruits, tiger@sauvages, banana@fruits, moon@temps", // sole, mela, tigre, banana, luna
  "milk@gouter, nose@corps, dog@animaux, fish@animaux, frog@petites-betes", // latte, naso, cane, pesce, rana
  "cat@animaux, goat@ferme, butterfly@petites-betes, lion@sauvages, grapes@fruits", // gatto, capra, farfalla, leone, uva
  "bed@maison, egg@aliments, juice@gouter, water@gouter, zebra@sauvages", // letto, uovo, succo, acqua, zebra
  "bear@sauvages, green@couleurs, window@maison, carrot@legumes, elephant@sauvages", // orso, verde, finestra, carota, elefante
  "train@transports, duck@ferme, horse@ferme, red@couleurs, lemon@fruits", // treno, anatra, cavallo, rosso, limone
];
/** Épeler : des mots courts, de plus en plus longs (3 lettres, puis 4, puis 5 et plus), SANS accent ni apostrophe. */
const EPELER = [
  "one@chiffres, two@chiffres, three@chiffres, six@chiffres", // uno, due, tre, sei
  "blue@couleurs, grapes@fruits, bee@petites-betes, nose@corps", // blu, uva, ape, naso
  "dog@animaux, apple@fruits, sun@temps, moon@temps", // cane, mela, sole, luna
  "house@maison, bread@aliments, frog@petites-betes, mouse@animaux", // casa, pane, rana, topo
  "bear@sauvages, wolf@sauvages, pear@fruits, rice@aliments", // orso, lupo, pera, riso
  "cat@animaux, fish@animaux, book@objets, milk@gouter", // gatto, pesce, libro, latte
  "red@couleurs, green@couleurs, train@transports, cake@gouter", // rosso, verde, treno, torta
  "bed@maison, door@maison, star@temps, horse@ferme", // letto, porta, stella, cavallo
];
const LIRE = [
  "cat@animaux, sun@temps, red@couleurs, dog@animaux, moon@temps", // gatto, sole, rosso, cane, luna
  "grapes@fruits, apple@fruits, bread@aliments, house@maison, bear@sauvages", // uva, mela, pane, casa, orso
  "fish@animaux, milk@gouter, book@objets, star@temps, frog@petites-betes", // pesce, latte, libro, stella, rana
  "horse@ferme, green@couleurs, train@transports, water@gouter, cake@gouter", // cavallo, verde, treno, acqua, torta
  "banana@fruits, rabbit@animaux, yellow@couleurs, monkey@sauvages, carrot@legumes", // banana, coniglio, giallo, scimmia, carota
  "a red apple@couleur-nom, a black cat@couleur-nom, three cats@combien, two dogs@combien", // una mela rossa, un gatto nero, tre gatti, due cani
  "I like pizza.@j-aime, I can jump.@je-peux, I see a star.@je-vois, I'm happy.@je-suis", // Mi piace la pizza. So saltare. Vedo una stella. Sono felice.
  "The cat is on the chair.@ou, The ball is in the basket.@ou, I don't like soup.@j-aime, I see the moon.@je-vois",
];
// Remettre des mots en ordre : des phrases d'AU MOINS 3 mots (« So correre. » n'en a que deux : trop facile).
const PHRASES = [
  "I like apples.@j-aime, I see a train.@je-vois, I see a bird.@je-vois, I like chocolate.@j-aime", // Mi piacciono le mele. Vedo un treno. Vedo un uccello. Mi piace il cioccolato.
  "I like ice cream.@j-aime, I see a butterfly.@je-vois, I see the moon.@je-vois, I don't like onions.@j-aime",
  "The cat is on the chair.@ou, The ball is in the basket.@ou, The mouse is under the bed.@ou, I see a rainbow.@je-vois",
];

const groupeActivites = (cle: string, sorte: SorteActivite, n: number, donnees: Partial<Activite>[]): Activite[] =>
  donnees.map((d, i) => ({ id: `${cle}-${i + 1}`, groupe: cle, numero: i + 1, sorte, ...d })).slice(0, n);

export const ACTIVITES: Activite[] = [
  ...GROUPES_DIALOGUES.flatMap(([cle, , , , , , ids]) =>
    ids.map((id, i) => {
      const dialogue = DIALOGUES.find((d) => d.id === id);
      if (!dialogue) throw new Error(`parcours.ts : dialogue inconnu « ${id} »`);
      return { id: `dialogue-${id}`, groupe: cle, numero: i + 1, sorte: "dialogue" as const, dialogue };
    }),
  ),
  ...groupeActivites("sons", "sons", 99, SONS.map((t) => ({ mots: liste(t) }))),
  ...groupeActivites("tracer", "tracer", 99, [...paquets(ALPHABET, 4).map((p) => ({ lettres: p.flatMap((l) => [l, l.toLowerCase()]) })), { lettres: "12345".split("") }, { lettres: "67890".split("") }]),
  ...groupeActivites("epeler", "epeler", 99, EPELER.map((t) => ({ mots: liste(t) }))),
  ...groupeActivites("lire", "lire", 99, LIRE.map((t) => ({ mots: liste(t) }))),
  ...groupeActivites("phrase", "phrase", 99, PHRASES.map((t) => ({ mots: liste(t) }))),
];
export const activiteDe = (id: string) => ACTIVITES.find((a) => a.id === id);

const etapesDe = (cle: string): Etape[] => ACTIVITES.filter((a) => a.groupe === cle).map((a) => ({ id: a.id, numero: a.numero, type: "activite" as const }));
const GROUPES_LECTURE: [string, string, string, string, string, string][] = [
  ["sons", "I primi suoni", "Les premiers sons", "Los primeros sonidos", "#EF5350", "👂"],
  ["tracer", "Scrivo le lettere", "J'écris les lettres", "Escribo las letras", "#7E57C2", "✍️"],
  ["epeler", "Scrivo le parole", "J'écris les mots", "Escribo las palabras", "#26A69A", "🔡"],
  ["lire", "Leggo", "Je lis", "Leo", "#F08A3C", "📖"],
  ["phrase", "Costruisco una frase", "Je construis une phrase", "Construyo una frase", "#3B82F6", "🧱"],
];

/** Tous les groupes (îles) du parcours, dans l'ordre : niveaux 1 à 4, puis les îles de saison. */
const TOUS_LES_GROUPES: Groupe[] = [
  ...ILES.filter((i) => !i.bonus).map((i) => ({ cle: i.cle, titreIt: i.titreIt, titreFr: i.titreFr, titreEs: i.titreEs, couleur: i.couleur, emoji: i.emoji, niveau: i.niveau, etapes: i.lecons.map((l) => ({ id: l.id, numero: l.numero, type: "lecon" as const })) })),
  ...GROUPES_DIALOGUES.map(([cle, titreIt, titreFr, titreEs, couleur, emoji]) => ({ cle, titreIt, titreFr, titreEs, couleur, emoji, niveau: 3 as const, etapes: etapesDe(cle) })),
  ...GROUPES_LECTURE.map(([cle, titreIt, titreFr, titreEs, couleur, emoji]) => ({ cle, titreIt, titreFr, titreEs, couleur, emoji, niveau: 4 as const, etapes: etapesDe(cle) })),
  ...ILES.filter((i) => i.bonus).map((i) => ({ cle: i.cle, titreIt: i.titreIt, titreFr: i.titreFr, titreEs: i.titreEs, couleur: i.couleur, emoji: i.emoji, niveau: 1 as const, bonus: true, mois: i.mois, etapes: i.lecons.map((l) => ({ id: l.id, numero: l.numero, type: "lecon" as const })) })),
];
export const GROUPES: Groupe[] = TOUS_LES_GROUPES.sort((a, b) => Number(!!a.bonus) - Number(!!b.bonus) || a.niveau - b.niveau);

const groupeDe = (id: string) => GROUPES.find((g) => g.etapes.some((e) => e.id === id));
const etapesDuNiveau = (n: number): Etape[] => GROUPES.filter((g) => g.niveau === n && !g.bonus).flatMap((g) => g.etapes);
type Etoiles = Record<string, number>;
const faite = (id: string, lecons: Etoiles) => (lecons[id] ?? 0) > 0;

/** Un niveau est-il ouvert ? (voir l'en-tête) */
export function niveauOuvert(n: number, lecons: Etoiles, toutOuvert = false): boolean {
  if (n <= 1 || toutOuvert) return true;
  if (etapesDuNiveau(n).some((e) => faite(e.id, lecons))) return true; // déjà commencé : on ne referme jamais
  if (n === 4) {
    const abc = GROUPES.find((g) => g.cle === "alphabet");
    return !!abc && abc.etapes.every((e) => faite(e.id, lecons));
  }
  const avant = etapesDuNiveau(n - 1);
  return avant.filter((e) => faite(e.id, lecons)).length * 2 >= avant.length;
}

export function estOuverte(id: string, lecons: Etoiles, toutOuvert = false): boolean {
  if (faite(id, lecons) || toutOuvert) return true;
  const g = groupeDe(id);
  if (!g) return false;
  if (g.bonus) return true;
  if (!niveauOuvert(g.niveau, lecons)) return false;
  const etapes = etapesDuNiveau(g.niveau);
  const i = etapes.findIndex((e) => e.id === id);
  return i <= 0 || faite(etapes[i - 1].id, lecons);
}

/** La prochaine étape à faire : la première sans étoile, dans le niveau ouvert le plus bas qui en a encore. */
export function prochaineEtape(lecons: Etoiles, toutOuvert = false): Etape | null {
  for (const { n } of NIVEAUX) {
    if (!niveauOuvert(n, lecons, toutOuvert)) continue;
    const e = etapesDuNiveau(n).find((x) => !faite(x.id, lecons));
    if (e) return e;
  }
  return null;
}

/** L'étape qui suit `id` dans son niveau (pour le bouton « leçon suivante »), ou undefined en fin de niveau ou d'île de saison. */
export function etapeSuivante(id: string): Etape | undefined {
  const g = groupeDe(id);
  if (!g) return undefined;
  const etapes = g.bonus ? g.etapes : etapesDuNiveau(g.niveau);
  return etapes[etapes.findIndex((e) => e.id === id) + 1];
}

export const lienEtape = (enfant: string, e: Etape) => `/${e.type === "lecon" ? "lecon" : "activite"}/${enfant}/${e.id}/`;
export const niveauDe = (id: string): number => groupeDe(id)?.niveau ?? 1;
export const groupeDeLEtape = groupeDe;
/** Une île de saison est « de saison » pendant ses mois (mise en avant sur la carte). */
export const estDeSaison = (g: Groupe, d = new Date()) => !!g.bonus && (g.mois ?? []).includes(d.getMonth() + 1);
