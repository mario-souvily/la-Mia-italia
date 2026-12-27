/**
 * histoires-perso.ts — « My stories » : de courtes histoires dont l'ENFANT et son COMPAGNON sont les héros
 * (ADR-030, idée 3 retenue par Mario le 25/12/2026).
 *
 * Textes ORIGINAUX écrits pour l'appli (aucun personnage existant). Phrases très simples, au présent, avec les mots
 * des îles. Chaque page est dite en français puis en anglais (la voix de synthèse du téléphone : c'est la seule
 * qui peut dire le prénom ; les contes et chansons enregistrés restent dans contes-audio.ts).
 * MARQUEURS, remplacés à la lecture par `personnaliser` :
 *   {prenom}            le prénom de l'enfant
 *   {ami} / {Ami}       le compagnon en anglais : « the pink unicorn » / « The pink unicorn »
 *   {amiFr} / {AmiFr}   le compagnon en français : « la licorne rose » / « La licorne rose »
 * IMAGE « @ami » : le dessin du compagnon de l'enfant (LecteurSynthese, Histoires.tsx).
 * FRANÇAIS SANS GENRE : on ne sait pas si l'enfant est une fille ou un garçon (et on ne le demande pas) : écris
 *   « sourit », « a sommeil », jamais « content(e) », « fatigué(e) ». En anglais, évite « he / she / his / her ».
 * RÈGLES : pas de peur, pas de danger, pas de moquerie ; une histoire = 6 pages au plus ; la dernière page a une
 * petite phrase à répéter (`dire`). Chaque image citée doit exister dans le vocabulaire (testé).
 */
import type { Histoire, PageHistoire } from "@/contenus/histoires";
import { COULEURS, type ChoixCompagnon } from "@/metier/compagnons";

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
  histoire("moi-a-la-ferme", "🐮", "{prenom} at the farm", "{prenom} à la ferme", [
    { fr: "{prenom} et {amiFr} vont à la ferme.", it: "{prenom} and {ami} go to the farm.", images: [["@ami"], ["tractor", "transports"]] },
    { fr: "Ils voient une vache. Meuh !", it: "They see a cow. Moo!", images: [["cow", "ferme"]] },
    { fr: "Ils voient un cochon rose.", it: "They see a pink pig.", images: [["pig", "ferme"]] },
    { fr: "Ils voient un canard jaune. Coin coin !", it: "They see a yellow duck. Quack, quack!", images: [["duck", "ferme"]] },
    { fr: "Le soleil brille. {prenom} est de bonne humeur.", it: "The sun is shining. {prenom} is happy.", images: [["sun", "temps"], ["happy", "emotions"]] },
    { fr: "Au revoir la ferme ! À toi : Bye-bye !", it: "Bye-bye, farm!", images: [["@ami"], ["Bye-bye!", "politesse"]], dire: "Bye-bye!" },
  ]),
  histoire("moi-pique-nique", "🧺", "{prenom}'s picnic", "Le pique-nique de {prenom}", [
    { fr: "Aujourd'hui, {prenom} fait un pique-nique avec {amiFr}.", it: "Today, {prenom} has a picnic with {ami}.", images: [["@ami"], ["bag", "objets"]] },
    { fr: "Dans le sac, il y a une pomme rouge.", it: "In the bag, there is a red apple.", images: [["apple", "fruits"]] },
    { fr: "Il y a une banane jaune.", it: "There is a yellow banana.", images: [["banana", "fruits"]] },
    { fr: "Il y a du pain et du fromage.", it: "There is bread and cheese.", images: [["bread", "aliments"], ["cheese", "aliments"]] },
    { fr: "{AmiFr} a soif. Voici de l'eau !", it: "{Ami} is thirsty. Here is some water!", images: [["@ami"], ["water", "gouter"]] },
    { fr: "Miam, un gâteau ! À toi : Thank you !", it: "Yummy, a cake! Thank you!", images: [["cake", "gouter"]], dire: "Thank you!" },
  ]),
  histoire("moi-bonne-nuit", "🌙", "Good night, {prenom}", "Bonne nuit, {prenom}", [
    { fr: "C'est le soir. {prenom} a sommeil.", it: "It is night. {prenom} is tired.", images: [["night", "temps"], ["tired", "emotions"]] },
    { fr: "{prenom} prend un bain.", it: "{prenom} has a bath.", images: [["bath", "maison"]] },
    { fr: "C'est l'heure de se brosser les dents.", it: "It is time to brush your teeth.", images: [["toothbrush", "maison"]] },
    { fr: "Le nounours est dans le lit.", it: "The teddy bear is in the bed.", images: [["teddy bear", "objets"], ["bed", "maison"]] },
    { fr: "Dans le ciel, il y a la lune et une étoile.", it: "In the sky, there is the moon and a star.", images: [["moon", "temps"], ["star", "temps"]] },
    { fr: "{AmiFr} dit bonne nuit. À toi : Good night !", it: "{Ami} says: Good night!", images: [["@ami"], ["Good night!", "temps"]], dire: "Good night!" },
  ]),
  histoire("moi-a-la-mer", "🌊", "{prenom} at the sea", "{prenom} à la mer", [
    { fr: "{prenom} et {amiFr} sont sur un bateau.", it: "{prenom} and {ami} are on a boat.", images: [["@ami"], ["boat", "transports"]] },
    { fr: "La mer est bleue. Il fait beau.", it: "The sea is blue. It is sunny.", images: [["blue", "couleurs"], ["sunny", "meteo"]] },
    { fr: "Regarde, un dauphin ! Il saute.", it: "Look, a dolphin! It jumps.", images: [["dolphin", "mer"]] },
    { fr: "Regarde, un crabe rouge !", it: "Look, a red crab!", images: [["crab", "mer"]] },
    { fr: "Et là, une grosse baleine !", it: "And there, a big whale!", images: [["whale", "mer"]] },
    { fr: "Quelle belle journée ! À toi : Hello, dolphin !", it: "What a nice day! Hello, dolphin!", images: [["@ami"], ["dolphin", "mer"]], dire: "Hello, dolphin!" },
  ]),
  histoire("moi-arc-en-ciel", "🌈", "{prenom} and the rainbow", "{prenom} et l'arc-en-ciel", [
    { fr: "Il pleut. {prenom} reste à la maison avec {amiFr}.", it: "It is rainy. {prenom} stays at home with {ami}.", images: [["rainy", "meteo"], ["@ami"]] },
    { fr: "{prenom} regarde par la fenêtre.", it: "{prenom} looks out of the window.", images: [["window", "maison"]] },
    { fr: "Le soleil revient !", it: "The sun comes back!", images: [["sun", "temps"]] },
    { fr: "Oh ! Un arc-en-ciel !", it: "Oh! A rainbow!", images: [["rainbow", "meteo"]] },
    { fr: "Du rouge, du jaune, du vert et du bleu.", it: "Red, yellow, green and blue.", images: [["red", "couleurs"], ["yellow", "couleurs"], ["green", "couleurs"], ["blue", "couleurs"]] },
    { fr: "{prenom} sourit. À toi : I'm happy !", it: "{prenom} is happy. I'm happy!", images: [["@ami"], ["happy", "emotions"]], dire: "I'm happy!" },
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
export const amiIt = (c: ChoixCompagnon) => `the ${c.couleur} ${c.animal}`;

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
