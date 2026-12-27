/**
 * jeux-plus.ts — Contenus des jeux ajoutés le 26/12/2026 (ADR-034) : « Simone dice » (Simon says) et le coloriage.
 * (Le bingo et le puzzle n'ont pas de contenu propre : ils utilisent les mots appris.)
 *
 * SIMONE DICE : des ordres simples à MIMER. La voix dit « Simone dice: salta! » → l'enfant le fait, puis touche le
 * bouton vert. Pour les grands, la voix dit parfois l'ordre SANS « Simone dice » : il ne faut pas bouger (bouton rouge).
 * COLORIAGE : 16 dessins simples faits de zones, au choix de l'enfant ; la voix dit « Colora il sole di giallo. » ; l'enfant choisit la
 * couleur puis touche la zone. Dessins originaux, tracés à la main (formes simples), dans un carré de 300.
 * VOIX : toutes les phrases italiennes d'ici sont enregistrées (scripts/voix) ; refais les voix après un changement.
 */
export interface Ordre {
  it: string;
  fr: string;
  es: string;
  emoji: string;
}
const o = (t: string): Ordre => {
  const [it, fr, es, emoji] = t.split("|");
  return { it, fr, es, emoji };
};
export const ORDRES: Ordre[] = [
  "Salta!|Saute !|¡Salta!|🤸", "Batti le mani!|Tape dans tes mains !|¡Da palmas!|👏", "Toccati il naso!|Touche ton nez !|¡Tócate la nariz!|👃",
  "Toccati la testa!|Touche ta tête !|¡Tócate la cabeza!|🙂", "Toccati le orecchie!|Touche tes oreilles !|¡Tócate las orejas!|👂", "Fai un giro!|Tourne sur toi-même !|¡Da una vuelta!|🔄",
  "Siediti!|Assieds-toi !|¡Siéntate!|🪑", "Alzati!|Lève-toi !|¡Levántate!|🧍", "Batti i piedi!|Tape des pieds !|¡Da pisotones!|🦶",
  "Saluta con la mano!|Fais coucou de la main !|¡Saluda con la mano!|👋", "Chiudi gli occhi!|Ferme les yeux !|¡Cierra los ojos!|😌", "Apri la bocca!|Ouvre la bouche !|¡Abre la boca!|😮",
  "Mani in alto!|Les mains en l'air !|¡Manos arriba!|🙌", "Corri sul posto!|Cours sur place !|¡Corre en el sitio!|🏃", "Toccati i piedi!|Touche tes pieds !|¡Tócate los pies!|🦶", "Canta una canzone!|Chante une chanson !|¡Canta una canción!|🎤",
].map(o);
/** Ce que dit la voix quand Simon parle : « Simone dice: salta! ». */
export const simonDit = (ordre: Ordre) => `Simone dice: ${ordre.it[0].toLowerCase()}${ordre.it.slice(1)}`;

export interface Zone {
  id: string;
  /** nom italien AVEC son article : « il sole », « l'erba », « gli occhi » (la consigne dit « Colora il sole di giallo. ») */
  it: string;
  fr: string;
  es: string;
  /** couleur demandée : CLÉ anglaise de la couleur (« yellow »), voir COULEURS_IT */
  couleur: string;
  /** dessin SVG de la zone (chemins et formes), dans un carré de 300 */
  formes: string[];
}
/** Élément dessiné mais pas à colorier (yeux, corps du bonhomme de neige…) : tracé juste après la zone `apres`. */
export interface Decor {
  apres: string;
  couleur: string;
  formes: string[];
}
export interface Coloriage {
  id: string;
  titreIt: string;
  titreFr: string;
  emoji: string;
  zones: Zone[];
  decor?: Decor[];
}
const SOMBRE = "#123A63";
const z = (id: string, noms: string, couleur: string, formes: string[]): Zone => {
  const [it, fr, es] = noms.split("|");
  return { id, it, fr, es, couleur, formes };
};
const C = (cx: number, cy: number, r: number) => `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0z`;
const E = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx},${cy}a${rx},${ry} 0 1,0 ${2 * rx},0a${rx},${ry} 0 1,0 ${-2 * rx},0z`;
const R = (x: number, y: number, w: number, h: number) => `M${x},${y}h${w}v${h}h${-w}z`;

/** L'ordre des zones est l'ordre de dessin (les premières sont derrière) ET l'ordre des consignes. */
export const COLORIAGES: Coloriage[] = [
  { id: "maison", titreIt: "La mia casa", titreFr: "Ma maison", emoji: "🏠", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 215)]),
    z("herbe", "l'erba|l'herbe|la hierba", "green", [R(0, 215, 300, 85)]),
    z("soleil", "il sole|le soleil|el sol", "yellow", [C(248, 52, 30)]),
    z("maison", "la casa|la maison|la casa", "orange", [R(70, 120, 150, 120)]),
    z("toit", "il tetto|le toit|el tejado", "red", ["M55,122L145,48L235,122z"]),
    z("porte", "la porta|la porte|la puerta", "brown", [R(125, 175, 40, 65)]),
  ] },
  { id: "poisson", titreIt: "Il pesce", titreFr: "Le poisson", emoji: "🐟", zones: [
    z("mer", "il mare|la mer|el mar", "blue", [R(0, 0, 300, 300)]),
    z("sable", "la sabbia|le sable|la arena", "yellow", ["M0,250Q75,225 150,250T300,245V300H0z"]),
    z("plante", "la pianta|la plante|la planta", "green", ["M40,255Q20,200 45,150Q50,205 62,255z", "M62,255Q70,190 95,170Q85,215 82,255z"]),
    z("poisson", "il pesce|le poisson|el pez", "orange", [E(150, 130, 70, 42), "M215,130L270,92V168z"]),
    z("etoile", "la stella|l'étoile|la estrella", "pink", ["M235,225l9,19 21,3 -15,15 4,21 -19,-10 -19,10 4,-21 -15,-15 21,-3z"]),
  ] },
  { id: "fleur", titreIt: "Il fiore", titreFr: "La fleur", emoji: "🌷", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 300)]),
    z("pot", "il vaso|le pot|la maceta", "brown", ["M105,235h90l-12,60h-66z"]),
    z("tige", "le foglie|les feuilles|las hojas", "green", [R(145, 140, 10, 96), "M150,205Q110,200 100,170Q140,172 150,205z", "M150,190Q190,185 200,155Q160,157 150,190z"]),
    z("fleur", "il fiore|la fleur|la flor", "pink", [C(150, 62, 26), C(112, 90, 26), C(188, 90, 26), C(126, 132, 26), C(174, 132, 26)]),
    z("coeur", "il centro|le cœur de la fleur|el centro", "yellow", [C(150, 100, 24)]),
  ] },
  { id: "voiture", titreIt: "La macchina", titreFr: "La voiture", emoji: "🚗", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 220)]),
    z("route", "la strada|la route|la carretera", "grey", [R(0, 220, 300, 80)]),
    z("soleil", "il sole|le soleil|el sol", "orange", [C(52, 50, 28)]),
    z("voiture", "la macchina|la voiture|el coche", "red", ["M40,215V170Q40,160 52,158L88,150L112,112Q117,104 127,104H190Q200,104 206,112L232,152L250,158Q262,160 262,172V215z"]),
    z("fenetres", "le finestre|les fenêtres|las ventanas", "yellow", ["M122,120H152V150H104z", "M162,120H188L208,150H162z"]),
    z("roues", "le ruote|les roues|las ruedas", "black", [C(95, 218, 24), C(210, 218, 24)]),
  ] },
  { id: "papillon", titreIt: "La farfalla", titreFr: "Le papillon", emoji: "🦋", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 230)]),
    z("herbe", "l'erba|l'herbe|la hierba", "green", [R(0, 230, 300, 70)]),
    z("ailes", "le ali|les ailes|las alas", "purple", [E(105, 95, 48, 40), E(195, 95, 48, 40), E(115, 160, 36, 30), E(185, 160, 36, 30)]),
    z("corps", "il corpo|le corps|el cuerpo", "black", [E(150, 125, 11, 58)]),
    z("fleur", "il fiore|la fleur|la flor", "red", [C(50, 236, 20), C(250, 240, 20)]),
  ] },
  { id: "arbre", titreIt: "Il melo", titreFr: "Le pommier", emoji: "🌳", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 235)]),
    z("herbe", "l'erba|l'herbe|la hierba", "green", [R(0, 235, 300, 65)]),
    z("tronc", "il tronco|le tronc|el tronco", "brown", [R(132, 150, 36, 105)]),
    z("arbre", "l'albero|l'arbre|el árbol", "green", [C(150, 95, 62), C(98, 120, 44), C(202, 120, 44)]),
    z("pommes", "le mele|les pommes|las manzanas", "red", [C(120, 80, 13), C(175, 105, 13), C(100, 130, 13), C(200, 135, 13)]),
    z("oiseau", "l'uccello|l'oiseau|el pájaro", "yellow", [E(245, 60, 22, 15), "M262,56l16,4 -16,6z"]),
  ] },
  // Dix dessins ajoutés le 27/12/2026 (demande de Mario : « il faudrait compléter encore »).
  { id: "bateau", titreIt: "La barca", titreFr: "Le bateau", emoji: "⛵", zones: [
    z("nuage", "la nuvola|le nuage|la nube", "grey", [E(72, 48, 40, 18)]),
    z("mer", "il mare|la mer|el mar", "blue", ["M0,205Q37,190 75,205T150,205T225,205T300,205V300H0z"]),
    z("bateau", "la barca|le bateau|el barco", "red", ["M60,170H240L215,222H85z"]),
    z("grande", "la vela grande|la grande voile|la vela grande", "yellow", ["M152,50V160H228z"]),
    z("petite", "la vela piccola|la petite voile|la vela pequeña", "orange", ["M142,74V160H82z"]),
  ], decor: [{ apres: "bateau", couleur: SOMBRE, formes: [R(145, 44, 4, 128)] }] },
  { id: "chat", titreIt: "Il gatto", titreFr: "Le chat", emoji: "🐱", zones: [
    z("tapis", "il tappeto|le tapis|la alfombra", "purple", [E(150, 262, 132, 26)]),
    z("chat", "il gatto|le chat|el gato", "orange", ["M205,235Q262,240 250,185Q246,176 240,186Q246,226 200,220z", E(150, 205, 62, 58), "M108,92L112,50L142,76z", "M192,92L188,50L158,76z", C(150, 112, 48)]),
    z("nez", "il naso|le nez|la nariz", "pink", ["M142,118h16l-8,10z"]),
    z("balle", "la palla|la balle|la pelota", "red", [C(50, 240, 22)]),
  ], decor: [{ apres: "chat", couleur: SOMBRE, formes: [C(132, 104, 5), C(168, 104, 5)] }] },
  { id: "fusee", titreIt: "Il razzo", titreFr: "La fusée", emoji: "🚀", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "black", [R(0, 0, 300, 300)]),
    z("lune", "la luna|la lune|la luna", "grey", [C(246, 58, 30)]),
    z("feu", "il fuoco|le feu|el fuego", "yellow", ["M120,214Q150,292 180,214z"]),
    z("ailes", "le ali|les ailes|las alas", "orange", ["M106,160L64,226H106z", "M194,160L236,226H194z"]),
    z("fusee", "il razzo|la fusée|el cohete", "red", ["M150,30Q195,80 195,150V216H105V150Q105,80 150,30z"]),
    z("hublot", "l'oblò|le hublot|la ventana", "blue", [C(150, 122, 22)]),
  ], decor: [{ apres: "ciel", couleur: "#FFFFFF", formes: [C(40, 50, 4), C(86, 120, 3), C(36, 200, 4), C(262, 170, 3), C(230, 262, 4), C(70, 270, 3)] }] },
  { id: "glace", titreIt: "Il gelato", titreFr: "La glace", emoji: "🍦", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 300)]),
    z("cornet", "il cono|le cornet|el cucurucho", "brown", ["M105,150H195L150,282z"]),
    z("glace", "il gelato|la glace|el helado", "pink", [C(150, 115, 54)]),
    z("cerise", "la ciliegia|la cerise|la cereza", "red", [C(150, 52, 16)]),
  ] },
  { id: "ballons", titreIt: "I palloncini", titreFr: "Les ballons", emoji: "🎈", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 240)]),
    z("herbe", "l'erba|l'herbe|la hierba", "green", [R(0, 240, 300, 60)]),
    z("nuage", "la nuvola|le nuage|la nube", "grey", [E(66, 48, 40, 18)]),
    z("grand", "il palloncino grande|le grand ballon|el globo grande", "red", [E(120, 110, 48, 58), "M112,166h16l-8,12z"]),
    z("petit", "il palloncino piccolo|le petit ballon|el globo pequeño", "yellow", [E(215, 135, 32, 40), "M209,173h12l-6,10z"]),
  ], decor: [{ apres: "herbe", couleur: SOMBRE, formes: [R(119, 176, 2, 76), R(214, 182, 2, 70)] }] },
  { id: "bonhomme", titreIt: "Il pupazzo di neve", titreFr: "Le bonhomme de neige", emoji: "⛄", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 300)]),
    z("chapeau", "il cappello|le chapeau|el sombrero", "black", [R(118, 38, 64, 42), R(100, 78, 100, 10)]),
    z("echarpe", "la sciarpa|l'écharpe|la bufanda", "red", ["M112,140H188V158H112z", "M168,158h18v42h-18z"]),
    z("nez", "il naso|le nez|la nariz", "orange", ["M150,110L192,119L150,126z"]),
    z("boutons", "i bottoni|les boutons|los botones", "brown", [C(150, 190, 7), C(150, 214, 7), C(150, 238, 7)]),
  ], decor: [{ apres: "ciel", couleur: "#FFFFFF", formes: ["M0,252Q150,226 300,252V300H0z", C(150, 208, 60), C(150, 114, 40)] }, { apres: "nez", couleur: SOMBRE, formes: [C(136, 102, 4.5), C(164, 102, 4.5)] }] },
  { id: "train", titreIt: "Il treno", titreFr: "Le train", emoji: "🚂", zones: [
    z("ciel", "il cielo|le ciel|el cielo", "blue", [R(0, 0, 300, 236)]),
    z("rails", "i binari|les rails|las vías", "brown", [R(0, 236, 300, 16)]),
    z("fumee", "il fumo|la fumée|el humo", "grey", [C(238, 62, 18), C(260, 38, 13)]),
    z("wagon", "il vagone|le wagon|el vagón", "green", [R(20, 140, 100, 80)]),
    z("train", "il treno|le train|el tren", "red", [R(140, 150, 140, 70), R(140, 98, 62, 54), R(232, 104, 26, 48)]),
    z("roues", "le ruote|les roues|las ruedas", "black", [C(48, 226, 17), C(94, 226, 17), C(170, 226, 17), C(248, 226, 17)]),
  ], decor: [{ apres: "train", couleur: "#FFFFFF", formes: [R(152, 110, 38, 28)] }] },
  { id: "robot", titreIt: "Il robot", titreFr: "Le robot", emoji: "🤖", zones: [
    z("bras", "le braccia|les bras|los brazos", "red", [R(66, 128, 34, 72), R(200, 128, 34, 72)]),
    z("jambes", "le gambe|les jambes|las piernas", "green", [R(112, 220, 30, 60), R(158, 220, 30, 60)]),
    z("corps", "il corpo|le corps|el cuerpo", "blue", [R(100, 116, 100, 106)]),
    z("tete", "la testa|la tête|la cabeza", "grey", [R(112, 50, 76, 62)]),
    z("yeux", "gli occhi|les yeux|los ojos", "yellow", [C(134, 78, 10), C(166, 78, 10)]),
    z("bouton", "il bottone|le bouton|el botón", "orange", [C(150, 166, 15)]),
  ], decor: [{ apres: "tete", couleur: SOMBRE, formes: [R(148, 28, 4, 22), C(150, 24, 6), R(134, 96, 32, 4)] }] },
  { id: "gateau", titreIt: "La torta di compleanno", titreFr: "Le gâteau d'anniversaire", emoji: "🎂", zones: [
    z("table", "il tavolo|la table|la mesa", "brown", [R(0, 252, 300, 48)]),
    z("assiette", "il piatto|l'assiette|el plato", "blue", [E(150, 250, 124, 16)]),
    z("gateau", "la torta|le gâteau|la tarta", "pink", [R(70, 150, 160, 98)]),
    z("bougie", "la candela|la bougie|la vela", "green", [R(143, 98, 14, 54)]),
    z("flamme", "il fuoco|la flamme|la llama", "orange", ["M150,64Q166,86 150,98Q134,86 150,64z"]),
  ], decor: [{ apres: "gateau", couleur: "#FFFFFF", formes: ["M70,150h160v22q-13,14 -27,0q-13,14 -27,0q-13,14 -27,0q-13,14 -26,0q-13,14 -27,0q-13,14 -26,0z"] }] },
  { id: "ours", titreIt: "L'orsacchiotto", titreFr: "Le nounours", emoji: "🧸", zones: [
    z("mur", "il muro|le mur|la pared", "pink", [R(0, 0, 300, 300)]),
    z("ours", "l'orsacchiotto|le nounours|el osito", "brown", [C(108, 58, 20), C(192, 58, 20), E(86, 190, 22, 34), E(214, 190, 22, 34), E(118, 268, 26, 20), E(182, 268, 26, 20), C(150, 200, 70), C(150, 100, 52)]),
    z("ventre", "la pancia|le ventre|la barriga", "yellow", [E(150, 210, 40, 46)]),
    z("noeud", "il fiocco|le nœud|el lazo", "red", ["M150,152L118,136V168z", "M150,152L182,136V168z"]),
    z("nez", "il naso|le nez|la nariz", "black", [E(150, 112, 11, 8)]),
  ], decor: [{ apres: "ours", couleur: SOMBRE, formes: [C(132, 92, 5), C(168, 92, 5)] }] },
];
/**
 * Le nom italien des couleurs du coloriage. La CLÉ reste le mot anglais (« blue ») : c'est la clé d'image des couleurs
 * (COULEURS_MOTS dans images.ts, palette de JeuxPlus.tsx, attribut data-couleur des robots de test). ADR-042.
 */
export const COULEURS_IT: Record<string, string> = {
  red: "rosso", blue: "blu", yellow: "giallo", green: "verde", pink: "rosa", purple: "viola", orange: "arancione", white: "bianco", black: "nero", brown: "marrone", grey: "grigio",
};
/** La consigne italienne d'une zone : « Colora il sole di giallo. » */
export const consigneZone = (zone: Zone) => `Colora ${zone.it} di ${COULEURS_IT[zone.couleur] ?? zone.couleur}.`;

/**
 * Petites phrases italiennes dites par l'appli en dehors des contenus (écrans, félicitations) : listées ici pour
 * être ENREGISTRÉES. Une phrase dite avec `dire(…, "it")` qui n'est ni ici ni dans un contenu reste dite par la
 * synthèse du téléphone (scripts/voix/textes.ts relève aussi les phrases écrites en dur dans les composants).
 */
export const PHRASES_APPLI: string[] = [
  "Bingo!", "Ben fatto!", "Che squadra!", "Fine!", "Storie e canzoni!", "Le mie sfide!", "Una medaglia per te!", "Ciao! Come stai?", "Tocca a te!",
  "C'è il sole!", "Piove!", "È nuvoloso!", "Nevica!", "C'è vento!", "Simone dice!", "Non muoverti!", "Ancora!", "Scegli un disegno!", "Cantiamo!", "Zero", "zero",
];
