/**
 * consignes.ts — Ce que l'appli dit pour guider l'enfant (consignes), en français puis peu à peu en italien.
 *
 * PRINCIPE (validé par Mario le 15/12/2026) : les MOTS à apprendre restent en italien (avec l'image et la
 * traduction française dite) ; les CONSIGNES (« touche le bon dessin »…) sont d'abord dites en français pour
 * que l'enfant comprenne ce qu'on attend d'elle, puis passent progressivement à l'italien :
 *   - « fr »       : moins de 3 îles terminées → consigne en français seulement ;
 *   - « bilingue » : de 3 à 7 îles terminées   → français puis italien (elle apprend la petite phrase) ;
 *   - « it »       : 8 îles terminées ou plus  → italien seulement.
 * Une île est « terminée » quand toutes ses leçons ont au moins une étoile.
 * À l'écran : le titre reste en italien ; une ligne en français s'affiche dessous tant que le mode n'est pas « it ».
 * LANGUE DE LA FAMILLE (ADR-035) : chaque consigne existe en français (`fr`) et en espagnol (`es`) ; le mode « fr »
 * signifie « dans la langue de la famille ». `it` est la petite phrase italienne (enregistrée, scripts/voix).
 * Pour ajouter une consigne : ajoute-la dans CONSIGNES (fr, it, es), puis utilise morceauxConsigne / sousTitre.
 */
import { ILES } from "@/contenus/vocabulaire";
import type { Progres } from "@/donnees/stockage";
import { langueFamille } from "@/metier/langue";
import type { Langue } from "@/metier/voix";

export type ModeConsigne = "fr" | "bilingue" | "it";

export const SEUIL_BILINGUE = 3;
export const SEUIL_ITALIEN = 8;

export function ilesTerminees(p: Progres | null): number {
  if (!p) return 0;
  return ILES.filter((i) => i.lecons.every((l) => (p.lecons[l.id] ?? 0) > 0)).length;
}

export function modeConsigne(p: Progres | null): ModeConsigne {
  const n = ilesTerminees(p);
  return n >= SEUIL_ITALIEN ? "it" : n >= SEUIL_BILINGUE ? "bilingue" : "fr";
}

export const CONSIGNES = {
  quiJoue: { fr: "Qui joue ? Touche ton image.", it: "Chi gioca?", es: "¿Quién juega? Toca tu dibujo." },
  meteo: { fr: "Quel temps fait-il aujourd'hui ? Touche le bon dessin.", it: "Che tempo fa?", es: "¿Qué tiempo hace hoy? Toca el dibujo correcto." },
  carte: { fr: "Choisis une leçon. Touche le bouton qui saute.", it: "Dove andiamo?", es: "Elige una lección. Toca el botón que salta." },
  ami: { fr: "Choisis ton ami, puis sa couleur.", it: "Scegli il tuo amico!", es: "Elige a tu amigo y luego su color." },
  decouverte: { fr: "Écoute bien et répète le mot.", it: "Ascolta e ripeti!", es: "Escucha bien y repite la palabra." },
  suivant: { fr: "Touche la flèche verte pour le mot suivant.", it: "Avanti!", es: "Toca la flecha verde para la palabra siguiente." },
  jeu: { fr: "Écoute le mot, et touche le bon dessin.", it: "Ascolta e trova il disegno giusto.", es: "Escucha la palabra y toca el dibujo correcto." },
  rate: { fr: "Essaie encore !", it: "Riprova!", es: "¡Inténtalo otra vez!" },
  bravo: { fr: "Bravo !", it: "Ottimo lavoro!", es: "¡Muy bien!" },
  revision: { fr: "On révise les mots que tu connais.", it: "Giochiamo ancora!", es: "Repasamos las palabras que ya sabes." },
  geste: { fr: "Fais le geste en disant le mot !", it: "Fai il gesto e dillo!", es: "¡Haz el gesto mientras dices la palabra!" },
  // Mini-jeux, maison, album (ADR-027)
  jeux: { fr: "Choisis un jeu !", it: "Facciamo un gioco!", es: "¡Elige un juego!" },
  vraifaux: { fr: "Regarde le dessin et écoute le mot. Si c'est le bon mot, touche le pouce vert. Sinon, touche le pouce rouge.", it: "Guarda e ascolta. Sì o no?", es: "Mira el dibujo y escucha la palabra. Si es la palabra correcta, toca el pulgar verde. Si no, toca el pulgar rojo." },
  memory: { fr: "Retourne deux cartes pour trouver les deux mêmes dessins.", it: "Trova le coppie!", es: "Da la vuelta a dos cartas para encontrar los dos dibujos iguales." },
  glisser: { fr: "Touche un mot pour l'écouter, puis glisse-le sur le bon dessin.", it: "Trascina la parola sul disegno giusto.", es: "Toca una palabra para escucharla y arrástrala al dibujo correcto." },
  intrus: { fr: "Trois dessins vont ensemble. Touche celui qui ne va pas avec les autres.", it: "Qual è l'intruso?", es: "Tres dibujos van juntos. Toca el que no va con los demás." },
  maison: { fr: "Voici la maison de ton ami. Avec tes étoiles, offre-lui des cadeaux !", it: "Benvenuto a casa!", es: "Esta es la casa de tu amigo. ¡Con tus estrellas, hazle regalos!" },
  album: { fr: "Voici tes autocollants. Touche un dessin pour écouter le mot.", it: "Le tue figurine!", es: "Estos son tus cromos. Toca un dibujo para escuchar la palabra." },
  mesMots: { fr: "Voici les mots de ta famille. Écoute et répète.", it: "Le parole della mia famiglia!", es: "Estas son las palabras de tu familia. Escucha y repite." },
  duo: { fr: "On joue à deux, chacun son tour. Écoute le mot, et touche le bon dessin.", it: "Giochiamo insieme!", es: "Jugamos de dos en dos, por turnos. Escucha la palabra y toca el dibujo correcto." },
  pause: { fr: "Tu as bien travaillé ! C'est assez pour aujourd'hui. À demain !", it: "Ben fatto! Per oggi basta. A domani!", es: "¡Has trabajado muy bien! Ya es suficiente por hoy. ¡Hasta mañana!" },
  // Niveaux 3 et 4, micro, nouveaux jeux (ADR-033, ADR-034)
  dialogue: { fr: "Écoute bien Lily et Max. Touche la flèche verte pour la suite.", it: "Ascolta Lily e Max.", es: "Escucha bien a Lily y a Max. Toca la flecha verde para seguir." },
  atoi: { fr: "À toi ! Écoute la question. Touche une réponse pour l'écouter, puis le bouton vert.", it: "Tocca a te!", es: "¡Te toca! Escucha la pregunta. Toca una respuesta para escucharla y luego el botón verde." },
  sons: { fr: "Écoute le mot. Par quelle lettre commence-t-il ? Touche la bonne lettre.", it: "Qual è la prima lettera?", es: "Escucha la palabra. ¿Por qué letra empieza? Toca la letra correcta." },
  tracer: { fr: "Suis la lettre avec ton doigt.", it: "Traccia la lettera.", es: "Sigue la letra con el dedo." },
  epeler: { fr: "Écoute le mot, puis touche les lettres dans l'ordre pour l'écrire.", it: "Scrivi la parola.", es: "Escucha la palabra y toca las letras en orden para escribirla." },
  lire: { fr: "Lis le mot, et touche le bon dessin.", it: "Leggi e trova.", es: "Lee la palabra y toca el dibujo correcto." },
  phrase: { fr: "Écoute la phrase, puis touche les mots dans l'ordre.", it: "Componi la frase.", es: "Escucha la frase y toca las palabras en orden." },
  micro: { fr: "Touche le micro, répète le mot, puis écoute-toi.", it: "Dillo e ascoltati!", es: "Toca el micro, repite la palabra y escúchate." },
  simon: { fr: "Écoute bien et fais ce que dit Simon. Puis touche le bouton vert.", it: "Simone dice!", es: "Escucha bien y haz lo que dice Simón. Luego toca el botón verde." },
  simonPiege: { fr: "Attention ! Si tu n'entends pas « Simone dice », ne bouge pas, et touche le bouton rouge.", it: "Ascolta bene!", es: "¡Cuidado! Si no oyes «Simone dice», no te muevas y toca el botón rojo." },
  bingo: { fr: "Écoute le mot, et touche-le sur ta grille. Trois dessins en ligne, et c'est gagné !", it: "Giochiamo a tombola!", es: "Escucha la palabra y tócala en tu cartón. ¡Tres dibujos en línea y ganas!" },
  puzzle: { fr: "Touche deux morceaux pour les échanger, et refais le dessin.", it: "Ricomponi il disegno!", es: "Toca dos piezas para cambiarlas y rehaz el dibujo." },
  coloriage: { fr: "Écoute, choisis la bonne couleur, et touche le dessin pour le colorier.", it: "Coloriamo!", es: "Escucha, elige el color correcto y toca el dibujo para colorearlo." },
  choixColoriage: { fr: "Choisis un dessin à colorier.", it: "Scegli un disegno!", es: "Elige un dibujo para colorear." },
  karaoke: { fr: "Chante avec la musique ! Les paroles s'allument.", it: "Canta con noi!", es: "¡Canta con la música! La letra se ilumina." },
} as const;
export type CleConsigne = keyof typeof CONSIGNES;

/** Morceaux à dire (voix.ts, direSuite) pour une consigne, selon le mode. */
export function morceauxConsigne(cle: CleConsigne, mode: ModeConsigne): [string, Langue][] {
  const c = CONSIGNES[cle];
  const langue = langueFamille(); // français ou espagnol (langue.ts) : la langue « maternelle » des consignes
  if (mode === "fr") return [[c[langue], langue]];
  if (mode === "bilingue") return [[c[langue], langue], [c.it, "it"]];
  return [[c.it, "it"]];
}

/** Ligne dans la langue de la famille à afficher sous un titre italien (rien en mode « it »). */
/** PIÈGE : dans un écran affiché dès l'ouverture de la page, passe `langue` (useLangue) : sinon le premier rendu
 *  (français, fait à l'export) et celui du navigateur (espagnol) diffèrent et React signale une erreur. */
export const sousTitre = (cle: CleConsigne, mode: ModeConsigne, langue: "fr" | "es" = langueFamille()) => (mode === "it" ? null : CONSIGNES[cle][langue]);
