/**
 * vocabulaire.ts — Les îles (catégories) et les leçons, tirées de contenus/vocabulaire-decouverte.json.
 *
 * RÈGLES :
 * - une île = une catégorie, dans l'ordre d'apprentissage (champ `ordre`) : saluer, couleurs, chiffres, formes,
 *   alphabet, puis le monde de l'enfant — ordre revu le 26/12/2026 à la demande de Mario (ADR-032) ;
 * - TROIS FICHIERS : niveau 1 (vocabulaire-decouverte.json), niveau 2 (niveau-2-phrases.json), îles de saison
 *   (iles-de-saison.json). Les niveaux 3 (dialogues) et 4 (lire et écrire) sont dans src/contenus/parcours.ts ;
 * - une leçon = 2 à 4 mots (4 au plus : des enfants de 4 ans retiennent mal davantage d'un coup) ; une catégorie longue est coupée en leçons de taille égale ;
 * - l'identifiant d'une leçon est « <catégorie>-<numéro> » (ex. politesse-1) : il sert dans les adresses
 *   et dans les progrès enregistrés. NE CHANGE PAS ces identifiants sans migrer les progrès.
 * - l'identifiant d'un mot est son texte italien : il sert dans les progrès (mots réussis / ratés).
 * Pour ajouter des mots : modifie le fichier JSON ; les leçons se recalculent au build.
 * PIÈGE : ajouter un mot au milieu d'une catégorie redécoupe ses leçons (les étoiles restent attachées
 * aux identifiants, donc une leçon peut sembler « faite » avec un mot nouveau). Ajoute plutôt en fin.
 */
import brut from "../../contenus/vocabulaire-decouverte.json";
import brut2 from "../../contenus/niveau-2-phrases.json";
import saisons from "../../contenus/iles-de-saison.json";

export interface Mot {
  /** le mot en italien : ce que l'enfant voit, entend et écrit */
  it: string;
  /**
   * Clé d'image STABLE (ADR-042) : l'ancien mot anglais du vocabulaire (« cat », « a red apple »). Elle sert à retrouver
   * l'image (images.ts, images-3d.ts, public/images/mots/) et à désigner un mot dans parcours.ts. NE LA TRADUIS PAS.
   * Absente (mots de la famille, contes) : la clé est le mot lui-même.
   */
  img?: string;
  fr: string;
  /** traduction espagnole (familles hispanophones, ADR-035) */
  es?: string;
  /** catégorie (île) du mot : sert à choisir l'image quand un mot existe dans deux catégories (orange) */
  cat: string;
  /** photo d'un mot de la famille (stockage.ts, MonMot) : affichée à la place de l'image du vocabulaire */
  photo?: string;
}
export interface Lecon {
  id: string;
  ile: string;
  numero: number;
  mots: Mot[];
}
export interface Ile {
  cle: string;
  titreIt: string;
  titreFr: string;
  titreEs: string;
  couleur: string;
  emoji: string;
  lecons: Lecon[];
  /** 1 = premiers mots, 2 = petites phrases (ADR-032). Les niveaux 3 et 4 sont dans parcours.ts. */
  niveau: 1 | 2;
  /** île de saison : toujours ouverte, hors du parcours ; `mois` = mois où elle est mise en avant */
  bonus?: boolean;
  mois?: number[];
}
const TITRES_IT: Record<string, [string, string, string]> = {
  politesse: ["Ciao!", "#FF9F6B", "👋"],
  politesse2: ["Le parole magiche", "#FF8A65", "✨"],
  presentation: ["Io!", "#F58FB5", "🙋"],
  couleurs: ["I colori", "#A77BE0", "🎨"],
  chiffres: ["I numeri", "#5BA8F0", "🔢"],
  animaux: ["I miei animali", "#5CC08A", "🐾"],
  ferme: ["In fattoria", "#A1887F", "🐄"],
  sauvages: ["Gli animali selvaggi", "#FFA726", "🦁"],
  mer: ["Nel mare", "#26C6DA", "🐬"],
  "petites-betes": ["Le bestioline", "#9CCC65", "🐞"],
  fruits: ["La frutta", "#F25C54", "🍓"],
  legumes: ["La verdura", "#43A047", "🥕"],
  aliments: ["Il cibo", "#F5A65B", "🍞"],
  gouter: ["La merenda", "#EC407A", "🍪"],
  repas: ["A tavola", "#8D6E63", "🍽️"],
  maison: ["La casa", "#E07A5F", "🏠"],
  objets: ["Le mie cose", "#4DB6AC", "🎒"],
  vetements: ["I vestiti", "#7E57C2", "👕"],
  transports: ["Andiamo!", "#29B6F6", "🚗"],
  corps: ["Il mio corpo", "#F28AB2", "🙌"],
  famille: ["La famiglia", "#9575CD", "👨‍👩‍👧‍👧"],
  temps: ["Giorno e notte", "#5C6BC0", "🌙"],
  meteo: ["Il tempo", "#4FC3F7", "🌈"],
  emotions: ["Le emozioni", "#FFB74D", "😀"],
  verbes: ["Muoviamoci!", "#66BB6A", "🏃"],
  // Îles ajoutées le 26/12/2026 (ADR-032)
  formes: ["Le forme", "#26A69A", "🔷"],
  alphabet: ["ABC", "#EF5350", "🔤"],
  jours: ["I giorni della settimana", "#5C6BC0", "📅"],
  ecole: ["A scuola", "#F9A825", "🏫"],
  metiers: ["I mestieri", "#00897B", "🧑‍🚒"],
  nombres: ["I numeri da 11 a 20", "#5BA8F0", "🔢"],
};

function decouper<T>(liste: T[], max = 4): T[][] {
  const n = Math.ceil(liste.length / max);
  const taille = Math.ceil(liste.length / n);
  const morceaux: T[][] = [];
  for (let i = 0; i < liste.length; i += taille) morceaux.push(liste.slice(i, i + taille));
  return morceaux;
}

type CategorieBrute = { cle: string; titre: string; titre_es?: string; titre_it?: string; couleur?: string; emoji?: string; ordre: number; mois?: number[]; mots: { it: string; img?: string; fr: string; es?: string }[] };
const iles = (categories: CategorieBrute[], niveau: 1 | 2, bonus = false): Ile[] =>
  [...categories]
    .sort((a, b) => a.ordre - b.ordre)
    .map((c) => {
      const [titreIt, couleur, emoji] = TITRES_IT[c.cle] ?? [c.titre_it ?? c.titre, c.couleur ?? "#5BA8F0", c.emoji ?? "⭐"];
      return {
        cle: c.cle,
        titreIt,
        titreFr: c.titre,
        titreEs: c.titre_es ?? c.titre,
        couleur,
        emoji,
        niveau,
        ...(bonus ? { bonus: true, mois: c.mois ?? [] } : {}),
        lecons: decouper(c.mots.map((m) => ({ it: m.it, img: m.img ?? m.it, fr: m.fr, es: m.es, cat: c.cle }))).map((mots, i) => ({ id: `${c.cle}-${i + 1}`, ile: c.cle, numero: i + 1, mots })),
      };
    });
/** Toutes les îles « de mots » : niveau 1, puis niveau 2, puis les îles de saison (bonus). */
export const ILES: Ile[] = [...iles(brut.categories as CategorieBrute[], 1), ...iles(brut2.categories as CategorieBrute[], 2), ...iles(saisons.categories as CategorieBrute[], 1, true)];
export const LECONS: Lecon[] = ILES.flatMap((i) => i.lecons);
export const leconDe = (id: string) => LECONS.find((l) => l.id === id);
export const ileDe = (cle: string) => ILES.find((i) => i.cle === cle);
export const TOUS_LES_MOTS: Mot[] = LECONS.flatMap((l) => l.mots);

/** Les mots du niveau 1 seulement (un mot, une image) : pour ce qui ne convient pas aux phrases (intrus, mot du jour). */
export const MOTS_NIVEAU_1: Mot[] = ILES.filter((i) => i.niveau === 1).flatMap((i) => i.lecons.flatMap((l) => l.mots));
// L'ordre du parcours, l'ouverture des leçons et la prochaine leçon sont dans parcours.ts (niveaux 1 à 4).
