/**
 * compagnons.ts — Les compagnons que chaque enfant choisit (écran « Scegli il tuo amico! »).
 *
 * RÔLE : liste des animaux et des couleurs proposés, avec leur nom italien (dit et affiché), son article et son genre (pour accorder la couleur), et leur nom français.
 * Les CLÉS (`cle`) restent en anglais : elles sont enregistrées dans les progrès et servent aux dessins. NE LES TRADUIS PAS.
 * Les animaux et couleurs viennent de la demande de Mario (15/12/2026) ; les dessins sont dans
 * src/composants/Compagnon.tsx (dessins ORIGINAUX : aucun personnage de dessin animé, ADR-005).
 * Pour ajouter un animal : ajoute-le ici ET son dessin dans Compagnon.tsx (même clé).
 */
export const ANIMAUX = [
  { cle: "cat", it: "gatto", article: "il ", feminin: false, fr: "chat" },
  { cle: "dog", it: "cane", article: "il ", feminin: false, fr: "chien" },
  { cle: "rabbit", it: "coniglio", article: "il ", feminin: false, fr: "lapin" },
  { cle: "unicorn", it: "unicorno", article: "l'", feminin: false, fr: "licorne" },
  { cle: "wolf", it: "lupo", article: "il ", feminin: false, fr: "loup" },
  { cle: "fish", it: "pesce", article: "il ", feminin: false, fr: "poisson" },
  { cle: "bee", it: "ape", article: "l'", feminin: true, fr: "abeille" },
  { cle: "butterfly", it: "farfalla", article: "la ", feminin: true, fr: "papillon" },
  { cle: "turtle", it: "tartaruga", article: "la ", feminin: true, fr: "tortue" },
] as const;

export const COULEURS = [
  { cle: "pink", it: "rosa", fr: "rose", hex: "#F58FB5" },
  { cle: "purple", it: "viola", fr: "violet", hex: "#A77BE0" },
  { cle: "green", it: "verde", fr: "vert", hex: "#5CC08A" },
  { cle: "blue", it: "blu", fr: "bleu", hex: "#5BA8F0" },
  { cle: "yellow", it: "giallo", fr: "jaune", hex: "#F5C842" },
] as const;

export type CleAnimal = (typeof ANIMAUX)[number]["cle"];
export type CleCouleur = (typeof COULEURS)[number]["cle"];
export interface ChoixCompagnon {
  animal: CleAnimal;
  couleur: CleCouleur;
}

export const hexDe = (c: CleCouleur): string => COULEURS.find((x) => x.cle === c)?.hex ?? "#F58FB5";

/** La couleur en italien, accordée : seul « giallo » change au féminin (« gialla ») ; rosa, viola, blu et verde ne changent pas. */
export const couleurIt = (c: CleCouleur, feminin: boolean): string => {
  const it = COULEURS.find((x) => x.cle === c)?.it ?? "rosa";
  return feminin && it === "giallo" ? "gialla" : it;
};

/** Phrase italienne simple, dite et affichée : « Un gatto rosa! », « Una farfalla gialla! », « Un'ape verde! ». */
export function phrase(choix: ChoixCompagnon): string {
  const a = ANIMAUX.find((x) => x.cle === choix.animal)!;
  const article = !a.feminin ? "Un " : /^[aeiou]/.test(a.it) ? "Un'" : "Una ";
  return `${article}${a.it} ${couleurIt(choix.couleur, a.feminin)}!`;
}
