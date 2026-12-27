/**
 * histoires-perso.ts — « Le mie storie » : de courtes histoires dont l'ENFANT et son COMPAGNON sont les héros
 * (ADR-030, idée 3 retenue par Mario le 25/12/2026).
 *
 * Textes ORIGINAUX écrits pour l'appli (aucun personnage existant). Phrases très simples, au présent, avec les mots
 * des îles. Chaque page est dite en français puis en italien (la voix de synthèse du téléphone : c'est la seule
 * qui peut dire le prénom ; les contes et chansons enregistrés restent dans contes-audio.ts).
 * MARQUEURS, remplacés à la lecture par `personnaliser` :
 *   {prenom}            le prénom de l'enfant
 *   {ami} / {Ami}       le compagnon en italien : « l'unicorno rosa » / « L'unicorno rosa »
 *   {amiFr} / {AmiFr}   le compagnon en français : « la licorne rose » / « La licorne rose »
 * IMAGE « @ami » : le dessin du compagnon de l'enfant (LecteurSynthese, Histoires.tsx).
 * FRANÇAIS SANS GENRE : on ne sait pas si l'enfant est une fille ou un garçon (et on ne le demande pas) : écris
 *   « sourit », « a sommeil », jamais « content(e) », « fatigué(e) ». En italien aussi : « è felice », « ha sonno », jamais « contento/a », « stanco/a ».
 * RÈGLES : pas de peur, pas de danger, pas de moquerie ; une histoire = 6 pages au plus ; la dernière page a une
 * petite phrase à répéter (`dire`). Chaque image citée doit exister dans le vocabulaire (testé).
 */
import type { Histoire, PageHistoire } from "@/contenus/histoires";
import { ANIMAUX, COULEURS, couleurIt, type ChoixCompagnon } from "@/metier/compagnons";

type Ligne = { fr: string; it: string; images: PageHistoire["images"]; dire?: string };
const histoire = (id: string, emoji: string, titreIt: string, titreFr: string, lignes: Ligne[]): Histoire => ({
  id,
  sorte: "histoire",
  perso: true,
  titreIt,
  titreFr,
  emoji,
  pages: lignes.map((l) => ({ images: l.images, morceaux: [[l.fr, "fr"], [l.it, "it"]], affiche: l.it, francais: l.fr, ...(l.dire ? { dire: l.dire } : {}) })),
});

export const HISTOIRES_PERSO: Histoire[] = [
  histoire("moi-a-la-ferme", "🐮", "{prenom} in fattoria", "{prenom} à la ferme", [
    { fr: "{prenom} et {amiFr} vont à la ferme.", it: "{prenom} e {ami} vanno in fattoria.", images: [["@ami"], ["tractor", "transports"]] },
    { fr: "Ils voient une vache. Meuh !", it: "Vedono una mucca. Muu!", images: [["cow", "ferme"]] },
    { fr: "Ils voient un cochon rose.", it: "Vedono un maiale rosa.", images: [["pig", "ferme"]] },
    { fr: "Ils voient un canard jaune. Coin coin !", it: "Vedono un'anatra gialla. Qua, qua!", images: [["duck", "ferme"]] },
    { fr: "Le soleil brille. {prenom} est de bonne humeur.", it: "Il sole splende. {prenom} è felice.", images: [["sun", "temps"], ["happy", "emotions"]] },
    { fr: "Au revoir la ferme ! À toi : Ciao ciao !", it: "Ciao ciao, fattoria!", images: [["@ami"], ["Bye-bye!", "politesse"]], dire: "Ciao ciao!" },
  ]),
  histoire("moi-pique-nique", "🧺", "Il picnic di {prenom}", "Le pique-nique de {prenom}", [
    { fr: "Aujourd'hui, {prenom} fait un pique-nique avec {amiFr}.", it: "Oggi {prenom} fa un picnic con {ami}.", images: [["@ami"], ["bag", "objets"]] },
    { fr: "Dans le sac, il y a une pomme rouge.", it: "Nello zaino c'è una mela rossa.", images: [["apple", "fruits"]] },
    { fr: "Il y a une banane jaune.", it: "C'è una banana gialla.", images: [["banana", "fruits"]] },
    { fr: "Il y a du pain et du fromage.", it: "Ci sono pane e formaggio.", images: [["bread", "aliments"], ["cheese", "aliments"]] },
    { fr: "{AmiFr} a soif. Voici de l'eau !", it: "{Ami} ha sete. Ecco l'acqua!", images: [["@ami"], ["water", "gouter"]] },
    { fr: "Miam, un gâteau ! À toi : Grazie !", it: "Gnam, una torta! Grazie!", images: [["cake", "gouter"]], dire: "Grazie!" },
  ]),
  histoire("moi-bonne-nuit", "🌙", "Buonanotte, {prenom}", "Bonne nuit, {prenom}", [
    { fr: "C'est le soir. {prenom} a sommeil.", it: "È sera. {prenom} ha sonno.", images: [["night", "temps"], ["tired", "emotions"]] },
    { fr: "{prenom} prend un bain.", it: "{prenom} fa il bagno.", images: [["bath", "maison"]] },
    { fr: "C'est l'heure de se brosser les dents.", it: "È ora di lavarsi i denti.", images: [["toothbrush", "maison"]] },
    { fr: "Le nounours est dans le lit.", it: "L'orsacchiotto è nel letto.", images: [["teddy bear", "objets"], ["bed", "maison"]] },
    { fr: "Dans le ciel, il y a la lune et une étoile.", it: "Nel cielo ci sono la luna e una stella.", images: [["moon", "temps"], ["star", "temps"]] },
    { fr: "{AmiFr} dit bonne nuit. À toi : Buonanotte !", it: "{Ami} dice: Buonanotte!", images: [["@ami"], ["Good night!", "temps"]], dire: "Buonanotte!" },
  ]),
  histoire("moi-a-la-mer", "🌊", "{prenom} al mare", "{prenom} à la mer", [
    { fr: "{prenom} et {amiFr} sont sur un bateau.", it: "{prenom} e {ami} sono su una barca.", images: [["@ami"], ["boat", "transports"]] },
    { fr: "La mer est bleue. Il fait beau.", it: "Il mare è blu. C'è il sole.", images: [["blue", "couleurs"], ["sunny", "meteo"]] },
    { fr: "Regarde, un dauphin ! Il saute.", it: "Guarda, un delfino! Salta.", images: [["dolphin", "mer"]] },
    { fr: "Regarde, un crabe rouge !", it: "Guarda, un granchio rosso!", images: [["crab", "mer"]] },
    { fr: "Et là, une grosse baleine !", it: "E lì, una grande balena!", images: [["whale", "mer"]] },
    { fr: "Quelle belle journée ! À toi : Ciao, delfino !", it: "Che bella giornata! Ciao, delfino!", images: [["@ami"], ["dolphin", "mer"]], dire: "Ciao, delfino!" },
  ]),
  histoire("moi-arc-en-ciel", "🌈", "{prenom} e l'arcobaleno", "{prenom} et l'arc-en-ciel", [
    { fr: "Il pleut. {prenom} reste à la maison avec {amiFr}.", it: "Piove. {prenom} resta a casa con {ami}.", images: [["rainy", "meteo"], ["@ami"]] },
    { fr: "{prenom} regarde par la fenêtre.", it: "{prenom} guarda dalla finestra.", images: [["window", "maison"]] },
    { fr: "Le soleil revient !", it: "Torna il sole!", images: [["sun", "temps"]] },
    { fr: "Oh ! Un arc-en-ciel !", it: "Oh! Un arcobaleno!", images: [["rainbow", "meteo"]] },
    { fr: "Du rouge, du jaune, du vert et du bleu.", it: "Rosso, giallo, verde e blu.", images: [["red", "couleurs"], ["yellow", "couleurs"], ["green", "couleurs"], ["blue", "couleurs"]] },
    { fr: "{prenom} sourit. À toi : Sono felice !", it: "{prenom} è felice. Sono felice!", images: [["@ami"], ["happy", "emotions"]], dire: "Sono felice!" },
  ]),
];

/** Le compagnon en français, avec son article et la couleur accordée : « la licorne rose », « l'abeille verte ». */
const ANIMAL_FR: Record<ChoixCompagnon["animal"], [string, string, boolean]> = {
  // [article, nom, féminin]
  cat: ["le ", "chat", false], dog: ["le ", "chien", false], rabbit: ["le ", "lapin", false], unicorn: ["la ", "licorne", true], wolf: ["le ", "loup", false],
  fish: ["le ", "poisson", false], bee: ["l'", "abeille", true], butterfly: ["le ", "papillon", false], turtle: ["la ", "tortue", true],
};
const COULEUR_FEMININ: Record<string, string> = { rose: "rose", violet: "violette", vert: "verte", bleu: "bleue", jaune: "jaune" };
export function amiFr(c: ChoixCompagnon): string {
  const [article, nom, feminin] = ANIMAL_FR[c.animal];
  const couleur = COULEURS.find((x) => x.cle === c.couleur)?.fr ?? "rose";
  return `${article}${nom} ${feminin ? (COULEUR_FEMININ[couleur] ?? couleur) : couleur}`;
}
/**
 * Le compagnon en italien, avec son article et la couleur accordée : « il gatto rosa », « l'ape gialla », « la tartaruga blu ».
 * PIÈGE : n'écris JAMAIS une préposition qui se colle à l'article devant {ami} (« di », « a », « da », « in », « su » :
 * « del gatto », « sulla tartaruga »…) : le marqueur ne sait pas la contracter. « con » et « e » sont sûrs.
 */
export const amiIt = (c: ChoixCompagnon) => {
  const a = ANIMAUX.find((x) => x.cle === c.animal)!;
  return `${a.article}${a.it} ${couleurIt(c.couleur, a.feminin)}`;
};

const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Remplace les marqueurs d'un texte. */
export function remplir(texte: string, prenom: string, c: ChoixCompagnon): string {
  return texte
    .replaceAll("{prenom}", prenom)
    .replaceAll("{AmiFr}", maj(amiFr(c)))
    .replaceAll("{amiFr}", amiFr(c))
    .replaceAll("{Ami}", maj(amiIt(c)))
    .replaceAll("{ami}", amiIt(c));
}
/** L'histoire prête à lire pour cet enfant (les histoires sans marqueur ressortent inchangées). */
export function personnaliser(h: Histoire, prenom: string, c: ChoixCompagnon): Histoire {
  const r = (t: string) => remplir(t, prenom, c);
  return {
    ...h,
    titreIt: r(h.titreIt),
    titreFr: r(h.titreFr),
    pages: h.pages.map((p) => ({ ...p, affiche: r(p.affiche), morceaux: p.morceaux.map(([t, l]) => [r(t), l]), ...(p.francais ? { francais: r(p.francais) } : {}) })),
  };
}
