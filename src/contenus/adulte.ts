/**
 * adulte.ts — « Il mio italiano » : le cours d'italien pour l'ADULTE (ADR-044). Rien à voir avec l'espace enfant.
 *
 * POUR QUI : le parent (Mario, débutant complet, 5 à 10 minutes par jour). But : un cours complet, de zéro jusqu'à
 * l'autonomie. CE FICHIER CONTIENT LE COURS ENTIER : A1, A2, B1, B2 ET C1, 24 leçons par niveau, 120 leçons.
 * AUCUN ITALOPHONE N'A RELU CES TEXTES (voir ADR-044) : corrige ici ce qu'un relecteur signale, puis relance les voix.
 * UNE LEÇON = 4 temps, toujours dans cet ordre (LeconAdulte.tsx) :
 *   1. Ascolta : un petit dialogue à écouter, avec sa traduction ;
 *   2. Parole : le vocabulaire de la leçon (10 à 12 mots ou expressions) ;
 *   3. Grammatica : UN point de grammaire, expliqué en français, avec un tableau ;
 *   4. Esercizi : des exercices (voir Exercice). Ceux écrits ici + ceux fabriqués tout seuls à partir du vocabulaire
 *      et du dialogue (exercicesDe()).
 * ÉCRITURE COMPACTE : dialogue = "qui|italien|français" ; vocabulaire = "italien|français" ; tableau = "gauche|droite".
 * RÈGLE DES EXERCICES : LA BONNE RÉPONSE EST TOUJOURS ÉCRITE EN PREMIER dans `choix`. L'écran mélange l'ordre.
 * VOIX : tout texte italien d'ici est ENREGISTRÉ (scripts/voix/textes.ts lit ce fichier). Après tout changement d'un
 * texte italien, relance scripts/voix/generer_voix.py (tests/parcours.test.ts échoue sinon).
 * PIÈGES :
 *   - un exercice « trou » a exactement UN « ___ » ; la phrase complète (avec la bonne réponse) est enregistrée ;
 *   - un exercice « ordre » se découpe aux espaces : 3 à 8 mots (un mot peut revenir deux fois : les deux étiquettes sont alors interchangeables) ;
 *   - n'écris jamais de l'italien « à peu près » : AUCUN ITALOPHONE N'A RELU CE COURS (ADR-044). Dans le doute, choisis
 *     la tournure la plus simple et la plus courante.
 */

export type Exercice =
  /** question en français, réponses en italien (ou l'inverse) */
  | { type: "choix"; question: string; choix: string[] }
  /** phrase italienne avec un trou « ___ » ; `fr` = sa traduction */
  | { type: "trou"; phrase: string; choix: string[]; fr: string }
  /** remettre les mots de la phrase italienne dans l'ordre ; `fr` = la phrase à traduire */
  | { type: "ordre"; it: string; fr: string }
  /** on ENTEND la phrase italienne (elle n'est pas écrite) et on choisit son sens */
  | { type: "ecoute"; it: string; choix: string[] }
  /** ÉCRIRE au clavier (ADR-050) : on lit le français, on tape l'italien */
  | { type: "ecris"; fr: string; it: string }
  /** DICTÉE (ADR-050) : on entend la phrase italienne, on la tape */
  | { type: "dictee"; it: string; fr: string }
  /** PARLER (ADR-050) : on lit et on dit la phrase à voix haute, on s'enregistre, on se réécoute, on se juge soi-même */
  | { type: "parle"; it: string; fr: string };

/** Les niveaux écrits. Pour en ajouter un (B1…), ajoute-le ici ET dans NIVEAUX_ADULTE. */
export type Niveau = "A1" | "A2" | "B1" | "B2" | "C1";
/** Titre de chaque niveau sur l'accueil du cours, dans l'ordre. */
export const NIVEAUX_ADULTE: [Niveau, string][] = [["A1", "les bases"], ["A2", "raconter, comparer, voyager"], ["B1", "donner son avis, nuancer"], ["B2", "argumenter, comprendre les médias"], ["C1", "la langue soutenue, les nuances"]];

export interface Replique { qui: string; it: string; fr: string }
export interface MotAdulte { it: string; fr: string }
export interface LeconAdulte {
  id: string;
  niveau: Niveau;
  titreIt: string;
  titre: string;
  /** ce qu'on sait faire à la fin, en une phrase */
  objectif: string;
  dialogue: Replique[];
  vocabulaire: MotAdulte[];
  grammaire: { titre: string; lignes: string[]; tableau: [string, string][] };
  exercices: Exercice[];
}

const dial = (lignes: string[]): Replique[] => lignes.map((l) => { const [qui, it, fr] = l.split("|"); return { qui, it, fr }; });
const voc = (lignes: string[]): MotAdulte[] => lignes.map((l) => { const [it, fr] = l.split("|"); return { it, fr }; });
const tab = (lignes: string[]): [string, string][] => lignes.map((l) => l.split("|") as [string, string]);
const ch = (question: string, ...choix: string[]): Exercice => ({ type: "choix", question, choix });
const trou = (phrase: string, fr: string, ...choix: string[]): Exercice => ({ type: "trou", phrase, choix, fr });
const ordre = (it: string, fr: string): Exercice => ({ type: "ordre", it, fr });
const ecoute = (it: string, ...choix: string[]): Exercice => ({ type: "ecoute", it, choix });

export const LECONS_ADULTE: LeconAdulte[] = [
  {
    id: "a1-01", niveau: "A1", titreIt: "Ciao! Buongiorno!", titre: "Saluer", objectif: "Dire bonjour et au revoir, en tutoyant ou en vouvoyant.",
    dialogue: dial([
      "Anna|Buongiorno! Come sta?|Bonjour ! Comment allez-vous ?",
      "Paolo|Bene, grazie. E Lei?|Bien, merci. Et vous ?",
      "Anna|Molto bene, grazie.|Très bien, merci.",
      "Luca|Ciao, Marco! Come stai?|Salut, Marco ! Comment vas-tu ?",
      "Marco|Tutto bene, e tu?|Tout va bien, et toi ?",
      "Luca|Non c'è male. A dopo!|Pas mal. À plus tard !",
    ]),
    vocabulaire: voc(["ciao|salut (bonjour ou au revoir)", "buongiorno|bonjour", "buonasera|bonsoir", "buonanotte|bonne nuit", "arrivederci|au revoir", "a dopo|à plus tard", "a domani|à demain", "grazie|merci", "prego|de rien, je vous en prie", "per favore|s'il vous plaît", "scusi|excusez-moi", "scusa|excuse-moi"]),
    grammaire: {
      titre: "Tu ou Lei ?",
      lignes: [
        "« tu » sert pour la famille, les amis et les enfants.",
        "« Lei » sert à vouvoyer UNE personne. Le verbe se met alors à la 3e personne du singulier, comme pour « elle ».",
        "On écrit souvent « Lei » avec une majuscule pour le distinguer de « lei » (elle).",
      ],
      tableau: tab(["Come stai?|Comment vas-tu ?", "Come sta?|Comment allez-vous ?", "E tu?|Et toi ?", "E Lei?|Et vous ?", "Scusa!|Excuse-moi !", "Scusi!|Excusez-moi !"]),
    },
    exercices: [
      ch("Tu entres dans un magasin à 10 heures. Que dis-tu ?", "Buongiorno!", "Buonanotte!", "A domani!"),
      ch("Tu vouvoies une dame. Comment lui demandes-tu si elle va bien ?", "Come sta?", "Come stai?", "E tu?"),
      trou("Bene, grazie. E ___?", "Bien, merci. Et toi ?", "tu", "Lei", "ciao"),
      ordre("Molto bene, grazie.", "Très bien, merci."),
      ecoute("Arrivederci, a domani!", "Au revoir, à demain !", "Bonjour, à plus tard !", "Bonsoir, merci !"),
    ],
  },
  {
    id: "a1-02", niveau: "A1", titreIt: "Mi chiamo Mario", titre: "Se présenter", objectif: "Dire son nom et d'où l'on vient, avec le verbe « essere ».",
    dialogue: dial([
      "Giulia|Ciao! Io sono Giulia. E tu, come ti chiami?|Salut ! Je suis Giulia. Et toi, comment t'appelles-tu ?",
      "Mario|Mi chiamo Mario. Piacere!|Je m'appelle Mario. Enchanté !",
      "Giulia|Piacere! Di dove sei?|Enchantée ! D'où viens-tu ?",
      "Mario|Sono francese, di Parigi. E tu?|Je suis français, de Paris. Et toi ?",
      "Giulia|Io sono italiana, di Napoli.|Moi, je suis italienne, de Naples.",
    ]),
    vocabulaire: voc(["io|je, moi", "tu|tu, toi", "lui|il, lui", "lei|elle", "noi|nous", "voi|vous (plusieurs personnes)", "loro|ils, elles", "piacere|enchanté(e)", "francese|français, française", "italiano|italien", "italiana|italienne", "di dove sei?|d'où viens-tu ?"]),
    grammaire: {
      titre: "Le verbe « essere » (être) au présent",
      lignes: [
        "En italien, on ne dit presque jamais « io », « tu »… : la fin du verbe suffit. « Sono Mario » = « Je suis Mario ».",
        "« sono » veut dire à la fois « je suis » et « ils sont » : c'est la phrase qui le dit.",
        "« Mi chiamo » veut dire mot à mot « je m'appelle ». Pour « tu » : « ti chiami ». Pour vouvoyer : « si chiama ».",
      ],
      tableau: tab(["(io) sono|je suis", "(tu) sei|tu es", "(lui, lei, Lei) è|il est, elle est, vous êtes", "(noi) siamo|nous sommes", "(voi) siete|vous êtes", "(loro) sono|ils sont, elles sont"]),
    },
    exercices: [
      trou("Io ___ Mario.", "Je suis Mario.", "sono", "sei", "è"),
      trou("Tu ___ italiana?", "Tu es italienne ?", "sei", "sono", "siamo"),
      trou("Noi ___ di Parigi.", "Nous sommes de Paris.", "siamo", "siete", "sono"),
      ordre("Mi chiamo Mario e sono francese.", "Je m'appelle Mario et je suis français."),
      ch("Comment demandes-tu son nom à quelqu'un que tu tutoies ?", "Come ti chiami?", "Come si chiama?", "Di dove sei?"),
      ecoute("Lei è italiana, di Napoli.", "Elle est italienne, de Naples.", "Elle est française, de Paris.", "Je suis italien, de Naples."),
    ],
  },
  {
    id: "a1-03", niveau: "A1", titreIt: "La pronuncia", titre: "Prononcer", objectif: "Lire à voix haute sans se tromper : c, g, ch, gh, gn, gli, sc.",
    dialogue: dial([
      "Turista|Scusi, dov'è la chiesa?|Excusez-moi, où est l'église ?",
      "Signora|È in centro, vicino alla piazza.|Elle est dans le centre, près de la place.",
      "Turista|E la spiaggia?|Et la plage ?",
      "Signora|La spiaggia è a cinque chilometri.|La plage est à cinq kilomètres.",
      "Turista|Grazie mille, buona giornata!|Merci beaucoup, bonne journée !",
    ]),
    vocabulaire: voc(["la cena|le dîner", "il gelato|la glace", "la chiave|la clé", "gli spaghetti|les spaghettis", "gli gnocchi|les gnocchis", "la famiglia|la famille", "il pesce|le poisson", "la scuola|l'école", "la città|la ville", "perché|pourquoi, parce que", "il caffè|le café", "grazie mille|merci beaucoup"]),
    grammaire: {
      titre: "Les sons qui piègent un Français",
      lignes: [
        "Toutes les lettres se prononcent, sauf le « h », toujours muet.",
        "Devant « e » et « i », « c » se dit « tch » et « g » se dit « dj ». Avec un « h » (« ch », « gh »), le son redevient dur : « k » et « gu ».",
        "Les consonnes doubles se tiennent plus longtemps : « nono » (neuvième) et « nonno » (grand-père) ne se disent pas pareil.",
        "L'accent écrit à la fin d'un mot dit où appuyer : « città », « caffè », « perché ».",
      ],
      tableau: tab(["ce, ci|« tché, tchi » : cena, ciao", "che, chi|« ké, ki » : che, chiave", "ge, gi|« djé, dji » : gelato, giorno", "ghe, ghi|« gué, gui » : spaghetti", "gn|« gn » de « montagne » : gnocchi", "gli|« lyi » mouillé : famiglia", "sce, sci|« ché, chi » : pesce", "sca, sco, scu|« ska, sko, skou » : scuola"]),
    },
    exercices: [
      ch("Dans « chiave », « ch » se prononce…", "k", "tch", "ch comme « chat »"),
      ch("Dans « gelato », « g » se prononce…", "dj", "g comme « gare »", "j comme « jour »"),
      ch("Dans « pesce », « sc » se prononce…", "ch comme « chat »", "sk", "s"),
      ecoute("La chiave è in cucina.", "La clé est dans la cuisine.", "La chaise est dans la cuisine.", "Le chien est dans la cuisine."),
      ecoute("Un gelato e un caffè, per favore.", "Une glace et un café, s'il vous plaît.", "Un gâteau et un café, s'il vous plaît.", "Une glace et un thé, s'il vous plaît."),
      ordre("La spiaggia è vicino alla città.", "La plage est près de la ville."),
    ],
  },
  {
    id: "a1-04", niveau: "A1", titreIt: "Il, lo, la…", titre: "Les articles définis", objectif: "Choisir le bon article : il, lo, l', la, i, gli, le.",
    dialogue: dial([
      "Mamma|Dov'è lo zaino?|Où est le sac à dos ?",
      "Papà|Lo zaino è in macchina, con i libri.|Le sac à dos est dans la voiture, avec les livres.",
      "Mamma|E le chiavi?|Et les clés ?",
      "Papà|Le chiavi sono sul tavolo.|Les clés sont sur la table.",
      "Mamma|Perfetto. Andiamo, gli amici aspettano!|Parfait. Allons-y, les amis attendent !",
    ]),
    vocabulaire: voc(["il libro|le livre", "i libri|les livres", "lo zaino|le sac à dos", "gli zaini|les sacs à dos", "l'amico|l'ami", "gli amici|les amis", "la casa|la maison", "le case|les maisons", "l'amica|l'amie", "le amiche|les amies", "la macchina|la voiture", "il tavolo|la table"]),
    grammaire: {
      titre: "L'article défini (le, la, les)",
      lignes: [
        "Masculin : « il » devant une consonne ; « lo » devant s + consonne, z, gn, ps ; « l' » devant une voyelle.",
        "Féminin : « la » devant une consonne ; « l' » devant une voyelle.",
        "En général, un nom en -o est masculin (pluriel en -i) et un nom en -a est féminin (pluriel en -e). Un nom en -e peut être l'un ou l'autre (pluriel en -i).",
      ],
      tableau: tab(["il libro|i libri", "lo zaino, lo studente|gli zaini, gli studenti", "l'amico|gli amici", "la casa|le case", "l'amica|le amiche", "il padre, la madre|i padri, le madri"]),
    },
    exercices: [
      trou("___ libro è sul tavolo.", "Le livre est sur la table.", "Il", "Lo", "La"),
      trou("___ zaino è in macchina.", "Le sac à dos est dans la voiture.", "Lo", "Il", "La"),
      trou("___ amici sono a casa.", "Les amis sont à la maison.", "Gli", "I", "Le"),
      trou("___ chiavi sono sul tavolo.", "Les clés sont sur la table.", "Le", "La", "Gli"),
      ch("Quel est le pluriel de « la casa » ?", "le case", "le casi", "i case"),
      ordre("Le chiavi sono sul tavolo.", "Les clés sont sur la table."),
    ],
  },
  {
    id: "a1-05", niveau: "A1", titreIt: "Al bar", titre: "Commander au café", objectif: "Commander poliment, avec un, uno, una, un' et « vorrei ».",
    dialogue: dial([
      "Barista|Buongiorno! Prego?|Bonjour ! Vous désirez ?",
      "Mario|Buongiorno. Vorrei un caffè e una brioche, per favore.|Bonjour. Je voudrais un café et une brioche, s'il vous plaît.",
      "Barista|Ecco a Lei. Altro?|Voici pour vous. Autre chose ?",
      "Mario|Sì, un'acqua naturale.|Oui, une eau plate.",
      "Barista|Sono tre euro e cinquanta.|Cela fait trois euros cinquante.",
      "Mario|Ecco. Grazie, arrivederci!|Voici. Merci, au revoir !",
    ]),
    vocabulaire: voc(["un caffè|un café (un expresso)", "un cappuccino|un cappuccino", "un tè|un thé", "una brioche|un croissant", "un panino|un sandwich", "un'acqua naturale|une eau plate", "un'acqua frizzante|une eau gazeuse", "uno spuntino|un en-cas", "il conto|l'addition", "vorrei|je voudrais", "ecco|voici", "altro?|autre chose ?"]),
    grammaire: {
      titre: "L'article indéfini (un, une)",
      lignes: [
        "Il suit la même logique que « il, lo, la, l' ».",
        "Masculin : « un » le plus souvent ; « uno » devant s + consonne, z, gn, ps.",
        "Féminin : « una » devant une consonne ; « un' » devant une voyelle.",
        "« Vorrei » (je voudrais) est la façon polie de demander. « Voglio » (je veux) est trop direct dans un magasin.",
      ],
      tableau: tab(["un caffè, un amico|il caffè, l'amico", "uno spuntino, uno zaino|lo spuntino, lo zaino", "una brioche|la brioche", "un'acqua, un'amica|l'acqua, l'amica"]),
    },
    exercices: [
      trou("Vorrei ___ caffè, per favore.", "Je voudrais un café, s'il vous plaît.", "un", "uno", "una"),
      trou("Vorrei ___ acqua naturale.", "Je voudrais une eau plate.", "un'", "una", "un"),
      trou("Vorrei ___ spuntino.", "Je voudrais un en-cas.", "uno", "un", "una"),
      ch("Pour demander l'addition, tu dis…", "Il conto, per favore.", "Ecco a Lei.", "Altro?"),
      ordre("Vorrei un panino e un tè.", "Je voudrais un sandwich et un thé."),
      ecoute("Un cappuccino e una brioche, per favore.", "Un cappuccino et un croissant, s'il vous plaît.", "Un café et un sandwich, s'il vous plaît.", "Un cappuccino et une eau, s'il vous plaît."),
    ],
  },
  {
    id: "a1-06", niveau: "A1", titreIt: "Ho due figlie", titre: "Avoir : l'âge, la famille", objectif: "Dire son âge et parler de ses enfants, avec le verbe « avere ».",
    dialogue: dial([
      "Sara|Hai figli, Mario?|Tu as des enfants, Mario ?",
      "Mario|Sì, ho due figlie.|Oui, j'ai deux filles.",
      "Sara|Quanti anni hanno?|Quel âge ont-elles ?",
      "Mario|La grande ha sei anni e la piccola ha quattro anni.|La grande a six ans et la petite a quatre ans.",
      "Sara|Che belle! Io ho un figlio di dieci anni.|Qu'elles sont mignonnes ! Moi, j'ai un fils de dix ans.",
    ]),
    vocabulaire: voc(["il figlio|le fils", "la figlia|la fille (son enfant)", "i figli|les enfants (ses enfants), les fils", "il bambino|l'enfant, le petit garçon", "la bambina|la petite fille", "l'anno|l'année, l'an", "quanti anni hai?|quel âge as-tu ?", "ho fame|j'ai faim", "ho sete|j'ai soif", "ho sonno|j'ai sommeil", "ho fretta|je suis pressé(e)", "grande|grand(e)", "piccolo|petit"]),
    grammaire: {
      titre: "Le verbe « avere » (avoir) au présent",
      lignes: [
        "Le « h » ne se prononce pas : « ho » se dit « o », « hai » se dit « aï », « ha » se dit « a ».",
        "Comme en français, on A un âge : « Ho quarant'anni » = « J'ai quarante ans ».",
        "Beaucoup d'expressions utilisent « avere » : avere fame, sete, sonno, fretta, caldo, freddo, paura.",
      ],
      tableau: tab(["(io) ho|j'ai", "(tu) hai|tu as", "(lui, lei, Lei) ha|il a, elle a, vous avez", "(noi) abbiamo|nous avons", "(voi) avete|vous avez", "(loro) hanno|ils ont, elles ont"]),
    },
    exercices: [
      trou("Io ___ due figlie.", "J'ai deux filles.", "ho", "hai", "ha"),
      trou("Quanti anni ___ tu?", "Quel âge as-tu ?", "hai", "ho", "hanno"),
      trou("Noi ___ fame.", "Nous avons faim.", "abbiamo", "avete", "siamo"),
      trou("Le bambine ___ sonno.", "Les petites filles ont sommeil.", "hanno", "ha", "sono"),
      ordre("La piccola ha quattro anni.", "La petite a quatre ans."),
      ecoute("Ho un figlio di dieci anni.", "J'ai un fils de dix ans.", "J'ai une fille de dix ans.", "J'ai dix enfants."),
    ],
  },
  {
    id: "a1-07", niveau: "A1", titreIt: "Quanto costa?", titre: "Les nombres et les prix", objectif: "Compter jusqu'à 100 et demander un prix.",
    dialogue: dial([
      "Mario|Scusi, quanto costa questa borsa?|Excusez-moi, combien coûte ce sac ?",
      "Commessa|Costa quarantacinque euro.|Il coûte quarante-cinq euros.",
      "Mario|E queste scarpe?|Et ces chaussures ?",
      "Commessa|Ottanta euro. Sono in saldo.|Quatre-vingts euros. Elles sont en solde.",
      "Mario|È un po' caro. Prendo la borsa.|C'est un peu cher. Je prends le sac.",
    ]),
    vocabulaire: voc(["undici|onze", "dodici|douze", "tredici|treize", "venti|vingt", "ventuno|vingt et un", "trenta|trente", "quaranta|quarante", "cinquanta|cinquante", "sessanta|soixante", "settanta|soixante-dix", "ottanta|quatre-vingts", "novanta|quatre-vingt-dix", "cento|cent", "quanto costa?|combien ça coûte ?", "caro|cher", "in saldo|en solde"]),
    grammaire: {
      titre: "Fabriquer les nombres de 20 à 100",
      lignes: [
        "On colle la dizaine et l'unité en un seul mot : trenta + due = trentadue.",
        "Devant « uno » et « otto », la dizaine perd sa dernière voyelle : ventuno, ventotto, trentuno, quarantotto.",
        "« tre » prend un accent à la fin d'un nombre composé : ventitré, trentatré.",
        "Pour un seul objet : « Quanto costa? ». Pour plusieurs : « Quanto costano? ».",
      ],
      tableau: tab(["21|ventuno", "22|ventidue", "23|ventitré", "28|ventotto", "35|trentacinque", "48|quarantotto", "67|sessantasette", "99|novantanove"]),
    },
    exercices: [
      ch("Comment écrit-on 28 ?", "ventotto", "ventiotto", "ventotte"),
      ch("Comment écrit-on 45 ?", "quarantacinque", "quarantecinque", "cinquantaquattro"),
      ecoute("Costa sessantasette euro.", "Ça coûte 67 euros.", "Ça coûte 77 euros.", "Ça coûte 76 euros."),
      ecoute("Sono trentuno euro.", "Cela fait 31 euros.", "Cela fait 13 euros.", "Cela fait 30 euros."),
      trou("Quanto ___ queste scarpe?", "Combien coûtent ces chaussures ?", "costano", "costa", "costi"),
      ordre("Quanto costa questa borsa?", "Combien coûte ce sac ?"),
    ],
  },
  {
    id: "a1-08", niveau: "A1", titreIt: "Parlo un po' d'italiano", titre: "Les verbes en -are", objectif: "Conjuguer au présent les verbes en -are : parler, habiter, travailler.",
    dialogue: dial([
      "Elena|Parli italiano, Mario?|Tu parles italien, Mario ?",
      "Mario|Parlo un po' d'italiano. Studio ogni giorno.|Je parle un peu italien. J'étudie tous les jours.",
      "Elena|Bravo! Dove abiti?|Bravo ! Où habites-tu ?",
      "Mario|Abito vicino a Parigi e lavoro in città.|J'habite près de Paris et je travaille en ville.",
      "Elena|Anche noi lavoriamo in città.|Nous aussi, nous travaillons en ville.",
    ]),
    vocabulaire: voc(["parlare|parler", "abitare|habiter", "lavorare|travailler", "studiare|étudier", "mangiare|manger", "ascoltare|écouter", "guardare|regarder", "comprare|acheter", "un po'|un peu", "ogni giorno|tous les jours", "anche|aussi", "vicino a|près de"]),
    grammaire: {
      titre: "Le présent des verbes en -are",
      lignes: [
        "On retire -are et on ajoute : -o, -i, -a, -iamo, -ate, -ano.",
        "L'accent de la voix reste sur le radical, sauf pour « noi » et « voi » : PARlo, PARli, PARla, parLIAmo, parLAte, PARlano.",
        "Les verbes en -iare ne doublent pas le « i » : studiare → tu studi, noi studiamo ; mangiare → tu mangi.",
      ],
      tableau: tab(["(io) parlo|je parle", "(tu) parli|tu parles", "(lui, lei, Lei) parla|il parle, elle parle, vous parlez", "(noi) parliamo|nous parlons", "(voi) parlate|vous parlez", "(loro) parlano|ils parlent, elles parlent"]),
    },
    exercices: [
      trou("Io ___ a Parigi.", "J'habite à Paris.", "abito", "abiti", "abita"),
      trou("Tu ___ italiano?", "Tu parles italien ?", "parli", "parlo", "parla"),
      trou("Noi ___ in città.", "Nous travaillons en ville.", "lavoriamo", "lavorate", "lavorano"),
      trou("Le bambine ___ la pasta.", "Les petites filles mangent les pâtes.", "mangiano", "mangia", "mangiamo"),
      ordre("Studio italiano ogni giorno.", "J'étudie l'italien tous les jours."),
      ecoute("Lavoro in città e abito vicino a Parigi.", "Je travaille en ville et j'habite près de Paris.", "J'habite en ville et je travaille près de Paris.", "Nous travaillons en ville, près de Paris."),
    ],
  },
  {
    id: "a1-09", niveau: "A1", titreIt: "Prendo il treno", titre: "Les verbes en -ere et -ire", objectif: "Conjuguer prendre, lire, dormir, partir et les verbes en -isc- comme « capire ».",
    dialogue: dial([
      "Marta|A che ora parti domani?|À quelle heure pars-tu demain ?",
      "Mario|Parto alle otto. Prendo il treno per Roma.|Je pars à huit heures. Je prends le train pour Rome.",
      "Marta|Dormi in albergo?|Tu dors à l'hôtel ?",
      "Mario|No, dormo da un amico.|Non, je dors chez un ami.",
      "Marta|Capisci bene l'italiano adesso!|Tu comprends bien l'italien maintenant !",
      "Mario|Capisco quasi tutto, ma parlo piano.|Je comprends presque tout, mais je parle lentement.",
    ]),
    vocabulaire: voc(["prendere|prendre", "leggere|lire", "scrivere|écrire", "vedere|voir", "dormire|dormir", "partire|partir", "aprire|ouvrir", "capire|comprendre", "finire|finir", "preferire|préférer", "il treno|le train", "l'albergo|l'hôtel", "adesso|maintenant", "quasi tutto|presque tout"]),
    grammaire: {
      titre: "Le présent des verbes en -ere et en -ire",
      lignes: [
        "Verbes en -ere : -o, -i, -e, -iamo, -ete, -ono.",
        "Verbes en -ire : -o, -i, -e, -iamo, -ite, -ono.",
        "Beaucoup de verbes en -ire ajoutent -isc- sauf pour « noi » et « voi » : capire → capisco, capisci, capisce, capiamo, capite, capiscono. Font de même : finire, preferire, pulire.",
        "« sc » se dit « sk » devant o (capisco) et « ch » devant i et e (capisci, capisce).",
      ],
      tableau: tab(["prendo, prendi, prende|je prends, tu prends, il prend", "prendiamo, prendete, prendono|nous prenons, vous prenez, ils prennent", "dormo, dormi, dorme|je dors, tu dors, il dort", "dormiamo, dormite, dormono|nous dormons, vous dormez, ils dorment", "capisco, capisci, capisce|je comprends, tu comprends, il comprend", "capiamo, capite, capiscono|nous comprenons, vous comprenez, ils comprennent"]),
    },
    exercices: [
      trou("Io ___ il treno per Roma.", "Je prends le train pour Rome.", "prendo", "prendi", "prende"),
      trou("Tu ___ in albergo?", "Tu dors à l'hôtel ?", "dormi", "dormo", "dorme"),
      trou("Io non ___ questa parola.", "Je ne comprends pas ce mot.", "capisco", "capo", "capisce"),
      trou("Noi ___ alle otto.", "Nous partons à huit heures.", "partiamo", "partite", "partono"),
      ordre("Capisco quasi tutto, ma parlo piano.", "Je comprends presque tout, mais je parle lentement."),
      ecoute("Le bambine dormono e io leggo un libro.", "Les petites filles dorment et je lis un livre.", "Les petites filles lisent et je dors.", "La petite fille dort et je lis un livre."),
    ],
  },
  {
    id: "a1-10", niveau: "A1", titreIt: "Non capisco. Perché?", titre: "La négation et les questions", objectif: "Dire non, poser une question, et demander de répéter.",
    dialogue: dial([
      "Signore|Scusi, sa dov'è la stazione?|Excusez-moi, savez-vous où est la gare ?",
      "Mario|Mi dispiace, non lo so. Non abito qui.|Je suis désolé, je ne sais pas. Je n'habite pas ici.",
      "Signore|Parla italiano?|Vous parlez italien ?",
      "Mario|Un po'. Può ripetere più piano, per favore?|Un peu. Pouvez-vous répéter plus lentement, s'il vous plaît ?",
      "Signore|Certo. Dov'è la stazione?|Bien sûr. Où est la gare ?",
      "Mario|Ah! Non è lontano: è lì, a destra.|Ah ! Ce n'est pas loin : c'est là, à droite.",
    ]),
    vocabulaire: voc(["non|ne… pas", "chi?|qui ?", "che cosa?|quoi ? qu'est-ce que ?", "dove?|où ?", "quando?|quand ?", "come?|comment ?", "perché?|pourquoi ?", "quanto?|combien ?", "non lo so|je ne sais pas", "non capisco|je ne comprends pas", "mi dispiace|je suis désolé(e)", "può ripetere?|pouvez-vous répéter ?", "più piano|plus lentement", "a destra|à droite", "a sinistra|à gauche"]),
    grammaire: {
      titre: "Dire non, poser une question",
      lignes: [
        "La négation tient en UN mot, placé avant le verbe : « non ». « Non parlo tedesco » = « Je ne parle pas allemand ».",
        "Une question s'écrit comme une affirmation : seule la voix monte à la fin. « Parli italiano. » → « Parli italiano? »",
        "Le mot interrogatif se place au début : « Dove abiti? », « Quando parti? », « Perché studi l'italiano? ».",
        "« perché » veut dire à la fois « pourquoi » et « parce que ».",
      ],
      tableau: tab(["Chi è?|Qui est-ce ?", "Che cosa fai?|Qu'est-ce que tu fais ?", "Dove abiti?|Où habites-tu ?", "Quando parti?|Quand pars-tu ?", "Come stai?|Comment vas-tu ?", "Perché ridi?|Pourquoi ris-tu ?"]),
    },
    exercices: [
      ordre("Non abito qui.", "Je n'habite pas ici."),
      trou("___ abiti? — A Parigi.", "Où habites-tu ? — À Paris.", "Dove", "Quando", "Chi"),
      trou("___ parti? — Domani.", "Quand pars-tu ? — Demain.", "Quando", "Dove", "Come"),
      trou("___ studi l'italiano? — Perché ho una famiglia italiana.", "Pourquoi étudies-tu l'italien ? — Parce que j'ai une famille italienne.", "Perché", "Quanto", "Chi"),
      ch("Tu n'as pas compris. Que dis-tu poliment ?", "Può ripetere, per favore?", "Non lo so.", "A destra."),
      ecoute("Mi dispiace, non lo so.", "Je suis désolé, je ne sais pas.", "Je suis désolé, je ne comprends pas.", "Excusez-moi, je n'habite pas ici."),
    ],
  },
  {
    id: "a1-11", niveau: "A1", titreIt: "La mia famiglia", titre: "La famille et les possessifs", objectif: "Présenter sa famille : mon père, ma mère, mes filles.",
    dialogue: dial([
      "Nonna|Chi sono queste bambine nella foto?|Qui sont ces petites filles sur la photo ?",
      "Mario|Sono le mie figlie.|Ce sont mes filles.",
      "Nonna|E questa signora?|Et cette dame ?",
      "Mario|È mia moglie. E questo è mio fratello.|C'est ma femme. Et lui, c'est mon frère.",
      "Nonna|E i tuoi genitori?|Et tes parents ?",
      "Mario|Mio padre è italiano e mia madre è francese.|Mon père est italien et ma mère est française.",
    ]),
    vocabulaire: voc(["il padre|le père", "la madre|la mère", "i genitori|les parents", "il fratello|le frère", "la sorella|la sœur", "il marito|le mari", "la moglie|la femme (l'épouse)", "il nonno|le grand-père", "la nonna|la grand-mère", "lo zio|l'oncle", "la zia|la tante", "il cugino|le cousin", "la cugina|la cousine", "i parenti|la famille (les proches)"]),
    grammaire: {
      titre: "Les possessifs (mon, ton, son…)",
      lignes: [
        "En italien, le possessif garde l'article : « il mio libro » (mot à mot : « le mon livre »), « la mia casa », « i miei amici », « le mie figlie ».",
        "EXCEPTION : pas d'article devant UN membre de la famille au singulier : « mio padre », « mia madre », « mia moglie », « tuo fratello ».",
        "Au pluriel, l'article revient : « i miei fratelli », « le mie sorelle », « i miei genitori ».",
        "« loro » (leur) garde toujours l'article et ne change pas : « il loro padre », « la loro madre ».",
        "Attention au faux ami : « i parenti » veut dire « la famille, les proches ». « Les parents » se dit « i genitori ».",
      ],
      tableau: tab(["il mio, la mia|i miei, le mie", "il tuo, la tua|i tuoi, le tue", "il suo, la sua|i suoi, le sue", "il nostro, la nostra|i nostri, le nostre", "il vostro, la vostra|i vostri, le vostre", "il loro, la loro|i loro, le loro"]),
    },
    exercices: [
      trou("___ padre è italiano.", "Mon père est italien.", "Mio", "Il mio", "Mia"),
      trou("Sono ___ figlie.", "Ce sont mes filles.", "le mie", "mie", "i miei"),
      trou("È ___ casa.", "C'est ma maison.", "la mia", "mia", "il mio"),
      trou("Dove abitano ___ genitori?", "Où habitent tes parents ?", "i tuoi", "tuoi", "le tue"),
      ch("« I miei parenti » veut dire…", "ma famille, mes proches", "mon père et ma mère", "mes enfants"),
      ordre("Mia madre è francese.", "Ma mère est française."),
      ecoute("Mio fratello abita a Roma con sua moglie.", "Mon frère habite à Rome avec sa femme.", "Mon père habite à Rome avec sa femme.", "Mon frère habite à Rome avec ma sœur."),
    ],
  },
  {
    id: "a1-12", niveau: "A1", titreIt: "C'è, ci sono", titre: "Il y a : décrire un lieu", objectif: "Dire ce qu'il y a dans une maison ou dans une ville.",
    dialogue: dial([
      "Agente|Ecco l'appartamento. C'è una cucina grande.|Voici l'appartement. Il y a une grande cuisine.",
      "Mario|Quante camere ci sono?|Combien de chambres y a-t-il ?",
      "Agente|Ci sono due camere e un bagno.|Il y a deux chambres et une salle de bains.",
      "Mario|C'è un balcone?|Il y a un balcon ?",
      "Agente|Sì, e c'è anche un giardino.|Oui, et il y a aussi un jardin.",
      "Mario|Bello! E qui vicino ci sono negozi?|Joli ! Et près d'ici, il y a des magasins ?",
      "Agente|Certo: c'è un supermercato e ci sono due bar.|Bien sûr : il y a un supermarché et il y a deux cafés.",
    ]),
    vocabulaire: voc(["l'appartamento|l'appartement", "la cucina|la cuisine", "la camera|la chambre", "il bagno|la salle de bains", "il soggiorno|le salon", "il balcone|le balcon", "il giardino|le jardin", "il negozio|le magasin", "il supermercato|le supermarché", "la farmacia|la pharmacie", "la stazione|la gare", "c'è|il y a (une chose)", "ci sono|il y a (plusieurs choses)", "qui vicino|près d'ici"]),
    grammaire: {
      titre: "« c'è » et « ci sono »",
      lignes: [
        "« c'è » (il y a) s'emploie devant UNE chose ; « ci sono » devant PLUSIEURS choses.",
        "À la forme négative : « non c'è », « non ci sono ». « Non c'è il bagno? » = « Il n'y a pas de salle de bains ? »",
        "Pour demander combien : « Quanti… ci sono? » au masculin, « Quante… ci sono? » au féminin.",
      ],
      tableau: tab(["C'è un bar.|Il y a un café.", "Ci sono due bar.|Il y a deux cafés.", "Non c'è il giardino.|Il n'y a pas de jardin.", "Non ci sono negozi.|Il n'y a pas de magasins.", "Quanti bagni ci sono?|Combien de salles de bains y a-t-il ?", "Quante camere ci sono?|Combien de chambres y a-t-il ?"]),
    },
    exercices: [
      trou("___ una cucina grande.", "Il y a une grande cuisine.", "C'è", "Ci sono", "È"),
      trou("___ due camere.", "Il y a deux chambres.", "Ci sono", "C'è", "Sono"),
      trou("Qui vicino non ___ una farmacia.", "Près d'ici, il n'y a pas de pharmacie.", "c'è", "ci sono", "ha"),
      trou("___ camere ci sono?", "Combien de chambres y a-t-il ?", "Quante", "Quanti", "Quanto"),
      ordre("C'è anche un giardino.", "Il y a aussi un jardin."),
      ecoute("Ci sono due camere e un bagno.", "Il y a deux chambres et une salle de bains.", "Il y a une chambre et deux salles de bains.", "Il y a deux cuisines et une salle de bains."),
    ],
  },
  {
    id: "a1-13", niveau: "A1", titreIt: "Che giorno è oggi?", titre: "Les jours, les mois, la date", objectif: "Dire le jour, la date et prendre rendez-vous.",
    dialogue: dial([
      "Carla|Che giorno è oggi?|Quel jour sommes-nous aujourd'hui ?",
      "Mario|Oggi è lunedì, il tre maggio.|Aujourd'hui, c'est lundi, le trois mai.",
      "Carla|Quando parti per l'Italia?|Quand pars-tu pour l'Italie ?",
      "Mario|Parto sabato. Torno a giugno.|Je pars samedi. Je reviens en juin.",
      "Carla|E il tuo compleanno, quand'è?|Et ton anniversaire, c'est quand ?",
      "Mario|È il primo agosto.|C'est le premier août.",
    ]),
    vocabulaire: voc(["lunedì|lundi", "martedì|mardi", "mercoledì|mercredi", "giovedì|jeudi", "venerdì|vendredi", "sabato|samedi", "domenica|dimanche", "oggi|aujourd'hui", "domani|demain", "ieri|hier", "la settimana|la semaine", "il mese|le mois", "il compleanno|l'anniversaire", "gennaio|janvier", "agosto|août", "dicembre|décembre"]),
    grammaire: {
      titre: "Dire le jour et la date",
      lignes: [
        "Les jours et les mois s'écrivent sans majuscule. Tous les jours sont masculins, sauf « la domenica ».",
        "La date : « il » + le nombre + le mois : « il tre maggio ». Pour le premier du mois : « il primo ». Devant une voyelle : « l'otto », « l'undici ».",
        "« sabato » = ce samedi ; « il sabato » = tous les samedis.",
        "Avec un mois, on dit « a » ou « in » : « a giugno », « in agosto ».",
        "Les douze mois : gennaio, febbraio, marzo, aprile, maggio, giugno, luglio, agosto, settembre, ottobre, novembre, dicembre.",
      ],
      tableau: tab(["Che giorno è oggi?|Quel jour sommes-nous ?", "Oggi è giovedì.|Aujourd'hui, c'est jeudi.", "il primo marzo|le premier mars", "l'otto dicembre|le huit décembre", "il sabato|le samedi (tous les samedis)", "a domani!|à demain !"]),
    },
    exercices: [
      ch("Quel jour vient après « martedì » ?", "mercoledì", "giovedì", "lunedì"),
      ch("Comment dit-on « le premier août » ?", "il primo agosto", "l'uno agosto", "il uno agosto"),
      trou("Oggi è lunedì, ___ è martedì.", "Aujourd'hui c'est lundi, demain c'est mardi.", "domani", "ieri", "oggi"),
      trou("Lavoro ___ sabato.", "Je travaille le samedi (tous les samedis).", "il", "la", "lo"),
      ordre("Il mio compleanno è a giugno.", "Mon anniversaire est en juin."),
      ecoute("Parto venerdì e torno domenica.", "Je pars vendredi et je reviens dimanche.", "Je pars jeudi et je reviens samedi.", "Je pars dimanche et je reviens vendredi."),
    ],
  },
  {
    id: "a1-14", niveau: "A1", titreIt: "Che ore sono?", titre: "L'heure", objectif: "Demander et dire l'heure, donner un horaire.",
    dialogue: dial([
      "Mario|Scusi, che ore sono?|Excusez-moi, quelle heure est-il ?",
      "Signora|Sono le dieci e un quarto.|Il est dix heures et quart.",
      "Mario|A che ora parte il treno per Firenze?|À quelle heure part le train pour Florence ?",
      "Signora|Parte alle undici meno dieci.|Il part à onze heures moins dix.",
      "Mario|E a che ora arriva?|Et à quelle heure arrive-t-il ?",
      "Signora|Arriva a mezzogiorno e mezza.|Il arrive à midi et demi.",
    ]),
    vocabulaire: voc(["l'ora|l'heure", "il minuto|la minute", "che ore sono?|quelle heure est-il ?", "a che ora?|à quelle heure ?", "e un quarto|et quart", "e mezza|et demie", "meno un quarto|moins le quart", "mezzogiorno|midi", "mezzanotte|minuit", "la mattina|le matin", "il pomeriggio|l'après-midi", "la sera|le soir", "presto|tôt", "tardi|tard", "in ritardo|en retard"]),
    grammaire: {
      titre: "Dire l'heure",
      lignes: [
        "On dit « Sono le… » avec le nombre : « Sono le tre ». Trois exceptions au singulier : « È l'una », « È mezzogiorno », « È mezzanotte ».",
        "Après l'heure, on ajoute les minutes avec « e » : « le tre e venti ». Pour retrancher : « meno » : « le quattro meno dieci ».",
        "Pour un horaire : « alle » + l'heure : « alle otto ». Mais « all'una », « a mezzogiorno », « a mezzanotte ».",
        "Dans les gares et les horaires officiels, on compte sur 24 heures : « alle diciassette e trenta ».",
      ],
      tableau: tab(["È l'una.|Il est une heure.", "Sono le due.|Il est deux heures.", "Sono le tre e un quarto.|Il est trois heures et quart.", "Sono le sei e mezza.|Il est six heures et demie.", "Sono le otto meno un quarto.|Il est huit heures moins le quart.", "alle nove di sera|à neuf heures du soir"]),
    },
    exercices: [
      trou("___ le quattro.", "Il est quatre heures.", "Sono", "È", "Ha"),
      trou("___ l'una.", "Il est une heure.", "È", "Sono", "C'è"),
      trou("Il treno parte ___ otto.", "Le train part à huit heures.", "alle", "a", "le"),
      ch("Comment dit-on « sept heures et demie » ?", "le sette e mezza", "le sette meno mezza", "le sette e un quarto"),
      ordre("Sono le nove meno un quarto.", "Il est neuf heures moins le quart."),
      ecoute("Arrivo alle sei e venti.", "J'arrive à six heures vingt.", "J'arrive à six heures moins vingt.", "J'arrive à seize heures vingt."),
    ],
  },
  {
    id: "a1-15", niveau: "A1", titreIt: "Vado in Italia", titre: "Aller : andare, a et in", objectif: "Dire où l'on va, avec le verbe « andare » et les bonnes prépositions.",
    dialogue: dial([
      "Piero|Dove vai in vacanza quest'anno?|Où vas-tu en vacances cette année ?",
      "Mario|Vado in Italia, a Napoli, dalla famiglia di mio padre.|Je vais en Italie, à Naples, chez la famille de mon père.",
      "Piero|Che bello! Andate in macchina?|Super ! Vous y allez en voiture ?",
      "Mario|No, andiamo in aereo. E tu, dove vai?|Non, nous y allons en avion. Et toi, où vas-tu ?",
      "Piero|Io vado al mare, in Sardegna.|Moi, je vais à la mer, en Sardaigne.",
    ]),
    vocabulaire: voc(["andare|aller", "venire|venir", "tornare|revenir, rentrer", "la vacanza|les vacances", "il mare|la mer", "la montagna|la montagne", "in macchina|en voiture", "in aereo|en avion", "in treno|en train", "a piedi|à pied", "a casa|à la maison", "al lavoro|au travail", "da me|chez moi", "quest'anno|cette année"]),
    grammaire: {
      titre: "Le verbe « andare » et les prépositions de lieu",
      lignes: [
        "« andare » est irrégulier : vado, vai, va, andiamo, andate, vanno.",
        "« a » devant une VILLE : « a Roma », « a Parigi ». « in » devant un PAYS ou une RÉGION : « in Italia », « in Francia », « in Sicilia ».",
        "« in » devant un moyen de transport : « in treno », « in macchina ». Mais « a piedi ».",
        "« da » + une personne = « chez » : « da Maria », « dal dottore », « da me ».",
        "On dit « a casa », « a scuola », « a letto » sans article ; mais « al lavoro », « al mare », « al bar ».",
      ],
      tableau: tab(["(io) vado|je vais", "(tu) vai|tu vas", "(lui, lei, Lei) va|il va, elle va, vous allez", "(noi) andiamo|nous allons", "(voi) andate|vous allez", "(loro) vanno|ils vont, elles vont"]),
    },
    exercices: [
      trou("Io ___ in Italia.", "Je vais en Italie.", "vado", "vai", "va"),
      trou("Noi ___ al mare.", "Nous allons à la mer.", "andiamo", "andate", "vanno"),
      trou("Vado ___ Napoli.", "Je vais à Naples.", "a", "in", "da"),
      trou("Vado ___ Francia in treno.", "Je vais en France en train.", "in", "a", "al"),
      trou("Stasera vado ___ Maria.", "Ce soir, je vais chez Maria.", "da", "a", "in"),
      ordre("Andiamo in Italia in aereo.", "Nous allons en Italie en avion."),
      ecoute("Le bambine vanno a scuola a piedi.", "Les petites filles vont à l'école à pied.", "Les petites filles vont à l'école en voiture.", "La petite fille va à la maison à pied."),
    ],
  },
  {
    id: "a1-16", niveau: "A1", titreIt: "Che cosa fai?", titre: "Faire, être en train : fare, stare, dare", objectif: "Parler de ce qu'on fait, avec trois verbes irréguliers très courants.",
    dialogue: dial([
      "Sara|Ciao Mario, come stai?|Salut Mario, comment vas-tu ?",
      "Mario|Sto bene, grazie. E tu, che cosa fai?|Je vais bien, merci. Et toi, que fais-tu ?",
      "Sara|Faccio la spesa. Stasera do una festa.|Je fais les courses. Ce soir, je donne une fête.",
      "Mario|Che bello! Che tempo fa da voi?|Super ! Quel temps fait-il chez vous ?",
      "Sara|Fa caldo e c'è il sole. Vieni anche tu?|Il fait chaud et il y a du soleil. Tu viens aussi ?",
      "Mario|Volentieri! A stasera.|Volontiers ! À ce soir.",
    ]),
    vocabulaire: voc(["fare|faire", "stare|être, rester, aller (santé)", "dare|donner", "fare la spesa|faire les courses", "fare colazione|prendre le petit déjeuner", "fare una domanda|poser une question", "fare una foto|prendre une photo", "che tempo fa?|quel temps fait-il ?", "fa caldo|il fait chaud", "fa freddo|il fait froid", "piove|il pleut", "la festa|la fête", "stasera|ce soir", "volentieri|volontiers"]),
    grammaire: {
      titre: "Trois verbes irréguliers : fare, stare, dare",
      lignes: [
        "« fare » (faire) : faccio, fai, fa, facciamo, fate, fanno.",
        "« stare » (aller, rester) : sto, stai, sta, stiamo, state, stanno. On l'emploie pour la santé : « Come stai? — Sto bene. »",
        "« dare » (donner) : do, dai, dà, diamo, date, danno. « dà » (il donne) prend un accent pour le distinguer de « da » (de, chez).",
        "Beaucoup d'expressions françaises avec « prendre » se disent avec « fare » : fare colazione, fare una foto, fare una doccia.",
      ],
      tableau: tab(["faccio, fai, fa|je fais, tu fais, il fait", "facciamo, fate, fanno|nous faisons, vous faites, ils font", "sto, stai, sta|je vais, tu vas, il va (santé)", "stiamo, state, stanno|nous allons, vous allez, ils vont", "do, dai, dà|je donne, tu donnes, il donne", "diamo, date, danno|nous donnons, vous donnez, ils donnent"]),
    },
    exercices: [
      trou("Che cosa ___ stasera?", "Que fais-tu ce soir ?", "fai", "fa", "faccio"),
      trou("Io ___ la spesa il sabato.", "Je fais les courses le samedi.", "faccio", "fai", "facio"),
      trou("Come ___, signora?", "Comment allez-vous, madame ?", "sta", "stai", "è"),
      trou("I bambini ___ colazione alle otto.", "Les enfants prennent le petit déjeuner à huit heures.", "fanno", "fa", "prendono"),
      ordre("Oggi fa caldo e c'è il sole.", "Aujourd'hui il fait chaud et il y a du soleil."),
      ecoute("Sto bene, ma fa molto freddo.", "Je vais bien, mais il fait très froid.", "Je vais bien, mais il fait très chaud.", "Je ne vais pas bien, il fait très froid."),
    ],
  },
  {
    id: "a1-17", niveau: "A1", titreIt: "Voglio, posso, devo", titre: "Vouloir, pouvoir, devoir", objectif: "Dire ce qu'on veut, ce qu'on peut et ce qu'on doit faire.",
    dialogue: dial([
      "Giulia|Vuoi venire al cinema stasera?|Tu veux venir au cinéma ce soir ?",
      "Mario|Mi dispiace, non posso. Devo lavorare.|Désolé, je ne peux pas. Je dois travailler.",
      "Giulia|Peccato! E domani puoi?|Dommage ! Et demain, tu peux ?",
      "Mario|Domani sì. Possiamo andare dopo cena?|Demain oui. Pouvons-nous y aller après le dîner ?",
      "Giulia|Certo. Però dobbiamo prenotare i biglietti.|Bien sûr. Mais nous devons réserver les billets.",
    ]),
    vocabulaire: voc(["volere|vouloir", "potere|pouvoir", "dovere|devoir", "sapere|savoir", "il cinema|le cinéma", "il biglietto|le billet", "prenotare|réserver", "pagare|payer", "aspettare|attendre", "peccato!|dommage !", "certo|bien sûr", "però|mais, pourtant", "dopo cena|après le dîner", "posso entrare?|puis-je entrer ?"]),
    grammaire: {
      titre: "Les verbes volere, potere, dovere",
      lignes: [
        "Ils sont irréguliers et sont suivis d'un verbe à l'infinitif, sans préposition : « Devo lavorare », « Posso entrare? ».",
        "« volere » : voglio, vuoi, vuole, vogliamo, volete, vogliono.",
        "« potere » : posso, puoi, può, possiamo, potete, possono.",
        "« dovere » : devo, devi, deve, dobbiamo, dovete, devono.",
        "Pour demander poliment, préfère « vorrei » (je voudrais) à « voglio » (je veux).",
      ],
      tableau: tab(["voglio, vuoi, vuole|je veux, tu veux, il veut", "vogliamo, volete, vogliono|nous voulons, vous voulez, ils veulent", "posso, puoi, può|je peux, tu peux, il peut", "possiamo, potete, possono|nous pouvons, vous pouvez, ils peuvent", "devo, devi, deve|je dois, tu dois, il doit", "dobbiamo, dovete, devono|nous devons, vous devez, ils doivent"]),
    },
    exercices: [
      trou("Stasera non ___ venire.", "Ce soir, je ne peux pas venir.", "posso", "puoi", "può"),
      trou("___ un caffè, Marco?", "Tu veux un café, Marco ?", "Vuoi", "Voglio", "Vuole"),
      trou("Noi ___ prenotare i biglietti.", "Nous devons réserver les billets.", "dobbiamo", "dovete", "devono"),
      trou("Scusi, ___ entrare?", "Excusez-moi, puis-je entrer ?", "posso", "devo", "voglio"),
      ordre("Domani devo lavorare.", "Demain, je dois travailler."),
      ecoute("Non possiamo venire, dobbiamo aspettare i bambini.", "Nous ne pouvons pas venir, nous devons attendre les enfants.", "Nous ne voulons pas venir, nous devons travailler.", "Nous pouvons venir avec les enfants."),
    ],
  },
  {
    id: "a1-18", niveau: "A1", titreIt: "Al, del, nel, sul…", titre: "Les prépositions avec l'article", objectif: "Coller la préposition et l'article : al, alla, del, nel, sul…",
    dialogue: dial([
      "Bambina|Papà, dov'è il mio libro?|Papa, où est mon livre ?",
      "Mario|È sul tavolo della cucina.|Il est sur la table de la cuisine.",
      "Bambina|E le scarpe?|Et les chaussures ?",
      "Mario|Sono nell'armadio, vicino alla porta.|Elles sont dans l'armoire, près de la porte.",
      "Bambina|Grazie! Andiamo al parco?|Merci ! On va au parc ?",
      "Mario|Sì, dopo la telefonata del nonno.|Oui, après le coup de téléphone de grand-père.",
    ]),
    vocabulaire: voc(["di|de", "a|à", "da|de (provenance), chez, depuis", "in|dans, en", "su|sur", "con|avec", "per|pour", "tra|entre, dans (délai)", "sopra|au-dessus", "sotto|sous", "davanti a|devant", "dietro|derrière", "l'armadio|l'armoire", "il parco|le parc"]),
    grammaire: {
      titre: "Les prépositions articulées",
      lignes: [
        "« di », « a », « da », « in », « su » se soudent à l'article qui suit. « in » devient « ne- » et « di » devient « de- ».",
        "a + il = al ; a + lo = allo ; a + la = alla ; a + l' = all' ; a + i = ai ; a + gli = agli ; a + le = alle.",
        "De même : del, dello, della, dell', dei, degli, delle ; nel, nello, nella, nell', nei, negli, nelle ; sul, sullo, sulla…",
        "« con », « per », « tra » ne se soudent pas : « con il nonno », « per la mamma ».",
      ],
      tableau: tab(["a + il → al parco|au parc", "a + la → alla porta|à la porte", "di + il → del nonno|du grand-père", "di + la → della cucina|de la cuisine", "in + il → nel giardino|dans le jardin", "in + l' → nell'armadio|dans l'armoire", "su + il → sul tavolo|sur la table", "da + il → dal dottore|chez le médecin"]),
    },
    exercices: [
      trou("Il libro è ___ tavolo.", "Le livre est sur la table.", "sul", "sulla", "su"),
      trou("Andiamo ___ parco.", "Nous allons au parc.", "al", "alla", "nel"),
      trou("È la macchina ___ nonno.", "C'est la voiture du grand-père.", "del", "della", "dal"),
      trou("Le chiavi sono ___ borsa.", "Les clés sont dans le sac.", "nella", "nel", "sulla"),
      trou("Vado ___ dottore.", "Je vais chez le médecin.", "dal", "al", "del"),
      ordre("Le scarpe sono nell'armadio.", "Les chaussures sont dans l'armoire."),
      ecoute("Il gatto dorme sotto il tavolo della cucina.", "Le chat dort sous la table de la cuisine.", "Le chat dort sur la table de la cuisine.", "Le chien dort sous la table du jardin."),
    ],
  },
  {
    id: "a1-19", niveau: "A1", titreIt: "Mi piace!", titre: "Aimer : mi piace, mi piacciono", objectif: "Dire ce qu'on aime et ce qu'on n'aime pas.",
    dialogue: dial([
      "Elena|Ti piace la cucina italiana?|Tu aimes la cuisine italienne ?",
      "Mario|Mi piace moltissimo! Mi piacciono soprattutto i dolci.|Je l'adore ! J'aime surtout les desserts.",
      "Elena|E il pesce, ti piace?|Et le poisson, tu aimes ?",
      "Mario|Non mi piace molto. Preferisco la carne.|Je n'aime pas beaucoup. Je préfère la viande.",
      "Elena|Alle tue figlie piace la pasta?|Tes filles aiment les pâtes ?",
      "Mario|Sì, a loro piace tanto!|Oui, elles adorent ça !",
    ]),
    vocabulaire: voc(["mi piace|j'aime (une chose)", "mi piacciono|j'aime (plusieurs choses)", "ti piace?|tu aimes ?", "non mi piace|je n'aime pas", "preferisco|je préfère", "il dolce|le dessert", "la carne|la viande", "la verdura|les légumes", "la frutta|les fruits", "il vino|le vin", "la birra|la bière", "moltissimo|énormément", "soprattutto|surtout", "anche a me|moi aussi (j'aime)", "a me no|moi non"]),
    grammaire: {
      titre: "« piacere » : c'est la chose qui plaît",
      lignes: [
        "On ne dit pas « j'aime la pizza » mais « la pizza me plaît » : « Mi piace la pizza ».",
        "Une chose ou un verbe : « piace ». Plusieurs choses : « piacciono ». « Mi piace leggere », « Mi piacciono i libri ».",
        "La personne change : mi (à moi), ti (à toi), gli (à lui), le (à elle), ci (à nous), vi (à vous), « a loro » (à eux).",
        "Avec un nom : « A Maria piace il mare », « Ai bambini piace il gelato ».",
        "La négation se place devant : « Non mi piace il pesce ».",
      ],
      tableau: tab(["Mi piace il caffè.|J'aime le café.", "Mi piacciono i dolci.|J'aime les desserts.", "Ti piace viaggiare?|Tu aimes voyager ?", "Non gli piace il vino.|Il n'aime pas le vin.", "Ci piace l'Italia.|Nous aimons l'Italie.", "Ai bambini piace il gelato.|Les enfants aiment la glace."]),
    },
    exercices: [
      trou("Mi ___ la pizza.", "J'aime la pizza.", "piace", "piacciono", "piaccio"),
      trou("Mi ___ gli spaghetti.", "J'aime les spaghettis.", "piacciono", "piace", "piaci"),
      trou("___ piace il mare, Marco?", "Tu aimes la mer, Marco ?", "Ti", "Mi", "Si"),
      trou("Non mi ___ lavorare la domenica.", "Je n'aime pas travailler le dimanche.", "piace", "piacciono", "piaccio"),
      ordre("Ai bambini piace il gelato.", "Les enfants aiment la glace."),
      ecoute("Non mi piace il pesce, preferisco la carne.", "Je n'aime pas le poisson, je préfère la viande.", "Je n'aime pas la viande, je préfère le poisson.", "J'aime le poisson et la viande."),
    ],
  },
  {
    id: "a1-20", niveau: "A1", titreIt: "Al ristorante", titre: "Au restaurant", objectif: "Réserver, commander un repas et demander l'addition.",
    dialogue: dial([
      "Cameriere|Buonasera. Avete prenotato?|Bonsoir. Vous avez réservé ?",
      "Mario|Sì, un tavolo per quattro, a nome Grieco.|Oui, une table pour quatre, au nom de Grieco.",
      "Cameriere|Prego. Che cosa prendete?|Je vous en prie. Que prenez-vous ?",
      "Mario|Come primo, gli spaghetti al pomodoro. E da bere, acqua frizzante.|En entrée, les spaghettis à la tomate. Et à boire, de l'eau gazeuse.",
      "Cameriere|E come secondo?|Et comme plat ?",
      "Mario|Il pollo con le patate. Per le bambine, una pizza margherita.|Le poulet avec des pommes de terre. Pour les petites, une pizza margherita.",
      "Mario|Il conto, per favore. Posso pagare con la carta?|L'addition, s'il vous plaît. Puis-je payer par carte ?",
    ]),
    vocabulaire: voc(["il cameriere|le serveur", "il tavolo|la table", "il menù|la carte", "l'antipasto|l'entrée (hors-d'œuvre)", "il primo|le premier plat (pâtes, riz, soupe)", "il secondo|le plat principal (viande, poisson)", "il contorno|l'accompagnement", "il dolce|le dessert", "da bere|à boire", "il pollo|le poulet", "le patate|les pommes de terre", "il pomodoro|la tomate", "il conto|l'addition", "la carta|la carte (bancaire)", "buon appetito!|bon appétit !"]),
    grammaire: {
      titre: "Le repas italien, et les formules pour commander",
      lignes: [
        "Un repas complet suit cet ordre : antipasto, primo (pâtes ou riz), secondo (viande ou poisson) avec un contorno (légumes), puis dolce.",
        "Pour commander : « Vorrei… », « Prendo… », « Per me… ». Pour demander : « Posso avere…? ».",
        "« al », « alla », « ai » disent la préparation : « spaghetti al pomodoro », « pizza ai funghi », « penne all'arrabbiata ».",
        "Le pourboire n'est pas obligatoire ; le « coperto » (le couvert) figure souvent sur l'addition.",
      ],
      tableau: tab(["Un tavolo per due, per favore.|Une table pour deux, s'il vous plaît.", "Che cosa mi consiglia?|Que me conseillez-vous ?", "Prendo il pesce.|Je prends le poisson.", "Per me, una pizza.|Pour moi, une pizza.", "Posso avere il menù?|Puis-je avoir la carte ?", "Il conto, per favore.|L'addition, s'il vous plaît."]),
    },
    exercices: [
      ch("En Italie, « il primo », c'est…", "les pâtes, le riz ou la soupe", "la viande ou le poisson", "le dessert"),
      ch("Tu veux payer. Que dis-tu ?", "Il conto, per favore.", "Buon appetito!", "Che cosa prendete?"),
      trou("Vorrei gli spaghetti ___ pomodoro.", "Je voudrais les spaghettis à la tomate.", "al", "del", "nel"),
      trou("Un tavolo ___ quattro, per favore.", "Une table pour quatre, s'il vous plaît.", "per", "di", "con"),
      ordre("Posso pagare con la carta?", "Puis-je payer par carte ?"),
      ecoute("Come secondo prendo il pollo con le patate.", "Comme plat, je prends le poulet avec des pommes de terre.", "Comme entrée, je prends le poulet avec des tomates.", "Comme plat, je prends le poisson avec des pommes de terre."),
    ],
  },
  {
    id: "a1-21", niveau: "A1", titreIt: "Mi alzo alle sette", titre: "La journée : les verbes réfléchis", objectif: "Raconter sa journée avec les verbes en « -si ».",
    dialogue: dial([
      "Collega|A che ora ti alzi la mattina?|À quelle heure te lèves-tu le matin ?",
      "Mario|Mi alzo alle sette, mi lavo e mi vesto.|Je me lève à sept heures, je me lave et je m'habille.",
      "Collega|E le tue figlie?|Et tes filles ?",
      "Mario|Si svegliano alle sette e mezza. Poi facciamo colazione insieme.|Elles se réveillent à sept heures et demie. Puis nous prenons le petit déjeuner ensemble.",
      "Collega|E la sera, a che ora vi addormentate?|Et le soir, à quelle heure vous endormez-vous ?",
      "Mario|Le bambine alle nove. Io mi riposo un po' e poi vado a letto.|Les petites à neuf heures. Moi, je me repose un peu et puis je vais au lit.",
    ]),
    vocabulaire: voc(["svegliarsi|se réveiller", "alzarsi|se lever", "lavarsi|se laver", "vestirsi|s'habiller", "pettinarsi|se coiffer", "riposarsi|se reposer", "addormentarsi|s'endormir", "divertirsi|s'amuser", "chiamarsi|s'appeler", "sentirsi|se sentir", "poi|puis, ensuite", "insieme|ensemble", "di solito|d'habitude", "sempre|toujours", "mai|jamais"]),
    grammaire: {
      titre: "Les verbes réfléchis",
      lignes: [
        "Le pronom se place devant le verbe : mi, ti, si, ci, vi, si. « Mi alzo » = « je me lève ».",
        "Le verbe lui-même se conjugue normalement : alzarsi → mi alzo, ti alzi, si alza, ci alziamo, vi alzate, si alzano.",
        "Avec « volere », « potere », « dovere », le pronom peut se coller à l'infinitif : « Devo alzarmi » ou « Mi devo alzare ».",
        "La négation vient devant le pronom : « Non mi alzo presto la domenica ». « Non… mai » = « ne… jamais ».",
      ],
      tableau: tab(["mi alzo|je me lève", "ti alzi|tu te lèves", "si alza|il se lève, elle se lève", "ci alziamo|nous nous levons", "vi alzate|vous vous levez", "si alzano|ils se lèvent, elles se lèvent"]),
    },
    exercices: [
      trou("Io ___ alzo alle sette.", "Je me lève à sept heures.", "mi", "ti", "si"),
      trou("Le bambine ___ svegliano presto.", "Les petites filles se réveillent tôt.", "si", "ci", "vi"),
      trou("Noi ci ___ molto in vacanza.", "Nous nous amusons beaucoup en vacances.", "divertiamo", "divertite", "divertono"),
      trou("Non mi alzo ___ tardi.", "Je ne me lève jamais tard.", "mai", "sempre", "poi"),
      ordre("Di solito mi alzo alle sette.", "D'habitude, je me lève à sept heures."),
      ecoute("Mi lavo, mi vesto e poi faccio colazione.", "Je me lave, je m'habille et puis je prends le petit déjeuner.", "Je me lève, je me lave et puis je vais au travail.", "Je m'habille, je prends le petit déjeuner et puis je me lave."),
    ],
  },
  {
    id: "a1-22", niveau: "A1", titreIt: "Una casa grande e bella", titre: "Les adjectifs : accorder, décrire", objectif: "Décrire une personne ou une chose en accordant l'adjectif.",
    dialogue: dial([
      "Amica|Com'è la tua nuova casa?|Comment est ta nouvelle maison ?",
      "Mario|È grande e luminosa. Le camere sono piccole ma belle.|Elle est grande et lumineuse. Les chambres sont petites mais jolies.",
      "Amica|E i vicini, come sono?|Et les voisins, comment sont-ils ?",
      "Mario|Sono simpatici. La signora Rossi è molto gentile.|Ils sont sympathiques. Madame Rossi est très gentille.",
      "Amica|Hai un giardino?|Tu as un jardin ?",
      "Mario|Sì, un giardino piccolo con due alberi vecchi.|Oui, un petit jardin avec deux vieux arbres.",
    ]),
    vocabulaire: voc(["bello|beau, joli", "brutto|laid", "nuovo|nouveau, neuf", "vecchio|vieux", "giovane|jeune", "alto|grand (de taille)", "basso|petit (de taille), bas", "simpatico|sympathique", "gentile|gentil", "facile|facile", "difficile|difficile", "buono|bon", "cattivo|mauvais, méchant", "il vicino|le voisin", "l'albero|l'arbre", "molto|très, beaucoup"]),
    grammaire: {
      titre: "L'accord de l'adjectif",
      lignes: [
        "L'adjectif s'accorde avec le nom. Adjectifs en -o : quatre formes : -o, -a, -i, -e. « un ragazzo alto », « una ragazza alta », « ragazzi alti », « ragazze alte ».",
        "Adjectifs en -e : deux formes seulement : -e au singulier, -i au pluriel. « un uomo gentile », « una donna gentile », « persone gentili ».",
        "L'adjectif se place le plus souvent APRÈS le nom : « una casa grande », « un libro interessante ».",
        "« molto » devant un adjectif veut dire « très » et ne change pas : « molto bella », « molto gentili ».",
      ],
      tableau: tab(["un vicino simpatico|un voisin sympathique", "una vicina simpatica|une voisine sympathique", "i vicini simpatici|les voisins sympathiques", "le vicine simpatiche|les voisines sympathiques", "un esercizio facile|un exercice facile", "due esercizi facili|deux exercices faciles"]),
    },
    exercices: [
      trou("La casa è ___.", "La maison est neuve.", "nuova", "nuovo", "nuovi"),
      trou("I vicini sono ___.", "Les voisins sont gentils.", "gentili", "gentile", "gentila"),
      trou("Le camere sono ___.", "Les chambres sont petites.", "piccole", "piccoli", "piccola"),
      trou("Mia figlia è molto ___.", "Ma fille est très grande.", "alta", "alto", "alte"),
      ordre("Ho un giardino piccolo ma bello.", "J'ai un jardin petit mais joli."),
      ecoute("I miei vicini sono giovani e simpatici.", "Mes voisins sont jeunes et sympathiques.", "Mes voisins sont vieux et gentils.", "Ma voisine est jeune et sympathique."),
    ],
  },
  {
    id: "a1-23", niveau: "A1", titreIt: "Scusi, dov'è la stazione?", titre: "Demander son chemin", objectif: "Demander et comprendre un itinéraire en ville.",
    dialogue: dial([
      "Mario|Scusi, dov'è la stazione?|Excusez-moi, où est la gare ?",
      "Passante|Vada sempre dritto fino al semaforo.|Allez toujours tout droit jusqu'au feu.",
      "Mario|E poi?|Et ensuite ?",
      "Passante|Poi giri a sinistra. La stazione è davanti alla banca.|Ensuite tournez à gauche. La gare est en face de la banque.",
      "Mario|È lontano?|C'est loin ?",
      "Passante|No, è a cinque minuti a piedi.|Non, c'est à cinq minutes à pied.",
      "Mario|Grazie mille!|Merci beaucoup !",
    ]),
    vocabulaire: voc(["la strada|la rue, la route", "la piazza|la place", "il semaforo|le feu (tricolore)", "l'incrocio|le carrefour", "il ponte|le pont", "la banca|la banque", "la fermata|l'arrêt (de bus)", "dritto|tout droit", "a destra|à droite", "a sinistra|à gauche", "vicino|près", "lontano|loin", "fino a|jusqu'à", "davanti a|devant, en face de", "girare|tourner", "attraversare|traverser"]),
    grammaire: {
      titre: "Donner un ordre ou un conseil : l'impératif",
      lignes: [
        "À quelqu'un qu'on tutoie : verbes en -are → -a (« gira! ») ; verbes en -ere et -ire → -i (« prendi! », « senti! »).",
        "À quelqu'un qu'on vouvoie (Lei) : verbes en -are → -i (« giri! ») ; verbes en -ere et -ire → -a (« prenda! », « senta! »). C'est l'inverse du tutoiement.",
        "Verbes irréguliers utiles : andare → « va' ! » (tu), « vada! » (Lei) ; venire → « vieni! », « venga! » ; scusare → « scusa! », « scusi! ».",
        "Pour interdire en tutoyant : « non » + infinitif : « Non girare! ».",
      ],
      tableau: tab(["Gira a destra!|Tourne à droite !", "Giri a destra!|Tournez à droite !", "Prendi la prima strada!|Prends la première rue !", "Prenda la prima strada!|Prenez la première rue !", "Va' dritto!|Va tout droit !", "Vada dritto!|Allez tout droit !"]),
    },
    exercices: [
      ch("« Giri a sinistra » veut dire…", "Tournez à gauche.", "Tournez à droite.", "Allez tout droit."),
      ch("Tu vouvoies un passant. Comment demandes-tu la gare ?", "Scusi, dov'è la stazione?", "Scusa, dov'è la stazione?", "Vada alla stazione!"),
      trou("Vada sempre ___ fino al semaforo.", "Allez toujours tout droit jusqu'au feu.", "dritto", "destra", "lontano"),
      trou("La banca è ___ alla stazione.", "La banque est en face de la gare.", "davanti", "fino", "dritto"),
      ordre("È a cinque minuti a piedi.", "C'est à cinq minutes à pied."),
      ecoute("Prenda la seconda strada a destra, dopo il ponte.", "Prenez la deuxième rue à droite, après le pont.", "Prenez la première rue à gauche, après le pont.", "Prenez la deuxième rue à droite, avant la place."),
    ],
  },
  {
    id: "a1-24", niveau: "A1", titreIt: "Ieri ho mangiato una pizza", titre: "Raconter au passé : le passato prossimo", objectif: "Dire ce qu'on a fait hier, avec « avere » ou « essere ».",
    dialogue: dial([
      "Nonna|Che cosa avete fatto ieri?|Qu'avez-vous fait hier ?",
      "Mario|Siamo andati al mare con le bambine.|Nous sommes allés à la mer avec les petites.",
      "Nonna|Avete mangiato al ristorante?|Vous avez mangé au restaurant ?",
      "Mario|Sì, ho mangiato una pizza e le bambine hanno preso un gelato.|Oui, j'ai mangé une pizza et les petites ont pris une glace.",
      "Nonna|E a che ora siete tornati?|Et à quelle heure êtes-vous rentrés ?",
      "Mario|Siamo tornati alle otto. Ho dormito benissimo!|Nous sommes rentrés à huit heures. J'ai très bien dormi !",
    ]),
    vocabulaire: voc(["ho mangiato|j'ai mangé", "ho dormito|j'ai dormi", "ho capito|j'ai compris", "ho fatto|j'ai fait", "ho preso|j'ai pris", "ho visto|j'ai vu", "ho detto|j'ai dit", "ho letto|j'ai lu", "sono andato|je suis allé", "sono andata|je suis allée", "sono stato|j'ai été", "sono arrivato|je suis arrivé", "ieri sera|hier soir", "la settimana scorsa|la semaine dernière", "già|déjà", "non ancora|pas encore"]),
    grammaire: {
      titre: "Le passato prossimo (passé composé)",
      lignes: [
        "Il se forme comme en français : « avere » ou « essere » au présent + le participe passé.",
        "Participe passé : -are → -ato (mangiato) ; -ere → -uto (venduto) ; -ire → -ito (dormito).",
        "Avec « essere » (verbes de mouvement, verbes réfléchis, « essere » lui-même), le participe s'accorde avec le sujet : « Mario è andato », « Giulia è andata », « siamo andati », « le bambine sono andate ».",
        "Participes irréguliers à connaître : fare → fatto ; prendere → preso ; vedere → visto ; dire → detto ; leggere → letto ; scrivere → scritto ; essere → stato ; venire → venuto.",
        "ATTENTION : « j'ai été » se dit avec « essere » : « sono stato », « sono stata ».",
      ],
      tableau: tab(["ho mangiato, hai mangiato, ha mangiato|j'ai mangé, tu as mangé, il a mangé", "abbiamo mangiato, avete mangiato, hanno mangiato|nous avons mangé, vous avez mangé, ils ont mangé", "sono andato / andata|je suis allé / allée", "sei andato / andata|tu es allé / allée", "è andato / andata|il est allé / elle est allée", "siamo andati / andate|nous sommes allés / allées"]),
    },
    exercices: [
      trou("Ieri ___ mangiato una pizza.", "Hier, j'ai mangé une pizza.", "ho", "sono", "ha"),
      trou("Ieri Mario ___ andato al mare.", "Hier, Mario est allé à la mer.", "è", "ha", "sono"),
      trou("Le bambine sono ___ a scuola.", "Les petites filles sont allées à l'école.", "andate", "andati", "andata"),
      trou("Che cosa hai ___ ieri sera?", "Qu'as-tu fait hier soir ?", "fatto", "fato", "faciuto"),
      ch("Quel est le participe passé de « prendere » ?", "preso", "prenduto", "prendito"),
      ordre("Siamo tornati alle otto.", "Nous sommes rentrés à huit heures."),
      ecoute("Ho visto un film e ho dormito benissimo.", "J'ai vu un film et j'ai très bien dormi.", "J'ai lu un livre et j'ai très bien dormi.", "J'ai vu un film et j'ai mal dormi."),
    ],
  },
  // ---------- Niveau A2 : raconter, comparer, se débrouiller en voyage ----------
  {
    id: "a2-01", niveau: "A2", titreIt: "Da bambino giocavo sempre", titre: "L'imparfait", objectif: "Parler de ses habitudes et de ses souvenirs d'enfance.",
    dialogue: dial([
      "Figlia|Papà, com'eri da bambino?|Papa, comment étais-tu quand tu étais petit ?",
      "Mario|Ero molto vivace. Giocavo sempre a calcio con mio fratello.|J'étais très vif. Je jouais toujours au football avec mon frère.",
      "Figlia|E dove abitavate?|Et où habitiez-vous ?",
      "Mario|Abitavamo in una casa piccola, vicino al mare.|Nous habitions dans une petite maison, près de la mer.",
      "Figlia|Avevi un cane?|Tu avais un chien ?",
      "Mario|No, ma avevamo due gatti. Dormivano sul mio letto.|Non, mais nous avions deux chats. Ils dormaient sur mon lit.",
    ]),
    vocabulaire: voc(["da bambino|quand j'étais petit", "da piccola|quand j'étais petite", "una volta|autrefois", "ogni estate|chaque été", "spesso|souvent", "qualche volta|quelquefois", "il calcio|le football", "giocare|jouer", "il ricordo|le souvenir", "ricordare|se rappeler", "vivace|vif, plein d'énergie", "tranquillo|calme", "la nonna cucinava|grand-mère cuisinait", "mentre|pendant que"]),
    grammaire: {
      titre: "L'imperfetto (l'imparfait)",
      lignes: [
        "Il sert à décrire le passé et à dire ce qu'on faisait d'habitude, comme l'imparfait français.",
        "On retire -re de l'infinitif et on ajoute -vo, -vi, -va, -vamo, -vate, -vano : parlare → parlavo ; avere → avevo ; dormire → dormivo.",
        "« essere » est irrégulier : ero, eri, era, eravamo, eravate, erano.",
        "Quelques irréguliers : fare → facevo ; dire → dicevo ; bere → bevevo.",
      ],
      tableau: tab(["parlavo, parlavi, parlava|je parlais, tu parlais, il parlait", "parlavamo, parlavate, parlavano|nous parlions, vous parliez, ils parlaient", "avevo, avevi, aveva|j'avais, tu avais, il avait", "ero, eri, era|j'étais, tu étais, il était", "eravamo, eravate, erano|nous étions, vous étiez, ils étaient", "facevo, dicevo, bevevo|je faisais, je disais, je buvais"]),
    },
    exercices: [
      trou("Da bambino ___ a calcio ogni giorno.", "Quand j'étais petit, je jouais au football tous les jours.", "giocavo", "gioco", "ho giocato"),
      trou("Noi ___ vicino al mare.", "Nous habitions près de la mer.", "abitavamo", "abitavate", "abitiamo"),
      trou("Mia nonna ___ molto gentile.", "Ma grand-mère était très gentille.", "era", "ero", "aveva"),
      trou("I gatti ___ sul mio letto.", "Les chats dormaient sur mon lit.", "dormivano", "dormiva", "dormono"),
      ordre("Una volta avevamo due gatti.", "Autrefois, nous avions deux chats."),
      ecoute("Ogni estate andavamo dai nonni in Italia.", "Chaque été, nous allions chez nos grands-parents en Italie.", "Cet été, nous allons chez nos grands-parents en Italie.", "Chaque été, mes grands-parents venaient en France."),
    ],
  },
  {
    id: "a2-02", niveau: "A2", titreIt: "Mentre dormivo, è arrivato", titre: "Passé composé ou imparfait ?", objectif: "Choisir entre le passato prossimo et l'imperfetto dans un récit.",
    dialogue: dial([
      "Amico|Com'è andato il viaggio?|Comment s'est passé le voyage ?",
      "Mario|Bene! Faceva bel tempo e il treno era puntuale.|Bien ! Il faisait beau et le train était à l'heure.",
      "Amico|Che cosa hai fatto sabato?|Qu'as-tu fait samedi ?",
      "Mario|Ho visitato il centro. Mentre camminavo, ho incontrato un cugino!|J'ai visité le centre. Pendant que je marchais, j'ai rencontré un cousin !",
      "Amico|Davvero? Non lo sapevi?|Vraiment ? Tu ne le savais pas ?",
      "Mario|No! Non lo vedevo da dieci anni.|Non ! Je ne le voyais plus depuis dix ans.",
    ]),
    vocabulaire: voc(["il viaggio|le voyage", "puntuale|à l'heure", "visitare|visiter", "camminare|marcher", "incontrare|rencontrer", "davvero?|vraiment ?", "all'improvviso|tout à coup", "prima|avant", "dopo|après", "da dieci anni|depuis dix ans", "faceva bel tempo|il faisait beau", "pioveva|il pleuvait", "ero stanco|j'étais fatigué", "è successo|c'est arrivé"]),
    grammaire: {
      titre: "Passato prossimo ou imperfetto ?",
      lignes: [
        "Le passato prossimo raconte un FAIT terminé, une action précise : « Ieri ho visitato Roma ».",
        "L'imperfetto décrit le DÉCOR (temps, état, âge) ou une habitude : « Faceva caldo », « Avevo dieci anni », « Andavo spesso al mare ».",
        "Dans une même phrase : l'action en cours est à l'imperfetto, le fait qui arrive est au passato prossimo : « Mentre dormivo, è arrivato Paolo ».",
        "C'est la même logique qu'en français entre l'imparfait et le passé composé.",
      ],
      tableau: tab(["Ieri ho lavorato.|Hier, j'ai travaillé.", "Lavoravo ogni giorno.|Je travaillais tous les jours.", "Faceva freddo.|Il faisait froid.", "Ho preso il cappotto.|J'ai pris mon manteau.", "Mentre mangiavo, ha telefonato.|Pendant que je mangeais, il a téléphoné.", "Avevo fame e ho mangiato.|J'avais faim et j'ai mangé."]),
    },
    exercices: [
      trou("Ieri ___ il centro di Napoli.", "Hier, j'ai visité le centre de Naples.", "ho visitato", "visitavo", "visito"),
      trou("Da piccolo ___ spesso al mare.", "Quand j'étais petit, j'allais souvent à la mer.", "andavo", "sono andato", "vado"),
      trou("Mentre ___, ho incontrato un amico.", "Pendant que je marchais, j'ai rencontré un ami.", "camminavo", "ho camminato", "cammino"),
      trou("___ bel tempo e siamo usciti.", "Il faisait beau et nous sommes sortis.", "Faceva", "Ha fatto", "Fa"),
      ordre("Il treno era puntuale.", "Le train était à l'heure."),
      ecoute("Mentre dormivo, è arrivata mia sorella.", "Pendant que je dormais, ma sœur est arrivée.", "Pendant que ma sœur dormait, je suis arrivé.", "Ma sœur dormait quand je suis parti."),
    ],
  },
  {
    id: "a2-03", niveau: "A2", titreIt: "Lo prendo!", titre: "Les pronoms : le, la, les", objectif: "Ne pas répéter le nom : lo, la, li, le.",
    dialogue: dial([
      "Commessa|Le piace questa giacca?|Cette veste vous plaît ?",
      "Mario|Sì, la provo subito. E quei pantaloni, li avete in blu?|Oui, je l'essaie tout de suite. Et ce pantalon, vous l'avez en bleu ?",
      "Commessa|Certo, li porto subito.|Bien sûr, je l'apporte tout de suite.",
      "Mario|La giacca è perfetta. La prendo.|La veste est parfaite. Je la prends.",
      "Commessa|E le scarpe?|Et les chaussures ?",
      "Mario|Non le compro oggi, grazie.|Je ne les achète pas aujourd'hui, merci.",
    ]),
    vocabulaire: voc(["lo|le (masculin)", "la|la (féminin)", "li|les (masculin)", "le|les (féminin)", "la giacca|la veste", "i pantaloni|le pantalon", "la camicia|la chemise", "la gonna|la jupe", "il maglione|le pull", "provare|essayer", "portare|porter, apporter", "comprare|acheter", "subito|tout de suite", "perfetto|parfait"]),
    grammaire: {
      titre: "Les pronoms compléments directs",
      lignes: [
        "Ils remplacent un nom déjà cité : lo (le), la (la), li (les, masculin), le (les, féminin).",
        "Ils se placent DEVANT le verbe conjugué : « La prendo », « Non li compro ».",
        "Avec un infinitif, ils se collent à la fin : « Voglio provarla » (ou « La voglio provare »).",
        "Devant une voyelle ou « h », « lo » et « la » deviennent souvent « l' » : « L'ho visto ».",
        "« i pantaloni » est un pluriel en italien : on dit donc « li ».",
      ],
      tableau: tab(["Prendo il libro. → Lo prendo.|Je prends le livre. → Je le prends.", "Compro la giacca. → La compro.|J'achète la veste. → Je l'achète.", "Vedo i bambini. → Li vedo.|Je vois les enfants. → Je les vois.", "Chiamo le amiche. → Le chiamo.|J'appelle mes amies. → Je les appelle.", "Non lo so.|Je ne le sais pas.", "Voglio vederla.|Je veux la voir."]),
    },
    exercices: [
      trou("La giacca è bella. ___ prendo.", "La veste est jolie. Je la prends.", "La", "Lo", "Le"),
      trou("I pantaloni? ___ provo subito.", "Le pantalon ? Je l'essaie tout de suite.", "Li", "Lo", "Le"),
      trou("Le scarpe sono care. Non ___ compro.", "Les chaussures sont chères. Je ne les achète pas.", "le", "li", "la"),
      trou("Il caffè? ___ bevo senza zucchero.", "Le café ? Je le bois sans sucre.", "Lo", "La", "Li"),
      ordre("Non le compro oggi.", "Je ne les achète pas aujourd'hui."),
      ecoute("Mi piace questa camicia, la provo.", "Cette chemise me plaît, je l'essaie.", "Ce pull me plaît, je l'achète.", "Je n'aime pas cette chemise, je ne l'essaie pas."),
    ],
  },
  {
    id: "a2-04", niveau: "A2", titreIt: "Gli telefono stasera", titre: "Les pronoms : lui, leur, me, te", objectif: "Dire à qui : mi, ti, gli, le, ci, vi.",
    dialogue: dial([
      "Moglie|Hai telefonato a tuo padre?|Tu as téléphoné à ton père ?",
      "Mario|Non ancora. Gli telefono stasera.|Pas encore. Je lui téléphone ce soir.",
      "Moglie|E a tua madre, che cosa regali?|Et à ta mère, qu'est-ce que tu offres ?",
      "Mario|Le regalo un libro di cucina. Che ne dici?|Je lui offre un livre de cuisine. Qu'en dis-tu ?",
      "Moglie|Bella idea. Mi dai una mano con i pacchi?|Bonne idée. Tu me donnes un coup de main avec les paquets ?",
      "Mario|Certo, ti aiuto subito.|Bien sûr, je t'aide tout de suite.",
    ]),
    vocabulaire: voc(["mi|me, à moi", "ti|te, à toi", "gli|lui (à lui), leur", "le|lui (à elle)", "ci|nous, à nous", "vi|vous, à vous", "telefonare a|téléphoner à", "regalare|offrir", "scrivere a|écrire à", "chiedere a|demander à", "rispondere a|répondre à", "il regalo|le cadeau", "il pacco|le paquet", "dare una mano|donner un coup de main"]),
    grammaire: {
      titre: "Les pronoms compléments indirects",
      lignes: [
        "Ils répondent à la question « à qui ? » : mi, ti, gli (à lui), le (à elle), ci, vi, gli (à eux, à elles).",
        "Ils se placent devant le verbe : « Gli scrivo » = « Je lui écris ».",
        "ATTENTION : « à elle » se dit « le », et « à lui » se dit « gli ». Pour vouvoyer : « Le » (« Le telefono domani, signora »).",
        "Les verbes « telefonare », « rispondere », « chiedere » se construisent avec « a », comme en français.",
        "« aiutare » et « ringraziare » sont directs : « ti aiuto », « La ringrazio ».",
      ],
      tableau: tab(["Mi scrivi?|Tu m'écris ?", "Ti telefono domani.|Je te téléphone demain.", "Gli regalo un libro.|Je lui offre un livre (à lui).", "Le regalo un libro.|Je lui offre un livre (à elle).", "Ci dai una mano?|Tu nous donnes un coup de main ?", "Vi rispondo subito.|Je vous réponds tout de suite."]),
    },
    exercices: [
      trou("Mio padre? ___ telefono stasera.", "Mon père ? Je lui téléphone ce soir.", "Gli", "Le", "Lo"),
      trou("Mia madre? ___ regalo un libro.", "Ma mère ? Je lui offre un livre.", "Le", "Gli", "La"),
      trou("___ dai una mano, per favore?", "Tu me donnes un coup de main, s'il te plaît ?", "Mi", "Ti", "Gli"),
      trou("Bambini, ___ leggo una storia.", "Les enfants, je vous lis une histoire.", "vi", "ci", "gli"),
      ordre("Ti telefono domani sera.", "Je te téléphone demain soir."),
      ecoute("Le scrivo una lettera e gli mando una foto.", "Je lui écris une lettre (à elle) et je lui envoie une photo (à lui).", "Je leur écris une lettre et elle m'envoie une photo.", "Il m'écrit une lettre et je lui envoie une photo."),
    ],
  },
  {
    id: "a2-05", niveau: "A2", titreIt: "L'anno prossimo andrò a Napoli", titre: "Le futur", objectif: "Parler de ses projets au futur.",
    dialogue: dial([
      "Cugino|Quando verrete in Italia?|Quand viendrez-vous en Italie ?",
      "Mario|Verremo l'estate prossima. Resteremo tre settimane.|Nous viendrons l'été prochain. Nous resterons trois semaines.",
      "Cugino|Che bello! Dove dormirete?|Super ! Où dormirez-vous ?",
      "Mario|Prenderemo una casa in affitto. Le bambine saranno felici.|Nous louerons une maison. Les petites seront heureuses.",
      "Cugino|Vi farò vedere il paese dei nonni.|Je vous ferai voir le village des grands-parents.",
      "Mario|Grazie! Sarà un viaggio bellissimo.|Merci ! Ce sera un très beau voyage.",
    ]),
    vocabulaire: voc(["l'anno prossimo|l'année prochaine", "l'estate prossima|l'été prochain", "tra un mese|dans un mois", "dopodomani|après-demain", "restare|rester", "il paese|le village, le pays", "in affitto|en location", "felice|heureux", "il progetto|le projet", "sperare|espérer", "forse|peut-être", "sicuramente|sûrement", "bellissimo|très beau", "prima o poi|tôt ou tard"]),
    grammaire: {
      titre: "Le futuro semplice (futur simple)",
      lignes: [
        "Terminaisons : -ò, -ai, -à, -emo, -ete, -anno, ajoutées à l'infinitif sans son -e final.",
        "Les verbes en -are changent le « a » en « e » : parlare → parlerò ; restare → resterò. Les autres : prendere → prenderò ; dormire → dormirò.",
        "Irréguliers courants : essere → sarò ; avere → avrò ; andare → andrò ; fare → farò ; venire → verrò ; potere → potrò ; dovere → dovrò ; vedere → vedrò.",
        "Dans la langue de tous les jours, on emploie souvent le présent pour un futur proche : « Domani vado a Roma ».",
      ],
      tableau: tab(["parlerò, parlerai, parlerà|je parlerai, tu parleras, il parlera", "parleremo, parlerete, parleranno|nous parlerons, vous parlerez, ils parleront", "sarò, sarai, sarà|je serai, tu seras, il sera", "avrò, avrai, avrà|j'aurai, tu auras, il aura", "andrò, farò, verrò|j'irai, je ferai, je viendrai", "potrò, dovrò, vedrò|je pourrai, je devrai, je verrai"]),
    },
    exercices: [
      trou("L'anno prossimo ___ a Napoli.", "L'année prochaine, j'irai à Naples.", "andrò", "andavo", "vado"),
      trou("Noi ___ tre settimane.", "Nous resterons trois semaines.", "resteremo", "resterete", "restiamo"),
      trou("Le bambine ___ felici.", "Les petites filles seront heureuses.", "saranno", "sarà", "erano"),
      trou("Domani ___ molto freddo.", "Demain, il fera très froid.", "farà", "faceva", "ha fatto"),
      ordre("Sarà un viaggio bellissimo.", "Ce sera un très beau voyage."),
      ecoute("Tra un mese verremo in Italia e vedremo i nonni.", "Dans un mois, nous viendrons en Italie et nous verrons les grands-parents.", "Il y a un mois, nous sommes venus en Italie et nous avons vu les grands-parents.", "Dans un an, nous irons en Italie avec les grands-parents."),
    ],
  },
  {
    id: "a2-06", niveau: "A2", titreIt: "Più bello, bellissimo", titre: "Comparer", objectif: "Comparer deux choses et dire « le plus », « très ».",
    dialogue: dial([
      "Agente|Ho due appartamenti. Il primo è più grande del secondo.|J'ai deux appartements. Le premier est plus grand que le second.",
      "Mario|E il prezzo?|Et le prix ?",
      "Agente|Il secondo è meno caro, ma è più lontano dal centro.|Le second est moins cher, mais il est plus loin du centre.",
      "Mario|Qual è il più luminoso?|Lequel est le plus lumineux ?",
      "Agente|Il primo. Ha una vista bellissima.|Le premier. Il a une vue magnifique.",
      "Mario|Allora preferisco il primo: è il migliore.|Alors je préfère le premier : c'est le meilleur.",
    ]),
    vocabulaire: voc(["più|plus", "meno|moins", "come|comme, aussi… que", "migliore|meilleur", "peggiore|pire", "meglio|mieux", "il prezzo|le prix", "la vista|la vue", "luminoso|lumineux", "comodo|confortable, pratique", "rumoroso|bruyant", "economico|bon marché", "il più grande|le plus grand", "troppo|trop"]),
    grammaire: {
      titre: "Le comparatif et le superlatif",
      lignes: [
        "« più… di » = plus… que ; « meno… di » = moins… que : « Roma è più grande di Napoli ». « di » se soude à l'article : « del », « della ».",
        "« (così)… come » = aussi… que : « È alto come suo padre ».",
        "Le plus… : article + più : « il più bello », « la più cara ».",
        "Très… : on remplace la dernière voyelle par -issimo : bello → bellissimo ; cara → carissima.",
        "Irréguliers : buono → migliore (meilleur) ; cattivo → peggiore (pire) ; bene → meglio (mieux).",
      ],
      tableau: tab(["più grande di|plus grand que", "meno caro di|moins cher que", "alto come me|aussi grand que moi", "il più bello|le plus beau", "bellissimo|très beau", "il migliore|le meilleur"]),
    },
    exercices: [
      trou("Roma è ___ grande di Napoli.", "Rome est plus grande que Naples.", "più", "meno", "come"),
      trou("Questo appartamento è meno caro ___ primo.", "Cet appartement est moins cher que le premier.", "del", "che", "come"),
      trou("È il ristorante ___ della città.", "C'est le meilleur restaurant de la ville.", "migliore", "meglio", "più buono che"),
      ch("Comment dit-on « très belle » en un mot ?", "bellissima", "più bella", "bellona"),
      ordre("Il secondo è più lontano dal centro.", "Le second est plus loin du centre."),
      ecoute("Mia figlia è alta come me.", "Ma fille est aussi grande que moi.", "Ma fille est plus grande que moi.", "Ma fille est moins grande que moi."),
    ],
  },
  {
    id: "a2-07", niveau: "A2", titreIt: "Vorrei, potrebbe…", titre: "Le conditionnel de politesse", objectif: "Demander poliment et exprimer un souhait.",
    dialogue: dial([
      "Mario|Buongiorno. Vorrei prenotare una camera per due notti.|Bonjour. Je voudrais réserver une chambre pour deux nuits.",
      "Receptionist|Certo. Preferirebbe una camera con vista sul mare?|Bien sûr. Préféreriez-vous une chambre avec vue sur la mer ?",
      "Mario|Sì, mi piacerebbe molto. Quanto costerebbe?|Oui, cela me plairait beaucoup. Combien cela coûterait-il ?",
      "Receptionist|Novanta euro a notte, colazione compresa.|Quatre-vingt-dix euros la nuit, petit déjeuner compris.",
      "Mario|Perfetto. Potrebbe svegliarmi alle sette?|Parfait. Pourriez-vous me réveiller à sept heures ?",
      "Receptionist|Senz'altro. Mi dà un documento, per favore?|Sans faute. Vous me donnez une pièce d'identité, s'il vous plaît ?",
    ]),
    vocabulaire: voc(["vorrei|je voudrais", "potrei|je pourrais", "dovrei|je devrais", "mi piacerebbe|j'aimerais", "sarebbe|ce serait", "potrebbe…?|pourriez-vous… ?", "la camera|la chambre", "la notte|la nuit", "compreso|compris", "il documento|la pièce d'identité", "senz'altro|sans faute, bien sûr", "la chiave|la clé", "il piano|l'étage", "l'ascensore|l'ascenseur"]),
    grammaire: {
      titre: "Le condizionale presente (conditionnel présent)",
      lignes: [
        "Il sert à demander poliment, à exprimer un souhait ou à donner un conseil.",
        "Même radical que le futur, avec les terminaisons -ei, -esti, -ebbe, -emmo, -este, -ebbero : parlerò → parlerei.",
        "Mêmes irréguliers qu'au futur : essere → sarei ; avere → avrei ; volere → vorrei ; potere → potrei ; dovere → dovrei ; fare → farei.",
        "« Dovresti riposarti » = « Tu devrais te reposer » : c'est la façon courante de donner un conseil.",
      ],
      tableau: tab(["vorrei, vorresti, vorrebbe|je voudrais, tu voudrais, il voudrait", "vorremmo, vorreste, vorrebbero|nous voudrions, vous voudriez, ils voudraient", "potrei, potresti, potrebbe|je pourrais, tu pourrais, il pourrait", "dovrei, dovresti, dovrebbe|je devrais, tu devrais, il devrait", "sarei, avrei, farei|je serais, j'aurais, je ferais", "mi piacerebbe|j'aimerais"]),
    },
    exercices: [
      trou("___ prenotare una camera, per favore.", "Je voudrais réserver une chambre, s'il vous plaît.", "Vorrei", "Voglio", "Vorrò"),
      trou("Scusi, ___ ripetere?", "Excusez-moi, pourriez-vous répéter ?", "potrebbe", "potrà", "poteva"),
      trou("Mi ___ visitare la Sicilia.", "J'aimerais visiter la Sicile.", "piacerebbe", "piace", "piacerà"),
      trou("Sei stanco: ___ riposarti.", "Tu es fatigué : tu devrais te reposer.", "dovresti", "dovrai", "dovevi"),
      ordre("Quanto costerebbe una camera?", "Combien coûterait une chambre ?"),
      ecoute("Vorremmo una camera con vista sul mare.", "Nous voudrions une chambre avec vue sur la mer.", "Je voudrais une chambre avec vue sur le jardin.", "Nous avons une chambre avec vue sur la mer."),
    ],
  },
  {
    id: "a2-08", niveau: "A2", titreIt: "Ci vado, ne prendo due", titre: "Les petits mots « ci » et « ne »", objectif: "Dire « y » et « en » : ci vado, ne voglio.",
    dialogue: dial([
      "Fruttivendolo|Buongiorno! Vuole delle mele?|Bonjour ! Vous voulez des pommes ?",
      "Mario|Sì, ne prendo un chilo.|Oui, j'en prends un kilo.",
      "Fruttivendolo|E pomodori? Ne ho di bellissimi.|Et des tomates ? J'en ai de très belles.",
      "Mario|No grazie, ne ho ancora a casa.|Non merci, j'en ai encore à la maison.",
      "Fruttivendolo|Va spesso al mercato?|Vous allez souvent au marché ?",
      "Mario|Ci vado ogni sabato. Ci vengo con le mie figlie.|J'y vais chaque samedi. J'y viens avec mes filles.",
    ]),
    vocabulaire: voc(["ci|y (là)", "ne|en", "un chilo|un kilo", "mezzo chilo|une livre (un demi-kilo)", "un etto|cent grammes", "un litro|un litre", "il mercato|le marché", "il fruttivendolo|le marchand de fruits et légumes", "ancora|encore", "abbastanza|assez", "qualche|quelques", "nessuno|aucun, personne", "ci penso io|je m'en occupe", "non ne ho|je n'en ai pas"]),
    grammaire: {
      titre: "« ci » (y) et « ne » (en)",
      lignes: [
        "« ci » remplace un lieu : « Vai a Roma? — Sì, ci vado domani ». C'est le « y » français.",
        "« ne » remplace une quantité ou « di + quelque chose » : « Quante mele vuoi? — Ne voglio tre ». C'est le « en » français.",
        "Les deux se placent devant le verbe : « Non ci vado », « Non ne voglio ».",
        "« ci » sert aussi dans « c'è / ci sono » et dans « ci penso » (j'y pense), « ci credo » (j'y crois).",
        "Pour « du, de la, des » : « del pane », « della frutta », « delle mele ».",
      ],
      tableau: tab(["Ci vado domani.|J'y vais demain.", "Non ci vengo.|Je n'y viens pas.", "Ne prendo due.|J'en prends deux.", "Non ne ho.|Je n'en ai pas.", "Ne parliamo dopo.|Nous en parlons après.", "Ci penso io.|Je m'en occupe."]),
    },
    exercices: [
      trou("Quante mele vuole? — ___ prendo tre.", "Combien de pommes voulez-vous ? — J'en prends trois.", "Ne", "Ci", "Le"),
      trou("Vai al mercato? — Sì, ___ vado ogni sabato.", "Tu vas au marché ? — Oui, j'y vais chaque samedi.", "ci", "ne", "lo"),
      trou("Hai dei pomodori? — No, non ___ ho.", "Tu as des tomates ? — Non, je n'en ai pas.", "ne", "ci", "li"),
      trou("Vorrei ___ pane, per favore.", "Je voudrais du pain, s'il vous plaît.", "del", "di", "della"),
      ordre("Ci vado con le mie figlie.", "J'y vais avec mes filles."),
      ecoute("Ne prendo mezzo chilo, grazie.", "J'en prends une livre, merci.", "J'en prends un kilo, merci.", "Je n'en prends pas, merci."),
    ],
  },
  {
    id: "a2-09", niveau: "A2", titreIt: "Questo o quello?", titre: "Faire des achats : questo, quello", objectif: "Montrer, choisir une taille et une couleur dans un magasin.",
    dialogue: dial([
      "Mario|Scusi, quanto costa quel maglione in vetrina?|Excusez-moi, combien coûte ce pull en vitrine ?",
      "Commessa|Quello rosso? Costa cinquanta euro.|Le rouge ? Il coûte cinquante euros.",
      "Mario|Che taglia è? Io porto la media.|C'est quelle taille ? Je fais du M.",
      "Commessa|Questa è una media. Vuole provarlo?|Celui-ci est un M. Vous voulez l'essayer ?",
      "Mario|Sì, grazie. Dov'è il camerino?|Oui, merci. Où est la cabine d'essayage ?",
      "Mario|Mi sta un po' stretto. Avete una taglia più grande?|Il me serre un peu. Vous avez une taille au-dessus ?",
    ]),
    vocabulaire: voc(["questo|ce… -ci, celui-ci", "quello|ce… -là, celui-là", "la taglia|la taille (vêtement)", "il numero|la pointure", "la vetrina|la vitrine", "il camerino|la cabine d'essayage", "stretto|serré, étroit", "largo|large", "lungo|long", "corto|court", "lo sconto|la réduction", "il colore|la couleur", "mi sta bene|ça me va bien", "la cassa|la caisse"]),
    grammaire: {
      titre: "Les démonstratifs « questo » et « quello »",
      lignes: [
        "« questo » montre ce qui est PRÈS : questo, questa, questi, queste.",
        "« quello » montre ce qui est LOIN. Devant un nom, il se comporte comme l'article défini : quel libro, quello zaino, quell'amico, quella casa, quei libri, quegli amici, quelle case.",
        "Seuls (sans nom), ils signifient « celui-ci », « celui-là » : « Preferisco quello ».",
        "« Mi sta bene » = « ça me va bien » ; « Mi sta stretto » = « ça me serre ».",
      ],
      tableau: tab(["questo maglione|ce pull-ci", "questa giacca|cette veste-ci", "quel maglione|ce pull-là", "quella giacca|cette veste-là", "quei pantaloni|ce pantalon-là", "quelle scarpe|ces chaussures-là"]),
    },
    exercices: [
      trou("Quanto costa ___ maglione in vetrina?", "Combien coûte ce pull-là, en vitrine ?", "quel", "quello", "quella"),
      trou("___ scarpe sono troppo strette.", "Ces chaussures-ci sont trop serrées.", "Queste", "Questi", "Questa"),
      trou("Preferisco ___ pantaloni neri.", "Je préfère ce pantalon noir, là-bas.", "quei", "quelli", "quel"),
      ch("Le vêtement est trop petit. Que dis-tu ?", "Mi sta stretto.", "Mi sta bene.", "È in saldo."),
      ordre("Avete una taglia più grande?", "Vous avez une taille au-dessus ?"),
      ecoute("Questa giacca mi sta bene, la prendo.", "Cette veste me va bien, je la prends.", "Cette veste me serre, je ne la prends pas.", "Ce pull me va bien, je le prends."),
    ],
  },
  {
    id: "a2-10", niveau: "A2", titreIt: "Mi fa male la testa", titre: "La santé : chez le médecin", objectif: "Dire où l'on a mal et comprendre un conseil du médecin.",
    dialogue: dial([
      "Dottoressa|Buongiorno. Che cosa si sente?|Bonjour. Que ressentez-vous ?",
      "Mario|Mi fa male la gola e ho un po' di febbre.|J'ai mal à la gorge et j'ai un peu de fièvre.",
      "Dottoressa|Da quanto tempo?|Depuis combien de temps ?",
      "Mario|Da tre giorni. Ho anche la tosse.|Depuis trois jours. J'ai aussi de la toux.",
      "Dottoressa|Deve riposare e bere molto. Prenda questo sciroppo due volte al giorno.|Vous devez vous reposer et boire beaucoup. Prenez ce sirop deux fois par jour.",
      "Mario|Grazie, dottoressa. Dov'è la farmacia più vicina?|Merci, docteur. Où est la pharmacie la plus proche ?",
    ]),
    vocabulaire: voc(["mi fa male|j'ai mal à (une chose)", "mi fanno male|j'ai mal à (plusieurs choses)", "la testa|la tête", "la gola|la gorge", "la pancia|le ventre", "la schiena|le dos", "il dente|la dent", "la febbre|la fièvre", "la tosse|la toux", "il raffreddore|le rhume", "la medicina|le médicament", "la ricetta|l'ordonnance", "stare male|aller mal", "guarire|guérir", "da tre giorni|depuis trois jours"]),
    grammaire: {
      titre: "Dire qu'on a mal",
      lignes: [
        "« Mi fa male » + une chose au singulier ; « Mi fanno male » + plusieurs choses : « Mi fa male la testa », « Mi fanno male i denti ». Comme « piacere ».",
        "On peut aussi dire « Ho mal di testa », « Ho mal di gola », « Ho mal di pancia ».",
        "Devant une partie du corps, on met l'article, pas le possessif : « Mi fa male LA schiena ».",
        "« da » + durée = depuis : « da tre giorni ». Le verbe reste au présent : « Sto male da ieri ».",
      ],
      tableau: tab(["Mi fa male la testa.|J'ai mal à la tête.", "Mi fanno male i piedi.|J'ai mal aux pieds.", "Ho mal di gola.|J'ai mal à la gorge.", "Ho la febbre.|J'ai de la fièvre.", "Sto male da ieri.|Je vais mal depuis hier.", "Ho bisogno di un medico.|J'ai besoin d'un médecin."]),
    },
    exercices: [
      trou("Mi ___ male la gola.", "J'ai mal à la gorge.", "fa", "fanno", "ho"),
      trou("Mi ___ male i denti.", "J'ai mal aux dents.", "fanno", "fa", "sono"),
      trou("Sto male ___ tre giorni.", "Je vais mal depuis trois jours.", "da", "per", "di"),
      trou("Ho mal ___ testa.", "J'ai mal à la tête.", "di", "a", "da"),
      ordre("Dov'è la farmacia più vicina?", "Où est la pharmacie la plus proche ?"),
      ecoute("Ho la febbre e mi fa male la schiena.", "J'ai de la fièvre et j'ai mal au dos.", "J'ai de la toux et j'ai mal à la tête.", "J'ai de la fièvre et j'ai mal au ventre."),
    ],
  },
  {
    id: "a2-11", niveau: "A2", titreIt: "Sto imparando l'italiano", titre: "Être en train de", objectif: "Dire ce qu'on est en train de faire, ou sur le point de faire.",
    dialogue: dial([
      "Zia|Pronto, Mario? Che cosa stai facendo?|Allô, Mario ? Qu'es-tu en train de faire ?",
      "Mario|Sto cucinando. Le bambine stanno guardando un cartone.|Je suis en train de cuisiner. Les petites regardent un dessin animé.",
      "Zia|Disturbo?|Je dérange ?",
      "Mario|No, no. Sto imparando l'italiano, sai?|Non, non. J'apprends l'italien, tu sais ?",
      "Zia|Bravissimo! Stai parlando molto bene.|Bravo ! Tu parles très bien.",
      "Mario|Grazie! Scusa, sto per uscire. Ti richiamo più tardi.|Merci ! Excuse-moi, je suis sur le point de sortir. Je te rappelle plus tard.",
    ]),
    vocabulaire: voc(["pronto?|allô ?", "sto facendo|je suis en train de faire", "sto per uscire|je suis sur le point de sortir", "cucinare|cuisiner", "imparare|apprendre", "uscire|sortir", "disturbare|déranger", "richiamare|rappeler", "il cartone|le dessin animé", "in questo momento|en ce moment", "più tardi|plus tard", "un attimo|un instant", "occupato|occupé", "libero|libre"]),
    grammaire: {
      titre: "« stare » + gérondif, et « stare per »",
      lignes: [
        "Pour une action en cours : « stare » au présent + le gérondif. C'est le « être en train de » français.",
        "Gérondif : -are → -ando (parlando) ; -ere et -ire → -endo (leggendo, dormendo).",
        "Irréguliers : fare → facendo ; dire → dicendo ; bere → bevendo.",
        "« stare per » + infinitif = être sur le point de : « Sto per partire ».",
        "Au téléphone, on répond « Pronto? ».",
      ],
      tableau: tab(["sto parlando|je suis en train de parler", "stai leggendo|tu es en train de lire", "sta dormendo|il est en train de dormir", "stiamo mangiando|nous sommes en train de manger", "stanno facendo|ils sont en train de faire", "sto per partire|je suis sur le point de partir"]),
    },
    exercices: [
      trou("Che cosa stai ___?", "Qu'es-tu en train de faire ?", "facendo", "fare", "fatto"),
      trou("Le bambine stanno ___.", "Les petites filles sont en train de dormir.", "dormendo", "dormando", "dormire"),
      trou("Io ___ cucinando.", "Je suis en train de cuisiner.", "sto", "sono", "ho"),
      trou("Sto ___ uscire.", "Je suis sur le point de sortir.", "per", "a", "di"),
      ordre("Sto imparando l'italiano.", "Je suis en train d'apprendre l'italien."),
      ecoute("In questo momento stiamo mangiando, ti richiamo più tardi.", "En ce moment nous sommes en train de manger, je te rappelle plus tard.", "En ce moment je suis en train de travailler, rappelle-moi plus tard.", "Nous avons mangé, je te rappelle tout de suite."),
    ],
  },
  {
    id: "a2-12", niveau: "A2", titreIt: "Il treno che parte alle nove", titre: "En voyage : « che » et « cui »", objectif: "Acheter un billet et relier deux phrases avec « che ».",
    dialogue: dial([
      "Mario|Buongiorno. Un biglietto per Roma, per favore.|Bonjour. Un billet pour Rome, s'il vous plaît.",
      "Impiegato|Solo andata o andata e ritorno?|Aller simple ou aller-retour ?",
      "Mario|Andata e ritorno. Il treno che parte alle nove è diretto?|Aller-retour. Le train qui part à neuf heures est direct ?",
      "Impiegato|No, deve cambiare a Bologna. Quello che parte alle dieci è diretto.|Non, vous devez changer à Bologne. Celui qui part à dix heures est direct.",
      "Mario|Allora prendo quello. Da quale binario parte?|Alors je prends celui-là. De quelle voie part-il ?",
      "Impiegato|Dal binario tre. Ecco il biglietto che ha chiesto.|De la voie trois. Voici le billet que vous avez demandé.",
    ]),
    vocabulaire: voc(["il biglietto|le billet", "solo andata|aller simple", "andata e ritorno|aller-retour", "il binario|la voie, le quai", "diretto|direct", "cambiare|changer", "la coincidenza|la correspondance", "il ritardo|le retard", "la partenza|le départ", "l'arrivo|l'arrivée", "il posto|la place", "la valigia|la valise", "che|qui, que", "la città in cui abito|la ville où j'habite"]),
    grammaire: {
      titre: "Les relatifs « che » et « cui »",
      lignes: [
        "« che » veut dire à la fois « qui » et « que », et ne change jamais : « il treno che parte » (qui part), « il biglietto che compro » (que j'achète).",
        "Après une préposition, on emploie « cui » : « la città in cui abito » (où j'habite), « l'amico con cui viaggio » (avec qui je voyage), « il motivo per cui studio » (pour lequel j'étudie).",
        "« quello che » = celui qui, ce que : « Quello che parte alle dieci », « Non capisco quello che dici ».",
        "Contrairement au français, « che » ne s'élide pas devant une voyelle.",
      ],
      tableau: tab(["il treno che parte|le train qui part", "il libro che leggo|le livre que je lis", "la città in cui abito|la ville où j'habite", "l'amico con cui viaggio|l'ami avec qui je voyage", "quello che voglio|ce que je veux", "la ragione per cui studio|la raison pour laquelle j'étudie"]),
    },
    exercices: [
      trou("Il treno ___ parte alle nove è diretto.", "Le train qui part à neuf heures est direct.", "che", "cui", "chi"),
      trou("È la città in ___ abita mio padre.", "C'est la ville où habite mon père.", "cui", "che", "quale"),
      trou("Ecco il biglietto ___ ha chiesto.", "Voici le billet que vous avez demandé.", "che", "cui", "di"),
      ch("« Andata e ritorno » veut dire…", "aller-retour", "aller simple", "correspondance"),
      ordre("Da quale binario parte il treno?", "De quelle voie part le train ?"),
      ecoute("Il treno per Roma parte dal binario tre con dieci minuti di ritardo.", "Le train pour Rome part de la voie trois avec dix minutes de retard.", "Le train pour Rome arrive voie dix avec trois minutes de retard.", "Le train de Rome part de la voie trois à dix heures."),
    ],
  },
  {
    id: "a2-13", niveau: "A2", titreIt: "Mi sono alzato presto", titre: "Les verbes réfléchis au passé", objectif: "Raconter sa journée d'hier avec les verbes en « -si ».",
    dialogue: dial([
      "Collega|Sei stanco stamattina?|Tu es fatigué ce matin ?",
      "Mario|Sì, mi sono alzato alle cinque.|Oui, je me suis levé à cinq heures.",
      "Collega|Perché così presto?|Pourquoi si tôt ?",
      "Mario|Le bambine si sono svegliate e non si sono più addormentate.|Les petites se sont réveillées et ne se sont plus rendormies.",
      "Collega|E tua moglie?|Et ta femme ?",
      "Mario|Si è arrabbiata un po', poi ci siamo messi a ridere.|Elle s'est un peu fâchée, puis nous nous sommes mis à rire.",
    ]),
    vocabulaire: voc(["mi sono alzato|je me suis levé", "mi sono alzata|je me suis levée", "ti sei divertito?|tu t'es amusé ?", "si è arrabbiata|elle s'est fâchée", "ci siamo incontrati|nous nous sommes rencontrés", "si sono sposati|ils se sont mariés", "stamattina|ce matin", "così presto|si tôt", "ridere|rire", "mettersi a|se mettre à", "dimenticarsi|oublier", "ricordarsi|se souvenir", "fermarsi|s'arrêter", "sedersi|s'asseoir"]),
    grammaire: {
      titre: "Le passato prossimo des verbes réfléchis",
      lignes: [
        "Les verbes réfléchis prennent TOUJOURS « essere » : « mi sono lavato », jamais « mi ho lavato ».",
        "Le participe s'accorde donc avec le sujet : alzato, alzata, alzati, alzate.",
        "Ordre des mots : pronom + essere + participe : « Ci siamo divertiti ». À la forme négative : « Non mi sono divertito ».",
        "Participes irréguliers utiles : mettersi → messo ; sedersi → seduto ; accorgersi → accorto.",
      ],
      tableau: tab(["mi sono alzato / alzata|je me suis levé / levée", "ti sei alzato / alzata|tu t'es levé / levée", "si è alzato / alzata|il s'est levé / elle s'est levée", "ci siamo alzati / alzate|nous nous sommes levés / levées", "vi siete alzati / alzate|vous vous êtes levés / levées", "si sono alzati / alzate|ils se sont levés / elles se sont levées"]),
    },
    exercices: [
      trou("Stamattina mi ___ alzato alle sei.", "Ce matin, je me suis levé à six heures.", "sono", "ho", "è"),
      trou("Le bambine si sono ___ presto.", "Les petites filles se sont réveillées tôt.", "svegliate", "svegliati", "svegliato"),
      trou("Ieri ci ___ divertiti molto.", "Hier, nous nous sommes beaucoup amusés.", "siamo", "abbiamo", "siete"),
      trou("Mia moglie si è ___.", "Ma femme s'est fâchée.", "arrabbiata", "arrabbiato", "arrabbiate"),
      ordre("Non mi sono divertito ieri sera.", "Je ne me suis pas amusé hier soir."),
      ecoute("Ci siamo incontrati a Roma dieci anni fa.", "Nous nous sommes rencontrés à Rome il y a dix ans.", "Nous nous sommes mariés à Rome il y a dix ans.", "Ils se sont rencontrés à Rome il y a deux ans."),
    ],
  },
  {
    id: "a2-14", niveau: "A2", titreIt: "Prendi, mescola, assaggia!", titre: "L'impératif", objectif: "Donner des instructions : une recette, un conseil.",
    dialogue: dial([
      "Nonna|Oggi ti insegno il sugo. Prendi i pomodori e lavali bene.|Aujourd'hui je t'apprends la sauce. Prends les tomates et lave-les bien.",
      "Mario|Fatto. E adesso?|C'est fait. Et maintenant ?",
      "Nonna|Taglia la cipolla e mettila in padella con l'olio.|Coupe l'oignon et mets-le dans la poêle avec l'huile.",
      "Mario|Aggiungo subito il sale?|J'ajoute le sel tout de suite ?",
      "Nonna|No, non avere fretta! Aspetta dieci minuti, poi assaggia.|Non, ne sois pas pressé ! Attends dix minutes, puis goûte.",
      "Mario|Dimmi la verità: è buono?|Dis-moi la vérité : c'est bon ?",
    ]),
    vocabulaire: voc(["tagliare|couper", "mescolare|mélanger", "aggiungere|ajouter", "assaggiare|goûter", "cuocere|cuire", "la padella|la poêle", "la pentola|la casserole", "l'olio|l'huile", "il sale|le sel", "il sugo|la sauce", "la cipolla|l'oignon", "l'aglio|l'ail", "dimmi|dis-moi", "fammi vedere|fais-moi voir", "non avere fretta|ne sois pas pressé"]),
    grammaire: {
      titre: "L'impératif à « tu », « noi », « voi »",
      lignes: [
        "« tu » : -are → -a (« parla! ») ; -ere, -ire → -i (« prendi! », « dormi! », « finisci! »). « noi » et « voi » : comme au présent (« andiamo! », « prendete! »).",
        "Négation à « tu » : « non » + INFINITIF : « Non parlare! », « Non avere paura! ».",
        "Les pronoms se collent à la fin : « lavali », « mettila », « prendilo ».",
        "Irréguliers : essere → sii ; avere → abbi ; dire → di' ; fare → fa' ; dare → da' ; andare → va' ; stare → sta'. Avec un pronom, la consonne double : dimmi, fammi, dammi, fallo.",
      ],
      tableau: tab(["Parla più piano!|Parle plus lentement !", "Prendi il sale!|Prends le sel !", "Non toccare!|Ne touche pas !", "Dimmi tutto!|Dis-moi tout !", "Fallo subito!|Fais-le tout de suite !", "Andiamo!|Allons-y !"]),
    },
    exercices: [
      trou("___ la cipolla e mettila in padella.", "Coupe l'oignon et mets-le dans la poêle.", "Taglia", "Tagli", "Tagliare"),
      trou("Non ___ fretta!", "Ne sois pas pressé !", "avere", "hai", "abbi"),
      trou("I pomodori? ___ bene!", "Les tomates ? Lave-les bien !", "Lavali", "Li lava", "Lavale"),
      trou("___ la verità!", "Dis-moi la vérité !", "Dimmi", "Mi dici", "Dirmi"),
      ordre("Aspetta dieci minuti, poi assaggia.", "Attends dix minutes, puis goûte."),
      ecoute("Aggiungi un po' di sale e mescola bene.", "Ajoute un peu de sel et mélange bien.", "Ajoute un peu d'huile et goûte.", "N'ajoute pas de sel, mélange bien."),
    ],
  },
  {
    id: "a2-15", niveau: "A2", titreIt: "Te lo dico io", titre: "Deux pronoms à la suite", objectif: "Dire « je te le donne », « je le lui dis » : me lo, te la, glielo.",
    dialogue: dial([
      "Figlia|Papà, mi presti il telefono?|Papa, tu me prêtes le téléphone ?",
      "Mario|Te lo presto dopo i compiti.|Je te le prête après les devoirs.",
      "Figlia|E la storia? Me la leggi stasera?|Et l'histoire ? Tu me la lis ce soir ?",
      "Mario|Certo, te la leggo prima di dormire.|Bien sûr, je te la lis avant de dormir.",
      "Figlia|E il disegno per la nonna?|Et le dessin pour grand-mère ?",
      "Mario|Glielo portiamo domenica.|Nous le lui apportons dimanche.",
    ]),
    vocabulaire: voc(["me lo|me le", "te la|te la", "glielo|le lui, le leur", "gliela|la lui, la leur", "ce li|nous les", "ve le|vous les", "prestare|prêter", "mandare|envoyer", "spiegare|expliquer", "mostrare|montrer", "i compiti|les devoirs", "il disegno|le dessin", "prima di|avant de", "te lo prometto|je te le promets"]),
    grammaire: {
      titre: "Les pronoms combinés",
      lignes: [
        "Quand deux pronoms se suivent, l'indirect vient en PREMIER et change de voyelle : mi → me, ti → te, ci → ce, vi → ve.",
        "« gli » et « le » (à lui, à elle, à eux) deviennent tous « glie- », soudé au pronom suivant : glielo, gliela, glieli, gliele.",
        "Ordre : « Te lo do » = « Je te le donne ». En français aussi l'indirect est devant, sauf avec « lui » : « Glielo do » = « Je le lui donne ».",
        "Avec un infinitif ou un impératif, ils se collent à la fin : « Dammelo! », « Voglio dirglielo ».",
      ],
      tableau: tab(["Me lo dai?|Tu me le donnes ?", "Te la mando.|Je te l'envoie.", "Glielo dico.|Je le lui dis.", "Ce li porta.|Il nous les apporte.", "Ve le spiego.|Je vous les explique.", "Dammelo!|Donne-le-moi !"]),
    },
    exercices: [
      trou("Il telefono? ___ presto dopo.", "Le téléphone ? Je te le prête après.", "Te lo", "Ti lo", "Lo ti"),
      trou("La storia? ___ leggo stasera.", "L'histoire ? Je te la lis ce soir.", "Te la", "Ti la", "Te lo"),
      trou("Il disegno per la nonna? ___ porto domenica.", "Le dessin pour grand-mère ? Je le lui apporte dimanche.", "Glielo", "Le lo", "Gli lo"),
      trou("Le foto? ___ mando subito.", "Les photos ? Je vous les envoie tout de suite.", "Ve le", "Vi le", "Ve li"),
      ordre("Te lo prometto.", "Je te le promets."),
      ecoute("Se vuoi, te lo spiego io.", "Si tu veux, je te l'explique, moi.", "Si tu veux, tu me l'expliques.", "Si tu veux, je le lui explique."),
    ],
  },
  {
    id: "a2-16", niveau: "A2", titreIt: "L'ho vista ieri", titre: "Accorder le participe avec lo, la, li, le", objectif: "Dire « je l'ai vue », « je les ai achetés » sans se tromper d'accord.",
    dialogue: dial([
      "Moglie|Hai comprato le mele?|Tu as acheté les pommes ?",
      "Mario|Sì, le ho comprate al mercato.|Oui, je les ai achetées au marché.",
      "Moglie|E il pane?|Et le pain ?",
      "Mario|L'ho dimenticato! Scusa.|Je l'ai oublié ! Pardon.",
      "Moglie|Hai visto Giulia?|Tu as vu Giulia ?",
      "Mario|Sì, l'ho vista davanti alla scuola. I suoi figli li ho salutati anch'io.|Oui, je l'ai vue devant l'école. Ses enfants, je les ai salués moi aussi.",
    ]),
    vocabulaire: voc(["l'ho visto|je l'ai vu", "l'ho vista|je l'ai vue", "li ho visti|je les ai vus", "le ho viste|je les ai vues", "dimenticare|oublier", "salutare|saluer", "trovare|trouver", "perdere|perdre", "chiudere|fermer", "aprire|ouvrir", "già|déjà", "non ancora|pas encore", "appena|à peine, tout juste", "anch'io|moi aussi"]),
    grammaire: {
      titre: "L'accord du participe passé avec « avere »",
      lignes: [
        "Avec « avere », le participe ne s'accorde pas… SAUF quand le pronom lo, la, li, le est placé devant : il s'accorde alors avec ce pronom.",
        "« lo » et « la » deviennent « l' » devant « ho, hai, ha… » : « l'ho visto » (lui), « l'ho vista » (elle).",
        "« li » et « le » ne s'élident jamais : « li ho visti », « le ho viste ».",
        "Avec « ne », le participe s'accorde aussi : « Quante mele hai comprato? — Ne ho comprate tre ».",
      ],
      tableau: tab(["Ho visto Paolo. → L'ho visto.|J'ai vu Paolo. → Je l'ai vu.", "Ho visto Maria. → L'ho vista.|J'ai vu Maria. → Je l'ai vue.", "Ho comprato i libri. → Li ho comprati.|J'ai acheté les livres. → Je les ai achetés.", "Ho chiuso le finestre. → Le ho chiuse.|J'ai fermé les fenêtres. → Je les ai fermées.", "Ne ho mangiate due.|J'en ai mangé deux (pommes).", "Non l'ho ancora letto.|Je ne l'ai pas encore lu."]),
    },
    exercices: [
      trou("Le mele? Le ho ___ al mercato.", "Les pommes ? Je les ai achetées au marché.", "comprate", "comprato", "comprati"),
      trou("Giulia? L'ho ___ ieri.", "Giulia ? Je l'ai vue hier.", "vista", "visto", "viste"),
      trou("I bambini? ___ ho salutati.", "Les enfants ? Je les ai salués.", "Li", "Le", "L'"),
      trou("Il pane? ___ dimenticato.", "Le pain ? Je l'ai oublié.", "L'ho", "Lo ho", "Li ho"),
      ordre("Non l'ho ancora letto.", "Je ne l'ai pas encore lu."),
      ecoute("Le chiavi le ho trovate sotto il divano.", "Les clés, je les ai trouvées sous le canapé.", "La clé, je l'ai perdue sous le canapé.", "Les clés, je les ai oubliées sur la table."),
    ],
  },
  {
    id: "a2-17", niveau: "A2", titreIt: "In Italia si mangia bene", titre: "Le « si » impersonnel", objectif: "Dire « on » : ce qu'on fait, ce qu'on mange, ce qu'on dit.",
    dialogue: dial([
      "Amico|Come si dice « bon appétit » in italiano?|Comment dit-on « bon appétit » en italien ?",
      "Mario|Si dice « buon appetito ».|On dit « buon appetito ».",
      "Amico|E a che ora si cena in Italia?|Et à quelle heure dîne-t-on en Italie ?",
      "Mario|Al sud si cena tardi, verso le nove.|Dans le sud, on dîne tard, vers neuf heures.",
      "Amico|Si mangiano molti dolci?|On mange beaucoup de desserts ?",
      "Mario|A Napoli sì! E si beve un caffè buonissimo.|À Naples, oui ! Et on boit un café excellent.",
    ]),
    vocabulaire: voc(["si dice|on dit", "si mangia|on mange", "si può|on peut", "si deve|on doit", "non si sa mai|on ne sait jamais", "come si scrive?|comment ça s'écrit ?", "come si dice?|comment dit-on ?", "al nord|dans le nord", "al sud|dans le sud", "verso le nove|vers neuf heures", "cenare|dîner", "pranzare|déjeuner", "buonissimo|excellent", "di solito|d'habitude"]),
    grammaire: {
      titre: "« si » pour dire « on »",
      lignes: [
        "« si » + verbe à la 3e personne = « on » : « In Italia si mangia bene ».",
        "Si un nom au pluriel suit, le verbe se met au PLURIEL : « Si mangia la pasta », mais « Si mangiano gli spaghetti ».",
        "Avec un adjectif, celui-ci est au masculin pluriel : « Quando si è stanchi… » (quand on est fatigué).",
        "Formules utiles : « Come si dice…? », « Come si scrive? », « Si può? » (on peut ?), « Non si fa » (ça ne se fait pas).",
      ],
      tableau: tab(["Qui si parla italiano.|Ici, on parle italien.", "Si mangia la pizza.|On mange la pizza.", "Si mangiano gli spaghetti.|On mange les spaghettis.", "Si può entrare?|On peut entrer ?", "Come si dice?|Comment dit-on ?", "Non si sa mai.|On ne sait jamais."]),
    },
    exercices: [
      trou("In Italia si ___ bene.", "En Italie, on mange bien.", "mangia", "mangiano", "mangi"),
      trou("A Natale si ___ molti dolci.", "À Noël, on mange beaucoup de desserts.", "mangiano", "mangia", "mangiamo"),
      trou("Come ___ dice « merci » in italiano?", "Comment dit-on « merci » en italien ?", "si", "ci", "lo"),
      trou("Qui non si ___ fumare.", "Ici, on ne peut pas fumer.", "può", "possono", "puoi"),
      ordre("Al sud si cena tardi.", "Dans le sud, on dîne tard."),
      ecoute("Come si scrive il Suo cognome?", "Comment s'écrit votre nom de famille ?", "Comment se prononce votre prénom ?", "Comment s'appelle votre famille ?"),
    ],
  },
  {
    id: "a2-18", niveau: "A2", titreIt: "Che lavoro fai?", titre: "Parler de son travail", objectif: "Dire son métier, ce qu'on fait et depuis quand.",
    dialogue: dial([
      "Signora|Che lavoro fa, Mario?|Quel est votre métier, Mario ?",
      "Mario|Faccio l'informatico. Lavoro in un'azienda vicino a Parigi.|Je suis informaticien. Je travaille dans une entreprise près de Paris.",
      "Signora|Da quanto tempo?|Depuis combien de temps ?",
      "Mario|Da un anno. Prima lavoravo in un negozio.|Depuis un an. Avant, je travaillais dans un magasin.",
      "Signora|Le piace il Suo lavoro?|Votre travail vous plaît ?",
      "Mario|Moltissimo. È impegnativo, ma imparo ogni giorno.|Énormément. C'est exigeant, mais j'apprends chaque jour.",
    ]),
    vocabulaire: voc(["il lavoro|le travail", "l'azienda|l'entreprise", "l'ufficio|le bureau", "il collega|le collègue", "il capo|le chef", "lo stipendio|le salaire", "la riunione|la réunion", "l'informatico|l'informaticien", "il commesso|le vendeur", "l'insegnante|l'enseignant", "il medico|le médecin", "impegnativo|exigeant", "a tempo pieno|à temps plein", "in pensione|à la retraite", "disoccupato|au chômage"]),
    grammaire: {
      titre: "Dire son métier",
      lignes: [
        "Deux façons : « Sono insegnante » (sans article) ou « Faccio l'insegnante » (avec l'article).",
        "« Che lavoro fai? » (tu) ; « Che lavoro fa? » (Lei).",
        "« da » + durée avec le PRÉSENT = depuis : « Lavoro qui da un anno ».",
        "Beaucoup de métiers ont un féminin : commesso → commessa ; cameriere → cameriera ; dottore → dottoressa ; attore → attrice. D'autres ne changent pas : l'insegnante, il / la collega.",
      ],
      tableau: tab(["Sono medico.|Je suis médecin.", "Faccio il medico.|Je suis médecin.", "Lavoro in un ufficio.|Je travaille dans un bureau.", "Lavoro qui da due anni.|Je travaille ici depuis deux ans.", "Sono in pensione.|Je suis à la retraite.", "Cerco lavoro.|Je cherche du travail."]),
    },
    exercices: [
      trou("Che lavoro ___, signora?", "Quel est votre métier, madame ?", "fa", "fai", "è"),
      trou("___ l'informatico.", "Je suis informaticien.", "Faccio", "Sono", "Lavoro"),
      trou("Lavoro qui ___ un anno.", "Je travaille ici depuis un an.", "da", "per", "fa"),
      ch("Quel est le féminin de « dottore » ?", "dottoressa", "dottora", "dottrice"),
      ordre("Prima lavoravo in un negozio.", "Avant, je travaillais dans un magasin."),
      ecoute("Domani ho una riunione con il mio capo.", "Demain, j'ai une réunion avec mon chef.", "Demain, j'ai un rendez-vous avec mon collègue.", "Hier, j'ai eu une réunion avec mon chef."),
    ],
  },
  {
    id: "a2-19", niveau: "A2", titreIt: "Vorrei fissare un appuntamento", titre: "Au téléphone : prendre rendez-vous", objectif: "Téléphoner, se présenter, fixer un rendez-vous.",
    dialogue: dial([
      "Segretaria|Studio medico, buongiorno.|Cabinet médical, bonjour.",
      "Mario|Buongiorno, sono Mario Grieco. Vorrei fissare un appuntamento.|Bonjour, je suis Mario Grieco. Je voudrais prendre rendez-vous.",
      "Segretaria|Le va bene giovedì alle quindici?|Jeudi à quinze heures, cela vous convient ?",
      "Mario|Purtroppo giovedì non posso. È possibile venerdì mattina?|Malheureusement, jeudi je ne peux pas. Est-ce possible vendredi matin ?",
      "Segretaria|Venerdì alle dieci e mezza?|Vendredi à dix heures et demie ?",
      "Mario|Perfetto. La ringrazio, a venerdì.|Parfait. Je vous remercie, à vendredi.",
    ]),
    vocabulaire: voc(["l'appuntamento|le rendez-vous", "fissare|fixer", "spostare|déplacer", "annullare|annuler", "confermare|confirmer", "purtroppo|malheureusement", "è possibile?|est-ce possible ?", "mi va bene|cela me convient", "chi parla?|qui est à l'appareil ?", "un momento|un instant", "richiamo più tardi|je rappelle plus tard", "lasciare un messaggio|laisser un message", "La ringrazio|je vous remercie", "a venerdì|à vendredi"]),
    grammaire: {
      titre: "Les formules du téléphone et du rendez-vous",
      lignes: [
        "On se présente avec « Sono… » (jamais « È… ») : « Pronto, sono Mario ».",
        "Pour proposer : « Le va bene…? » (vous) ; « Ti va bene…? » (tu). Pour accepter : « Mi va bene », « D'accordo ».",
        "Pour refuser poliment : « Purtroppo non posso », « Mi dispiace, ho un impegno ».",
        "« La ringrazio » (je vous remercie) : « La » est le pronom de politesse, il vaut pour un homme comme pour une femme.",
      ],
      tableau: tab(["Pronto, chi parla?|Allô, qui est à l'appareil ?", "Vorrei parlare con il dottore.|Je voudrais parler au docteur.", "Le va bene domani?|Demain, cela vous convient ?", "Mi va benissimo.|Cela me convient très bien.", "Posso lasciare un messaggio?|Puis-je laisser un message ?", "La ringrazio, arrivederci.|Je vous remercie, au revoir."]),
    },
    exercices: [
      trou("Vorrei ___ un appuntamento.", "Je voudrais prendre rendez-vous.", "fissare", "prendere", "fare"),
      trou("Le ___ bene giovedì?", "Jeudi, cela vous convient ?", "va", "è", "fa"),
      trou("___ giovedì non posso.", "Malheureusement, jeudi je ne peux pas.", "Purtroppo", "Perfetto", "Prego"),
      ch("Au téléphone, comment te présentes-tu ?", "Pronto, sono Mario.", "Pronto, è Mario.", "Pronto, mi chiama Mario."),
      ordre("È possibile venerdì mattina?", "Est-ce possible vendredi matin ?"),
      ecoute("Devo spostare l'appuntamento di lunedì.", "Je dois déplacer le rendez-vous de lundi.", "Je dois annuler le rendez-vous de mardi.", "Je voudrais confirmer le rendez-vous de lundi."),
    ],
  },
  {
    id: "a2-20", niveau: "A2", titreIt: "Non funziona!", titre: "Un problème à la maison", objectif: "Signaler une panne et dire ce qu'il faut.",
    dialogue: dial([
      "Mario|Buongiorno, chiamo dall'appartamento numero cinque. Il riscaldamento non funziona.|Bonjour, j'appelle de l'appartement numéro cinq. Le chauffage ne marche pas.",
      "Proprietario|Mi dispiace. Da quando?|Je suis désolé. Depuis quand ?",
      "Mario|Da ieri sera. E c'è anche un rubinetto che perde.|Depuis hier soir. Et il y a aussi un robinet qui fuit.",
      "Proprietario|Bisogna chiamare l'idraulico. Ci penso io.|Il faut appeler le plombier. Je m'en occupe.",
      "Mario|Grazie. Ci servono anche due coperte.|Merci. Il nous faut aussi deux couvertures.",
      "Proprietario|Gliele porto subito.|Je vous les apporte tout de suite.",
    ]),
    vocabulaire: voc(["funzionare|marcher, fonctionner", "rotto|cassé", "il riscaldamento|le chauffage", "il rubinetto|le robinet", "la luce|la lumière, l'électricité", "la doccia|la douche", "l'idraulico|le plombier", "il proprietario|le propriétaire", "l'affitto|le loyer", "la coperta|la couverture", "riparare|réparer", "bisogna|il faut", "mi serve|il me faut (une chose)", "mi servono|il me faut (plusieurs choses)", "perdere|fuir (eau), perdre"]),
    grammaire: {
      titre: "Dire ce qu'il faut : « bisogna », « servire », « ci vuole »",
      lignes: [
        "« bisogna » + infinitif = il faut (faire) : « Bisogna chiamare l'idraulico ». Il ne se conjugue pas.",
        "« mi serve » + une chose ; « mi servono » + plusieurs choses = il me faut, j'ai besoin de. Comme « piacere ».",
        "« ci vuole » + singulier, « ci vogliono » + pluriel = il faut (du temps, une quantité) : « Ci vuole un'ora », « Ci vogliono due giorni ».",
        "On peut aussi dire « ho bisogno di » : « Ho bisogno di aiuto ».",
      ],
      tableau: tab(["Bisogna aspettare.|Il faut attendre.", "Mi serve una coperta.|Il me faut une couverture.", "Ci servono due chiavi.|Il nous faut deux clés.", "Ci vuole un'ora.|Il faut une heure.", "Ci vogliono tre giorni.|Il faut trois jours.", "Ho bisogno di aiuto.|J'ai besoin d'aide."]),
    },
    exercices: [
      trou("Il riscaldamento non ___.", "Le chauffage ne marche pas.", "funziona", "funzione", "cammina"),
      trou("___ chiamare l'idraulico.", "Il faut appeler le plombier.", "Bisogna", "Serve", "Ci vuole di"),
      trou("Mi ___ due coperte.", "Il me faut deux couvertures.", "servono", "serve", "bisogna"),
      trou("Per arrivare ci ___ un'ora.", "Pour arriver, il faut une heure.", "vuole", "vogliono", "serve di"),
      ordre("C'è un rubinetto che perde.", "Il y a un robinet qui fuit."),
      ecoute("La doccia è rotta e non c'è la luce.", "La douche est cassée et il n'y a pas d'électricité.", "Le chauffage est cassé et il n'y a pas d'eau.", "La douche marche mais il n'y a pas de lumière."),
    ],
  },
  {
    id: "a2-21", niveau: "A2", titreIt: "Qualcosa, niente, nessuno", titre: "Quelque chose, rien, personne", objectif: "Employer les indéfinis et la double négation.",
    dialogue: dial([
      "Moglie|Hai visto qualcuno in giardino?|Tu as vu quelqu'un dans le jardin ?",
      "Mario|No, non ho visto nessuno.|Non, je n'ai vu personne.",
      "Moglie|Hai sentito qualcosa?|Tu as entendu quelque chose ?",
      "Mario|Non ho sentito niente. Forse era il gatto.|Je n'ai rien entendu. C'était peut-être le chat.",
      "Moglie|Ogni sera è la stessa storia!|Chaque soir, c'est la même histoire !",
      "Mario|Tranquilla, va tutto bene. Non succede mai niente qui.|Sois tranquille, tout va bien. Il ne se passe jamais rien ici.",
    ]),
    vocabulaire: voc(["qualcosa|quelque chose", "niente|rien", "qualcuno|quelqu'un", "nessuno|personne, aucun", "tutto|tout", "tutti|tous, tout le monde", "ogni|chaque", "alcuni|quelques-uns", "qualche|quelques (+ singulier)", "mai|jamais", "sempre|toujours", "da nessuna parte|nulle part", "sentire|entendre, sentir", "succedere|arriver, se passer", "lo stesso|le même"]),
    grammaire: {
      titre: "Les indéfinis et la double négation",
      lignes: [
        "Après le verbe, « niente », « nessuno », « mai » demandent « non » devant : « Non vedo niente », « Non viene nessuno », « Non esco mai ». C'est obligatoire, comme « ne… rien » en français.",
        "Placés AVANT le verbe, ils s'emploient sans « non » : « Nessuno viene », « Niente è facile ».",
        "« qualche » est toujours suivi du SINGULIER, même pour dire plusieurs : « qualche giorno » = quelques jours. « alcuni giorni » dit la même chose au pluriel.",
        "« ogni » est invariable et suivi du singulier : « ogni giorno », « ogni settimana ».",
      ],
      tableau: tab(["Non vedo niente.|Je ne vois rien.", "Non c'è nessuno.|Il n'y a personne.", "Non esco mai.|Je ne sors jamais.", "Nessuno lo sa.|Personne ne le sait.", "qualche giorno|quelques jours", "ogni settimana|chaque semaine"]),
    },
    exercices: [
      trou("Non ho visto ___.", "Je n'ai vu personne.", "nessuno", "qualcuno", "niente"),
      trou("Non ho sentito ___.", "Je n'ai rien entendu.", "niente", "qualcosa", "nessuno"),
      trou("Resto qui ___ giorno.", "Je reste ici quelques jours.", "qualche", "alcuni", "ogni"),
      trou("___ succede mai niente qui.", "Il ne se passe jamais rien ici.", "Non", "Nessuno", "Mai"),
      ordre("Hai sentito qualcosa?", "Tu as entendu quelque chose ?"),
      ecoute("Ogni domenica andiamo tutti dai nonni.", "Chaque dimanche, nous allons tous chez les grands-parents.", "Ce dimanche, personne ne va chez les grands-parents.", "Chaque dimanche, les grands-parents viennent chez nous."),
    ],
  },
  {
    id: "a2-22", niveau: "A2", titreIt: "Parla lentamente, per favore", titre: "Les adverbes", objectif: "Dire comment, combien et à quelle fréquence.",
    dialogue: dial([
      "Insegnante|Come va con l'italiano, Mario?|Comment ça va avec l'italien, Mario ?",
      "Mario|Abbastanza bene. Capisco quasi tutto, ma parlo ancora lentamente.|Assez bien. Je comprends presque tout, mais je parle encore lentement.",
      "Insegnante|Studia regolarmente?|Vous étudiez régulièrement ?",
      "Mario|Sì, dieci minuti ogni giorno. Raramente salto una lezione.|Oui, dix minutes chaque jour. Je saute rarement une leçon.",
      "Insegnante|Benissimo. Sinceramente, ha fatto molti progressi.|Très bien. Sincèrement, vous avez fait beaucoup de progrès.",
      "Mario|Grazie! Però sbaglio spesso i verbi.|Merci ! Mais je me trompe souvent sur les verbes.",
    ]),
    vocabulaire: voc(["bene|bien", "male|mal", "lentamente|lentement", "velocemente|vite", "facilmente|facilement", "regolarmente|régulièrement", "raramente|rarement", "sinceramente|sincèrement", "abbastanza|assez", "quasi|presque", "troppo|trop", "poco|peu", "sbagliare|se tromper", "il progresso|le progrès", "saltare|sauter"]),
    grammaire: {
      titre: "Former et placer les adverbes",
      lignes: [
        "On ajoute -mente au FÉMININ de l'adjectif : lento → lenta → lentamente ; vero → veramente.",
        "Les adjectifs en -le et -re perdent leur -e : facile → facilmente ; regolare → regolarmente.",
        "« bene » et « male » sont les adverbes de « buono » et « cattivo » : « Parla bene », mais « un buon libro ».",
        "« molto », « poco », « troppo », « tanto » ne changent pas quand ils sont adverbes (« Lavoro molto »), mais s'accordent devant un nom (« molti amici », « troppa pasta »).",
      ],
      tableau: tab(["lento → lentamente|lent → lentement", "facile → facilmente|facile → facilement", "buono → bene|bon → bien", "cattivo → male|mauvais → mal", "Lavoro molto.|Je travaille beaucoup.", "Ho molti amici.|J'ai beaucoup d'amis."]),
    },
    exercices: [
      trou("Può parlare più ___, per favore?", "Pouvez-vous parler plus lentement, s'il vous plaît ?", "lentamente", "lento", "lentemente"),
      trou("Mario parla ___ l'italiano.", "Mario parle bien l'italien.", "bene", "buono", "bello"),
      trou("Ho ___ amici a Napoli.", "J'ai beaucoup d'amis à Naples.", "molti", "molto", "molte"),
      ch("Quel est l'adverbe de « facile » ?", "facilmente", "facilemente", "facile"),
      ordre("Studio dieci minuti ogni giorno.", "J'étudie dix minutes chaque jour."),
      ecoute("Capisco quasi tutto, ma sbaglio spesso i verbi.", "Je comprends presque tout, mais je me trompe souvent sur les verbes.", "Je comprends peu, mais je ne me trompe jamais sur les verbes.", "Je comprends tout et je parle vite."),
    ],
  },
  {
    id: "a2-23", niveau: "A2", titreIt: "Due anni fa, tra un mese", titre: "Situer dans le temps : fa, da, tra, per", objectif: "Dire il y a, depuis, dans, pendant.",
    dialogue: dial([
      "Cugina|Da quanto tempo studi l'italiano?|Depuis combien de temps étudies-tu l'italien ?",
      "Mario|Da sei mesi. Ho cominciato a giugno.|Depuis six mois. J'ai commencé en juin.",
      "Cugina|Sei già venuto in Italia?|Tu es déjà venu en Italie ?",
      "Mario|Sì, due anni fa. Sono rimasto per una settimana.|Oui, il y a deux ans. Je suis resté une semaine.",
      "Cugina|E quando torni?|Et quand reviens-tu ?",
      "Mario|Tra tre mesi, in estate. Non vedo l'ora!|Dans trois mois, en été. J'ai hâte !",
    ]),
    vocabulaire: voc(["due anni fa|il y a deux ans", "da sei mesi|depuis six mois", "tra tre mesi|dans trois mois", "per una settimana|pendant une semaine", "in estate|en été", "in inverno|en hiver", "in primavera|au printemps", "in autunno|en automne", "cominciare|commencer", "finire|finir", "rimanere|rester", "non vedo l'ora|j'ai hâte", "durante|pendant", "fino a|jusqu'à"]),
    grammaire: {
      titre: "Quatre petits mots pour le temps",
      lignes: [
        "« fa » se place APRÈS la durée et regarde le passé : « due anni fa » = il y a deux ans.",
        "« da » + durée = depuis ; l'action continue, le verbe est au présent : « Studio da sei mesi ».",
        "« tra » (ou « fra ») regarde le futur : « tra un mese » = dans un mois.",
        "« per » dit une durée terminée ou prévue : « Ho lavorato per dieci anni », « Resto per due giorni ».",
        "ATTENTION : « in due ore » = en deux heures (le temps qu'il faut) ; « tra due ore » = dans deux heures.",
      ],
      tableau: tab(["tre giorni fa|il y a trois jours", "da tre giorni|depuis trois jours", "tra tre giorni|dans trois jours", "per tre giorni|pendant trois jours", "in tre giorni|en trois jours", "fino a domenica|jusqu'à dimanche"]),
    },
    exercices: [
      trou("Sono venuto in Italia due anni ___.", "Je suis venu en Italie il y a deux ans.", "fa", "da", "tra"),
      trou("Studio l'italiano ___ sei mesi.", "J'étudie l'italien depuis six mois.", "da", "fa", "tra"),
      trou("Parto ___ una settimana.", "Je pars dans une semaine.", "tra", "da", "fa"),
      trou("Sono rimasto a Roma ___ tre giorni.", "Je suis resté à Rome pendant trois jours.", "per", "da", "tra"),
      ordre("Ho cominciato sei mesi fa.", "J'ai commencé il y a six mois."),
      ecoute("Torno in Italia tra tre mesi, non vedo l'ora.", "Je retourne en Italie dans trois mois, j'ai hâte.", "Je suis rentré d'Italie il y a trois mois.", "Je reste en Italie pendant trois mois."),
    ],
  },
  {
    id: "a2-24", niveau: "A2", titreIt: "Se fa bel tempo, usciamo", titre: "Faire une hypothèse simple", objectif: "Dire ce qu'on fera si… : se + présent ou futur.",
    dialogue: dial([
      "Figlia|Papà, domani andiamo al mare?|Papa, demain on va à la mer ?",
      "Mario|Se fa bel tempo, ci andiamo.|S'il fait beau, nous y allons.",
      "Figlia|E se piove?|Et s'il pleut ?",
      "Mario|Se piove, restiamo a casa e facciamo una torta.|S'il pleut, nous restons à la maison et nous faisons un gâteau.",
      "Figlia|E se finisco i compiti, posso guardare un cartone?|Et si je finis mes devoirs, je peux regarder un dessin animé ?",
      "Mario|Se li finirai presto, ne guarderemo uno insieme.|Si tu les finis vite, nous en regarderons un ensemble.",
    ]),
    vocabulaire: voc(["se|si", "se vuoi|si tu veux", "se posso|si je peux", "se hai tempo|si tu as le temps", "altrimenti|sinon", "allora|alors", "in caso di|en cas de", "dipende|ça dépend", "magari|peut-être, si seulement", "il tempo|le temps", "restare a casa|rester à la maison", "uscire|sortir", "la torta|le gâteau", "va bene così|ça va comme ça"]),
    grammaire: {
      titre: "L'hypothèse réelle : « se » + présent ou futur",
      lignes: [
        "Quand la chose est possible, on emploie le même temps des deux côtés : « Se piove, resto a casa » (présent + présent).",
        "Ou le futur des deux côtés : « Se pioverà, resterò a casa ». Contrairement au français, le futur est permis APRÈS « se ».",
        "On peut mêler présent et futur, ou présent et impératif : « Se vieni, ti faccio vedere », « Se hai fame, mangia! ».",
        "Ne mets jamais le conditionnel juste après « se ».",
      ],
      tableau: tab(["Se piove, resto a casa.|S'il pleut, je reste à la maison.", "Se pioverà, resterò a casa.|S'il pleut, je resterai à la maison.", "Se vuoi, ti aiuto.|Si tu veux, je t'aide.", "Se hai fame, mangia!|Si tu as faim, mange !", "Se posso, vengo.|Si je peux, je viens.", "Dipende dal tempo.|Ça dépend du temps."]),
    },
    exercices: [
      trou("Se ___ bel tempo, andiamo al mare.", "S'il fait beau, nous allons à la mer.", "fa", "farebbe", "faceva"),
      trou("Se piove, ___ a casa.", "S'il pleut, nous restons à la maison.", "restiamo", "resteremmo", "restavamo"),
      trou("Se pioverà, ___ a casa.", "S'il pleut, je resterai à la maison.", "resterò", "resterei", "restavo"),
      trou("Se hai fame, ___!", "Si tu as faim, mange !", "mangia", "mangi", "mangiare"),
      ordre("Se vuoi, ti aiuto.", "Si tu veux, je t'aide."),
      ecoute("Se finisci i compiti, guardiamo un cartone insieme.", "Si tu finis tes devoirs, nous regardons un dessin animé ensemble.", "Si tu ne finis pas tes devoirs, tu ne regardes pas de dessin animé.", "Quand tu auras fini le dessin animé, tu feras tes devoirs."),
    ],
  },
  // ---------- Niveau B1 : donner son avis, nuancer, raconter en détail ----------
  {
    id: "b1-01", niveau: "B1", titreIt: "Penso che sia vero", titre: "Le subjonctif présent", objectif: "Former le subjonctif et l'employer après « penso che », « credo che ».",
    dialogue: dial([
      "Moglie|Pensi che Luca venga alla festa?|Tu penses que Luca viendra à la fête ?",
      "Mario|Credo che abbia molto lavoro, ma spero che possa venire.|Je crois qu'il a beaucoup de travail, mais j'espère qu'il pourra venir.",
      "Moglie|E i suoi genitori?|Et ses parents ?",
      "Mario|Mi sembra che siano in vacanza.|Il me semble qu'ils sont en vacances.",
      "Moglie|Peccato. Penso che la festa sia più bella con tutti.|Dommage. Je pense que la fête est plus belle avec tout le monde.",
      "Mario|Hai ragione. Gli telefono subito.|Tu as raison. Je lui téléphone tout de suite.",
    ]),
    vocabulaire: voc(["penso che|je pense que", "credo che|je crois que", "spero che|j'espère que", "mi sembra che|il me semble que", "immagino che|j'imagine que", "ho paura che|j'ai peur que", "può darsi che|il se peut que", "secondo me|à mon avis", "avere ragione|avoir raison", "avere torto|avoir tort", "essere sicuro|être sûr", "il dubbio|le doute", "l'opinione|l'opinion", "sono d'accordo|je suis d'accord"]),
    grammaire: {
      titre: "Le congiuntivo presente (subjonctif présent)",
      lignes: [
        "Après un verbe d'opinion, de doute ou d'espoir + « che », l'italien met le subjonctif, même là où le français met l'indicatif : « Penso che sia vero » = « Je pense que c'est vrai ».",
        "Verbes en -are : -i, -i, -i, -iamo, -iate, -ino (parli). Verbes en -ere et -ire : -a, -a, -a, -iamo, -iate, -ano (prenda, dorma, capisca).",
        "Les trois personnes du singulier sont identiques : on ajoute souvent « io », « tu », « lui » pour être clair.",
        "Irréguliers : essere → sia ; avere → abbia ; andare → vada ; fare → faccia ; venire → venga ; potere → possa ; dire → dica ; stare → stia.",
        "Avec « secondo me » ou « sono sicuro che », on garde l'indicatif : « Secondo me è vero ».",
      ],
      tableau: tab(["che io parli, che tu parli, che lui parli|que je parle, que tu parles, qu'il parle", "che io prenda, che io dorma|que je prenne, que je dorme", "che io sia, che noi siamo, che loro siano|que je sois, que nous soyons, qu'ils soient", "che io abbia, che loro abbiano|que j'aie, qu'ils aient", "che io vada, faccia, venga|que j'aille, fasse, vienne", "che io possa, dica, stia|que je puisse, dise, sois (santé)"]),
    },
    exercices: [
      trou("Penso che Luca ___ stanco.", "Je pense que Luca est fatigué.", "sia", "è", "sarebbe"),
      trou("Credo che loro ___ ragione.", "Je crois qu'ils ont raison.", "abbiano", "hanno", "abbia"),
      trou("Spero che tu ___ venire.", "J'espère que tu pourras venir.", "possa", "puoi", "potresti"),
      trou("Secondo me Luca ___ stanco.", "À mon avis, Luca est fatigué.", "è", "sia", "fosse"),
      ordre("Mi sembra che siano in vacanza.", "Il me semble qu'ils sont en vacances."),
      ecoute("Ho paura che il treno sia in ritardo.", "J'ai peur que le train soit en retard.", "Je suis sûr que le train est à l'heure.", "J'espère que le train n'est pas parti."),
    ],
  },
  {
    id: "b1-02", niveau: "B1", titreIt: "Voglio che tu venga", titre: "Le subjonctif : volonté, émotion, nécessité", objectif: "Dire ce qu'on veut que quelqu'un fasse, ce qu'on trouve important.",
    dialogue: dial([
      "Nonna|Voglio che veniate tutti a Natale.|Je veux que vous veniez tous à Noël.",
      "Mario|Volentieri! Ma è necessario che io chieda le ferie.|Volontiers ! Mais il faut que je demande mes congés.",
      "Nonna|Sono contenta che le bambine parlino un po' d'italiano.|Je suis contente que les petites parlent un peu italien.",
      "Mario|È importante che conoscano le loro radici.|Il est important qu'elles connaissent leurs racines.",
      "Nonna|Bisogna che tu mi telefoni prima di partire.|Il faut que tu me téléphones avant de partir.",
      "Mario|Certo, nonna. Voglio venire anch'io il prima possibile.|Bien sûr, mamie. Moi aussi, je veux venir le plus tôt possible.",
    ]),
    vocabulaire: voc(["voglio che|je veux que", "preferisco che|je préfère que", "è necessario che|il est nécessaire que", "è importante che|il est important que", "bisogna che|il faut que", "è meglio che|il vaut mieux que", "sono contento che|je suis content que", "mi dispiace che|je regrette que", "le ferie|les congés", "le radici|les racines", "il prima possibile|le plus tôt possible", "prima che|avant que", "benché|bien que", "affinché|afin que"]),
    grammaire: {
      titre: "Quand faut-il le subjonctif ?",
      lignes: [
        "Après la volonté (« voglio che », « preferisco che »), l'émotion (« sono contento che », « mi dispiace che ») et la nécessité (« bisogna che », « è importante che »).",
        "Après certaines conjonctions : « prima che » (avant que), « benché » (bien que), « affinché » et « perché » au sens de « pour que », « a meno che » (à moins que).",
        "MÊME SUJET des deux côtés : pas de subjonctif, on met l'infinitif : « Voglio venire » (je veux venir), mais « Voglio che tu venga » (je veux que tu viennes).",
        "De même : « Penso di partire » (je pense partir) mais « Penso che lui parta ».",
      ],
      tableau: tab(["Voglio che tu venga.|Je veux que tu viennes.", "Voglio venire.|Je veux venir.", "È importante che tu studi.|Il est important que tu étudies.", "Sono contento che siate qui.|Je suis content que vous soyez ici.", "prima che parta|avant qu'il parte", "benché sia tardi|bien qu'il soit tard"]),
    },
    exercices: [
      trou("Voglio che tu ___ a Natale.", "Je veux que tu viennes à Noël.", "venga", "vieni", "venire"),
      trou("Voglio ___ a Natale.", "Je veux venir à Noël.", "venire", "venga", "che vengo"),
      trou("È importante che le bambine ___ l'italiano.", "Il est important que les petites filles parlent italien.", "parlino", "parlano", "parlare"),
      trou("Benché ___ tardi, ti telefono.", "Bien qu'il soit tard, je te téléphone.", "sia", "è", "sarà"),
      ordre("Sono contento che siate qui.", "Je suis content que vous soyez ici."),
      ecoute("Bisogna che tu mi telefoni prima di partire.", "Il faut que tu me téléphones avant de partir.", "Il faut que je te téléphone avant de partir.", "Il vaut mieux que tu partes avant de téléphoner."),
    ],
  },
  {
    id: "b1-03", niveau: "B1", titreIt: "Avevo già mangiato", titre: "Le plus-que-parfait", objectif: "Raconter ce qui s'était passé avant.",
    dialogue: dial([
      "Amico|Com'è andata la serata?|Comment s'est passée la soirée ?",
      "Mario|Male! Quando siamo arrivati, il film era già cominciato.|Mal ! Quand nous sommes arrivés, le film avait déjà commencé.",
      "Amico|Non avevate prenotato?|Vous n'aviez pas réservé ?",
      "Mario|Sì, ma avevo dimenticato i biglietti a casa.|Si, mais j'avais oublié les billets à la maison.",
      "Amico|E poi?|Et après ?",
      "Mario|Siamo tornati a prenderli, ma il cinema aveva già chiuso le porte.|Nous sommes retournés les chercher, mais le cinéma avait déjà fermé ses portes.",
    ]),
    vocabulaire: voc(["avevo mangiato|j'avais mangé", "ero andato|j'étais allé", "era già cominciato|il avait déjà commencé", "la serata|la soirée", "il film|le film", "lo spettacolo|le spectacle", "già|déjà", "appena|à peine, tout juste", "non… ancora|ne… pas encore", "quando|quand", "dopo che|après que", "poiché|puisque", "accorgersi|s'apercevoir", "per fortuna|heureusement"]),
    grammaire: {
      titre: "Le trapassato prossimo (plus-que-parfait)",
      lignes: [
        "Il se forme avec « avere » ou « essere » à l'IMPARFAIT + le participe passé : « avevo mangiato », « ero andato ».",
        "Il dit qu'une action était terminée avant une autre action passée : « Quando sono arrivato, era già partita ».",
        "Le choix de l'auxiliaire et les accords suivent les mêmes règles qu'au passato prossimo.",
        "« già », « appena », « mai », « ancora » se placent entre l'auxiliaire et le participe : « Non avevo mai visto il mare ».",
      ],
      tableau: tab(["avevo mangiato, avevi mangiato, aveva mangiato|j'avais mangé, tu avais mangé, il avait mangé", "avevamo mangiato, avevate mangiato, avevano mangiato|nous avions mangé, vous aviez mangé, ils avaient mangé", "ero andato / andata|j'étais allé / allée", "eravamo andati / andate|nous étions allés / allées", "Non l'avevo mai visto.|Je ne l'avais jamais vu.", "Era appena uscito.|Il venait de sortir."]),
    },
    exercices: [
      trou("Quando siamo arrivati, il film ___ già cominciato.", "Quand nous sommes arrivés, le film avait déjà commencé.", "era", "è", "aveva"),
      trou("___ dimenticato i biglietti a casa.", "J'avais oublié les billets à la maison.", "Avevo", "Ero", "Ho"),
      trou("Non avevo ___ visto il mare.", "Je n'avais jamais vu la mer.", "mai", "già", "ancora"),
      trou("Maria era già ___ quando ho telefonato.", "Maria était déjà partie quand j'ai téléphoné.", "partita", "partito", "partire"),
      ordre("Il cinema aveva già chiuso.", "Le cinéma avait déjà fermé."),
      ecoute("Per fortuna avevamo prenotato un tavolo.", "Heureusement, nous avions réservé une table.", "Malheureusement, nous n'avions pas réservé de table.", "Heureusement, nous avons trouvé une table."),
    ],
  },
  {
    id: "b1-04", niveau: "B1", titreIt: "Sarei venuto volentieri", titre: "Le conditionnel passé", objectif: "Exprimer un regret, un reproche, une chose qui n'a pas eu lieu.",
    dialogue: dial([
      "Cugino|Perché non sei venuto al matrimonio?|Pourquoi n'es-tu pas venu au mariage ?",
      "Mario|Sarei venuto volentieri, ma lavoravo.|Je serais venu volontiers, mais je travaillais.",
      "Cugino|Avresti potuto chiedere un giorno di ferie.|Tu aurais pu demander un jour de congé.",
      "Mario|Hai ragione, avrei dovuto organizzarmi prima.|Tu as raison, j'aurais dû m'organiser plus tôt.",
      "Cugino|Ti sarebbe piaciuto: c'era tutta la famiglia.|Cela t'aurait plu : il y avait toute la famille.",
      "Mario|Lo so. Mi dispiace davvero.|Je sais. Je regrette vraiment.",
    ]),
    vocabulaire: voc(["sarei venuto|je serais venu", "avrei voluto|j'aurais voulu", "avrei dovuto|j'aurais dû", "avrei potuto|j'aurais pu", "mi sarebbe piaciuto|cela m'aurait plu", "il matrimonio|le mariage", "organizzarsi|s'organiser", "il rimpianto|le regret", "peccato|dommage", "al posto tuo|à ta place", "in quel caso|dans ce cas", "mi dispiace davvero|je regrette vraiment", "la prossima volta|la prochaine fois", "comunque|de toute façon, quand même"]),
    grammaire: {
      titre: "Le condizionale passato (conditionnel passé)",
      lignes: [
        "Il se forme avec « avere » ou « essere » au CONDITIONNEL + le participe passé : « avrei mangiato », « sarei andato ».",
        "Il exprime un regret ou un reproche : « Avrei voluto venire », « Avresti dovuto dirmelo ».",
        "PARTICULARITÉ : pour le futur vu du passé, l'italien emploie le conditionnel PASSÉ là où le français met le conditionnel présent : « Ha detto che sarebbe venuto » = « Il a dit qu'il viendrait ».",
        "« dovere », « potere », « volere » prennent l'auxiliaire du verbe qui suit : « sarei dovuto andare », « avrei dovuto mangiare ».",
      ],
      tableau: tab(["avrei mangiato|j'aurais mangé", "saresti venuto / venuta|tu serais venu / venue", "avrebbe dovuto|il aurait dû", "avremmo potuto|nous aurions pu", "Mi sarebbe piaciuto.|Cela m'aurait plu.", "Ha detto che sarebbe venuto.|Il a dit qu'il viendrait."]),
    },
    exercices: [
      trou("___ venuto volentieri, ma lavoravo.", "Je serais venu volontiers, mais je travaillais.", "Sarei", "Avrei", "Sarò"),
      trou("Avresti ___ dirmelo prima.", "Tu aurais dû me le dire avant.", "dovuto", "dovere", "devi"),
      trou("Mi ___ piaciuto vedere tutta la famiglia.", "Cela m'aurait plu de voir toute la famille.", "sarebbe", "avrebbe", "era"),
      trou("Ha detto che ___ venuto.", "Il a dit qu'il viendrait.", "sarebbe", "verrebbe", "viene"),
      ordre("Avrei dovuto organizzarmi prima.", "J'aurais dû m'organiser plus tôt."),
      ecoute("Al posto tuo avrei chiesto un giorno di ferie.", "À ta place, j'aurais demandé un jour de congé.", "À ta place, je demanderai un jour de congé.", "À ma place, tu aurais demandé un jour de congé."),
    ],
  },
  {
    id: "b1-05", niveau: "B1", titreIt: "Se avessi tempo, viaggerei", titre: "L'hypothèse irréelle", objectif: "Dire ce qu'on ferait si… : se + subjonctif imparfait + conditionnel.",
    dialogue: dial([
      "Collega|Che cosa faresti se vincessi alla lotteria?|Que ferais-tu si tu gagnais à la loterie ?",
      "Mario|Se fossi ricco, comprerei una casa in Italia.|Si j'étais riche, j'achèterais une maison en Italie.",
      "Collega|Dove?|Où ?",
      "Mario|Se potessi scegliere, andrei vicino a Napoli, al mare.|Si je pouvais choisir, j'irais près de Naples, à la mer.",
      "Collega|E smetteresti di lavorare?|Et tu arrêterais de travailler ?",
      "Mario|No. Se avessi più tempo, studierei di più.|Non. Si j'avais plus de temps, j'étudierais davantage.",
    ]),
    vocabulaire: voc(["se fossi|si j'étais", "se avessi|si j'avais", "se potessi|si je pouvais", "se sapessi|si je savais", "vincere|gagner", "la lotteria|la loterie", "ricco|riche", "povero|pauvre", "scegliere|choisir", "smettere di|arrêter de", "di più|davantage", "magari!|si seulement !", "il sogno|le rêve", "realizzare|réaliser"]),
    grammaire: {
      titre: "« se » + congiuntivo imperfetto + condizionale",
      lignes: [
        "Pour une hypothèse peu probable ou imaginaire : « se » + SUBJONCTIF IMPARFAIT, puis le conditionnel présent : « Se avessi tempo, viaggerei ».",
        "Le français met l'imparfait de l'indicatif après « si » ; l'italien met le subjonctif imparfait. Ne dis jamais « se avevo » dans ce sens.",
        "Formation : on retire -re de l'infinitif et on ajoute -ssi, -ssi, -sse, -ssimo, -ste, -ssero : parlare → parlassi ; avere → avessi ; dormire → dormissi.",
        "Irréguliers : essere → fossi, fossi, fosse, fossimo, foste, fossero ; fare → facessi ; dire → dicessi ; stare → stessi ; dare → dessi.",
        "« Magari! » seul, ou « Magari fosse vero! », exprime un souhait : « Si seulement ! ».",
      ],
      tableau: tab(["se io parlassi, se tu parlassi, se lui parlasse|si je parlais, si tu parlais, s'il parlait", "se fossi, se fosse, se fossero|si j'étais, s'il était, s'ils étaient", "se avessi, se avesse|si j'avais, s'il avait", "Se potessi, verrei.|Si je pouvais, je viendrais.", "Se fossi in te, partirei.|Si j'étais toi, je partirais.", "Magari fosse vero!|Si seulement c'était vrai !"]),
    },
    exercices: [
      trou("Se ___ ricco, comprerei una casa.", "Si j'étais riche, j'achèterais une maison.", "fossi", "ero", "sarei"),
      trou("Se avessi tempo, ___ di più.", "Si j'avais le temps, j'étudierais davantage.", "studierei", "studiavo", "studiassi"),
      trou("Se ___ scegliere, andrei al mare.", "Si je pouvais choisir, j'irais à la mer.", "potessi", "potrei", "potevo"),
      trou("Che cosa ___ se vincessi alla lotteria?", "Que ferais-tu si tu gagnais à la loterie ?", "faresti", "facessi", "farai"),
      ordre("Se fossi in te, partirei.", "Si j'étais toi, je partirais."),
      ecoute("Se avessimo una casa in Italia, ci andremmo ogni estate.", "Si nous avions une maison en Italie, nous y irions chaque été.", "Nous avons une maison en Italie et nous y allons chaque été.", "Si nous avions du temps, nous irions en Italie cet hiver."),
    ],
  },
  {
    id: "b1-06", niveau: "B1", titreIt: "Chi cerca trova", titre: "Les relatifs : chi, il quale, ciò che", objectif: "Relier des idées avec chi, il quale, ciò che, il cui.",
    dialogue: dial([
      "Mario|Chi è il signore con cui parlavi?|Qui est le monsieur avec qui tu parlais ?",
      "Zio|È l'amico del quale ti ho parlato, quello che conosceva tuo nonno.|C'est l'ami dont je t'ai parlé, celui qui connaissait ton grand-père.",
      "Mario|Davvero? Vorrei sapere tutto ciò che ricorda.|Vraiment ? Je voudrais savoir tout ce dont il se souvient.",
      "Zio|Chi ha conosciuto tuo nonno non lo dimentica.|Celui qui a connu ton grand-père ne l'oublie pas.",
      "Mario|È la ragione per la quale sono venuto.|C'est la raison pour laquelle je suis venu.",
      "Zio|Vieni, è un uomo la cui memoria è straordinaria.|Viens, c'est un homme dont la mémoire est extraordinaire.",
    ]),
    vocabulaire: voc(["chi|celui qui, qui", "il quale|lequel", "la quale|laquelle", "i quali|lesquels", "ciò che|ce que, ce qui", "tutto ciò che|tout ce que", "il cui|dont le", "la cui|dont la", "di cui|dont", "la memoria|la mémoire", "la ragione|la raison", "conoscere|connaître", "ricordare|se rappeler", "straordinario|extraordinaire"]),
    grammaire: {
      titre: "Les relatifs plus précis",
      lignes: [
        "« chi » sans antécédent = celui qui, ceux qui, toujours avec un verbe au singulier : « Chi cerca trova ».",
        "« il quale, la quale, i quali, le quali » remplacent « che » ou « cui » pour être plus précis ; ils s'accordent et prennent l'article : « l'amico del quale parlo » = « l'amico di cui parlo ».",
        "« ciò che » (ou « quello che ») = ce que, ce qui : « Non capisco ciò che dici ».",
        "« il cui, la cui, i cui, le cui » = dont le, dont la… L'article s'accorde avec le nom qui SUIT : « un uomo la cui memoria… ».",
      ],
      tableau: tab(["Chi dorme non piglia pesci.|Qui dort ne prend pas de poissons (proverbe).", "l'amico di cui parlo|l'ami dont je parle", "l'amico del quale parlo|l'ami dont je parle", "ciò che voglio|ce que je veux", "la città la cui storia è antica|la ville dont l'histoire est ancienne", "la ragione per la quale|la raison pour laquelle"]),
    },
    exercices: [
      trou("___ cerca trova.", "Qui cherche trouve.", "Chi", "Che", "Cui"),
      trou("È l'amico di ___ ti ho parlato.", "C'est l'ami dont je t'ai parlé.", "cui", "che", "chi"),
      trou("Non capisco ___ che dici.", "Je ne comprends pas ce que tu dis.", "ciò", "cui", "chi"),
      trou("È un uomo la ___ memoria è straordinaria.", "C'est un homme dont la mémoire est extraordinaire.", "cui", "quale", "che"),
      ordre("È la ragione per la quale sono venuto.", "C'est la raison pour laquelle je suis venu."),
      ecoute("Vorrei sapere tutto ciò che ricorda di mio nonno.", "Je voudrais savoir tout ce dont il se souvient de mon grand-père.", "Je voudrais savoir qui se souvient de mon grand-père.", "Je sais tout ce que mon grand-père se rappelait."),
    ],
  },
  {
    id: "b1-07", niveau: "B1", titreIt: "È stato costruito nel 1700", titre: "Le passif", objectif: "Dire qu'une chose est faite, a été faite, sera faite.",
    dialogue: dial([
      "Guida|Questo palazzo è stato costruito nel Settecento.|Ce palais a été construit au dix-huitième siècle.",
      "Mario|Da chi è stato progettato?|Par qui a-t-il été conçu ?",
      "Guida|Da un architetto napoletano. Oggi viene visitato da migliaia di persone.|Par un architecte napolitain. Aujourd'hui, il est visité par des milliers de personnes.",
      "Mario|E il giardino?|Et le jardin ?",
      "Guida|Il giardino verrà restaurato l'anno prossimo.|Le jardin sera restauré l'année prochaine.",
      "Mario|I biglietti vanno comprati qui?|Les billets doivent être achetés ici ?",
    ]),
    vocabulaire: voc(["costruire|construire", "progettare|concevoir", "restaurare|restaurer", "dipingere|peindre", "scoprire|découvrir", "il palazzo|le palais, l'immeuble", "la chiesa|l'église", "il secolo|le siècle", "il Settecento|le dix-huitième siècle", "l'architetto|l'architecte", "la guida|le guide", "migliaia di|des milliers de", "da|par (au passif)", "va fatto|il doit être fait"]),
    grammaire: {
      titre: "La forme passive",
      lignes: [
        "Comme en français : « essere » + participe passé accordé + « da » (par) : « La casa è costruita da Mario ». « da » se soude à l'article : « dal », « dalla », « dai ».",
        "Aux temps simples, on emploie souvent « venire » à la place de « essere » pour insister sur l'action : « La pasta viene servita calda ».",
        "« andare » + participe = devoir être : « Il biglietto va comprato prima » = « Le billet doit être acheté avant ».",
        "Les siècles : « il Duecento » (XIIIe), « il Quattrocento » (XVe), « il Settecento » (XVIIIe), « il Novecento » (XXe).",
      ],
      tableau: tab(["Il libro è letto da tutti.|Le livre est lu par tous.", "La casa è stata venduta.|La maison a été vendue.", "Il ponte sarà costruito.|Le pont sera construit.", "La cena viene servita alle otto.|Le dîner est servi à huit heures.", "Il lavoro va finito oggi.|Le travail doit être fini aujourd'hui.", "È stato scritto da Dante.|Il a été écrit par Dante."]),
    },
    exercices: [
      trou("Questo palazzo è ___ costruito nel Settecento.", "Ce palais a été construit au XVIIIe siècle.", "stato", "stata", "venuto"),
      trou("È stato progettato ___ un architetto napoletano.", "Il a été conçu par un architecte napolitain.", "da", "per", "di"),
      trou("La chiesa è ___ restaurata l'anno scorso.", "L'église a été restaurée l'année dernière.", "stata", "stato", "state"),
      trou("I biglietti ___ comprati prima.", "Les billets doivent être achetés avant.", "vanno", "vengono da", "hanno"),
      ordre("Il giardino verrà restaurato l'anno prossimo.", "Le jardin sera restauré l'année prochaine."),
      ecoute("Il museo viene visitato da migliaia di persone ogni anno.", "Le musée est visité par des milliers de personnes chaque année.", "Des milliers de personnes ont construit le musée cette année.", "Le musée sera visité par mille personnes l'an prochain."),
    ],
  },
  {
    id: "b1-08", niveau: "B1", titreIt: "Ha detto che…", titre: "Rapporter des paroles", objectif: "Raconter ce que quelqu'un a dit ou demandé.",
    dialogue: dial([
      "Moglie|Che cosa ti ha detto tua madre?|Qu'est-ce que ta mère t'a dit ?",
      "Mario|Ha detto che stava bene e che aveva comprato i regali.|Elle a dit qu'elle allait bien et qu'elle avait acheté les cadeaux.",
      "Moglie|Verrà a Natale?|Elle viendra à Noël ?",
      "Mario|Ha detto che sarebbe venuta il ventitré.|Elle a dit qu'elle viendrait le vingt-trois.",
      "Moglie|Ha chiesto delle bambine?|Elle a demandé des nouvelles des petites ?",
      "Mario|Mi ha chiesto se studiavano l'italiano. E mi ha detto di salutarti.|Elle m'a demandé si elles étudiaient l'italien. Et elle m'a dit de te saluer.",
    ]),
    vocabulaire: voc(["dire che|dire que", "chiedere se|demander si", "rispondere che|répondre que", "spiegare che|expliquer que", "raccontare|raconter", "aggiungere|ajouter", "promettere di|promettre de", "consigliare di|conseiller de", "il giorno dopo|le lendemain", "il giorno prima|la veille", "quel giorno|ce jour-là", "lì|là", "salutare|saluer", "la notizia|la nouvelle"]),
    grammaire: {
      titre: "Le discours indirect au passé",
      lignes: [
        "Quand le verbe qui introduit est au passé (« ha detto che… »), les temps reculent : présent → imparfait ; passato prossimo → trapassato ; futur → conditionnel PASSÉ.",
        "« Sto bene » → « Ha detto che stava bene ». « Ho comprato » → « che aveva comprato ». « Verrò » → « che sarebbe venuta ».",
        "Une question devient « chiedere se… » : « Studiano? » → « Ha chiesto se studiavano ».",
        "Un ordre devient « di » + infinitif : « Salutala! » → « Mi ha detto di salutarla ».",
        "Les repères changent : oggi → quel giorno ; domani → il giorno dopo ; ieri → il giorno prima ; qui → lì.",
      ],
      tableau: tab(["« Sono stanco. » → Ha detto che era stanco.|« Je suis fatigué. » → Il a dit qu'il était fatigué.", "« Ho finito. » → Ha detto che aveva finito.|« J'ai fini. » → Il a dit qu'il avait fini.", "« Verrò. » → Ha detto che sarebbe venuto.|« Je viendrai. » → Il a dit qu'il viendrait.", "« Vieni? » → Mi ha chiesto se venivo.|« Tu viens ? » → Il m'a demandé si je venais.", "« Aspetta! » → Mi ha detto di aspettare.|« Attends ! » → Il m'a dit d'attendre.", "domani → il giorno dopo|demain → le lendemain"]),
    },
    exercices: [
      trou("Ha detto che ___ bene.", "Elle a dit qu'elle allait bien.", "stava", "sta", "starà"),
      trou("Ha detto che ___ comprato i regali.", "Elle a dit qu'elle avait acheté les cadeaux.", "aveva", "ha", "avrebbe"),
      trou("Ha detto che sarebbe ___ il ventitré.", "Elle a dit qu'elle viendrait le vingt-trois.", "venuta", "venire", "viene"),
      trou("Mi ha chiesto ___ studiavano l'italiano.", "Elle m'a demandé si elles étudiaient l'italien.", "se", "che", "di"),
      trou("Mi ha detto ___ salutarti.", "Elle m'a dit de te saluer.", "di", "che", "se"),
      ordre("Mi ha chiesto se venivo.", "Il m'a demandé si je venais."),
      ecoute("Ha risposto che sarebbe arrivato il giorno dopo.", "Il a répondu qu'il arriverait le lendemain.", "Il a répondu qu'il était arrivé la veille.", "Il a demandé si j'arrivais le lendemain."),
    ],
  },
  {
    id: "b1-09", niveau: "B1", titreIt: "Siccome pioveva, sono rimasto", titre: "Relier ses idées", objectif: "Expliquer, opposer, conclure : siccome, quindi, però, anche se.",
    dialogue: dial([
      "Amico|Perché non siete usciti ieri?|Pourquoi n'êtes-vous pas sortis hier ?",
      "Mario|Siccome pioveva, siamo rimasti a casa.|Comme il pleuvait, nous sommes restés à la maison.",
      "Amico|Vi siete annoiati?|Vous vous êtes ennuyés ?",
      "Mario|Anzi! Abbiamo cucinato insieme, quindi le bambine erano felici.|Au contraire ! Nous avons cuisiné ensemble, donc les petites étaient heureuses.",
      "Amico|Anche se pioveva, potevate andare al cinema.|Même s'il pleuvait, vous pouviez aller au cinéma.",
      "Mario|È vero, però era troppo tardi. Comunque, è stata una bella giornata.|C'est vrai, mais il était trop tard. De toute façon, ce fut une belle journée.",
    ]),
    vocabulaire: voc(["siccome|comme, puisque", "perché|parce que", "quindi|donc", "perciò|c'est pourquoi", "però|mais, pourtant", "invece|au contraire, en revanche", "anche se|même si", "anzi|au contraire, et même", "comunque|de toute façon", "inoltre|de plus", "infatti|en effet", "cioè|c'est-à-dire", "insomma|bref", "annoiarsi|s'ennuyer"]),
    grammaire: {
      titre: "Les connecteurs",
      lignes: [
        "La cause : « perché » au milieu de la phrase ; « siccome » au DÉBUT : « Siccome piove, resto » = « Resto perché piove ».",
        "La conséquence : « quindi », « perciò », « allora ».",
        "L'opposition : « ma », « però » (plus fort, peut se placer à la fin), « invece » (en revanche), « anche se » + indicatif (même si).",
        "« infatti » confirme ce qu'on vient de dire (en effet) ; « anzi » le corrige ou le renforce (au contraire, et même). Ce sont de faux amis entre eux : ne les confonds pas.",
        "« cioè » = c'est-à-dire ; « insomma » = bref ; « comunque » = de toute façon.",
      ],
      tableau: tab(["Siccome è tardi, vado.|Comme il est tard, j'y vais.", "È tardi, quindi vado.|Il est tard, donc j'y vais.", "È caro, però è bello.|C'est cher, mais c'est beau.", "Anche se è caro, lo compro.|Même si c'est cher, je l'achète.", "Non è brutto, anzi!|Ce n'est pas laid, au contraire !", "Io resto, lui invece parte.|Moi je reste, lui en revanche part."]),
    },
    exercices: [
      trou("___ pioveva, siamo rimasti a casa.", "Comme il pleuvait, nous sommes restés à la maison.", "Siccome", "Quindi", "Però"),
      trou("Abbiamo cucinato insieme, ___ le bambine erano felici.", "Nous avons cuisiné ensemble, donc les petites étaient heureuses.", "quindi", "siccome", "anche se"),
      trou("___ è caro, lo compro.", "Même si c'est cher, je l'achète.", "Anche se", "Perciò", "Infatti"),
      trou("Non mi sono annoiato, ___!", "Je ne me suis pas ennuyé, au contraire !", "anzi", "infatti", "cioè"),
      ordre("È vero, però era troppo tardi.", "C'est vrai, mais il était trop tard."),
      ecoute("Io prendo il treno, mia moglie invece preferisce la macchina.", "Moi je prends le train, ma femme en revanche préfère la voiture.", "Je prends le train parce que ma femme préfère la voiture.", "Ma femme et moi préférons le train à la voiture."),
    ],
  },
  {
    id: "b1-10", niveau: "B1", titreIt: "Gentile dottoressa…", titre: "Écrire et parler au travail", objectif: "Écrire un message professionnel et parler en réunion.",
    dialogue: dial([
      "Mario|Buongiorno a tutti. Vorrei presentarvi il progetto.|Bonjour à tous. Je voudrais vous présenter le projet.",
      "Direttrice|Prego. Quali sono le scadenze?|Je vous en prie. Quelles sont les échéances ?",
      "Mario|Consegneremo la prima versione entro la fine del mese.|Nous livrerons la première version d'ici la fin du mois.",
      "Direttrice|Ci sono dei rischi?|Y a-t-il des risques ?",
      "Mario|Sì, ne parleremo nel dettaglio. Le invio il documento in allegato.|Oui, nous en parlerons en détail. Je vous envoie le document en pièce jointe.",
      "Direttrice|Perfetto. Resto in attesa di un Suo riscontro.|Parfait. Je reste dans l'attente de votre retour.",
    ]),
    vocabulaire: voc(["Gentile dottoressa|Chère Madame (formule d'ouverture)", "Egregio signore|Monsieur (formule très formelle)", "Cordiali saluti|Cordialement", "Distinti saluti|Salutations distinguées", "in allegato|en pièce jointe", "la scadenza|l'échéance", "entro|d'ici, avant (une date)", "consegnare|livrer, remettre", "il progetto|le projet", "il preventivo|le devis", "la fattura|la facture", "in attesa di|dans l'attente de", "il riscontro|le retour, la réponse", "a disposizione|à disposition"]),
    grammaire: {
      titre: "Le registre formel",
      lignes: [
        "On vouvoie avec « Lei » et ses formes : « Le scrivo » (je vous écris), « La ringrazio » (je vous remercie), « il Suo riscontro » (votre retour). La majuscule est d'usage dans une lettre.",
        "Ouverture : « Gentile dottor Rossi », « Gentile signora Bianchi », « Buongiorno ». En Italie, « dottore / dottoressa » se dit à toute personne diplômée de l'université.",
        "Formules utiles : « Le scrivo in merito a… » (je vous écris au sujet de), « Resto a disposizione » (je reste à disposition), « La ringrazio in anticipo » (je vous remercie d'avance).",
        "Clôture : « Cordiali saluti » (courant), « Distinti saluti » (plus formel).",
        "« entro » + date = au plus tard : « entro venerdì », « entro la fine del mese ».",
      ],
      tableau: tab(["Le scrivo in merito a…|Je vous écris au sujet de…", "La ringrazio in anticipo.|Je vous remercie d'avance.", "Le invio il documento in allegato.|Je vous envoie le document en pièce jointe.", "Resto a disposizione.|Je reste à disposition.", "entro venerdì|d'ici vendredi", "Cordiali saluti|Cordialement"]),
    },
    exercices: [
      ch("Comment termines-tu un message professionnel courant ?", "Cordiali saluti", "Ciao ciao", "A dopo"),
      trou("___ ringrazio in anticipo.", "Je vous remercie d'avance.", "La", "Ti", "Vi"),
      trou("Consegneremo il progetto ___ venerdì.", "Nous livrerons le projet d'ici vendredi.", "entro", "tra", "fa"),
      trou("Le invio il documento in ___.", "Je vous envoie le document en pièce jointe.", "allegato", "attesa", "anticipo"),
      ordre("Resto in attesa di un Suo riscontro.", "Je reste dans l'attente de votre retour."),
      ecoute("Le scrivo in merito alla fattura del mese scorso.", "Je vous écris au sujet de la facture du mois dernier.", "Je vous envoie le devis du mois prochain.", "Je t'écris pour la facture de ce mois-ci."),
    ],
  },
  {
    id: "b1-11", niveau: "B1", titreIt: "Secondo me…", titre: "Donner son avis, discuter", objectif: "Dire ce qu'on pense, approuver, contredire poliment.",
    dialogue: dial([
      "Amica|Secondo te, è meglio vivere in città o in campagna?|À ton avis, vaut-il mieux vivre en ville ou à la campagne ?",
      "Mario|A mio parere, per i bambini è meglio la campagna.|À mon avis, pour les enfants, la campagne est préférable.",
      "Amica|Non sono d'accordo. In città ci sono più scuole e più servizi.|Je ne suis pas d'accord. En ville, il y a plus d'écoles et plus de services.",
      "Mario|Hai ragione, ma non credo che la qualità della vita sia la stessa.|Tu as raison, mais je ne crois pas que la qualité de vie soit la même.",
      "Amica|Dipende. D'altra parte, in campagna ci si annoia.|Ça dépend. D'un autre côté, à la campagne, on s'ennuie.",
      "Mario|Può darsi. Diciamo che ognuno ha le sue ragioni.|C'est possible. Disons que chacun a ses raisons.",
    ]),
    vocabulaire: voc(["secondo me|à mon avis", "a mio parere|à mon avis (plus soutenu)", "sono d'accordo|je suis d'accord", "non sono d'accordo|je ne suis pas d'accord", "hai ragione|tu as raison", "dipende|ça dépend", "può darsi|c'est possible", "d'altra parte|d'un autre côté", "da un lato|d'un côté", "per esempio|par exemple", "in realtà|en réalité", "la campagna|la campagne", "la qualità della vita|la qualité de vie", "ognuno|chacun"]),
    grammaire: {
      titre: "Opinion : indicatif ou subjonctif ?",
      lignes: [
        "« Secondo me », « a mio parere », « per me » sont suivis de l'INDICATIF : « Secondo me è giusto ».",
        "« Penso che », « credo che », « mi sembra che » demandent le SUBJONCTIF : « Penso che sia giusto ».",
        "À la forme négative aussi : « Non credo che sia vero », « Non penso che abbia ragione ».",
        "« ci si » : « si » impersonnel + verbe réfléchi : « ci si annoia » (on s'ennuie), « ci si alza presto » (on se lève tôt).",
        "Pour contredire sans brusquer : « Capisco, ma… », « Sì, però… », « Non ne sono sicuro ».",
      ],
      tableau: tab(["Secondo me è giusto.|À mon avis, c'est juste.", "Penso che sia giusto.|Je pense que c'est juste.", "Non credo che sia vero.|Je ne crois pas que ce soit vrai.", "Sono d'accordo con te.|Je suis d'accord avec toi.", "Capisco, ma non sono sicuro.|Je comprends, mais je ne suis pas sûr.", "Ci si annoia.|On s'ennuie."]),
    },
    exercices: [
      trou("Secondo me la campagna ___ meglio.", "À mon avis, la campagne est mieux.", "è", "sia", "fosse"),
      trou("Non credo che ___ la stessa cosa.", "Je ne crois pas que ce soit la même chose.", "sia", "è", "sarà"),
      trou("Non sono d'___.", "Je ne suis pas d'accord.", "accordo", "ragione", "parere"),
      trou("In campagna ___ si annoia.", "À la campagne, on s'ennuie.", "ci", "si", "ne"),
      ordre("Ognuno ha le sue ragioni.", "Chacun a ses raisons."),
      ecoute("Da un lato hai ragione, d'altra parte non ne sono sicuro.", "D'un côté tu as raison, d'un autre côté je n'en suis pas sûr.", "Tu as tort, et j'en suis sûr.", "D'un côté je suis d'accord, de l'autre tu as tort."),
    ],
  },
  {
    id: "b1-12", niveau: "B1", titreIt: "Mio nonno nacque a Napoli", titre: "Le passé simple : le reconnaître", objectif: "Comprendre un récit, une histoire de famille, écrits au passato remoto.",
    dialogue: dial([
      "Mario|Zio, raccontami la storia del nonno.|Mon oncle, raconte-moi l'histoire de grand-père.",
      "Zio|Tuo nonno nacque a Napoli nel millenovecentotrenta.|Ton grand-père naquit à Naples en mil neuf cent trente.",
      "Mario|E quando partì per la Francia?|Et quand partit-il pour la France ?",
      "Zio|Partì a vent'anni. Trovò lavoro e conobbe tua nonna.|Il partit à vingt ans. Il trouva du travail et rencontra ta grand-mère.",
      "Mario|Tornò mai in Italia?|Revint-il jamais en Italie ?",
      "Zio|Sì, ci tornò ogni estate. Diceva sempre: « Fu la scelta più difficile della mia vita ».|Oui, il y revint chaque été. Il disait toujours : « Ce fut le choix le plus difficile de ma vie ».",
    ]),
    vocabulaire: voc(["nacque|il naquit", "fu|il fut", "ebbe|il eut", "andò|il alla", "partì|il partit", "disse|il dit", "fece|il fit", "venne|il vint", "vide|il vit", "conobbe|il connut, il rencontra", "morì|il mourut", "la scelta|le choix", "emigrare|émigrer", "la storia|l'histoire"]),
    grammaire: {
      titre: "Le passato remoto (passé simple)",
      lignes: [
        "C'est le temps du récit écrit, de l'histoire et des contes. À l'oral, on l'entend surtout dans le SUD de l'Italie ; ailleurs, on dit le passato prossimo.",
        "Tu n'as pas besoin de l'employer : il suffit de le RECONNAÎTRE. À l'oral, « è nato » remplace « nacque ».",
        "Réguliers : parlare → parlai, parlasti, parlò, parlammo, parlaste, parlarono ; partire → partii, partisti, partì…",
        "Beaucoup d'irréguliers, à la 1re et à la 3e personne : essere → fui, fu, furono ; avere → ebbi, ebbe, ebbero ; fare → feci, fece ; dire → dissi, disse ; venire → venni, venne ; vedere → vidi, vide ; nascere → nacqui, nacque.",
      ],
      tableau: tab(["parlò|il parla", "partì|il partit", "fu, furono|il fut, ils furent", "ebbe, ebbero|il eut, ils eurent", "fece, disse, venne|il fit, il dit, il vint", "nacque, visse, morì|il naquit, il vécut, il mourut"]),
    },
    exercices: [
      ch("« Nacque a Napoli » veut dire…", "Il naquit à Naples.", "Il mourut à Naples.", "Il habitait à Naples."),
      ch("À l'oral, dans le nord, « partì » se dit plutôt…", "è partito", "partiva", "partirà"),
      trou("Mio nonno ___ a vent'anni.", "Mon grand-père partit à vingt ans.", "partì", "parte", "partirà"),
      trou("___ la scelta più difficile della sua vita.", "Ce fut le choix le plus difficile de sa vie.", "Fu", "Fa", "Fosse"),
      ordre("Trovò lavoro e conobbe mia nonna.", "Il trouva du travail et rencontra ma grand-mère."),
      ecoute("Mio nonno emigrò in Francia e ci visse tutta la vita.", "Mon grand-père émigra en France et y vécut toute sa vie.", "Mon grand-père naquit en France et mourut en Italie.", "Mon grand-père revint en Italie et y vécut toute sa vie."),
    ],
  },
  {
    id: "b1-13", niveau: "B1", titreIt: "Penso che sia già partito", titre: "Le subjonctif passé", objectif: "Donner son avis sur une chose déjà arrivée.",
    dialogue: dial([
      "Moglie|Luca non risponde al telefono.|Luca ne répond pas au téléphone.",
      "Mario|Penso che sia già partito.|Je pense qu'il est déjà parti.",
      "Moglie|Spero che abbia preso le chiavi.|J'espère qu'il a pris les clés.",
      "Mario|Credo che le abbia lasciate sul tavolo.|Je crois qu'il les a laissées sur la table.",
      "Moglie|Peccato che non ci abbia avvisati.|Dommage qu'il ne nous ait pas prévenus.",
      "Mario|Sono contento che almeno sia arrivato in orario al lavoro.|Je suis content qu'au moins il soit arrivé à l'heure au travail.",
    ]),
    vocabulaire: voc(["che sia partito|qu'il soit parti", "che abbia mangiato|qu'il ait mangé", "avvisare|prévenir", "lasciare|laisser", "le chiavi|les clés", "almeno|au moins", "in orario|à l'heure", "peccato che|dommage que", "è possibile che|il est possible que", "è strano che|il est étrange que", "non è vero che|il n'est pas vrai que", "dubito che|je doute que", "sembra che|il semble que", "temo che|je crains que"]),
    grammaire: {
      titre: "Le congiuntivo passato",
      lignes: [
        "Il se forme avec le subjonctif présent de « avere » ou « essere » + le participe passé : « che abbia mangiato », « che sia partito ».",
        "On l'emploie quand le verbe principal est au PRÉSENT et que l'action dont on parle est déjà passée : « Penso che sia partito ieri ».",
        "Le choix de l'auxiliaire et les accords sont ceux du passato prossimo : « che sia partita », « che le abbia lasciate ».",
        "Compare : « Penso che parta » (je pense qu'il part) et « Penso che sia partito » (je pense qu'il est parti).",
      ],
      tableau: tab(["che io abbia parlato|que j'aie parlé", "che tu abbia finito|que tu aies fini", "che lui sia andato|qu'il soit allé", "che lei sia andata|qu'elle soit allée", "che noi siamo arrivati|que nous soyons arrivés", "che loro abbiano capito|qu'ils aient compris"]),
    },
    exercices: [
      trou("Penso che Luca ___ già partito.", "Je pense que Luca est déjà parti.", "sia", "abbia", "è"),
      trou("Spero che tu ___ preso le chiavi.", "J'espère que tu as pris les clés.", "abbia", "sia", "hai"),
      trou("Credo che Maria sia ___ ieri.", "Je crois que Maria est arrivée hier.", "arrivata", "arrivato", "arrivare"),
      trou("È strano che non ___ telefonato.", "Il est étrange qu'ils n'aient pas téléphoné.", "abbiano", "siano", "hanno"),
      ordre("Peccato che non ci abbia avvisati.", "Dommage qu'il ne nous ait pas prévenus."),
      ecoute("Dubito che abbiano capito la domanda.", "Je doute qu'ils aient compris la question.", "Je suis sûr qu'ils ont compris la question.", "Je doute qu'ils comprennent la réponse."),
    ],
  },
  {
    id: "b1-14", niveau: "B1", titreIt: "Pensavo che fosse facile", titre: "Le subjonctif après un passé", objectif: "Dire ce qu'on pensait, voulait ou espérait : la concordance des temps.",
    dialogue: dial([
      "Amico|Com'è andato l'esame di italiano?|Comment s'est passé l'examen d'italien ?",
      "Mario|Pensavo che fosse più facile.|Je pensais que ce serait plus facile.",
      "Amico|Non sapevi che ci fosse anche una prova orale?|Tu ne savais pas qu'il y avait aussi une épreuve orale ?",
      "Mario|No. Speravo che bastasse scrivere.|Non. J'espérais qu'il suffirait d'écrire.",
      "Amico|E il professore?|Et le professeur ?",
      "Mario|Voleva che parlassi della mia famiglia. Per fortuna avevo studiato.|Il voulait que je parle de ma famille. Heureusement, j'avais étudié.",
    ]),
    vocabulaire: voc(["pensavo che|je pensais que", "credevo che|je croyais que", "speravo che|j'espérais que", "volevo che|je voulais que", "non sapevo che|je ne savais pas que", "avevo paura che|j'avais peur que", "l'esame|l'examen", "la prova|l'épreuve", "orale|oral", "scritto|écrit", "bastare|suffire", "superare un esame|réussir un examen", "il voto|la note", "la domanda|la question"]),
    grammaire: {
      titre: "Verbe principal au passé → congiuntivo imperfetto",
      lignes: [
        "Quand le verbe principal est au passé ou au conditionnel, le subjonctif passe à l'IMPARFAIT : « Penso che sia facile » → « Pensavo che fosse facile ».",
        "Rappel des formes : parlassi, parlassi, parlasse, parlassimo, parlaste, parlassero ; essere → fossi ; avere → avessi ; fare → facessi.",
        "Après « vorrei che », toujours l'imparfait du subjonctif : « Vorrei che tu venissi » (je voudrais que tu viennes).",
        "Si l'action était déjà terminée, on emploie le subjonctif plus-que-parfait : « Pensavo che fosse partito » (je pensais qu'il était parti).",
      ],
      tableau: tab(["Penso che sia vero.|Je pense que c'est vrai.", "Pensavo che fosse vero.|Je pensais que c'était vrai.", "Voglio che tu venga.|Je veux que tu viennes.", "Volevo che tu venissi.|Je voulais que tu viennes.", "Vorrei che tu venissi.|Je voudrais que tu viennes.", "Credevo che fosse partito.|Je croyais qu'il était parti."]),
    },
    exercices: [
      trou("Pensavo che l'esame ___ più facile.", "Je pensais que l'examen serait plus facile.", "fosse", "sia", "è"),
      trou("Il professore voleva che io ___ della mia famiglia.", "Le professeur voulait que je parle de ma famille.", "parlassi", "parli", "parlo"),
      trou("Vorrei che tu ___ con noi.", "Je voudrais que tu viennes avec nous.", "venissi", "venga", "vieni"),
      trou("Non sapevo che ci ___ una prova orale.", "Je ne savais pas qu'il y avait une épreuve orale.", "fosse", "sia", "sarà"),
      ordre("Speravo che bastasse scrivere.", "J'espérais qu'il suffirait d'écrire."),
      ecoute("Credevo che avessero già superato l'esame.", "Je croyais qu'ils avaient déjà réussi l'examen.", "Je crois qu'ils réussiront l'examen.", "Je ne savais pas qu'ils passaient l'examen."),
    ],
  },
  {
    id: "b1-15", niveau: "B1", titreIt: "Se avessi saputo, sarei venuto", titre: "L'hypothèse dans le passé", objectif: "Dire ce qui se serait passé si…",
    dialogue: dial([
      "Cugina|Perché non sei venuto alla festa della nonna?|Pourquoi n'es-tu pas venu à la fête de mamie ?",
      "Mario|Se l'avessi saputo prima, sarei venuto.|Si je l'avais su plus tôt, je serais venu.",
      "Cugina|Ti avevo mandato un messaggio!|Je t'avais envoyé un message !",
      "Mario|Se avessi letto il messaggio, avrei preso il treno.|Si j'avais lu le message, j'aurais pris le train.",
      "Cugina|La nonna sarebbe stata felice.|Mamie aurait été heureuse.",
      "Mario|Lo so. Se fossi partito sabato, sarei arrivato in tempo.|Je sais. Si j'étais parti samedi, je serais arrivé à temps.",
    ]),
    vocabulaire: voc(["se avessi saputo|si j'avais su", "se fossi andato|si j'étais allé", "sarei venuto|je serais venu", "avrei preso|j'aurais pris", "in tempo|à temps", "troppo tardi|trop tard", "il messaggio|le message", "mandare|envoyer", "perdere|rater, perdre", "pentirsi|regretter, se repentir", "per colpa mia|par ma faute", "purtroppo|malheureusement", "ormai|désormais, maintenant c'est fait", "la prossima volta|la prochaine fois"]),
    grammaire: {
      titre: "« se » + congiuntivo trapassato + condizionale passato",
      lignes: [
        "Pour une hypothèse qui ne s'est PAS réalisée dans le passé : « se » + subjonctif plus-que-parfait, puis conditionnel passé.",
        "Le subjonctif plus-que-parfait : « avessi » ou « fossi » + participe passé : « se avessi saputo », « se fossi partito ».",
        "« Se avessi studiato, avrei superato l'esame » = « Si j'avais étudié, j'aurais réussi l'examen ».",
        "À l'oral familier, on entend souvent l'imparfait des deux côtés : « Se lo sapevo, venivo ». Comprends-le, mais préfère la forme complète.",
        "Les trois hypothèses : « Se ho tempo, vengo » (réelle) ; « Se avessi tempo, verrei » (imaginaire) ; « Se avessi avuto tempo, sarei venuto » (passée).",
      ],
      tableau: tab(["se avessi saputo|si j'avais su", "se fossi partito / partita|si j'étais parti / partie", "Se avessi studiato, avrei capito.|Si j'avais étudié, j'aurais compris.", "Se fossi venuto, ti saresti divertito.|Si tu étais venu, tu te serais amusé.", "Se lo sapevo, venivo.|Si je l'avais su, je serais venu (familier).", "Se avessimo avuto tempo…|Si nous avions eu le temps…"]),
    },
    exercices: [
      trou("Se l'___ saputo, sarei venuto.", "Si je l'avais su, je serais venu.", "avessi", "avrei", "avevo"),
      trou("Se avessi letto il messaggio, ___ preso il treno.", "Si j'avais lu le message, j'aurais pris le train.", "avrei", "avessi", "avevo"),
      trou("Se ___ partito sabato, sarei arrivato in tempo.", "Si j'étais parti samedi, je serais arrivé à temps.", "fossi", "sarei", "avessi"),
      ch("Quelle phrase parle d'une chose qui n'a PAS eu lieu ?", "Se avessi avuto tempo, sarei venuto.", "Se ho tempo, vengo.", "Se avrò tempo, verrò."),
      ordre("La nonna sarebbe stata felice.", "Mamie aurait été heureuse."),
      ecoute("Se avessimo prenotato prima, avremmo pagato meno.", "Si nous avions réservé plus tôt, nous aurions payé moins cher.", "Si nous réservons tôt, nous paierons moins cher.", "Nous avons réservé tôt et nous avons payé moins cher."),
    ],
  },
  {
    id: "b1-16", niveau: "B1", titreIt: "Sbagliando si impara", titre: "Le gérondif et « stare per »", objectif: "Dire comment, pendant quoi, et ce qui est sur le point d'arriver.",
    dialogue: dial([
      "Figlia|Papà, come hai imparato l'italiano?|Papa, comment as-tu appris l'italien ?",
      "Mario|Studiando dieci minuti al giorno e ascoltando la radio.|En étudiant dix minutes par jour et en écoutant la radio.",
      "Figlia|E fai ancora errori?|Et tu fais encore des erreurs ?",
      "Mario|Certo! Sbagliando si impara.|Bien sûr ! C'est en se trompant qu'on apprend.",
      "Figlia|Guarda, sta per piovere.|Regarde, il va pleuvoir.",
      "Mario|Allora torniamo a casa correndo!|Alors rentrons à la maison en courant !",
    ]),
    vocabulaire: voc(["studiando|en étudiant", "ascoltando|en écoutant", "leggendo|en lisant", "correndo|en courant", "sbagliando|en se trompant", "facendo|en faisant", "dicendo|en disant", "stare per|être sur le point de", "pur|tout en, bien que", "avendo finito|ayant fini", "essendo stanco|étant fatigué", "l'errore|l'erreur", "sbagliare|se tromper", "imparare|apprendre"]),
    grammaire: {
      titre: "Le gerundio",
      lignes: [
        "Formation : -are → -ando ; -ere et -ire → -endo : parlando, leggendo, dormendo. Irréguliers : fare → facendo ; dire → dicendo ; bere → bevendo.",
        "Il est invariable et se dit SANS préposition : « en étudiant » = « studiando » (jamais « in studiando »).",
        "Il exprime la manière, le moment ou la cause : « Essendo stanco, sono rimasto a casa » (étant fatigué, je suis resté).",
        "Les pronoms se collent à la fin : « guardandolo » (en le regardant), « alzandomi » (en me levant).",
        "« stare per » + infinitif = être sur le point de : « Sto per uscire ». À ne pas confondre avec « stare » + gérondif (action en cours) : « Sto uscendo ».",
      ],
      tableau: tab(["parlando, leggendo, dormendo|en parlant, en lisant, en dormant", "facendo, dicendo, bevendo|en faisant, en disant, en buvant", "Sbagliando si impara.|C'est en se trompant qu'on apprend.", "Sto per partire.|Je suis sur le point de partir.", "Sto partendo.|Je suis en train de partir.", "Vedendola, ho sorriso.|En la voyant, j'ai souri."]),
    },
    exercices: [
      trou("Ho imparato l'italiano ___ la radio.", "J'ai appris l'italien en écoutant la radio.", "ascoltando", "ascoltare", "in ascoltando"),
      trou("Guarda, ___ per piovere.", "Regarde, il va pleuvoir.", "sta", "va", "è"),
      trou("___ stanco, sono rimasto a casa.", "Étant fatigué, je suis resté à la maison.", "Essendo", "Stando", "Essere"),
      trou("Torniamo a casa ___!", "Rentrons à la maison en courant !", "correndo", "corrente", "correre"),
      ordre("Sto per uscire di casa.", "Je suis sur le point de sortir de la maison."),
      ecoute("Leggendo ogni giorno, si imparano molte parole.", "En lisant chaque jour, on apprend beaucoup de mots.", "En écoutant chaque jour, on apprend beaucoup de chansons.", "Il lit chaque jour, mais il apprend peu de mots."),
    ],
  },
  {
    id: "b1-17", niveau: "B1", titreIt: "Quando avrò finito", titre: "Le futur antérieur et la supposition", objectif: "Dire ce qui sera fait avant, et faire une supposition.",
    dialogue: dial([
      "Collega|Vieni a pranzo con noi?|Tu viens déjeuner avec nous ?",
      "Mario|Vi raggiungo quando avrò finito questa mail.|Je vous rejoins quand j'aurai fini ce mail.",
      "Collega|Dov'è Paolo? Non lo vedo da stamattina.|Où est Paolo ? Je ne le vois pas depuis ce matin.",
      "Mario|Sarà in riunione. Oppure sarà andato dal cliente.|Il doit être en réunion. Ou bien il a dû aller chez le client.",
      "Collega|Che ore saranno?|Quelle heure peut-il être ?",
      "Mario|Sarà l'una. Dopo che avremo mangiato, lo chiamo.|Il doit être une heure. Après que nous aurons mangé, je l'appelle.",
    ]),
    vocabulaire: voc(["avrò finito|j'aurai fini", "sarò arrivato|je serai arrivé", "appena|dès que", "dopo che|après que", "finché non|tant que… ne… pas", "raggiungere|rejoindre", "la riunione|la réunion", "il cliente|le client", "oppure|ou bien", "probabilmente|probablement", "forse|peut-être", "chissà|qui sait", "stamattina|ce matin", "entro domani|d'ici demain"]),
    grammaire: {
      titre: "Le futuro anteriore",
      lignes: [
        "Il se forme avec le futur de « avere » ou « essere » + le participe passé : « avrò finito », « sarò arrivato ».",
        "Il dit qu'une action sera terminée avant une autre action future : « Quando avrò finito, ti chiamo ». Après « quando », « appena », « dopo che ».",
        "LE FUTUR DE SUPPOSITION : l'italien emploie le futur pour dire « ça doit être » : « Sarà a casa » = « Il doit être à la maison ». « Avrà trent'anni » = « Il doit avoir trente ans ».",
        "Au passé, la supposition se fait avec le futur antérieur : « Sarà uscito » = « Il a dû sortir ».",
      ],
      tableau: tab(["avrò finito, avrai finito, avrà finito|j'aurai fini, tu auras fini, il aura fini", "sarò arrivato / arrivata|je serai arrivé / arrivée", "Appena sarò arrivato, ti scrivo.|Dès que je serai arrivé, je t'écris.", "Saranno le otto.|Il doit être huit heures.", "Avrà perso il treno.|Il a dû rater le train.", "Chissà dove sarà!|Qui sait où il peut être !"]),
    },
    exercices: [
      trou("Vi raggiungo quando ___ finito.", "Je vous rejoins quand j'aurai fini.", "avrò", "avrei", "ho"),
      trou("Appena ___ arrivato, ti scrivo.", "Dès que je serai arrivé, je t'écris.", "sarò", "avrò", "sarei"),
      ch("« Sarà in riunione » veut dire ici…", "Il doit être en réunion.", "Il sera en réunion demain.", "Il était en réunion."),
      trou("Paolo non risponde: ___ perso il treno.", "Paolo ne répond pas : il a dû rater le train.", "avrà", "sarà", "aveva"),
      ordre("Che ore saranno?", "Quelle heure peut-il être ?"),
      ecoute("Dopo che avremo mangiato, andremo dal cliente.", "Après que nous aurons mangé, nous irons chez le client.", "Avant de manger, nous sommes allés chez le client.", "Nous mangerons après être allés chez le client."),
    ],
  },
  {
    id: "b1-18", niveau: "B1", titreIt: "Ce la faccio!", titre: "Les verbes à petits mots : farcela, andarsene", objectif: "Comprendre et employer les verbes très courants de la langue parlée.",
    dialogue: dial([
      "Moglie|Ce la fai a portare tutte le valigie?|Tu arrives à porter toutes les valises ?",
      "Mario|Sì, ce la faccio. Ma non ne posso più di questo caldo.|Oui, j'y arrive. Mais je n'en peux plus de cette chaleur.",
      "Moglie|I vicini se ne sono andati senza salutare.|Les voisins sont partis sans dire au revoir.",
      "Mario|Non te la prendere. Avevano fretta.|Ne le prends pas mal. Ils étaient pressés.",
      "Moglie|E tu, come te la cavi con il napoletano?|Et toi, comment tu te débrouilles avec le napolitain ?",
      "Mario|Me la cavo. Ci tengo molto a capire lo zio.|Je me débrouille. Je tiens beaucoup à comprendre mon oncle.",
    ]),
    vocabulaire: voc(["farcela|y arriver", "andarsene|s'en aller", "cavarsela|se débrouiller", "prendersela|le prendre mal, se vexer", "non poterne più|ne plus en pouvoir", "tenerci|y tenir", "volerci|falloir (du temps, des choses)", "metterci|mettre (du temps)", "smetterla|arrêter", "avercela con|en vouloir à", "fregarsene|s'en ficher (familier)", "la valigia|la valise", "il vicino|le voisin", "avere fretta|être pressé"]),
    grammaire: {
      titre: "Les verbes pronominaux « à particules »",
      lignes: [
        "Ces verbes portent des petits mots fixes (ci, ne, la, se) qui changent leur sens : « fare » = faire, mais « farcela » = y arriver.",
        "On conjugue le verbe et on garde les particules devant : « ce la faccio, ce la fai, ce la fa, ce la facciamo, ce la fate, ce la fanno ».",
        "« andarsene » : me ne vado, te ne vai, se ne va, ce ne andiamo, ve ne andate, se ne vanno.",
        "Au passé : « ce l'ho fatta » (avec accord en -a), « me ne sono andato », « me la sono cavata ».",
        "« ci vuole » + singulier, « ci vogliono » + pluriel = il faut ; « ci metto un'ora » = je mets une heure.",
      ],
      tableau: tab(["Ce la faccio!|J'y arrive !", "Non ce la faccio più.|Je n'y arrive plus.", "Me ne vado.|Je m'en vais.", "Me la cavo.|Je me débrouille.", "Non te la prendere!|Ne le prends pas mal !", "Ce l'ho fatta!|J'ai réussi !"]),
    },
    exercices: [
      trou("___ la fai a portare le valigie?", "Tu arrives à porter les valises ?", "Ce", "Te", "Ne"),
      trou("I vicini se ___ sono andati.", "Les voisins sont partis.", "ne", "la", "ci"),
      trou("Con l'italiano me la ___.", "En italien, je me débrouille.", "cavo", "faccio", "prendo"),
      trou("Non ne ___ più di questo caldo.", "Je n'en peux plus de cette chaleur.", "posso", "faccio", "vado"),
      ordre("Non te la prendere!", "Ne le prends pas mal !"),
      ecoute("Alla fine ce l'abbiamo fatta.", "Finalement, nous avons réussi.", "Finalement, nous sommes partis.", "Finalement, nous n'y sommes pas arrivés."),
    ],
  },
  {
    id: "b1-19", niveau: "B1", titreIt: "Faccio riparare la macchina", titre: "Faire faire et laisser faire", objectif: "Dire qu'on fait faire une chose par quelqu'un, ou qu'on laisse faire.",
    dialogue: dial([
      "Mario|Domani faccio riparare la macchina.|Demain, je fais réparer la voiture.",
      "Moglie|Da chi la fai riparare?|Par qui la fais-tu réparer ?",
      "Mario|Dal meccanico in piazza. Mi ha fatto aspettare una settimana!|Par le garagiste sur la place. Il m'a fait attendre une semaine !",
      "Moglie|Le bambine vogliono venire. Le lasci venire?|Les petites veulent venir. Tu les laisses venir ?",
      "Mario|Sì, lasciale venire. Il meccanico le fa sempre ridere.|Oui, laisse-les venir. Le garagiste les fait toujours rire.",
      "Moglie|Fammi sapere quanto costa.|Fais-moi savoir combien ça coûte.",
    ]),
    vocabulaire: voc(["far fare|faire faire", "far riparare|faire réparer", "far aspettare|faire attendre", "far ridere|faire rire", "far vedere|montrer, faire voir", "far sapere|faire savoir", "lasciare fare|laisser faire", "lasciar perdere|laisser tomber", "il meccanico|le garagiste", "riparare|réparer", "tagliarsi i capelli|se couper les cheveux", "farsi tagliare i capelli|se faire couper les cheveux", "permettere di|permettre de", "lasciami stare|laisse-moi tranquille"]),
    grammaire: {
      titre: "« fare » + infinitif, « lasciare » + infinitif",
      lignes: [
        "« fare » + infinitif = faire faire : « Faccio riparare la macchina ». « fare » perd souvent son -e : « far vedere », « far sapere ».",
        "La personne qui fait l'action est introduite par « da » ou « a » : « La faccio riparare dal meccanico » ; « Faccio mangiare la pasta ai bambini ».",
        "Les pronoms se placent devant « fare », jamais devant l'infinitif : « La faccio riparare », « Mi ha fatto aspettare ».",
        "À l'impératif, ils se collent : « Fammi vedere! », « Lasciami stare! », « Fallo entrare! ».",
        "« lasciare » + infinitif = laisser : « Lascia parlare tua sorella ».",
      ],
      tableau: tab(["Faccio lavare la macchina.|Je fais laver la voiture.", "Mi faccio tagliare i capelli.|Je me fais couper les cheveux.", "Fammi vedere!|Fais-moi voir !", "Fammi sapere.|Tiens-moi au courant.", "Lascialo parlare.|Laisse-le parler.", "Lascia perdere!|Laisse tomber !"]),
    },
    exercices: [
      trou("Domani ___ riparare la macchina.", "Demain, je fais réparer la voiture.", "faccio", "lascio", "sto"),
      trou("La faccio riparare ___ meccanico.", "Je la fais réparer par le garagiste.", "dal", "per il", "del"),
      trou("___ sapere quanto costa.", "Fais-moi savoir combien ça coûte.", "Fammi", "Mi fa", "Farmi"),
      trou("Il meccanico mi ha ___ aspettare una settimana.", "Le garagiste m'a fait attendre une semaine.", "fatto", "lasciato di", "fare"),
      ordre("Lascia parlare tua sorella.", "Laisse parler ta sœur."),
      ecoute("Mi sono fatto tagliare i capelli stamattina.", "Je me suis fait couper les cheveux ce matin.", "Je me suis coupé les cheveux moi-même hier.", "Je vais me faire couper les cheveux demain."),
    ],
  },
  {
    id: "b1-20", niveau: "B1", titreIt: "Il migliore del mondo", titre: "Meilleur, pire, très très bon", objectif: "Comparer finement : migliore, peggiore, meglio, peggio, -issimo.",
    dialogue: dial([
      "Zio|Allora, com'è la pizza?|Alors, comment est la pizza ?",
      "Mario|Buonissima! È la migliore che abbia mai mangiato.|Délicieuse ! C'est la meilleure que j'aie jamais mangée.",
      "Zio|Meglio di quella di Parigi?|Mieux que celle de Paris ?",
      "Mario|Molto meglio. Quella di Parigi è peggiore, e costa di più.|Bien mieux. Celle de Paris est moins bonne, et elle coûte plus cher.",
      "Zio|Qui l'acqua è ottima, è il segreto.|Ici, l'eau est excellente, c'est le secret.",
      "Mario|E mio fratello maggiore non ci crede!|Et mon grand frère n'y croit pas !",
    ]),
    vocabulaire: voc(["migliore|meilleur", "peggiore|pire, moins bon", "meglio|mieux", "peggio|pire, plus mal", "maggiore|plus grand, aîné", "minore|plus petit, cadet", "ottimo|excellent", "pessimo|très mauvais", "massimo|maximum", "minimo|minimum", "buonissimo|délicieux", "benissimo|très bien", "il segreto|le secret", "mai|jamais"]),
    grammaire: {
      titre: "Comparatifs et superlatifs irréguliers",
      lignes: [
        "« buono » → « migliore » (meilleur) → « ottimo » (excellent). « cattivo » → « peggiore » (pire) → « pessimo » (très mauvais).",
        "« grande » → « maggiore » (aîné, plus important) ; « piccolo » → « minore » (cadet, moindre).",
        "ADJECTIF ou ADVERBE ? « migliore » et « peggiore » qualifient un nom ; « meglio » et « peggio » qualifient un verbe : « un vino migliore », mais « Sto meglio ».",
        "Le superlatif absolu en « -issimo » : bello → bellissimo ; bene → benissimo ; poco → pochissimo.",
        "Après un superlatif relatif, « che » demande le subjonctif : « il più bello che abbia visto ».",
      ],
      tableau: tab(["il mio migliore amico|mon meilleur ami", "Oggi sto meglio.|Aujourd'hui je vais mieux.", "È peggio di prima.|C'est pire qu'avant.", "mio fratello maggiore|mon frère aîné", "Un'ottima idea!|Une excellente idée !", "Sto benissimo.|Je vais très bien."]),
    },
    exercices: [
      trou("È la ___ pizza del mondo.", "C'est la meilleure pizza du monde.", "migliore", "meglio", "più buona di"),
      trou("Oggi sto ___ di ieri.", "Aujourd'hui je vais mieux qu'hier.", "meglio", "migliore", "ottimo"),
      trou("Mio fratello ___ ha quarant'anni.", "Mon frère aîné a quarante ans.", "maggiore", "migliore", "massimo"),
      trou("Qui l'acqua è ___.", "Ici, l'eau est excellente.", "ottima", "meglio", "maggiore"),
      ordre("È la migliore che abbia mai mangiato.", "C'est la meilleure que j'aie jamais mangée."),
      ecoute("Il tempo è peggiore di ieri, ma io sto benissimo.", "Le temps est pire qu'hier, mais moi je vais très bien.", "Le temps est meilleur qu'hier, mais je vais mal.", "Le temps est très beau et je vais mieux."),
    ],
  },
  {
    id: "b1-21", niveau: "B1", titreIt: "Cerco di capire", titre: "Les verbes et leurs prépositions", objectif: "Choisir entre « a » et « di » après un verbe.",
    dialogue: dial([
      "Amica|Hai cominciato a leggere in italiano?|Tu as commencé à lire en italien ?",
      "Mario|Sì, cerco di leggere una pagina al giorno.|Oui, j'essaie de lire une page par jour.",
      "Amica|E riesci a capire tutto?|Et tu arrives à tout comprendre ?",
      "Mario|Non tutto. Ho deciso di comprare un dizionario.|Pas tout. J'ai décidé d'acheter un dictionnaire.",
      "Amica|Continua a leggere, e non dimenticare di ascoltare.|Continue à lire, et n'oublie pas d'écouter.",
      "Mario|Penso spesso alla mia famiglia: sogno di parlare con loro senza fatica.|Je pense souvent à ma famille : je rêve de parler avec eux sans effort.",
    ]),
    vocabulaire: voc(["cominciare a|commencer à", "continuare a|continuer à", "riuscire a|réussir à, arriver à", "imparare a|apprendre à", "aiutare a|aider à", "provare a|essayer de", "cercare di|essayer de, chercher à", "decidere di|décider de", "finire di|finir de", "dimenticare di|oublier de", "sperare di|espérer", "smettere di|arrêter de", "pensare a|penser à", "sognare di|rêver de"]),
    grammaire: {
      titre: "Verbe + « a » ou « di » + infinitif",
      lignes: [
        "Avec « a » : les verbes de début, de mouvement et d'effort : cominciare a, continuare a, riuscire a, imparare a, andare a, provare a.",
        "Avec « di » : les verbes de décision, de fin et de parole : decidere di, finire di, smettere di, cercare di, dimenticare di, dire di, sperare di.",
        "SANS préposition : les verbes « dovere, potere, volere, sapere, preferire, desiderare » et « piacere » : « Preferisco restare ».",
        "Attention aux pièges : « provare a » (essayer de) ; « sperare di » (espérer, sans « de » en français) ; « pensare a » qualcuno, mais « pensare di » + infinitif (compter faire).",
      ],
      tableau: tab(["Comincio a capire.|Je commence à comprendre.", "Riesco a dormire.|J'arrive à dormir.", "Provo a telefonare.|J'essaie de téléphoner.", "Ho deciso di partire.|J'ai décidé de partir.", "Smetto di fumare.|J'arrête de fumer.", "Penso di venire domani.|Je compte venir demain."]),
    },
    exercices: [
      trou("Ho cominciato ___ leggere in italiano.", "J'ai commencé à lire en italien.", "a", "di", "per"),
      trou("Cerco ___ leggere una pagina al giorno.", "J'essaie de lire une page par jour.", "di", "a", "da"),
      trou("Non riesco ___ capire tutto.", "Je n'arrive pas à tout comprendre.", "a", "di", "da"),
      trou("Ho deciso ___ comprare un dizionario.", "J'ai décidé d'acheter un dictionnaire.", "di", "a", "per"),
      trou("Spero ___ rivederti presto.", "J'espère te revoir bientôt.", "di", "a", "che"),
      ordre("Non dimenticare di ascoltare.", "N'oublie pas d'écouter."),
      ecoute("Ho smesso di lavorare alle sei e ho provato a chiamarti.", "J'ai arrêté de travailler à six heures et j'ai essayé de t'appeler.", "J'ai commencé à travailler à six heures et j'ai oublié de t'appeler.", "J'ai continué à travailler et j'ai décidé de t'appeler."),
    ],
  },
  {
    id: "b1-22", niveau: "B1", titreIt: "Vorrei fare un reclamo", titre: "Se plaindre poliment, régler un problème", objectif: "Expliquer un problème, demander une solution, rester courtois.",
    dialogue: dial([
      "Mario|Buongiorno. Vorrei fare un reclamo: il mio volo è stato cancellato.|Bonjour. Je voudrais faire une réclamation : mon vol a été annulé.",
      "Impiegata|Mi dispiace molto. Ha il numero di prenotazione?|Je suis vraiment désolée. Avez-vous le numéro de réservation ?",
      "Mario|Eccolo. Nessuno ci ha avvisati, e la valigia è stata smarrita.|Le voici. Personne ne nous a prévenus, et la valise a été égarée.",
      "Impiegata|Capisco. Posso proporLe un volo domani mattina.|Je comprends. Je peux vous proposer un vol demain matin.",
      "Mario|Non è possibile oggi? Altrimenti vorrei essere rimborsato.|Ce n'est pas possible aujourd'hui ? Sinon, je voudrais être remboursé.",
      "Impiegata|Controllo subito. Nel frattempo, compili questo modulo, per favore.|Je vérifie tout de suite. En attendant, remplissez ce formulaire, s'il vous plaît.",
    ]),
    vocabulaire: voc(["il reclamo|la réclamation", "cancellare|annuler", "il ritardo|le retard", "smarrire|égarer", "il rimborso|le remboursement", "rimborsare|rembourser", "il modulo|le formulaire", "compilare|remplir (un formulaire)", "il guasto|la panne", "non funziona|ça ne marche pas", "altrimenti|sinon", "nel frattempo|en attendant", "il responsabile|le responsable", "mi scusi|excusez-moi"]),
    grammaire: {
      titre: "Se plaindre sans se fâcher",
      lignes: [
        "On commence par le conditionnel : « Vorrei fare un reclamo », « Avrei bisogno di parlare con il responsabile ».",
        "On décrit le problème au passif ou avec « non funziona » : « Il volo è stato cancellato », « Il riscaldamento non funziona ».",
        "On demande une solution : « È possibile cambiare camera? », « Vorrei essere rimborsato », « Che cosa mi propone? ».",
        "Si rien ne bouge : « Capisco, ma non è accettabile » ; « Vorrei una risposta scritta ».",
        "« nessuno » en début de phrase se passe de « non » : « Nessuno ci ha avvisati » ; mais « Non ci ha avvisati nessuno ».",
      ],
      tableau: tab(["Vorrei fare un reclamo.|Je voudrais faire une réclamation.", "Il volo è stato cancellato.|Le vol a été annulé.", "La doccia non funziona.|La douche ne marche pas.", "Vorrei essere rimborsato.|Je voudrais être remboursé.", "Posso parlare con il responsabile?|Puis-je parler au responsable ?", "Non è accettabile.|Ce n'est pas acceptable."]),
    },
    exercices: [
      trou("Vorrei fare un ___.", "Je voudrais faire une réclamation.", "reclamo", "modulo", "guasto"),
      trou("Il mio volo è stato ___.", "Mon vol a été annulé.", "cancellato", "compilato", "rimborsato"),
      trou("___ ci ha avvisati.", "Personne ne nous a prévenus.", "Nessuno", "Non nessuno", "Qualcuno"),
      trou("Compili questo ___, per favore.", "Remplissez ce formulaire, s'il vous plaît.", "modulo", "reclamo", "rimborso"),
      ordre("Altrimenti vorrei essere rimborsato.", "Sinon, je voudrais être remboursé."),
      ecoute("Il riscaldamento non funziona e vorrei cambiare camera.", "Le chauffage ne marche pas et je voudrais changer de chambre.", "La douche ne marche pas et je voudrais être remboursé.", "Le chauffage marche bien et je garde la chambre."),
    ],
  },
  {
    id: "b1-23", niveau: "B1", titreIt: "Le mie origini", titre: "Raconter ses origines", objectif: "Parler de sa famille, de son histoire, de ce qui se transmet.",
    dialogue: dial([
      "Signora|Lei parla bene italiano. È di origine italiana?|Vous parlez bien italien. Vous êtes d'origine italienne ?",
      "Mario|Sì, la famiglia di mio padre viene dal Sud.|Oui, la famille de mon père vient du Sud.",
      "Signora|E Lei è cresciuto in Italia?|Et vous avez grandi en Italie ?",
      "Mario|No, sono nato e cresciuto in Francia. Da bambino sentivo parlare italiano a casa dei nonni.|Non, je suis né et j'ai grandi en France. Enfant, j'entendais parler italien chez mes grands-parents.",
      "Signora|E adesso lo insegna alle Sue figlie?|Et maintenant vous l'enseignez à vos filles ?",
      "Mario|Sì. Voglio che conoscano la lingua dei loro antenati.|Oui. Je veux qu'elles connaissent la langue de leurs ancêtres.",
    ]),
    vocabulaire: voc(["le origini|les origines", "essere di origine italiana|être d'origine italienne", "crescere|grandir", "sono cresciuto|j'ai grandi", "da bambino|enfant, quand j'étais petit", "gli antenati|les ancêtres", "i parenti|la famille, les proches", "il paese|le village, le pays", "il dialetto|le dialecte", "la tradizione|la tradition", "tramandare|transmettre", "il ricordo|le souvenir", "la nostalgia|la nostalgie", "sentirsi a casa|se sentir chez soi"]),
    grammaire: {
      titre: "Les mots pour raconter son histoire",
      lignes: [
        "FAUX AMI : « i parenti » = la famille au sens large, les proches. « Les parents » (père et mère) = « i genitori ».",
        "« il paese » = le pays, mais aussi le village d'origine : « il paese di mio nonno ».",
        "« da bambino », « da giovane », « da grande » : « da » + nom = quand j'étais… / quand je serai…",
        "« crescere » se conjugue avec « essere » : « sono cresciuto in Francia ».",
        "« sentire parlare » : après « sentire » et « vedere », l'infinitif suit directement : « Sentivo cantare mia nonna ».",
      ],
      tableau: tab(["Sono di origine italiana.|Je suis d'origine italienne.", "I miei nonni erano di Napoli.|Mes grands-parents étaient de Naples.", "Sono cresciuto in Francia.|J'ai grandi en France.", "Da bambino parlavo poco italiano.|Enfant, je parlais peu italien.", "Ho dei parenti in Italia.|J'ai de la famille en Italie.", "Qui mi sento a casa.|Ici, je me sens chez moi."]),
    },
    exercices: [
      ch("« I miei parenti » veut dire…", "ma famille, mes proches", "mon père et ma mère", "mes amis"),
      trou("Sono nato e ___ in Francia.", "Je suis né et j'ai grandi en France.", "cresciuto", "crescere", "cresceva"),
      trou("___ bambino sentivo parlare italiano.", "Enfant, j'entendais parler italien.", "Da", "Di", "A"),
      trou("La famiglia di mio padre viene ___ Sud.", "La famille de mon père vient du Sud.", "dal", "del", "al"),
      ordre("Qui mi sento a casa.", "Ici, je me sens chez moi."),
      ecoute("Voglio tramandare questa tradizione alle mie figlie.", "Je veux transmettre cette tradition à mes filles.", "Mes filles veulent oublier cette tradition.", "Je veux raconter ce souvenir à mes grands-parents."),
    ],
  },
  {
    id: "b1-24", niveau: "B1", titreIt: "In bocca al lupo!", titre: "Les expressions de tous les jours", objectif: "Comprendre et placer les expressions que les Italiens disent sans cesse.",
    dialogue: dial([
      "Amico|Domani hai il colloquio? In bocca al lupo!|Demain tu as l'entretien ? Bonne chance !",
      "Mario|Crepi! Non vedo l'ora che sia finito.|Merci ! J'ai hâte que ce soit fini.",
      "Amico|Dai, andrà tutto bene. Sei pronto?|Allez, tout ira bien. Tu es prêt ?",
      "Mario|Boh… Magari! Ho studiato, meno male.|Bof… Si seulement ! J'ai étudié, heureusement.",
      "Amico|Figurati, sei bravissimo. Mi raccomando, dormi bene stanotte.|Penses-tu, tu es très bon. Surtout, dors bien cette nuit.",
      "Mario|Grazie. Ti faccio sapere, non ti preoccupare.|Merci. Je te tiens au courant, ne t'inquiète pas.",
    ]),
    vocabulaire: voc(["In bocca al lupo!|Bonne chance !", "Crepi!|Merci ! (réponse à « in bocca al lupo »)", "non vedo l'ora|j'ai hâte", "meno male|heureusement", "magari|si seulement, peut-être", "boh|bof, je ne sais pas", "dai!|allez !", "figurati|penses-tu, de rien", "mi raccomando|surtout, je compte sur toi", "non ti preoccupare|ne t'inquiète pas", "che peccato|quel dommage", "ci mancherebbe|il ne manquerait plus que ça, je vous en prie", "il colloquio|l'entretien", "acqua in bocca|motus et bouche cousue"]),
    grammaire: {
      titre: "Dire les choses comme un Italien",
      lignes: [
        "« In bocca al lupo! » (dans la gueule du loup) souhaite bonne chance ; on répond « Crepi! » et non « grazie ».",
        "« Non vedo l'ora di » + infinitif, ou « che » + subjonctif : « Non vedo l'ora di partire », « Non vedo l'ora che arrivi ».",
        "« magari » a deux sens : « si seulement ! » (souhait) et « peut-être » : « Magari viene domani ».",
        "« figurati » (tu) et « si figuri » (vous) répondent à un merci ou à une excuse : « de rien », « je vous en prie ».",
        "« dai » encourage ou insiste ; « boh » dit qu'on ne sait pas ; « mi raccomando » appuie un conseil.",
      ],
      tableau: tab(["In bocca al lupo! — Crepi!|Bonne chance ! — Merci !", "Non vedo l'ora di vederti.|J'ai hâte de te voir.", "Meno male che sei qui.|Heureusement que tu es là.", "Grazie! — Figurati!|Merci ! — De rien !", "Dai, vieni con noi!|Allez, viens avec nous !", "Mi raccomando, telefona!|Surtout, téléphone !"]),
    },
    exercices: [
      ch("On te dit « In bocca al lupo! ». Tu réponds…", "Crepi!", "Prego!", "Salute!"),
      trou("Non vedo l'___ di partire.", "J'ai hâte de partir.", "ora", "anno", "occhio"),
      trou("Ho studiato, ___ male.", "J'ai étudié, heureusement.", "meno", "più", "non"),
      ch("« Grazie mille! — Figurati! » : « figurati » veut dire…", "De rien !", "Imagine-toi !", "Regarde !"),
      ordre("Non ti preoccupare, andrà tutto bene.", "Ne t'inquiète pas, tout ira bien."),
      ecoute("Mi raccomando, fammi sapere com'è andato il colloquio.", "Surtout, dis-moi comment s'est passé l'entretien.", "Ne t'inquiète pas, l'entretien est annulé.", "J'ai hâte de passer l'entretien demain."),
    ],
  },
  // ---------- Niveau B2 : argumenter, comprendre les médias, parler avec aisance ----------
  {
    id: "b2-01", niveau: "B2", titreIt: "Purché tu venga", titre: "Le subjonctif après les conjonctions", objectif: "Poser une condition, une concession, un but : purché, sebbene, a meno che.",
    dialogue: dial([
      "Moglie|Andiamo dai tuoi cugini domenica?|On va chez tes cousins dimanche ?",
      "Mario|Sì, purché non piova e a patto che partiamo presto.|Oui, pourvu qu'il ne pleuve pas et à condition que nous partions tôt.",
      "Moglie|Sebbene sia lontano, le bambine ci tengono.|Bien que ce soit loin, les petites y tiennent.",
      "Mario|Allora partiamo, a meno che tu non abbia da lavorare.|Alors partons, à moins que tu n'aies du travail.",
      "Moglie|No. Porto un dolce, nel caso in cui la zia non abbia cucinato.|Non. J'apporte un gâteau, au cas où ma tante n'aurait pas cuisiné.",
      "Mario|Usciamo piano, senza che i vicini ci sentano.|Sortons doucement, sans que les voisins nous entendent.",
    ]),
    vocabulaire: voc(["purché|pourvu que", "a patto che|à condition que", "malgrado|malgré", "sebbene|bien que", "nonostante|malgré, bien que", "ovunque|où que, partout où", "a meno che non|à moins que", "nel caso in cui|au cas où", "senza che|sans que", "affinché|afin que", "prima che|avant que", "qualora|au cas où (soutenu)", "comunque|de quelque façon que", "chiunque|quiconque"]),
    grammaire: {
      titre: "Les conjonctions qui veulent le subjonctif",
      lignes: [
        "Condition : « purché », « a patto che », « a condizione che », « nel caso in cui », « qualora ».",
        "Concession : « sebbene », « benché », « nonostante », « malgrado ». Mais « anche se » garde l'indicatif : « Anche se piove, esco ».",
        "« a meno che » s'accompagne d'un « non » qui ne nie rien : « a meno che non piova » = à moins qu'il pleuve.",
        "But et temps : « affinché », « perché » (pour que), « prima che », « senza che ».",
        "Même sujet : on préfère l'infinitif : « prima di partire », « senza dire niente », « per capire ».",
        "Les indéfinis en « -unque » aussi : « chiunque venga », « ovunque tu vada », « qualunque cosa tu dica ».",
      ],
      tableau: tab(["Vengo, purché tu sia d'accordo.|Je viens, pourvu que tu sois d'accord.", "Sebbene sia tardi, resto.|Bien qu'il soit tard, je reste.", "Anche se è tardi, resto.|Même s'il est tard, je reste.", "A meno che non piova.|À moins qu'il pleuve.", "Senza che lui lo sappia.|Sans qu'il le sache.", "Qualunque cosa tu dica…|Quoi que tu dises…"]),
    },
    exercices: [
      trou("Vengo, purché non ___.", "Je viens, pourvu qu'il ne pleuve pas.", "piova", "piove", "pioverà"),
      trou("___ sia lontano, ci andiamo.", "Bien que ce soit loin, nous y allons.", "Sebbene", "Anche se", "Siccome"),
      trou("Anche se ___ lontano, ci andiamo.", "Même si c'est loin, nous y allons.", "è", "sia", "fosse"),
      trou("Partiamo, a meno che tu non ___ da lavorare.", "Partons, à moins que tu n'aies du travail.", "abbia", "hai", "avrai"),
      ordre("Usciamo senza che i vicini ci sentano.", "Sortons sans que les voisins nous entendent."),
      ecoute("Qualunque cosa tu decida, io sono con te.", "Quoi que tu décides, je suis avec toi.", "Si tu décides vite, je viens avec toi.", "Quoi que je décide, tu n'es jamais d'accord."),
    ],
  },
  {
    id: "b2-02", niveau: "B2", titreIt: "Qui si mangia bene", titre: "« si » : on, et le passif", objectif: "Maîtriser « si mangia », « si vendono », « ci si alza », « si è stanchi ».",
    dialogue: dial([
      "Turista|Scusi, dove si mangia bene qui?|Excusez-moi, où mange-t-on bien ici ?",
      "Mario|In quella trattoria si mangiano ottimi spaghetti.|Dans cette trattoria, on mange d'excellents spaghettis.",
      "Turista|Si può pagare con la carta?|Peut-on payer par carte ?",
      "Mario|Sì. Ma la domenica ci si deve prenotare.|Oui. Mais le dimanche, il faut réserver.",
      "Turista|E dopo pranzo?|Et après le déjeuner ?",
      "Mario|Quando si è stanchi, ci si riposa in piazza. Qui si vive bene.|Quand on est fatigué, on se repose sur la place. Ici, on vit bien.",
    ]),
    vocabulaire: voc(["si dice che|on dit que", "si sa che|on sait que", "si vede che|on voit que", "si può|on peut", "si deve|on doit", "ci si alza|on se lève", "ci si abitua|on s'habitue", "si è felici|on est heureux", "affittasi|à louer", "vendesi|à vendre", "cercasi|on recherche", "la trattoria|la trattoria, le petit restaurant", "riposarsi|se reposer", "abituarsi a|s'habituer à"]),
    grammaire: {
      titre: "Les emplois de « si »",
      lignes: [
        "« si » IMPERSONNEL (on) : verbe à la 3e personne du singulier : « Qui si mangia bene ».",
        "« si » PASSIVANT : avec un complément, le verbe s'accorde avec lui : « Si mangia la pizza » mais « Si mangiano gli spaghetti ». C'est l'erreur que font les Français.",
        "Avec un verbe réfléchi, « si si » devient « ci si » : « ci si alza », « ci si diverte ».",
        "Avec « essere » + adjectif, l'adjectif est au MASCULIN PLURIEL : « Quando si è stanchi », « Si è felici ».",
        "Aux temps composés, l'auxiliaire est toujours « essere » : « Si è mangiato bene », « Si sono visti molti film ».",
        "Petites annonces : le « si » se colle au verbe : « Vendesi casa », « Affittasi camera ».",
      ],
      tableau: tab(["Qui si parla italiano.|Ici, on parle italien.", "Si vendono case.|On vend des maisons.", "Ci si alza presto.|On se lève tôt.", "Quando si è giovani…|Quand on est jeune…", "Si è mangiato bene.|On a bien mangé.", "Affittasi appartamento.|Appartement à louer."]),
    },
    exercices: [
      trou("In quella trattoria si ___ ottimi spaghetti.", "Dans cette trattoria, on mange d'excellents spaghettis.", "mangiano", "mangia", "mangiamo"),
      trou("La domenica ___ si deve prenotare.", "Le dimanche, il faut réserver.", "ci", "si", "ne"),
      trou("Quando si è ___, ci si riposa.", "Quand on est fatigué, on se repose.", "stanchi", "stanco", "stanca"),
      trou("Ieri si ___ mangiato bene.", "Hier, on a bien mangé.", "è", "ha", "sono"),
      ordre("Qui si vive bene.", "Ici, on vit bien."),
      ecoute("In Italia ci si abitua presto a cenare tardi.", "En Italie, on s'habitue vite à dîner tard.", "En Italie, on dîne toujours très tôt.", "En Italie, on se lève tard pour déjeuner."),
    ],
  },
  {
    id: "b2-03", niveau: "B2", titreIt: "Come se fosse ieri", titre: "« come se », « magari » et le souhait", objectif: "Comparer avec l'imaginaire, exprimer un souhait ou un doute.",
    dialogue: dial([
      "Zia|Ti ricordi del nonno?|Tu te souviens de grand-père ?",
      "Mario|Me lo ricordo come se fosse ieri.|Je m'en souviens comme si c'était hier.",
      "Zia|Parlava come se avesse vissuto cento vite.|Il parlait comme s'il avait vécu cent vies.",
      "Mario|Magari potessi parlargli ancora una volta!|Si seulement je pouvais lui parler encore une fois !",
      "Zia|Che abbia lasciato delle lettere?|Aurait-il laissé des lettres ?",
      "Mario|Chissà. Almeno le avessimo conservate!|Qui sait. Si au moins nous les avions gardées !",
    ]),
    vocabulaire: voc(["come se|comme si", "magari|si seulement", "almeno|au moins, si au moins", "chissà se|qui sait si", "che sia vero?|serait-ce vrai ?", "ricordarsi di|se souvenir de", "conservare|garder, conserver", "la lettera|la lettre", "vivere|vivre", "ho vissuto|j'ai vécu", "fingere|faire semblant", "comportarsi|se comporter", "il desiderio|le souhait", "ancora una volta|encore une fois"]),
    grammaire: {
      titre: "Le subjonctif seul dans la phrase",
      lignes: [
        "« come se » est TOUJOURS suivi du subjonctif imparfait (même moment) ou plus-que-parfait (avant) : « come se fosse », « come se avesse visto ». Jamais le présent.",
        "Le souhait : « Magari » + subjonctif imparfait : « Magari fosse vero! ». Pour un regret : « Magari l'avessi saputo! ».",
        "« Almeno » + subjonctif : « Almeno telefonasse! » (si au moins il téléphonait !).",
        "Le doute en question : « Che » + subjonctif : « Che sia malato? » (serait-il malade ?).",
        "Le souhait solennel : « Che Dio ti benedica », « Viva l'Italia! ».",
      ],
      tableau: tab(["come se fosse facile|comme si c'était facile", "come se non avesse capito|comme s'il n'avait pas compris", "Magari venisse!|Si seulement il venait !", "Magari l'avessi saputo!|Si seulement je l'avais su !", "Che sia già partito?|Serait-il déjà parti ?", "Almeno smettesse di piovere!|Si au moins il arrêtait de pleuvoir !"]),
    },
    exercices: [
      trou("Me lo ricordo come se ___ ieri.", "Je m'en souviens comme si c'était hier.", "fosse", "sia", "era"),
      trou("Parlava come se ___ vissuto cento vite.", "Il parlait comme s'il avait vécu cent vies.", "avesse", "abbia", "aveva"),
      trou("Magari ___ parlargli ancora!", "Si seulement je pouvais lui parler encore !", "potessi", "posso", "potrei"),
      trou("Che ___ malato?", "Serait-il malade ?", "sia", "è", "sarebbe"),
      ordre("Almeno le avessimo conservate!", "Si au moins nous les avions gardées !"),
      ecoute("Si comporta come se non fosse successo niente.", "Il se comporte comme si rien ne s'était passé.", "Il se comporte bien parce que rien ne s'est passé.", "Il se souvient de tout ce qui s'est passé."),
    ],
  },
  {
    id: "b2-04", niveau: "B2", titreIt: "Un caffettino?", titre: "Les suffixes : -ino, -one, -accio", objectif: "Comprendre les petits mots qui changent la taille et le ton.",
    dialogue: dial([
      "Zio|Prendiamo un caffettino?|On prend un petit café ?",
      "Mario|Volentieri. Che tempaccio oggi!|Volontiers. Quel sale temps aujourd'hui !",
      "Zio|Sì, ma ho portato un ombrellone.|Oui, mais j'ai apporté un grand parasol.",
      "Mario|Guarda quel gattino sotto il tavolino.|Regarde ce petit chat sous la petite table.",
      "Zio|Poverino! Diamogli un pezzetto di pane.|Le pauvre ! Donnons-lui un petit morceau de pain.",
      "Mario|Che bella giornatina, alla fine. E tuo figlio è diventato un ragazzone!|Quelle bonne petite journée, finalement. Et ton fils est devenu un grand gaillard !",
    ]),
    vocabulaire: voc(["il caffettino|le petit café", "il gattino|le chaton", "il tavolino|la petite table", "il pezzetto|le petit morceau", "la casetta|la maisonnette", "il fratellino|le petit frère", "il ragazzone|le grand gaillard", "il librone|le gros livre", "l'ombrellone|le parasol", "il tempaccio|le sale temps", "la parolaccia|le gros mot", "la giornataccia|la sale journée", "poverino|le pauvre", "benino|pas trop mal"]),
    grammaire: {
      titre: "Les nomi alterati",
      lignes: [
        "L'italien change le sens d'un mot avec un suffixe, là où le français ajoute « petit », « gros », « sale ».",
        "Petit, mignon : « -ino », « -etto », « -ello » : gatto → gattino ; casa → casetta ; albero → alberello.",
        "Grand, gros : « -one ». Le mot devient souvent MASCULIN : la donna → il donnone ; la porta → il portone.",
        "Laid, mauvais : « -accio » : tempo → tempaccio ; parola → parolaccia ; ragazzo → ragazzaccio.",
        "On peut en mettre aussi sur les adjectifs et les adverbes : bello → bellino ; bene → benino, benone ; caro → carino.",
        "PIÈGE : certains mots ont un sens à part entière : « il panino » (le sandwich), « il telefonino » (le portable), « lo spazzolino » (la brosse à dents), « il cavallone » (la grosse vague).",
      ],
      tableau: tab(["un gatto → un gattino|un chat → un chaton", "una casa → una casetta|une maison → une maisonnette", "un libro → un librone|un livre → un gros livre", "la porta → il portone|la porte → le portail", "il tempo → il tempaccio|le temps → le sale temps", "bene → benino, benone|bien → pas mal, très bien"]),
    },
    exercices: [
      ch("« Un tempaccio » veut dire…", "un sale temps", "un petit moment", "un beau temps"),
      ch("« Il portone » est…", "une grande porte", "une petite porte", "une vilaine porte"),
      trou("Guarda quel ___ sotto il tavolo: è nato ieri.", "Regarde ce chaton sous la table : il est né hier.", "gattino", "gattone", "gattaccio"),
      trou("Non dire ___ davanti alle bambine!", "Ne dis pas de gros mots devant les petites !", "parolacce", "paroline", "parolone"),
      ordre("Diamogli un pezzetto di pane.", "Donnons-lui un petit morceau de pain."),
      ecoute("Ho avuto una giornataccia, ma adesso sto benone.", "J'ai eu une sale journée, mais maintenant je vais très bien.", "J'ai eu une bonne petite journée, mais maintenant je vais mal.", "J'ai eu une longue journée et je suis fatigué."),
    ],
  },
  {
    id: "b2-05", niveau: "B2", titreIt: "Secondo le prime notizie", titre: "Comprendre les informations", objectif: "Lire un titre de journal, écouter un journal télévisé.",
    dialogue: dial([
      "Giornalista|Buonasera. Secondo le prime notizie, l'incendio sarebbe scoppiato nella notte.|Bonsoir. Selon les premières informations, l'incendie se serait déclaré dans la nuit.",
      "Giornalista|Non ci sarebbero feriti, ma i danni sono ingenti.|Il n'y aurait pas de blessés, mais les dégâts sont considérables.",
      "Moglie|Hai sentito? È successo vicino a casa dei tuoi zii.|Tu as entendu ? C'est arrivé près de chez ton oncle et ta tante.",
      "Mario|Sì. Pare che i vigili del fuoco siano ancora sul posto.|Oui. Il paraît que les pompiers sont encore sur place.",
      "Giornalista|Il sindaco ha dichiarato che le scuole resteranno chiuse.|Le maire a déclaré que les écoles resteront fermées.",
      "Mario|Chiamo subito lo zio.|J'appelle tout de suite mon oncle.",
    ]),
    vocabulaire: voc(["la notizia|l'information, la nouvelle", "il telegiornale|le journal télévisé", "il quotidiano|le quotidien", "il titolo|le titre", "l'incendio|l'incendie", "il ferito|le blessé", "il danno|le dégât", "ingente|considérable", "i vigili del fuoco|les pompiers", "il sindaco|le maire", "dichiarare|déclarer", "scoppiare|éclater, se déclarer", "pare che|il paraît que", "sul posto|sur place"]),
    grammaire: {
      titre: "La langue des journaux",
      lignes: [
        "LE CONDITIONNEL DE PRUDENCE : pour une information non confirmée, le journaliste emploie le conditionnel : « Il ladro sarebbe fuggito » = le voleur se serait enfui.",
        "« pare che », « sembra che », « si dice che » + subjonctif : « Pare che sia vero ».",
        "Les titres suppriment articles et verbes : « Maltempo, scuole chiuse a Napoli ».",
        "Mots fréquents : « il governo » (le gouvernement), « lo sciopero » (la grève), « il maltempo » (le mauvais temps), « la manovra » (le budget de l'État), « il vertice » (le sommet).",
        "« secondo » + source : « secondo la polizia », « secondo fonti ufficiali » (selon des sources officielles).",
      ],
      tableau: tab(["Sarebbe stato arrestato.|Il aurait été arrêté.", "Ci sarebbero tre feriti.|Il y aurait trois blessés.", "Pare che sia vero.|Il paraît que c'est vrai.", "secondo fonti ufficiali|selon des sources officielles", "Sciopero dei treni domani.|Grève des trains demain.", "Maltempo al Sud.|Mauvais temps dans le Sud."]),
    },
    exercices: [
      ch("« L'incendio sarebbe scoppiato nella notte » : le journaliste…", "n'en est pas sûr", "en est certain", "parle du futur"),
      trou("Non ci ___ feriti.", "Il n'y aurait pas de blessés.", "sarebbero", "saranno", "erano"),
      trou("Pare che i vigili del fuoco ___ ancora sul posto.", "Il paraît que les pompiers sont encore sur place.", "siano", "sono", "saranno"),
      trou("Domani c'è lo ___ dei treni.", "Demain, il y a la grève des trains.", "sciopero", "sindaco", "danno"),
      ordre("Le scuole resteranno chiuse domani.", "Les écoles resteront fermées demain."),
      ecoute("Secondo la polizia, il ladro sarebbe fuggito in macchina.", "Selon la police, le voleur se serait enfui en voiture.", "La police a arrêté le voleur dans sa voiture.", "Selon le maire, le voleur a été blessé."),
    ],
  },
  {
    id: "b2-06", niveau: "B2", titreIt: "Tuttavia, pertanto, eppure", titre: "Argumenter", objectif: "Construire un raisonnement : concéder, opposer, conclure.",
    dialogue: dial([
      "Collega|Lavorare da casa è più comodo, non trovi?|Travailler de chez soi est plus pratique, tu ne trouves pas ?",
      "Mario|Innanzitutto, si risparmia tempo. Tuttavia, si perde il contatto con i colleghi.|Tout d'abord, on gagne du temps. Toutefois, on perd le contact avec les collègues.",
      "Collega|Eppure tu lavori meglio da solo.|Et pourtant tu travailles mieux seul.",
      "Mario|È vero. Ciononostante, credo che ci voglia un equilibrio.|C'est vrai. Malgré cela, je crois qu'il faut un équilibre.",
      "Collega|Pertanto, due giorni in ufficio e tre a casa?|Par conséquent, deux jours au bureau et trois à la maison ?",
      "Mario|Esatto. In conclusione, dipende dal lavoro che si fa.|Exactement. En conclusion, cela dépend du travail qu'on fait.",
    ]),
    vocabulaire: voc(["innanzitutto|tout d'abord", "in primo luogo|en premier lieu", "inoltre|en outre", "tuttavia|toutefois", "eppure|et pourtant", "ciononostante|malgré cela", "pertanto|par conséquent", "dunque|donc", "infatti|en effet", "in effetti|effectivement", "d'altronde|d'ailleurs", "anziché|au lieu de", "in conclusione|en conclusion", "l'equilibrio|l'équilibre"]),
    grammaire: {
      titre: "Les connecteurs du raisonnement",
      lignes: [
        "Ordonner : « innanzitutto », « in primo luogo », « in secondo luogo », « infine ».",
        "Ajouter : « inoltre », « per di più », « d'altronde ».",
        "Opposer : « tuttavia » et « eppure » (pourtant), « ciononostante » (malgré cela), « invece » (en revanche), « bensì » (mais plutôt, après une négation).",
        "Conclure : « pertanto », « dunque », « quindi », « di conseguenza », « in conclusione ».",
        "FAUX AMIS : « infatti » = en effet (confirme) ; « in effetti » = effectivement (concède) ; « in realtà » = en réalité (corrige).",
        "« anziché » + infinitif = au lieu de : « Anziché lamentarti, agisci ».",
      ],
      tableau: tab(["È caro; tuttavia lo compro.|C'est cher ; toutefois je l'achète.", "Era stanco, eppure è venuto.|Il était fatigué, et pourtant il est venu.", "Non è pigro, bensì stanco.|Il n'est pas paresseux, mais plutôt fatigué.", "Piove; pertanto restiamo.|Il pleut ; par conséquent nous restons.", "In effetti, hai ragione.|Effectivement, tu as raison.", "Anziché parlare, ascolta.|Au lieu de parler, écoute."]),
    },
    exercices: [
      trou("Si risparmia tempo. ___, si perde il contatto.", "On gagne du temps. Toutefois, on perd le contact.", "Tuttavia", "Pertanto", "Infatti"),
      trou("Era stanco, ___ è venuto.", "Il était fatigué, et pourtant il est venu.", "eppure", "dunque", "inoltre"),
      trou("Piove; ___ restiamo a casa.", "Il pleut ; par conséquent nous restons à la maison.", "pertanto", "eppure", "anziché"),
      trou("___ lamentarti, agisci!", "Au lieu de te plaindre, agis !", "Anziché", "Tuttavia", "Bensì"),
      ordre("In conclusione, dipende dal lavoro.", "En conclusion, cela dépend du travail."),
      ecoute("Non è una questione di soldi, bensì di tempo.", "Ce n'est pas une question d'argent, mais plutôt de temps.", "C'est une question d'argent et de temps.", "Ce n'est pas une question de temps, mais d'argent."),
    ],
  },
  {
    id: "b2-07", niveau: "B2", titreIt: "Mi parli di Lei", titre: "L'entretien d'embauche", objectif: "Se présenter, parler de son parcours et de ses qualités.",
    dialogue: dial([
      "Direttrice|Buongiorno. Mi parli un po' di Lei.|Bonjour. Parlez-moi un peu de vous.",
      "Mario|Sono sviluppatore. Ho lavorato vent'anni nel commercio prima di cambiare mestiere.|Je suis développeur. J'ai travaillé vingt ans dans le commerce avant de changer de métier.",
      "Direttrice|Perché ha scelto di riqualificarsi?|Pourquoi avez-vous choisi de vous reconvertir ?",
      "Mario|Volevo un lavoro che mi permettesse di creare. Oggi gestisco un progetto dall'inizio alla fine.|Je voulais un travail qui me permette de créer. Aujourd'hui, je gère un projet du début à la fin.",
      "Direttrice|Quali sono i Suoi punti di forza?|Quels sont vos points forts ?",
      "Mario|Sono affidabile, imparo in fretta e so lavorare in squadra.|Je suis fiable, j'apprends vite et je sais travailler en équipe.",
    ]),
    vocabulaire: voc(["il colloquio di lavoro|l'entretien d'embauche", "il curriculum|le CV", "l'esperienza|l'expérience", "il mestiere|le métier", "riqualificarsi|se reconvertir", "lo sviluppatore|le développeur", "gestire|gérer", "i punti di forza|les points forts", "i punti deboli|les points faibles", "affidabile|fiable", "la squadra|l'équipe", "lo stipendio|le salaire", "il contratto a tempo indeterminato|le CDI", "assumere|embaucher"]),
    grammaire: {
      titre: "Parler de son parcours",
      lignes: [
        "Le parcours terminé se raconte au passato prossimo : « Ho lavorato dieci anni a… », « Mi sono laureato nel… ».",
        "Ce qui dure encore : présent + « da » : « Lavoro in questa azienda da un anno ».",
        "LA RELATIVE AU SUBJONCTIF : quand on cherche une chose qui n'existe pas encore, « che » + subjonctif : « Cerco un lavoro che mi piaccia » ; au passé : « Volevo un lavoro che mi permettesse di creare ».",
        "« sapere » + infinitif = savoir faire : « So lavorare in squadra ». « essere in grado di » = être capable de.",
        "Les métiers se disent sans article après « essere » : « Sono sviluppatore », mais « Faccio lo sviluppatore ».",
      ],
      tableau: tab(["Ho lavorato vent'anni nel commercio.|J'ai travaillé vingt ans dans le commerce.", "Lavoro qui da un anno.|Je travaille ici depuis un an.", "Cerco un lavoro che mi piaccia.|Je cherche un travail qui me plaise.", "So lavorare in squadra.|Je sais travailler en équipe.", "Sono in grado di gestire un progetto.|Je suis capable de gérer un projet.", "Faccio lo sviluppatore.|Je suis développeur."]),
    },
    exercices: [
      trou("Lavoro in questa azienda ___ un anno.", "Je travaille dans cette entreprise depuis un an.", "da", "per", "fa"),
      trou("Cerco un lavoro che mi ___.", "Je cherche un travail qui me plaise.", "piaccia", "piace", "piacerà"),
      trou("So lavorare in ___.", "Je sais travailler en équipe.", "squadra", "stipendio", "mestiere"),
      trou("Faccio ___ sviluppatore.", "Je suis développeur.", "lo", "uno", "il"),
      ordre("Quali sono i Suoi punti di forza?", "Quels sont vos points forts ?"),
      ecoute("Ho cambiato mestiere perché volevo un lavoro che mi permettesse di creare.", "J'ai changé de métier parce que je voulais un travail qui me permette de créer.", "J'ai gardé mon métier parce que j'aime gérer une équipe.", "Je cherche un métier qui me permette de gagner plus."),
    ],
  },
  {
    id: "b2-08", niveau: "B2", titreIt: "Arrivai, vidi, capii", titre: "Le passé simple : le conjuguer", objectif: "Raconter une histoire au passato remoto.",
    dialogue: dial([
      "Mario|Nonna, come conoscesti il nonno?|Mamie, comment as-tu rencontré grand-père ?",
      "Nonna|Lo vidi per la prima volta a una festa di paese.|Je le vis pour la première fois à une fête de village.",
      "Mario|E che cosa ti disse?|Et que te dit-il ?",
      "Nonna|Mi chiese di ballare. Io risposi di no!|Il me demanda de danser. Moi, je répondis non !",
      "Mario|E poi?|Et ensuite ?",
      "Nonna|Tornò ogni domenica. Dopo un anno ci sposammo e partimmo per la Francia.|Il revint chaque dimanche. Un an plus tard, nous nous mariâmes et nous partîmes pour la France.",
    ]),
    vocabulaire: voc(["vidi|je vis", "dissi|je dis", "chiesi|je demandai", "risposi|je répondis", "presi|je pris", "misi|je mis", "seppi|je sus", "volli|je voulus", "venni|je vins", "scrissi|j'écrivis", "sposarsi|se marier", "ballare|danser", "la festa di paese|la fête de village", "per la prima volta|pour la première fois"]),
    grammaire: {
      titre: "Conjuguer le passato remoto",
      lignes: [
        "Réguliers : -are → -ai, -asti, -ò, -ammo, -aste, -arono ; -ere → -ei, -esti, -é, -emmo, -este, -erono ; -ire → -ii, -isti, -ì, -immo, -iste, -irono.",
        "LA RÈGLE 1-3-3 : les irréguliers ne le sont qu'à trois personnes (io, lui, loro) ; les autres restent régulières : « presi, prendesti, prese, prendemmo, prendeste, presero ».",
        "Il suffit donc de connaître la 1re personne : vidi → vide, videro ; dissi → disse, dissero ; chiesi → chiese, chiesero.",
        "« essere » : fui, fosti, fu, fummo, foste, furono. « avere » : ebbi, avesti, ebbe, avemmo, aveste, ebbero.",
        "Dans un récit, il alterne avec l'imparfait comme le passato prossimo : « Pioveva quando arrivai ».",
      ],
      tableau: tab(["parlai, parlasti, parlò|je parlai, tu parlas, il parla", "parlammo, parlaste, parlarono|nous parlâmes, vous parlâtes, ils parlèrent", "presi, prendesti, prese|je pris, tu pris, il prit", "prendemmo, prendeste, presero|nous prîmes, vous prîtes, ils prirent", "fui, fosti, fu|je fus, tu fus, il fut", "ebbi, avesti, ebbe|j'eus, tu eus, il eut"]),
    },
    exercices: [
      trou("Lo ___ per la prima volta a una festa.", "Je le vis pour la première fois à une fête.", "vidi", "vedei", "vedo"),
      trou("Mi ___ di ballare.", "Il me demanda de danser.", "chiese", "chiesi", "chiedé"),
      trou("Dopo un anno ci ___.", "Un an plus tard, nous nous mariâmes.", "sposammo", "sposarono", "sposaste"),
      ch("La 2e personne de « presi » est…", "prendesti", "presti", "presesti"),
      ordre("Tornò ogni domenica.", "Il revint chaque dimanche."),
      ecoute("Quando arrivarono in Francia, non conoscevano nessuno.", "Quand ils arrivèrent en France, ils ne connaissaient personne.", "Quand ils quittèrent la France, ils connaissaient tout le monde.", "Quand il arriva en France, il connaissait déjà sa femme."),
    ],
  },
  {
    id: "b2-09", niveau: "B2", titreIt: "Una volta arrivati", titre: "Participe et gérondif composés", objectif: "Raccourcir ses phrases comme à l'écrit.",
    dialogue: dial([
      "Mario|Una volta arrivati a Napoli, prendiamo un taxi.|Une fois arrivés à Naples, nous prenons un taxi.",
      "Moglie|Avendo viaggiato tutta la notte, saremo stanchi.|Ayant voyagé toute la nuit, nous serons fatigués.",
      "Mario|Finita la colazione, andiamo dallo zio.|Le petit-déjeuner terminé, nous allons chez mon oncle.",
      "Moglie|Pur essendo stanca, voglio vedere il mare.|Bien que fatiguée, je veux voir la mer.",
      "Mario|Dopo aver salutato la famiglia, ci andiamo.|Après avoir salué la famille, nous y allons.",
      "Moglie|Essendo partiti presto, avremo tutto il giorno.|Étant partis tôt, nous aurons toute la journée.",
    ]),
    vocabulaire: voc(["una volta arrivati|une fois arrivés", "avendo finito|ayant fini", "essendo partito|étant parti", "dopo aver mangiato|après avoir mangé", "dopo essere uscito|après être sorti", "prima di partire|avant de partir", "pur essendo|bien qu'étant", "detto questo|cela dit", "tutto sommato|tout compte fait", "visto che|vu que", "dato che|étant donné que", "appena arrivato|à peine arrivé", "nonostante tutto|malgré tout", "la colazione|le petit-déjeuner"]),
    grammaire: {
      titre: "Les formes qui raccourcissent",
      lignes: [
        "Le gérondif composé : « avendo » ou « essendo » + participe : « Avendo finito, sono uscito » (ayant fini, je suis sorti).",
        "Le participe seul : il s'accorde avec le nom : « Finita la cena, siamo usciti » ; « Arrivati a casa, abbiamo dormito ».",
        "« dopo » + infinitif passé : « dopo aver mangiato », « dopo essere arrivati ». Jamais « dopo mangiare ».",
        "« pur » + gérondif = bien que : « Pur sapendolo, non ha detto niente ».",
        "Ces tournures demandent le MÊME sujet des deux côtés, comme en français.",
      ],
      tableau: tab(["Avendo studiato, ho capito.|Ayant étudié, j'ai compris.", "Essendo arrivata tardi, ha perso il treno.|Étant arrivée tard, elle a raté le train.", "Finito il lavoro, torno a casa.|Le travail terminé, je rentre.", "dopo aver letto|après avoir lu", "dopo essere tornati|après être rentrés", "Pur volendo, non posso.|Même en le voulant, je ne peux pas."]),
    },
    exercices: [
      trou("Una volta ___ a Napoli, prendiamo un taxi.", "Une fois arrivés à Naples, nous prenons un taxi.", "arrivati", "arrivando", "arrivare"),
      trou("___ viaggiato tutta la notte, siamo stanchi.", "Ayant voyagé toute la nuit, nous sommes fatigués.", "Avendo", "Essendo", "Avere"),
      trou("Dopo ___ salutato la famiglia, andiamo al mare.", "Après avoir salué la famille, nous allons à la mer.", "aver", "avendo", "essere"),
      trou("___ la colazione, andiamo dallo zio.", "Le petit-déjeuner terminé, nous allons chez mon oncle.", "Finita", "Finito", "Finendo"),
      ordre("Pur essendo stanca, voglio vedere il mare.", "Bien que fatiguée, je veux voir la mer."),
      ecoute("Dopo essere tornati a casa, abbiamo dormito dodici ore.", "Après être rentrés à la maison, nous avons dormi douze heures.", "Avant de rentrer à la maison, nous avons dormi deux heures.", "Après avoir dormi, nous sommes rentrés à la maison."),
    ],
  },
  {
    id: "b2-10", niveau: "B2", titreIt: "C'è molto da fare", titre: "« da » + infinitif et les prépositions fines", objectif: "Dire ce qui est à faire, à quoi sert une chose, depuis quand.",
    dialogue: dial([
      "Moglie|Che cosa c'è da fare prima di partire?|Qu'y a-t-il à faire avant de partir ?",
      "Mario|C'è la casa da pulire e ci sono le valigie da preparare.|Il y a la maison à nettoyer et les valises à préparer.",
      "Moglie|Hai qualcosa da leggere per il viaggio?|Tu as quelque chose à lire pour le voyage ?",
      "Mario|Sì, un romanzo facile da capire. E tu, hai preso gli occhiali da sole?|Oui, un roman facile à comprendre. Et toi, tu as pris les lunettes de soleil ?",
      "Moglie|Sì. Ho una fame da morire, mangiamo?|Oui. J'ai une faim de loup, on mange ?",
      "Mario|Non c'è niente da mangiare: andiamo dal panettiere.|Il n'y a rien à manger : allons chez le boulanger.",
    ]),
    vocabulaire: voc(["da fare|à faire", "qualcosa da bere|quelque chose à boire", "niente da dire|rien à dire", "facile da capire|facile à comprendre", "difficile da trovare|difficile à trouver", "gli occhiali da sole|les lunettes de soleil", "la camera da letto|la chambre à coucher", "il costume da bagno|le maillot de bain", "la macchina da scrivere|la machine à écrire", "una fame da morire|une faim de loup", "da solo|tout seul", "da giovane|quand j'étais jeune", "il romanzo|le roman", "il panettiere|le boulanger"]),
    grammaire: {
      titre: "Les mille emplois de « da »",
      lignes: [
        "« da » + infinitif = à faire, qui doit être fait : « Ho molto da fare », « un film da vedere ».",
        "Après « facile », « difficile », « bello » : « facile da dire » (facile à dire).",
        "L'USAGE d'un objet : « occhiali da sole », « tazza da caffè » (tasse à café). Mais le contenu se dit avec « di » : « una tazza di caffè » (une tasse de café).",
        "CHEZ quelqu'un : « dal medico », « da Maria », « da me ».",
        "La conséquence : « una fame da morire », « così stanco da non poter parlare » (fatigué au point de ne pas pouvoir parler).",
        "Rappels : l'origine (« vengo da Parigi »), la durée (« da due anni »), l'agent du passif (« scritto da Dante »), l'âge de la vie (« da bambino »).",
      ],
      tableau: tab(["Ho molto da fare.|J'ai beaucoup à faire.", "Non c'è niente da vedere.|Il n'y a rien à voir.", "È facile da dire.|C'est facile à dire.", "una tazza da tè|une tasse à thé", "una tazza di tè|une tasse de thé", "Vado dal medico.|Je vais chez le médecin."]),
    },
    exercices: [
      trou("C'è la casa ___ pulire.", "Il y a la maison à nettoyer.", "da", "a", "di"),
      trou("È un romanzo facile ___ capire.", "C'est un roman facile à comprendre.", "da", "a", "per"),
      ch("« Una tazza da caffè » est…", "une tasse à café (vide ou pleine)", "une tasse pleine de café", "un café sans tasse"),
      trou("Non c'è niente ___ mangiare.", "Il n'y a rien à manger.", "da", "di", "a"),
      ordre("Hai qualcosa da leggere per il viaggio?", "Tu as quelque chose à lire pour le voyage ?"),
      ecoute("Ero così stanco da non riuscire a parlare.", "J'étais fatigué au point de ne pas arriver à parler.", "J'étais fatigué mais j'ai beaucoup parlé.", "Je n'étais pas fatigué et j'avais beaucoup à dire."),
    ],
  },
  {
    id: "b2-11", niveau: "B2", titreIt: "Il caffè lo pago io", titre: "L'ordre des mots à l'oral", objectif: "Mettre en avant un mot comme le font les Italiens.",
    dialogue: dial([
      "Amico|Il conto, per favore.|L'addition, s'il vous plaît.",
      "Mario|No, il caffè lo pago io!|Non, le café, c'est moi qui le paie !",
      "Amico|Ma l'ultima volta l'hai pagato tu.|Mais la dernière fois, c'est toi qui l'as payé.",
      "Mario|Non importa. Di soldi non ne parliamo.|Peu importe. D'argent, n'en parlons pas.",
      "Amico|A Napoli ci torni quest'estate?|À Naples, tu y retournes cet été ?",
      "Mario|Certo che ci torno. È lì che è nato mio nonno.|Bien sûr que j'y retourne. C'est là qu'est né mon grand-père.",
    ]),
    vocabulaire: voc(["lo pago io|c'est moi qui paie", "l'hai detto tu|c'est toi qui l'as dit", "ci penso io|je m'en occupe", "non importa|peu importe", "il conto|l'addition", "è lì che|c'est là que", "è per questo che|c'est pour cela que", "certo che|bien sûr que", "mica|pas du tout (familier)", "proprio|vraiment, justement", "appunto|justement", "ecco perché|voilà pourquoi", "tocca a me|c'est mon tour", "offro io|c'est moi qui offre"]),
    grammaire: {
      titre: "Mettre un mot en relief",
      lignes: [
        "LA DISLOCATION : on place en tête ce dont on parle, puis on le reprend par un pronom : « Il caffè lo pago io », « La pasta la cucino io », « A Roma ci vado domani ».",
        "Avec « di » : reprise par « ne » : « Di soldi non ne ho ».",
        "LE SUJET À LA FIN porte l'accent : « Pago io » = c'est moi qui paie ; « L'ha detto Maria » = c'est Maria qui l'a dit.",
        "« è… che » : « È lui che ha telefonato », « È per questo che sono qui ».",
        "« mica » renforce la négation à l'oral : « Non è mica facile » (ce n'est pas facile du tout) ; « Mica male! » (pas mal du tout !).",
      ],
      tableau: tab(["Il pane lo compro io.|Le pain, c'est moi qui l'achète.", "Le chiavi le ho prese io.|Les clés, c'est moi qui les ai prises.", "Di tempo non ne ho.|Du temps, je n'en ai pas.", "Ci penso io.|Je m'en occupe.", "È lei che ha ragione.|C'est elle qui a raison.", "Non è mica vero!|Ce n'est pas vrai du tout !"]),
    },
    exercices: [
      trou("Il caffè ___ pago io.", "Le café, c'est moi qui le paie.", "lo", "la", "ne"),
      trou("Di soldi non ___ parliamo.", "D'argent, n'en parlons pas.", "ne", "ci", "li"),
      trou("A Napoli ___ torno quest'estate.", "À Naples, j'y retourne cet été.", "ci", "ne", "la"),
      trou("Le chiavi ___ ho prese io.", "Les clés, c'est moi qui les ai prises.", "le", "li", "lo"),
      ordre("È lì che è nato mio nonno.", "C'est là qu'est né mon grand-père."),
      ecoute("Non ti preoccupare, alla spesa ci penso io.", "Ne t'inquiète pas, les courses, je m'en occupe.", "Ne t'inquiète pas, tu t'occupes des courses.", "Je m'inquiète parce que personne ne fait les courses."),
    ],
  },
  {
    id: "b2-12", niveau: "B2", titreIt: "Detto fatto", titre: "Proverbes et façons de dire", objectif: "Comprendre les proverbes et les images que les Italiens emploient.",
    dialogue: dial([
      "Zio|Hai finito i lavori in casa?|Tu as fini les travaux à la maison ?",
      "Mario|Non ancora. Tra il dire e il fare c'è di mezzo il mare.|Pas encore. Il y a loin de la parole aux actes.",
      "Zio|Chi va piano va sano e va lontano.|Qui va lentement va sûrement et va loin.",
      "Mario|Sì, ma costa un occhio della testa!|Oui, mais ça coûte les yeux de la tête !",
      "Zio|Meglio tardi che mai. E poi, l'appetito vien mangiando.|Mieux vaut tard que jamais. Et puis, l'appétit vient en mangeant.",
      "Mario|Hai ragione. Non tutte le ciambelle riescono col buco.|Tu as raison. On ne réussit pas à tous les coups.",
    ]),
    vocabulaire: voc(["detto fatto|aussitôt dit, aussitôt fait", "costare un occhio della testa|coûter les yeux de la tête", "essere al verde|être fauché", "avere le mani bucate|être dépensier", "prendere in giro|se moquer de", "non avere peli sulla lingua|ne pas mâcher ses mots", "essere in gamba|être doué, capable", "fare bella figura|faire bonne impression", "fare brutta figura|faire mauvaise impression", "piove sul bagnato|un malheur n'arrive jamais seul", "meglio tardi che mai|mieux vaut tard que jamais", "chi dorme non piglia pesci|l'avenir appartient à ceux qui se lèvent tôt", "il proverbio|le proverbe", "il modo di dire|l'expression"]),
    grammaire: {
      titre: "Proverbes et images",
      lignes: [
        "Les proverbes commencent souvent par « chi » (celui qui) : « Chi cerca trova », « Chi tardi arriva male alloggia » (les derniers arrivés sont les plus mal servis).",
        "« fare bella figura » est une idée très italienne : bien se présenter, faire honneur. Son contraire, « fare brutta figura », est ce qu'on veut éviter à tout prix.",
        "« essere in gamba » se dit d'une personne capable : « È una ragazza in gamba ».",
        "« Tra il dire e il fare c'è di mezzo il mare » : entre dire et faire, il y a la mer.",
        "« Non tutte le ciambelle riescono col buco » : tous les beignets ne sortent pas avec leur trou, donc tout ne réussit pas toujours.",
      ],
      tableau: tab(["Chi cerca trova.|Qui cherche trouve.", "Chi va piano va sano e va lontano.|Qui va lentement va sûrement et va loin.", "Sono al verde.|Je suis fauché.", "È un ragazzo in gamba.|C'est un garçon capable.", "Mi prendi in giro?|Tu te moques de moi ?", "Ho fatto una brutta figura.|J'ai fait mauvaise impression."]),
    },
    exercices: [
      ch("« Sono al verde » veut dire…", "Je n'ai plus d'argent.", "Je suis à la campagne.", "Je suis en bonne santé."),
      ch("« È una ragazza in gamba » : elle est…", "capable, douée", "sportive", "blessée à la jambe"),
      trou("Costa un occhio della ___!", "Ça coûte les yeux de la tête !", "testa", "mano", "gamba"),
      trou("Meglio tardi che ___.", "Mieux vaut tard que jamais.", "mai", "sempre", "niente"),
      ordre("Chi va piano va sano e va lontano.", "Qui va lentement va sûrement et va loin."),
      ecoute("Non ha peli sulla lingua, ma è una persona in gamba.", "Il ne mâche pas ses mots, mais c'est une personne capable.", "Il parle peu, mais il se moque de tout le monde.", "Il est fauché, mais il fait bonne impression."),
    ],
  },
  {
    id: "b2-13", niveau: "B2", titreIt: "Pensavo che sarebbe venuto", titre: "La concordance des temps", objectif: "Choisir le bon temps après « che » : avant, pendant, après.",
    dialogue: dial([
      "Moglie|Luca non è ancora arrivato?|Luca n'est pas encore arrivé ?",
      "Mario|No. Pensavo che sarebbe venuto in treno.|Non. Je pensais qu'il viendrait en train.",
      "Moglie|Credo che abbia perso la coincidenza.|Je crois qu'il a raté la correspondance.",
      "Mario|Ieri mi sembrava che fosse sicuro dell'orario.|Hier, il me semblait qu'il était sûr de l'horaire.",
      "Moglie|Spero che arrivi prima di cena.|J'espère qu'il arrivera avant le dîner.",
      "Mario|Temevo che avesse dimenticato l'invito. Lo chiamo.|Je craignais qu'il ait oublié l'invitation. Je l'appelle.",
    ]),
    vocabulaire: voc(["la coincidenza|la correspondance (train)", "l'orario|l'horaire", "l'invito|l'invitation", "temere|craindre", "supporre|supposer", "immaginare|imaginer", "dubitare|douter", "rendersi conto|se rendre compte", "essere convinto|être convaincu", "avere l'impressione|avoir l'impression", "prima|avant", "nello stesso momento|au même moment", "in seguito|par la suite", "all'epoca|à l'époque"]),
    grammaire: {
      titre: "Quel temps après « che » ?",
      lignes: [
        "Verbe principal au PRÉSENT : « Credo che venga » (même moment ou futur) ; « Credo che sia venuto » (avant).",
        "Verbe principal au PASSÉ : « Credevo che venisse » (même moment) ; « Credevo che fosse venuto » (avant).",
        "LE FUTUR DANS LE PASSÉ : toujours le conditionnel PASSÉ : « Credevo che sarebbe venuto » = je croyais qu'il viendrait.",
        "Avec l'indicatif, même logique : « So che viene / che è venuto / che verrà » ; « Sapevo che veniva / che era venuto / che sarebbe venuto ».",
        "Après un conditionnel (« vorrei », « mi piacerebbe »), le subjonctif imparfait : « Mi piacerebbe che tu restassi ».",
      ],
      tableau: tab(["Credo che parta oggi.|Je crois qu'il part aujourd'hui.", "Credo che sia partito ieri.|Je crois qu'il est parti hier.", "Credevo che partisse quel giorno.|Je croyais qu'il partait ce jour-là.", "Credevo che fosse già partito.|Je croyais qu'il était déjà parti.", "Credevo che sarebbe partito dopo.|Je croyais qu'il partirait après.", "Mi piacerebbe che tu restassi.|J'aimerais que tu restes."]),
    },
    exercices: [
      trou("Pensavo che ___ venuto in treno.", "Je pensais qu'il viendrait en train.", "sarebbe", "sia", "verrebbe"),
      trou("Credo che ___ perso la coincidenza.", "Je crois qu'il a raté la correspondance.", "abbia", "avesse", "avrebbe"),
      trou("Temevo che ___ dimenticato l'invito.", "Je craignais qu'il ait oublié l'invitation.", "avesse", "abbia", "avrà"),
      trou("Mi piacerebbe che tu ___ ancora un po'.", "J'aimerais que tu restes encore un peu.", "restassi", "resti", "resterai"),
      ordre("Spero che arrivi prima di cena.", "J'espère qu'il arrivera avant le dîner."),
      ecoute("Non immaginavo che avrebbero accettato così in fretta.", "Je n'imaginais pas qu'ils accepteraient si vite.", "Je n'imagine pas qu'ils acceptent si vite.", "J'imaginais qu'ils avaient refusé tout de suite."),
    ],
  },
  {
    id: "b2-14", niveau: "B2", titreIt: "A saperlo prima!", titre: "L'hypothèse sans « se »", objectif: "Exprimer une condition autrement, et mélanger passé et présent.",
    dialogue: dial([
      "Amico|Il concerto era gratis ieri sera.|Le concert était gratuit hier soir.",
      "Mario|A saperlo prima, ci sarei andato!|Si je l'avais su avant, j'y serais allé !",
      "Amico|Se tu avessi guardato il telefono, ora non saresti arrabbiato.|Si tu avais regardé ton téléphone, tu ne serais pas fâché maintenant.",
      "Mario|Con un po' di fortuna, lo rifanno a luglio.|Avec un peu de chance, ils le refont en juillet.",
      "Amico|Volendo, possiamo chiedere al comune.|Si on veut, on peut demander à la mairie.",
      "Mario|Senza di te, non avrei saputo niente.|Sans toi, je n'aurais rien su.",
    ]),
    vocabulaire: voc(["a saperlo|si je l'avais su", "a pensarci bene|en y réfléchissant bien", "a dire il vero|à vrai dire", "volendo|si on veut", "potendo|si on peut", "con un po' di fortuna|avec un peu de chance", "senza di te|sans toi", "al posto tuo|à ta place", "in caso di|en cas de", "altrimenti|autrement, sinon", "gratis|gratuit", "arrabbiato|fâché", "il concerto|le concert", "il comune|la mairie, la commune"]),
    grammaire: {
      titre: "D'autres façons de dire « si »",
      lignes: [
        "« a » + infinitif : « A saperlo, sarei venuto » = « Se l'avessi saputo… ». « A sentire lui, è tutto facile » (à l'entendre…).",
        "Le gérondif : « Volendo, si può fare » = si on veut ; « Potendo, verrei » = si je pouvais.",
        "« con », « senza », « in caso di » + nom : « Con più tempo, finirei » ; « Senza il tuo aiuto, non ce l'avrei fatta ».",
        "L'HYPOTHÈSE MIXTE : condition passée, conséquence présente : « Se avessi studiato, ora parlerei bene ». Ou l'inverse : « Se fossi ricco, avrei comprato quella casa ».",
        "« altrimenti » remplace toute la condition : « Sbrigati, altrimenti perdiamo il treno ».",
      ],
      tableau: tab(["A saperlo, non venivo.|Si j'avais su, je ne serais pas venu.", "Volendo, c'è posto.|Si on veut, il y a de la place.", "Con te, sarebbe diverso.|Avec toi, ce serait différent.", "Senza soldi, non si parte.|Sans argent, on ne part pas.", "Se avessi dormito, ora starei bene.|Si j'avais dormi, j'irais bien maintenant.", "Sbrigati, altrimenti arriviamo tardi.|Dépêche-toi, sinon nous arrivons en retard."]),
    },
    exercices: [
      trou("A ___ prima, ci sarei andato!", "Si je l'avais su avant, j'y serais allé !", "saperlo", "sapendolo", "saputo"),
      trou("Se tu avessi guardato il telefono, ora non ___ arrabbiato.", "Si tu avais regardé ton téléphone, tu ne serais pas fâché maintenant.", "saresti", "fossi", "sarai"),
      trou("___, possiamo chiedere al comune.", "Si on veut, on peut demander à la mairie.", "Volendo", "Volere", "Voluto"),
      trou("Senza di te, non ___ saputo niente.", "Sans toi, je n'aurais rien su.", "avrei", "avessi", "avevo"),
      ordre("Sbrigati, altrimenti perdiamo il treno.", "Dépêche-toi, sinon nous ratons le train."),
      ecoute("A pensarci bene, sarebbe stato meglio partire ieri.", "En y réfléchissant bien, il aurait mieux valu partir hier.", "Sans y réfléchir, nous sommes partis hier.", "À vrai dire, il vaudra mieux partir demain."),
    ],
  },
  {
    id: "b2-15", niveau: "B2", titreIt: "Ho dovuto o sono dovuto?", titre: "L'auxiliaire : les cas difficiles", objectif: "Choisir entre « essere » et « avere » quand le verbe hésite.",
    dialogue: dial([
      "Collega|Sei venuto in macchina?|Tu es venu en voiture ?",
      "Mario|No, sono dovuto venire a piedi: la macchina non è partita.|Non, j'ai dû venir à pied : la voiture n'a pas démarré.",
      "Collega|La riunione è già cominciata?|La réunion a déjà commencé ?",
      "Mario|Sì, il direttore ha cominciato a parlare alle nove.|Oui, le directeur a commencé à parler à neuf heures.",
      "Collega|È cambiato qualcosa nel progetto?|Quelque chose a changé dans le projet ?",
      "Mario|Sì, hanno cambiato le date. E i prezzi sono aumentati.|Oui, ils ont changé les dates. Et les prix ont augmenté.",
    ]),
    vocabulaire: voc(["cominciare|commencer", "finire|finir", "cambiare|changer", "aumentare|augmenter", "diminuire|diminuer", "passare|passer", "salire|monter", "scendere|descendre", "correre|courir", "vivere|vivre", "piovere|pleuvoir", "bastare|suffire", "costare|coûter", "durare|durer"]),
    grammaire: {
      titre: "« essere » ou « avere » ?",
      lignes: [
        "Certains verbes prennent « avere » quand ils ont un complément d'objet, et « essere » quand ils n'en ont pas : « Ho finito il lavoro » mais « Il film è finito ».",
        "De même : cominciare, cambiare, aumentare, passare, salire, scendere : « Ho salito le scale » ; « Sono salito sul treno ».",
        "« dovere, potere, volere » prennent l'auxiliaire de l'infinitif qui suit : « Sono dovuto partire » (partire → essere) ; « Ho dovuto lavorare ». À l'oral, « ho dovuto partire » est accepté.",
        "Toujours « essere » : costare, bastare, durare, piacere, sembrare, succedere : « Quanto è costato? », « Mi è piaciuto ».",
        "Verbes de météo : les deux se disent : « È piovuto » ou « Ha piovuto ».",
        "« correre » : « Ho corso un'ora » (l'activité) ; « Sono corso a casa » (vers un lieu).",
      ],
      tableau: tab(["Ho cominciato il libro.|J'ai commencé le livre.", "Il film è cominciato.|Le film a commencé.", "Ho cambiato casa.|J'ai changé de maison.", "Sei cambiato molto.|Tu as beaucoup changé.", "Sono dovuto uscire.|J'ai dû sortir.", "Quanto è costato?|Combien ça a coûté ?"]),
    },
    exercices: [
      trou("La riunione ___ già cominciata.", "La réunion a déjà commencé.", "è", "ha", "sta"),
      trou("Il direttore ___ cominciato a parlare.", "Le directeur a commencé à parler.", "ha", "è", "si è"),
      trou("I prezzi ___ aumentati.", "Les prix ont augmenté.", "sono", "hanno", "si hanno"),
      trou("Quanto ___ costato il biglietto?", "Combien a coûté le billet ?", "è", "ha", "sono"),
      ordre("Sono dovuto venire a piedi.", "J'ai dû venir à pied."),
      ecoute("Sono salito sul treno e ho salito le scale di corsa.", "Je suis monté dans le train et j'ai monté l'escalier en courant.", "Je suis descendu du train et j'ai descendu l'escalier lentement.", "J'ai raté le train parce que j'ai pris l'escalier."),
    ],
  },
  {
    id: "b2-16", niveau: "B2", titreIt: "Attenzione ai falsi amici", titre: "Les faux amis", objectif: "Éviter les mots qui ressemblent au français mais disent autre chose.",
    dialogue: dial([
      "Mario|Sono salito in camera e ho trovato un regalo.|Je suis monté dans ma chambre et j'ai trouvé un cadeau.",
      "Moglie|Un regalo? Io ho solo lasciato la firma alla reception.|Un cadeau ? Moi, j'ai seulement laissé ma signature à la réception.",
      "Mario|C'era anche una bottiglia in cantina, mi ha detto il cameriere.|Il y avait aussi une bouteille à la cave, m'a dit le serveur.",
      "Moglie|Che gentili! Ma fa caldo qui, apri la finestra.|Comme ils sont gentils ! Mais il fait chaud ici, ouvre la fenêtre.",
      "Mario|Guarda che bel negozio di fronte. Fermiamoci dopo.|Regarde quelle belle boutique en face. Arrêtons-nous-y après.",
      "Moglie|Sì, ma prima devo attendere una telefonata.|Oui, mais d'abord je dois attendre un appel.",
    ]),
    vocabulaire: voc(["salire|monter (pas « salir »)", "caldo|chaud (pas « froid »)", "la firma|la signature (pas « la firme »)", "il negozio|la boutique (pas « le négoce »)", "la camera|la chambre (pas « la caméra »)", "la cantina|la cave (pas « la cantine »)", "il regalo|le cadeau (pas « le régal »)", "fermare|arrêter (pas « fermer »)", "guardare|regarder (pas « garder »)", "il cameriere|le serveur", "morbido|doux, moelleux (pas « morbide »)", "la tappa|l'étape (pas « la tape »)", "il mare|la mer (pas « la mare »)", "attendere|attendre (comme « aspettare »)"]),
    grammaire: {
      titre: "Les pièges entre le français et l'italien",
      lignes: [
        "« fermare » = arrêter ; « fermer » se dit « chiudere ». « La fermata » = l'arrêt de bus.",
        "« salire » = monter ; « salir » se dit « sporcare ». « caldo » = chaud ; « froid » se dit « freddo ».",
        "« guardare » = regarder ; « garder » se dit « tenere » ou « conservare ».",
        "« la camera » = la chambre ; l'appareil se dit « la macchina fotografica », « la telecamera ».",
        "« il regalo » = le cadeau ; « la firma » = la signature ; « la ditta » = la firme, l'entreprise.",
        "Autres pièges : « la gamba » (la jambe), « il gatto » (le chat, pas le gâteau), « largo » (large), « lungo » (long), « subito » (tout de suite, pas « subitement » : « all'improvviso »), « il confetto » (la dragée).",
      ],
      tableau: tab(["Ferma la macchina!|Arrête la voiture !", "Chiudi la porta.|Ferme la porte.", "Fa caldo.|Il fait chaud.", "Guarda!|Regarde !", "Tieni il resto.|Garde la monnaie.", "Vengo subito.|Je viens tout de suite."]),
    },
    exercices: [
      ch("« Fa caldo » veut dire…", "Il fait chaud.", "Il fait froid.", "Il fait doux."),
      ch("« La firma » est…", "la signature", "l'entreprise", "la ferme"),
      ch("Pour dire « Ferme la porte », on dit…", "Chiudi la porta.", "Ferma la porta.", "Guarda la porta."),
      trou("Ho trovato un ___ in camera: un libro!", "J'ai trouvé un cadeau dans ma chambre : un livre !", "regalo", "cameriere", "negozio"),
      ordre("Guarda che bel negozio di fronte.", "Regarde quelle belle boutique en face."),
      ecoute("Ferma la macchina, voglio guardare il mare.", "Arrête la voiture, je veux regarder la mer.", "Ferme la voiture, je veux garder la monnaie.", "Monte dans la voiture, il fait trop chaud."),
    ],
  },
  {
    id: "b2-17", niveau: "B2", titreIt: "Cioè, tipo, insomma", titre: "L'italien parlé de tous les jours", objectif: "Comprendre le registre familier : les petits mots et le vocabulaire courant.",
    dialogue: dial([
      "Nipote|Zio, ieri sera c'era un sacco di gente al concerto.|Tonton, hier soir il y avait plein de monde au concert.",
      "Mario|Ah sì? E com'era?|Ah oui ? Et c'était comment ?",
      "Nipote|Una figata! Cioè, all'inizio c'era un casino, tipo mille persone in fila.|Génial ! Enfin, au début c'était le bazar, genre mille personnes dans la file.",
      "Mario|E siete riusciti a entrare?|Et vous avez réussi à entrer ?",
      "Nipote|Sì, ma che fatica! Comunque ne è valsa la pena.|Oui, mais quelle galère ! En tout cas, ça valait le coup.",
      "Mario|Beh, meno male. Dai, raccontami tutto.|Eh bien, tant mieux. Allez, raconte-moi tout.",
    ]),
    vocabulaire: voc(["un sacco di|plein de", "una figata|un truc génial (familier)", "un casino|le bazar (familier)", "tipo|genre", "cioè|enfin, c'est-à-dire", "insomma|bref", "beh|eh bien", "mah|bof, je ne sais pas trop", "la roba|les affaires, les trucs", "il tizio|le type", "che fatica|quelle galère", "che schifo|c'est dégoûtant", "che palle|quelle barbe (familier)", "ne vale la pena|ça vaut le coup"]),
    grammaire: {
      titre: "Le registre familier",
      lignes: [
        "Ces mots sont partout à l'oral, entre amis et en famille. Comprends-les ; emploie-les avec les proches, jamais dans un courrier ni avec « Lei ».",
        "Les mots d'appui : « cioè » (enfin), « tipo » (genre), « insomma » (bref), « allora » (alors), « comunque » (en tout cas), « praticamente » (en gros).",
        "Les exclamations : « Che bello! », « Che fatica! », « Che noia! » (quel ennui !), « Mamma mia! », « Madonna! ».",
        "« un sacco di », « un mucchio di », « un casino di » remplacent « molto ».",
        "« roba » remplace « cose » : « Prendi la tua roba » ; « È roba buona ».",
        "« valere la pena » se conjugue avec « essere » : « Ne è valsa la pena ».",
      ],
      tableau: tab(["C'è un sacco di gente.|Il y a plein de monde.", "Che casino!|Quel bazar !", "È tipo un film.|C'est genre un film.", "Insomma, non mi piace.|Bref, ça ne me plaît pas.", "Prendi la tua roba.|Prends tes affaires.", "Ne vale la pena.|Ça vaut le coup."]),
    },
    exercices: [
      ch("« C'era un sacco di gente » veut dire…", "Il y avait beaucoup de monde.", "Il y avait un sac oublié.", "Il n'y avait personne."),
      ch("Dans un courrier à un client, on écrit…", "molte persone", "un casino di persone", "tipo mille persone"),
      trou("Che ___! Ho camminato tre ore.", "Quelle galère ! J'ai marché trois heures.", "fatica", "figata", "roba"),
      trou("Ne è ___ la pena.", "Ça valait le coup.", "valsa", "valuto", "valso"),
      ordre("Dai, raccontami tutto.", "Allez, raconte-moi tout."),
      ecoute("Insomma, c'era un casino, ma ne è valsa la pena.", "Bref, c'était le bazar, mais ça valait le coup.", "Bref, c'était calme, mais ça ne valait pas le coup.", "En tout cas, il n'y avait personne et c'était génial."),
    ],
  },
  {
    id: "b2-18", niveau: "B2", titreIt: "Dal Nord al Sud", titre: "L'Italie, ses régions, ses accents", objectif: "Parler de géographie, de régions et de différences.",
    dialogue: dial([
      "Collega|Tu di dove sei, esattamente?|Tu es d'où, exactement ?",
      "Mario|La mia famiglia è campana, della provincia di Napoli.|Ma famille est de Campanie, de la province de Naples.",
      "Collega|Io sono piemontese. Da noi si mangia più riso che pasta.|Moi, je suis piémontais. Chez nous, on mange plus de riz que de pâtes.",
      "Mario|E parlate il dialetto in famiglia?|Et vous parlez le dialecte en famille ?",
      "Collega|I miei nonni sì. Al Nord si sente meno che al Sud.|Mes grands-parents, oui. Dans le Nord, on l'entend moins que dans le Sud.",
      "Mario|In Italia ogni regione è un piccolo mondo.|En Italie, chaque région est un petit monde.",
    ]),
    vocabulaire: voc(["la regione|la région", "la provincia|la province", "il capoluogo|le chef-lieu", "il Mezzogiorno|le Sud de l'Italie", "la penisola|la péninsule", "l'isola|l'île", "la pianura|la plaine", "la collina|la colline", "la costa|la côte", "il confine|la frontière", "l'accento|l'accent", "campano|de Campanie", "siciliano|sicilien", "settentrionale|du Nord"]),
    grammaire: {
      titre: "Dire d'où l'on est",
      lignes: [
        "L'Italie compte vingt régions. Les adjectifs se forment souvent en « -ano » ou « -ese » : Toscana → toscano ; Piemonte → piemontese ; Puglia → pugliese ; Sardegna → sardo.",
        "Les habitants des villes : Roma → romano ; Milano → milanese ; Napoli → napoletano ; Firenze → fiorentino ; Venezia → veneziano.",
        "« in » + région ou pays, « a » + ville : « in Sicilia », « in Toscana », « a Palermo ».",
        "Les points cardinaux : « il Nord », « il Sud », « il Centro » ; adjectifs « settentrionale » (du Nord), « meridionale » (du Sud), « centrale ».",
        "« da noi » = chez nous, dans notre région : « Da noi si cena tardi ».",
      ],
      tableau: tab(["Sono di origine campana.|Je suis d'origine campanienne.", "Vivo in Toscana, a Firenze.|Je vis en Toscane, à Florence.", "un piatto siciliano|un plat sicilien", "l'Italia meridionale|l'Italie du Sud", "Da noi si dice così.|Chez nous, on dit comme ça.", "il capoluogo della regione|le chef-lieu de la région"]),
    },
    exercices: [
      ch("Un habitant de Naples est…", "napoletano", "napolese", "napolino"),
      trou("Vivo ___ Toscana.", "Je vis en Toscane.", "in", "a", "da"),
      trou("L'Italia ___ è il Sud.", "L'Italie méridionale, c'est le Sud.", "meridionale", "settentrionale", "centrale"),
      trou("___ noi si mangia più riso che pasta.", "Chez nous, on mange plus de riz que de pâtes.", "Da", "A", "In"),
      ordre("Ogni regione è un piccolo mondo.", "Chaque région est un petit monde."),
      ecoute("La Sicilia e la Sardegna sono le due isole più grandi.", "La Sicile et la Sardaigne sont les deux plus grandes îles.", "La Sicile et la Toscane sont deux régions du Nord.", "La Sardaigne est la plus petite île d'Italie."),
    ],
  },
  {
    id: "b2-19", niveau: "B2", titreIt: "All'anagrafe", titre: "Les papiers et l'administration", objectif: "Demander un document, comprendre un guichet, retrouver un acte de famille.",
    dialogue: dial([
      "Mario|Buongiorno. Vorrei richiedere l'atto di nascita di mio nonno.|Bonjour. Je voudrais demander l'acte de naissance de mon grand-père.",
      "Impiegato|È nato in questo comune? In che anno?|Il est né dans cette commune ? En quelle année ?",
      "Mario|Sì, nel millenovecentotrenta. Ecco il mio documento.|Oui, en mil neuf cent trente. Voici ma pièce d'identité.",
      "Impiegato|Deve compilare questo modulo e firmare qui.|Vous devez remplir ce formulaire et signer ici.",
      "Mario|Quanto tempo ci vuole per averlo?|Combien de temps faut-il pour l'avoir ?",
      "Impiegato|Una settimana. Glielo spediamo per posta, senza marca da bollo.|Une semaine. Nous vous l'envoyons par la poste, sans timbre fiscal.",
    ]),
    vocabulaire: voc(["l'anagrafe|l'état civil", "l'atto di nascita|l'acte de naissance", "il certificato|le certificat", "la carta d'identità|la carte d'identité", "il passaporto|le passeport", "il codice fiscale|le numéro fiscal", "la cittadinanza|la nationalité", "la residenza|la résidence", "lo sportello|le guichet", "la marca da bollo|le timbre fiscal", "richiedere|demander (un document)", "rilasciare|délivrer", "firmare|signer", "spedire|envoyer"]),
    grammaire: {
      titre: "Au guichet",
      lignes: [
        "On vouvoie et on emploie le conditionnel : « Vorrei richiedere… », « Avrei bisogno di… », « Potrebbe dirmi…? ».",
        "« ci vuole » (singulier) / « ci vogliono » (pluriel) : « Ci vuole una settimana », « Ci vogliono due foto ».",
        "Les pronoms doubles avec « Lei » : « Glielo spedisco » (je vous l'envoie), « Gliela porto » (je vous l'apporte).",
        "« il documento » seul désigne souvent la pièce d'identité : « Ha un documento? ».",
        "FAUX AMI : « la cittadinanza » = la nationalité (sur les papiers) ; « la nazionalità » existe aussi, plus général.",
      ],
      tableau: tab(["Vorrei richiedere un certificato.|Je voudrais demander un certificat.", "Ha un documento?|Avez-vous une pièce d'identité ?", "Ci vogliono due foto.|Il faut deux photos.", "Deve firmare qui.|Vous devez signer ici.", "Glielo spediamo per posta.|Nous vous l'envoyons par la poste.", "A quale sportello devo andare?|À quel guichet dois-je aller ?"]),
    },
    exercices: [
      trou("Vorrei richiedere l'atto di ___ di mio nonno.", "Je voudrais demander l'acte de naissance de mon grand-père.", "nascita", "bollo", "residenza"),
      trou("Ci ___ due foto.", "Il faut deux photos.", "vogliono", "vuole", "sono"),
      trou("___ spediamo per posta.", "Nous vous l'envoyons par la poste.", "Glielo", "Lo gli", "Ce lo"),
      trou("Deve ___ qui.", "Vous devez signer ici.", "firmare", "spedire", "fermare"),
      ordre("Quanto tempo ci vuole per averlo?", "Combien de temps faut-il pour l'avoir ?"),
      ecoute("Per la cittadinanza ci vogliono l'atto di nascita e il passaporto.", "Pour la nationalité, il faut l'acte de naissance et le passeport.", "Pour le passeport, il faut la carte d'identité et un timbre.", "Pour la résidence, il faut un certificat et deux photos."),
    ],
  },
  {
    id: "b2-20", niveau: "B2", titreIt: "Casa, affitto e bollette", titre: "Le logement et l'argent", objectif: "Louer, acheter, payer : le vocabulaire de la maison et de la banque.",
    dialogue: dial([
      "Agente|L'appartamento è un trilocale al terzo piano, con ascensore.|L'appartement est un trois-pièces au troisième étage, avec ascenseur.",
      "Mario|Quanto costa l'affitto al mese?|Combien coûte le loyer par mois ?",
      "Agente|Ottocento euro, spese condominiali escluse.|Huit cents euros, charges de copropriété non comprises.",
      "Mario|E le bollette? Sono a carico dell'inquilino?|Et les factures ? Elles sont à la charge du locataire ?",
      "Agente|Sì, luce e gas. Il proprietario chiede due mesi di caparra.|Oui, électricité et gaz. Le propriétaire demande deux mois de caution.",
      "Mario|Va bene. Preferirei comprare, ma il mutuo è troppo caro.|D'accord. Je préférerais acheter, mais le crédit immobilier est trop cher.",
    ]),
    vocabulaire: voc(["l'affitto|le loyer", "affittare|louer", "l'inquilino|le locataire", "il proprietario|le propriétaire", "la caparra|la caution, les arrhes", "le spese condominiali|les charges de copropriété", "la bolletta|la facture (eau, gaz, électricité)", "la luce|l'électricité, la lumière", "il mutuo|le crédit immobilier", "il conto corrente|le compte courant", "il bonifico|le virement", "il bancomat|le distributeur, la carte de retrait", "il trilocale|le trois-pièces", "l'ascensore|l'ascenseur"]),
    grammaire: {
      titre: "Les mots de la maison et de la banque",
      lignes: [
        "Les logements se comptent en pièces : « monolocale » (studio), « bilocale » (deux-pièces), « trilocale » (trois-pièces).",
        "ATTENTION AUX ÉTAGES : « il piano terra » est le rez-de-chaussée, « il primo piano » le premier étage, comme en France.",
        "« affittare » veut dire à la fois louer (donner) et louer (prendre). Pour une voiture, on dit « noleggiare ».",
        "« la bolletta » est la facture d'un service ; « la fattura » est la facture d'un professionnel ; « lo scontrino » est le ticket de caisse.",
        "« a carico di » = à la charge de ; « compreso » / « escluso » = compris / non compris.",
        "« fare un bonifico » = faire un virement ; « prelevare » = retirer ; « versare » = déposer.",
      ],
      tableau: tab(["Cerco un bilocale in affitto.|Je cherche un deux-pièces à louer.", "Le spese sono comprese?|Les charges sont comprises ?", "Devo pagare la bolletta della luce.|Je dois payer la facture d'électricité.", "Faccio un bonifico.|Je fais un virement.", "Abito al piano terra.|J'habite au rez-de-chaussée.", "Vorrei lo scontrino.|Je voudrais le ticket de caisse."]),
    },
    exercices: [
      trou("Quanto costa l'___ al mese?", "Combien coûte le loyer par mois ?", "affitto", "inquilino", "ascensore"),
      trou("Devo pagare la ___ della luce.", "Je dois payer la facture d'électricité.", "bolletta", "caparra", "fattura di"),
      ch("« Un bilocale » est…", "un deux-pièces", "un studio", "un immeuble de deux étages"),
      trou("Le spese condominiali sono ___.", "Les charges de copropriété ne sont pas comprises.", "escluse", "comprese", "chiuse"),
      ordre("Il proprietario chiede due mesi di caparra.", "Le propriétaire demande deux mois de caution."),
      ecoute("Pago l'affitto con un bonifico il primo del mese.", "Je paie le loyer par virement le premier du mois.", "Je paie les factures en espèces à la fin du mois.", "Je rembourse le crédit immobilier chaque semaine."),
    ],
  },
  {
    id: "b2-21", niveau: "B2", titreIt: "Mi manchi", titre: "Les sentiments et les relations", objectif: "Dire qu'on aime, qu'on se dispute, qu'on se réconcilie, que quelqu'un manque.",
    dialogue: dial([
      "Nonna|Mi mancate tanto, tu e le bambine.|Vous me manquez tellement, toi et les petites.",
      "Mario|Anche tu ci manchi, nonna. Ti vogliamo bene.|Toi aussi tu nous manques, mamie. Nous t'aimons.",
      "Nonna|Tuo fratello e tua cugina hanno litigato di nuovo.|Ton frère et ta cousine se sont encore disputés.",
      "Mario|Lo so. Spero che facciano pace presto.|Je sais. J'espère qu'ils se réconcilieront vite.",
      "Nonna|Io mi preoccupo, ma non me la prendo più.|Moi, je m'inquiète, mais je ne me vexe plus.",
      "Mario|Fai bene. Ti abbraccio forte, a presto.|Tu as raison. Je t'embrasse fort, à bientôt.",
    ]),
    vocabulaire: voc(["mi manchi|tu me manques", "volere bene a|aimer (famille, amis)", "amare|aimer (d'amour)", "innamorarsi di|tomber amoureux de", "litigare|se disputer", "fare pace|se réconcilier", "fidarsi di|faire confiance à", "essere geloso|être jaloux", "vergognarsi|avoir honte", "commuoversi|être ému", "abbracciare|serrer dans ses bras", "arrabbiarsi|se fâcher", "essere orgoglioso di|être fier de", "la nostalgia di casa|le mal du pays"]),
    grammaire: {
      titre: "« mancare » et les verbes du cœur",
      lignes: [
        "« mancare » marche comme en français et comme « piacere » : celui qui manque est le SUJET : « Mi manchi » = tu me manques ; « Mi mancano i miei figli » = mes enfants me manquent.",
        "Au passé, avec « essere » : « Mi sei mancato », « Mi siete mancati ».",
        "« Ti voglio bene » se dit à la famille et aux amis ; « Ti amo » se dit à la personne dont on est amoureux. Ne dis pas « ti amo » à ta grand-mère.",
        "Beaucoup de sentiments sont des verbes réfléchis : « mi arrabbio », « mi vergogno », « mi commuovo », « mi innamoro », « mi fido di te ».",
        "« abbracciare » : « Ti abbraccio » termine une lettre ou un appel à un proche.",
      ],
      tableau: tab(["Mi manchi.|Tu me manques.", "Mi manca l'Italia.|L'Italie me manque.", "Mi siete mancati.|Vous m'avez manqué.", "Ti voglio bene.|Je t'aime (famille, amis).", "Mi fido di te.|Je te fais confiance.", "Abbiamo fatto pace.|Nous nous sommes réconciliés."]),
    },
    exercices: [
      trou("Nonna, mi ___ tanto.", "Mamie, tu me manques tellement.", "manchi", "manco", "manca"),
      trou("Mi ___ i miei cugini.", "Mes cousins me manquent.", "mancano", "manca", "manco"),
      ch("À sa grand-mère, on dit…", "Ti voglio bene.", "Ti amo.", "Mi piaci."),
      trou("Hanno litigato, ma poi hanno fatto ___.", "Ils se sont disputés, mais ensuite ils se sont réconciliés.", "pace", "bene", "forte"),
      ordre("Ti abbraccio forte, a presto.", "Je t'embrasse fort, à bientôt."),
      ecoute("Sono orgoglioso di te e mi fido di te.", "Je suis fier de toi et je te fais confiance.", "Je suis jaloux de toi et je me fâche.", "J'ai honte de moi et tu me manques."),
    ],
  },
  {
    id: "b2-22", niveau: "B2", titreIt: "La ricetta della nonna", titre: "Suivre une recette", objectif: "Comprendre et expliquer une recette italienne.",
    dialogue: dial([
      "Mario|Nonna, mi spieghi come si fa il ragù?|Mamie, tu m'expliques comment on fait le ragù ?",
      "Nonna|Prima si fa soffriggere la cipolla nell'olio.|D'abord, on fait revenir l'oignon dans l'huile.",
      "Mario|E poi aggiungo la carne?|Et ensuite j'ajoute la viande ?",
      "Nonna|Sì, falla rosolare bene. Poi versa il pomodoro e mescola.|Oui, fais-la bien dorer. Puis verse la tomate et mélange.",
      "Mario|Quanto deve cuocere?|Combien de temps ça doit cuire ?",
      "Nonna|Almeno tre ore, a fuoco lento. Il segreto è non avere fretta.|Au moins trois heures, à feu doux. Le secret, c'est de ne pas être pressé.",
    ]),
    vocabulaire: voc(["la ricetta|la recette", "soffriggere|faire revenir", "rosolare|faire dorer", "aggiungere|ajouter", "versare|verser", "mescolare|mélanger", "cuocere|cuire", "bollire|bouillir", "scolare|égoutter", "tagliare|couper", "a fuoco lento|à feu doux", "un pizzico di sale|une pincée de sel", "quanto basta|ce qu'il faut (q.b.)", "al dente|ferme sous la dent"]),
    grammaire: {
      titre: "La langue des recettes",
      lignes: [
        "Les recettes écrites sont à l'INFINITIF : « Tagliare la cipolla, aggiungere il sale » ; ou avec « si » : « Si taglia la cipolla ».",
        "À l'oral, on emploie l'impératif : « Taglia », « Aggiungi », « Mescola ». Avec un pronom : « Falla cuocere », « Scolala », « Aggiungilo ».",
        "« fare » + infinitif est partout en cuisine : « far bollire l'acqua », « far cuocere », « far riposare l'impasto » (laisser reposer la pâte).",
        "Les quantités : « un etto » = 100 grammes ; « due etti di prosciutto » ; « mezzo chilo » ; « q.b. » (quanto basta) = à volonté, ce qu'il faut.",
        "« il ragù » est la sauce à la viande ; le mot « bolognese » seul ne se dit pas en Italie.",
      ],
      tableau: tab(["Far bollire l'acqua.|Faire bouillir l'eau.", "Aggiungere un pizzico di sale.|Ajouter une pincée de sel.", "Scola la pasta al dente.|Égoutte les pâtes al dente.", "Cuocere a fuoco lento.|Cuire à feu doux.", "due etti di formaggio|deux cents grammes de fromage", "sale e pepe quanto basta|sel et poivre à volonté"]),
    },
    exercices: [
      trou("Prima si fa ___ la cipolla nell'olio.", "D'abord, on fait revenir l'oignon dans l'huile.", "soffriggere", "scolare", "bollire"),
      trou("Cuocere a fuoco ___.", "Cuire à feu doux.", "lento", "piano", "dolce"),
      ch("« Due etti di prosciutto », c'est…", "200 grammes de jambon", "2 kilos de jambon", "2 tranches de jambon"),
      trou("___ la pasta al dente.", "Égoutte les pâtes al dente.", "Scola", "Versa", "Taglia"),
      ordre("Poi versa il pomodoro e mescola.", "Puis verse la tomate et mélange."),
      ecoute("Aggiungi un pizzico di sale e fai cuocere tre ore.", "Ajoute une pincée de sel et fais cuire trois heures.", "Ajoute une cuillère de sucre et fais bouillir trois minutes.", "Coupe l'oignon et laisse reposer trois heures."),
    ],
  },
  {
    id: "b2-23", niveau: "B2", titreIt: "Caro zio, ti scrivo…", titre: "Écrire à la famille et aux amis", objectif: "Écrire une lettre ou un long message chaleureux.",
    dialogue: dial([
      "Mario|Caro zio, come stai? Spero che tu stia bene.|Cher oncle, comment vas-tu ? J'espère que tu vas bien.",
      "Mario|Ti scrivo per darti una bella notizia: veniamo a trovarti ad agosto.|Je t'écris pour t'annoncer une bonne nouvelle : nous venons te voir en août.",
      "Mario|Le bambine non vedono l'ora di conoscere i cugini.|Les petites ont hâte de connaître leurs cousins.",
      "Mario|Fammi sapere se le date ti vanno bene.|Dis-moi si les dates te conviennent.",
      "Mario|Salutami tanto la zia e dai un bacio a tutti.|Passe bien le bonjour à ma tante et embrasse tout le monde.",
      "Mario|Un abbraccio forte, a presto. Tuo nipote Mario.|Je t'embrasse fort, à bientôt. Ton neveu Mario.",
    ]),
    vocabulaire: voc(["Caro zio|Cher oncle", "Carissima|Très chère", "ti scrivo per|je t'écris pour", "venire a trovare|venir voir, rendre visite", "dare una notizia|annoncer une nouvelle", "salutami|passe le bonjour à", "tanti saluti|bien des choses", "un bacio|un baiser, une bise", "un abbraccio|une accolade, je t'embrasse", "con affetto|affectueusement", "a presto|à bientôt", "fatti sentire|donne de tes nouvelles", "ti penso|je pense à toi", "il nipote|le neveu, le petit-fils"]),
    grammaire: {
      titre: "La lettre informelle",
      lignes: [
        "Ouverture : « Caro Luca », « Cara nonna », « Carissimi » (très chers). Après la virgule, on continue en minuscule.",
        "On demande des nouvelles : « Come stai? », « Spero che tu stia bene » (subjonctif après « spero che »).",
        "« venire a trovare » = rendre visite à une personne ; « visitare » se dit d'un lieu ou chez le médecin.",
        "« Salutami tua madre » = passe le bonjour à ta mère de ma part : le « mi » veut dire « pour moi ».",
        "Clôture : « Un abbraccio », « Un bacio », « Con affetto », « A presto », puis « Tuo Mario » ou « La tua Anna ».",
        "« il nipote » désigne à la fois le neveu et le petit-fils ; « la nipote » la nièce et la petite-fille.",
      ],
      tableau: tab(["Cara nonna, come stai?|Chère mamie, comment vas-tu ?", "Spero che tu stia bene.|J'espère que tu vas bien.", "Vengo a trovarti presto.|Je viens te voir bientôt.", "Salutami tutti.|Passe le bonjour à tout le monde.", "Fatti sentire!|Donne de tes nouvelles !", "Un abbraccio, tuo Mario.|Je t'embrasse, ton Mario."]),
    },
    exercices: [
      trou("Spero che tu ___ bene.", "J'espère que tu vas bien.", "stia", "stai", "sta"),
      trou("Veniamo a ___ ad agosto.", "Nous venons te voir en août.", "trovarti", "visitarti", "vederti a"),
      trou("___ tanto la zia.", "Passe bien le bonjour à ma tante.", "Salutami", "Salutarmi", "Mi saluta"),
      ch("« Mio nipote » peut être…", "mon neveu ou mon petit-fils", "seulement mon neveu", "mon cousin"),
      ordre("Fammi sapere se le date vanno bene.", "Dis-moi si les dates conviennent."),
      ecoute("Ti penso spesso, fatti sentire quando puoi.", "Je pense souvent à toi, donne de tes nouvelles quand tu peux.", "Je t'écris souvent, réponds-moi tout de suite.", "Je viens te voir bientôt, attends-moi à la gare."),
    ],
  },
  {
    id: "b2-24", niveau: "B2", titreIt: "Non è detto che…", titre: "Nuancer : certitude, doute, probabilité", objectif: "Dire à quel point on est sûr de ce qu'on avance.",
    dialogue: dial([
      "Collega|Il cliente firmerà il contratto?|Le client signera le contrat ?",
      "Mario|Senz'altro è interessato. Però non è detto che firmi subito.|Il est sans aucun doute intéressé. Mais il n'est pas dit qu'il signe tout de suite.",
      "Collega|A quanto pare, ha altre offerte.|À ce qu'il paraît, il a d'autres offres.",
      "Mario|Può darsi. È probabile che voglia uno sconto.|C'est possible. Il est probable qu'il veuille une remise.",
      "Collega|E noi possiamo farlo?|Et nous, pouvons-nous le faire ?",
      "Mario|Difficilmente. Tutt'al più, gli offriamo un mese gratis.|Difficilement. Tout au plus, nous lui offrons un mois gratuit.",
    ]),
    vocabulaire: voc(["senz'altro|sans aucun doute", "di sicuro|à coup sûr", "senza dubbio|sans doute (certain)", "probabilmente|probablement", "è probabile che|il est probable que", "può darsi che|il se peut que", "non è detto che|il n'est pas dit que", "a quanto pare|à ce qu'il paraît", "difficilmente|difficilement, sans doute pas", "tutt'al più|tout au plus", "per lo più|la plupart du temps", "in un certo senso|en un sens", "più o meno|plus ou moins", "lo sconto|la remise"]),
    grammaire: {
      titre: "Les degrés de certitude",
      lignes: [
        "Certitude : « senz'altro », « di sicuro », « senza dubbio », « sono sicuro che » + INDICATIF.",
        "FAUX AMI : « senza dubbio » veut dire « sans aucun doute » (certain), alors que le français « sans doute » exprime une probabilité (« probabilmente »).",
        "Probabilité et doute : « è probabile che », « può darsi che », « non è detto che », « dubito che » + SUBJONCTIF.",
        "Les adverbes, eux, gardent l'indicatif : « Probabilmente viene », « Forse ha ragione ».",
        "« a quanto pare », « a quanto dicono », « stando a quello che so » rapportent une information sans s'engager.",
        "Pour atténuer : « in un certo senso », « più o meno », « diciamo che », « per così dire » (pour ainsi dire).",
      ],
      tableau: tab(["Senz'altro verrà.|Il viendra sans aucun doute.", "Probabilmente viene.|Il vient probablement.", "È probabile che venga.|Il est probable qu'il vienne.", "Non è detto che venga.|Il n'est pas dit qu'il vienne.", "A quanto pare, è partito.|À ce qu'il paraît, il est parti.", "Diciamo che è possibile.|Disons que c'est possible."]),
    },
    exercices: [
      trou("Non è detto che ___ subito.", "Il n'est pas dit qu'il signe tout de suite.", "firmi", "firma", "firmerà"),
      trou("Probabilmente ___ uno sconto.", "Il veut probablement une remise.", "vuole", "voglia", "volesse"),
      trou("È probabile che ___ uno sconto.", "Il est probable qu'il veuille une remise.", "voglia", "vuole", "vorrà"),
      ch("« Senza dubbio » veut dire…", "sans aucun doute, certainement", "peut-être", "probablement pas"),
      ordre("A quanto pare, ha altre offerte.", "À ce qu'il paraît, il a d'autres offres."),
      ecoute("Può darsi che accetti, ma tutt'al più con uno sconto.", "Il se peut qu'il accepte, mais tout au plus avec une remise.", "Il acceptera à coup sûr, et sans remise.", "Il a refusé parce que la remise était trop petite."),
    ],
  },
  // ---------- Niveau C1 : la langue soutenue, les nuances, l'aisance ----------
  {
    id: "c1-01", niveau: "C1", titreIt: "Che sia bravo, lo sanno tutti", titre: "Le subjonctif de style", objectif: "Reconnaître le subjonctif quand la phrase est retournée ou soutenue.",
    dialogue: dial([
      "Collega|Paolo ha vinto il premio.|Paolo a gagné le prix.",
      "Mario|Che sia bravo, lo sanno tutti.|Qu'il soit doué, tout le monde le sait.",
      "Collega|Il fatto che lavori tanto lo aiuta.|Le fait qu'il travaille beaucoup l'aide.",
      "Mario|Non che gli altri siano meno capaci, però.|Non que les autres soient moins capables, cela dit.",
      "Collega|È l'unico che abbia finito in tempo.|C'est le seul qui ait fini à temps.",
      "Mario|Per quanto sia giovane, ha molta esperienza.|Si jeune qu'il soit, il a beaucoup d'expérience.",
    ]),
    vocabulaire: voc(["il fatto che|le fait que", "non che|non que", "per quanto|si… que, bien que", "l'unico che|le seul qui", "il solo che|le seul qui (soutenu)", "il primo che|le premier qui", "non c'è nessuno che|il n'y a personne qui", "qualsiasi cosa|quoi que ce soit", "il premio|le prix, la récompense", "capace|capable", "vincere|gagner, remporter", "si dà il caso che|il se trouve que", "non è che|ce n'est pas que", "ammesso che|en admettant que"]),
    grammaire: {
      titre: "Quand le subjonctif vient du style",
      lignes: [
        "PHRASE RETOURNÉE : quand la subordonnée passe en tête, elle prend le subjonctif même après un verbe de certitude : « Tutti sanno che è bravo » → « Che sia bravo, lo sanno tutti ».",
        "« il fatto che » : subjonctif courant (« Il fatto che sia tardi… »), indicatif possible si le fait est présenté comme certain.",
        "Après « l'unico », « il solo », « il primo », « l'ultimo » et les superlatifs : « È il migliore che io conosca ».",
        "Après une négation ou un indéfini : « Non c'è nessuno che lo sappia » ; « Cerco qualcuno che parli italiano ».",
        "« non che » + subjonctif corrige une idée : « Non che sia difficile, ma ci vuole tempo ».",
        "« per quanto » + subjonctif = bien que, si… que : « Per quanto studi, non basta mai ».",
      ],
      tableau: tab(["Che fosse stanco, si vedeva.|Qu'il fût fatigué, cela se voyait.", "Il fatto che tu sia qui mi aiuta.|Le fait que tu sois là m'aide.", "È l'unico che mi capisca.|C'est le seul qui me comprenne.", "Non c'è nessuno che lo sappia.|Il n'y a personne qui le sache.", "Non che mi dispiaccia.|Non que cela me déplaise.", "Per quanto sia caro, lo compro.|Si cher qu'il soit, je l'achète."]),
    },
    exercices: [
      trou("Che ___ bravo, lo sanno tutti.", "Qu'il soit doué, tout le monde le sait.", "sia", "è", "sarà"),
      trou("È l'unico che ___ finito in tempo.", "C'est le seul qui ait fini à temps.", "abbia", "ha", "avrà"),
      trou("Non c'è nessuno che lo ___.", "Il n'y a personne qui le sache.", "sappia", "sa", "saprà"),
      trou("Per quanto ___ giovane, ha esperienza.", "Si jeune qu'il soit, il a de l'expérience.", "sia", "è", "era"),
      ordre("Il fatto che lavori tanto lo aiuta.", "Le fait qu'il travaille beaucoup l'aide."),
      ecoute("Non che sia difficile, ma ci vuole pazienza.", "Non que ce soit difficile, mais il faut de la patience.", "C'est très difficile et il faut du courage.", "Ce n'est pas difficile et cela va vite."),
    ],
  },
  {
    id: "c1-02", niveau: "C1", titreIt: "Il leggere apre la mente", titre: "L'infinitif comme nom et les tournures courtes", objectif: "Employer l'infinitif avec un article et les formules « a dire il vero ».",
    dialogue: dial([
      "Amica|Leggi molto in italiano adesso?|Tu lis beaucoup en italien maintenant ?",
      "Mario|Sì. Il leggere ogni sera mi ha cambiato la vita.|Oui. Le fait de lire chaque soir m'a changé la vie.",
      "Amica|E capisci tutto?|Et tu comprends tout ?",
      "Mario|A dire il vero, no. Ma nel rileggere scopro sempre qualcosa.|À vrai dire, non. Mais en relisant, je découvre toujours quelque chose.",
      "Amica|Col passare del tempo diventa più facile.|Avec le temps qui passe, cela devient plus facile.",
      "Mario|Sì. A furia di leggere, le parole restano.|Oui. À force de lire, les mots restent.",
    ]),
    vocabulaire: voc(["il leggere|le fait de lire", "il sapere|le savoir", "il piacere|le plaisir", "il dovere|le devoir", "nel vedere|en voyant", "col passare del tempo|avec le temps", "al calar del sole|au coucher du soleil", "a furia di|à force de", "a dire il vero|à vrai dire", "a quanto ne so|pour autant que je sache", "per farla breve|pour faire court", "tanto per cambiare|pour changer", "a prescindere da|indépendamment de", "senza volerlo|sans le vouloir"]),
    grammaire: {
      titre: "L'infinito sostantivato",
      lignes: [
        "Tout infinitif peut devenir un nom masculin avec l'article : « il mangiare » (la nourriture, le fait de manger), « il parlare », « lo scrivere ».",
        "Certains sont devenus de vrais noms : « il piacere », « il dovere », « il potere », « l'essere », « il sapere ».",
        "« nel » + infinitif = au moment de, en : « Nel salutarlo, mi sono commosso ».",
        "« con il » (col) + infinitif : « Col passare degli anni » (au fil des années).",
        "« a » + infinitif pour commenter : « a dire il vero », « a pensarci bene », « a essere sinceri ».",
        "« a furia di » + infinitif = à force de : « A furia di provare, ci sono riuscito ».",
      ],
      tableau: tab(["Il viaggiare costa.|Voyager coûte cher.", "Tra il dire e il fare…|Entre dire et faire…", "Nel sentirlo, ho capito.|En l'entendant, j'ai compris.", "Col passare degli anni.|Au fil des années.", "A essere sinceri, non lo so.|Pour être honnête, je ne sais pas.", "A furia di insistere, ha vinto.|À force d'insister, il a gagné."]),
    },
    exercices: [
      trou("___ leggere ogni sera mi ha cambiato la vita.", "Le fait de lire chaque soir m'a changé la vie.", "Il", "Lo", "La"),
      trou("A ___ il vero, non capisco tutto.", "À vrai dire, je ne comprends pas tout.", "dire", "detto", "dicendo"),
      trou("Col ___ del tempo diventa più facile.", "Avec le temps, cela devient plus facile.", "passare", "passato", "passando"),
      trou("A furia ___ leggere, le parole restano.", "À force de lire, les mots restent.", "di", "a", "da"),
      ordre("Nel rileggere scopro sempre qualcosa.", "En relisant, je découvre toujours quelque chose."),
      ecoute("Per farla breve, a furia di provare ci sono riuscito.", "Pour faire court, à force d'essayer, j'y suis arrivé.", "À vrai dire, sans essayer, j'ai abandonné.", "Pour changer, j'ai réussi du premier coup."),
    ],
  },
  {
    id: "c1-03", niveau: "C1", titreIt: "Qualora fosse necessario", titre: "Les connecteurs soutenus", objectif: "Comprendre et écrire dans un registre élevé.",
    dialogue: dial([
      "Direttrice|Qualora ci fossero ritardi, ci avvisi subito.|Au cas où il y aurait des retards, prévenez-nous tout de suite.",
      "Mario|Certamente. Fermo restando il budget, possiamo anticipare la consegna.|Certainement. Le budget restant inchangé, nous pouvons avancer la livraison.",
      "Direttrice|Nella misura in cui la qualità non ne risente, va bene.|Dans la mesure où la qualité n'en souffre pas, c'est d'accord.",
      "Mario|Laddove servano più risorse, lo segnalerò.|Là où il faudrait plus de ressources, je le signalerai.",
      "Direttrice|Bene. Ciò detto, il contratto resta valido a prescindere.|Bien. Cela dit, le contrat reste valable dans tous les cas.",
      "Mario|D'accordo. Vi terrò aggiornati, onde evitare malintesi.|D'accord. Je vous tiendrai informés, afin d'éviter les malentendus.",
    ]),
    vocabulaire: voc(["qualora|au cas où", "laddove|là où, dans le cas où", "fermo restando|restant entendu que", "nella misura in cui|dans la mesure où", "onde evitare|afin d'éviter", "ciò detto|cela dit", "a prescindere|dans tous les cas", "in quanto|en tant que, parce que", "ovvero|c'est-à-dire, ou bien", "nonché|ainsi que", "pur di|pourvu de, quitte à", "in merito a|au sujet de", "risentire di|se ressentir de", "tenere aggiornato|tenir informé"]),
    grammaire: {
      titre: "Les mots du registre élevé",
      lignes: [
        "« qualora » + subjonctif = « nel caso in cui » : « Qualora avesse domande, mi scriva ».",
        "« laddove » = là où, ou alors que : « Laddove sia possibile ».",
        "« nonché » = ainsi que : « il direttore nonché i colleghi ». « ovvero » = c'est-à-dire.",
        "« in quanto » = en tant que (« in quanto responsabile ») ou parce que (« in quanto non era presente »).",
        "« onde » + infinitif ou subjonctif = afin de : « onde evitare problemi ».",
        "« pur di » + infinitif = prêt à tout pour : « Farebbe qualsiasi cosa pur di vincere ».",
      ],
      tableau: tab(["Qualora servisse, chiamatemi.|Si besoin était, appelez-moi.", "in quanto responsabile|en tant que responsable", "il prezzo nonché i tempi|le prix ainsi que les délais", "onde evitare errori|afin d'éviter des erreurs", "Ciò detto, proseguiamo.|Cela dit, poursuivons.", "Pur di partire, pagherei il doppio.|Pour partir, je paierais le double."]),
    },
    exercices: [
      trou("___ ci fossero ritardi, ci avvisi.", "Au cas où il y aurait des retards, prévenez-nous.", "Qualora", "Nonché", "Ovvero"),
      trou("___ evitare malintesi, vi scrivo.", "Afin d'éviter les malentendus, je vous écris.", "Onde", "Laddove", "Pur"),
      trou("Parlo in ___ responsabile del progetto.", "Je parle en tant que responsable du projet.", "quanto", "misura", "merito"),
      ch("« Il direttore nonché i colleghi » veut dire…", "le directeur ainsi que les collègues", "le directeur mais pas les collègues", "le directeur ou les collègues"),
      ordre("Ciò detto, il contratto resta valido.", "Cela dit, le contrat reste valable."),
      ecoute("Farebbe qualsiasi cosa pur di finire in tempo.", "Il ferait n'importe quoi pour finir à temps.", "Il ne fait rien et il finit toujours en retard.", "Il a tout fini bien avant la date prévue."),
    ],
  },
  {
    id: "c1-04", niveau: "C1", titreIt: "La bellezza, la libertà", titre: "Former les mots : noms abstraits et familles", objectif: "Deviner le sens d'un mot nouveau grâce à sa construction.",
    dialogue: dial([
      "Amico|Che cosa ti piace dell'italiano?|Qu'est-ce qui te plaît dans l'italien ?",
      "Mario|La bellezza dei suoni e la ricchezza delle parole.|La beauté des sons et la richesse des mots.",
      "Amico|E la difficoltà più grande?|Et la plus grande difficulté ?",
      "Mario|La pronuncia. Ma il miglioramento è costante.|La prononciation. Mais l'amélioration est constante.",
      "Amico|Ci vuole pazienza per l'apprendimento di una lingua.|Il faut de la patience pour l'apprentissage d'une langue.",
      "Mario|Sì, ma che felicità quando capisco una canzone intera!|Oui, mais quel bonheur quand je comprends une chanson entière !",
    ]),
    vocabulaire: voc(["la bellezza|la beauté", "la ricchezza|la richesse", "la tristezza|la tristesse", "la libertà|la liberté", "la felicità|le bonheur", "la difficoltà|la difficulté", "il miglioramento|l'amélioration", "l'apprendimento|l'apprentissage", "il cambiamento|le changement", "la conoscenza|la connaissance", "la pazienza|la patience", "la gentilezza|la gentillesse", "l'amicizia|l'amitié", "la pronuncia|la prononciation"]),
    grammaire: {
      titre: "Les suffixes qui fabriquent les noms",
      lignes: [
        "« -ezza » (qualité, à partir d'un adjectif) : bello → bellezza ; triste → tristezza ; gentile → gentilezza. Toujours féminin.",
        "« -ità » ou « -tà » : libero → libertà ; felice → felicità ; possibile → possibilità. Féminin et INVARIABLE au pluriel : « le difficoltà », « le città ».",
        "« -mento » (action, à partir d'un verbe) : cambiare → cambiamento ; pagare → pagamento. Masculin.",
        "« -zione » (français -tion) : informare → informazione ; nazione ; stazione. Féminin.",
        "« -enza » et « -anza » (français -ence, -ance) : pazienza, conoscenza, speranza, importanza.",
        "Les préfixes : « in- » ou « s- » pour le contraire (utile → inutile ; fortunato → sfortunato ; contento → scontento), « ri- » pour refaire (leggere → rileggere).",
      ],
      tableau: tab(["bello → la bellezza|beau → la beauté", "libero → la libertà|libre → la liberté", "cambiare → il cambiamento|changer → le changement", "informare → l'informazione|informer → l'information", "sperare → la speranza|espérer → l'espoir", "fortunato → sfortunato|chanceux → malchanceux"]),
    },
    exercices: [
      ch("Le nom formé sur « gentile » est…", "la gentilezza", "la gentilità", "il gentilmento"),
      ch("Le pluriel de « la difficoltà » est…", "le difficoltà", "le difficoltè", "le difficolti"),
      trou("Il contrario di « fortunato » è « ___ ».", "Le contraire de « chanceux » est « malchanceux ».", "sfortunato", "infortunato", "disfortunato"),
      trou("Che ___ quando capisco una canzone!", "Quel bonheur quand je comprends une chanson !", "felicità", "felicezza", "felicimento"),
      ordre("Ci vuole pazienza per imparare una lingua.", "Il faut de la patience pour apprendre une langue."),
      ecoute("La conoscenza di una lingua porta libertà e amicizia.", "La connaissance d'une langue apporte liberté et amitié.", "L'apprentissage d'une langue demande de la richesse.", "La difficulté d'une langue enlève tout plaisir."),
    ],
  },
  {
    id: "c1-05", niveau: "C1", titreIt: "Il sottoscritto dichiara…", titre: "La langue de l'administration", objectif: "Comprendre un courrier officiel, un formulaire, un contrat.",
    dialogue: dial([
      "Moglie|Che cosa dice la lettera del comune?|Que dit la lettre de la mairie ?",
      "Mario|« Si comunica che la richiesta è stata accolta. »|« Nous vous informons que la demande a été acceptée. »",
      "Moglie|E poi?|Et ensuite ?",
      "Mario|« Si prega di presentarsi entro e non oltre il trenta giugno. »|« Vous êtes prié de vous présenter au plus tard le trente juin. »",
      "Moglie|Devi portare qualcosa?|Tu dois apporter quelque chose ?",
      "Mario|« Il sottoscritto dovrà allegare copia del documento. » Cioè una fotocopia.|« Le soussigné devra joindre une copie de la pièce. » C'est-à-dire une photocopie.",
    ]),
    vocabulaire: voc(["il sottoscritto|le soussigné", "si comunica che|nous vous informons que", "si prega di|vous êtes prié de", "entro e non oltre|au plus tard", "allegare|joindre", "in data odierna|à la date d'aujourd'hui", "ai sensi di|conformément à", "la richiesta|la demande", "accogliere|accepter, accueillir", "respingere|rejeter", "la pratica|le dossier", "la scadenza|l'échéance", "a decorrere da|à compter de", "in calce|au bas de la page"]),
    grammaire: {
      titre: "Le « burocratese »",
      lignes: [
        "Les courriers officiels évitent « je » et « vous » : ils emploient « si » (« si comunica », « si prega di ») et la troisième personne (« il sottoscritto », « l'interessato »).",
        "Le futur vaut un ordre : « Il richiedente dovrà presentare… » = le demandeur doit présenter.",
        "Formules figées : « in data odierna » (aujourd'hui), « ai sensi della legge » (conformément à la loi), « entro e non oltre » (au plus tard), « a decorrere dal » (à compter du).",
        "Le participe présent sert de nom : « il richiedente » (le demandeur), « il dichiarante », « il residente ».",
        "Pour comprendre, traduis mentalement en italien courant : « Si prega di allegare » = « Per favore, aggiungete ».",
      ],
      tableau: tab(["Si prega di firmare in calce.|Prière de signer au bas de la page.", "Si comunica che l'ufficio è chiuso.|Nous vous informons que le bureau est fermé.", "entro e non oltre il 30 giugno|au plus tard le 30 juin", "ai sensi della legge|conformément à la loi", "La richiesta è stata respinta.|La demande a été rejetée.", "a decorrere dal primo gennaio|à compter du premier janvier"]),
    },
    exercices: [
      ch("« Il sottoscritto » désigne…", "la personne qui signe le document", "le fonctionnaire", "le témoin"),
      trou("Si ___ di presentarsi allo sportello.", "Vous êtes prié de vous présenter au guichet.", "prega", "prego", "preghi"),
      trou("Entro e non ___ il trenta giugno.", "Au plus tard le trente juin.", "oltre", "prima", "dopo"),
      trou("La richiesta è stata ___.", "La demande a été acceptée.", "accolta", "allegata", "respinta"),
      ordre("Si prega di allegare copia del documento.", "Prière de joindre une copie de la pièce."),
      ecoute("Si comunica che la pratica è stata respinta.", "Nous vous informons que le dossier a été rejeté.", "Nous vous informons que le dossier a été accepté.", "Vous êtes prié de joindre le dossier complet."),
    ],
  },
  {
    id: "c1-06", niveau: "C1", titreIt: "Tre modi di dirlo", titre: "Les registres : soutenu, courant, familier", objectif: "Dire la même chose à un ami, à un collègue, dans une lettre.",
    dialogue: dial([
      "Mario|A un amico dico: « Dai, dammi una mano! »|À un ami, je dis : « Allez, donne-moi un coup de main ! »",
      "Collega|E a un collega?|Et à un collègue ?",
      "Mario|« Mi potresti aiutare, per favore? »|« Tu pourrais m'aider, s'il te plaît ? »",
      "Collega|E in una lettera formale?|Et dans une lettre formelle ?",
      "Mario|« Le sarei grato se volesse fornirmi il Suo aiuto. »|« Je vous serais reconnaissant de bien vouloir m'apporter votre aide. »",
      "Collega|Bravo. Sbagliare registro è peggio che sbagliare un verbo.|Bravo. Se tromper de registre est pire que se tromper de verbe.",
    ]),
    vocabulaire: voc(["dare una mano|donner un coup de main", "aiutare|aider", "fornire aiuto|apporter son aide", "essere grato|être reconnaissant", "recarsi|se rendre (soutenu)", "andare|aller", "il lavoro|le travail", "l'impiego|l'emploi (soutenu)", "arrabbiarsi|se fâcher", "adirarsi|se mettre en colère (soutenu)", "i soldi|l'argent (courant)", "il denaro|l'argent (soutenu)", "la grana|le fric (familier)", "il registro|le registre"]),
    grammaire: {
      titre: "Choisir son registre",
      lignes: [
        "FAMILIER (amis, famille) : « tu », impératif direct, mots courts : « Dammi una mano », « Che casino », « Non ce la faccio ».",
        "COURANT (collègues, commerçants) : conditionnel de politesse, « per favore » : « Mi potresti aiutare? », « Potrebbe ripetere? ».",
        "SOUTENU (lettres, administration) : « Lei » avec majuscule, subjonctif imparfait après « sarei grato se », mots rares : « recarsi », « fornire », « desiderare ».",
        "Des couples à connaître : soldi / denaro ; lavoro / impiego ; andare / recarsi ; dare / fornire ; chiedere / richiedere ; cominciare / avviare.",
        "« Le sarei grato se » + subjonctif imparfait : « Le sarei grato se potesse rispondermi ».",
      ],
      tableau: tab(["Dammi una mano!|Donne-moi un coup de main !", "Mi potresti aiutare?|Tu pourrais m'aider ?", "Le sarei grato se potesse aiutarmi.|Je vous serais reconnaissant de m'aider.", "Vado in ufficio.|Je vais au bureau.", "Mi reco in ufficio.|Je me rends au bureau.", "Non ho soldi. / Non dispongo di denaro.|Je n'ai pas d'argent. / Je ne dispose pas d'argent."]),
    },
    exercices: [
      ch("À un ami, on dit plutôt…", "Dai, dammi una mano!", "Le sarei grato se volesse aiutarmi.", "Si prega di fornire aiuto."),
      ch("« Recarsi » est le mot soutenu pour…", "andare", "ricordare", "restare"),
      trou("Le sarei grato se ___ rispondermi.", "Je vous serais reconnaissant de bien vouloir me répondre.", "potesse", "può", "potrà"),
      trou("Mi ___ aiutare, per favore?", "Tu pourrais m'aider, s'il te plaît ?", "potresti", "potessi", "puoi di"),
      ordre("Mi potresti dare una mano?", "Tu pourrais me donner un coup de main ?"),
      ecoute("Le sarei grato se volesse inviarmi il documento.", "Je vous serais reconnaissant de bien vouloir m'envoyer le document.", "Envoie-moi le document tout de suite !", "Je vous ai déjà envoyé le document hier."),
    ],
  },
  {
    id: "c1-07", niveau: "C1", titreIt: "Non c'entra niente", titre: "Les verbes à particules, niveau avancé", objectif: "Comprendre « entrarci », « starci », « cascarci », « sentirsela ».",
    dialogue: dial([
      "Amico|Andiamo al mare domenica. Ci stai?|On va à la mer dimanche. Tu en es ?",
      "Mario|Ci sto! Ma che c'entra tuo cugino?|J'en suis ! Mais qu'est-ce que ton cousin vient faire là-dedans ?",
      "Amico|Non c'entra niente, viene solo con noi.|Il n'a rien à voir, il vient juste avec nous.",
      "Mario|L'altra volta mi ha fatto uno scherzo e ci sono cascato.|L'autre fois, il m'a fait une blague et je suis tombé dans le panneau.",
      "Amico|Te la senti di guidare tu?|Tu te sens de conduire, toi ?",
      "Mario|Sì, ce la metto tutta. Ma se piove, l'abbiamo fatta grossa.|Oui, je fais de mon mieux. Mais s'il pleut, on aura fait une belle bêtise.",
    ]),
    vocabulaire: voc(["starci|être d'accord, en être", "entrarci|avoir un rapport", "cascarci|tomber dans le panneau", "sentirsela|se sentir de, avoir le courage", "mettercela tutta|faire de son mieux", "farla grossa|faire une grosse bêtise", "passarla liscia|s'en tirer sans dommage", "farla finita|en finir", "vedersela brutta|passer un mauvais quart d'heure", "spuntarla|l'emporter, y arriver", "darsela a gambe|prendre ses jambes à son cou", "legarsela al dito|garder rancune", "lo scherzo|la blague, la farce", "guidare|conduire"]),
    grammaire: {
      titre: "Des verbes qu'on ne devine pas",
      lignes: [
        "« entrarci » : « Che c'entra? » (quel rapport ?) ; « Io non c'entro » (je n'y suis pour rien).",
        "« starci » : « Ci sto » (je suis d'accord, j'en suis) ; mais aussi tenir dans un espace : « Non ci sta in valigia ».",
        "« cascarci » : croire à une blague ou à un piège : « Ci sono cascato ».",
        "Le « la » fixe ne désigne rien de précis : « farla grossa », « passarla liscia », « spuntarla », « smetterla », « finirla ».",
        "Au passé, le participe s'accorde avec ce « la » : « L'ha fatta grossa », « L'ho passata liscia », « Ce l'ho messa tutta ».",
        "« sentirsela di » + infinitif : « Non me la sento di uscire » (je n'ai pas le courage de sortir).",
      ],
      tableau: tab(["Che c'entra?|Quel rapport ?", "Io non c'entro.|Je n'y suis pour rien.", "Ci stai? — Ci sto!|Tu en es ? — J'en suis !", "Ci sono cascato.|Je suis tombé dans le panneau.", "Non me la sento.|Je ne m'en sens pas le courage.", "L'hai passata liscia.|Tu t'en es tiré sans dommage."]),
    },
    exercices: [
      ch("« Che c'entra? » veut dire…", "Quel rapport ?", "Qui est entré ?", "Combien ça coûte ?"),
      trou("Andiamo al mare. Ci ___?", "On va à la mer. Tu en es ?", "stai", "sei", "vai"),
      trou("Mi ha fatto uno scherzo e ci sono ___.", "Il m'a fait une blague et je suis tombé dans le panneau.", "cascato", "entrato", "stato"),
      trou("Non me la ___ di guidare stasera.", "Je ne me sens pas de conduire ce soir.", "sento", "metto", "faccio"),
      ordre("Ce l'ho messa tutta.", "J'ai fait de mon mieux."),
      ecoute("Io non c'entro niente, eppure me la sono vista brutta.", "Je n'y suis pour rien, et pourtant j'ai passé un mauvais quart d'heure.", "J'y suis pour quelque chose, mais je m'en suis bien tiré.", "Je suis d'accord et je fais de mon mieux."),
    ],
  },
  {
    id: "c1-08", niveau: "C1", titreIt: "Prendere una decisione", titre: "Les mots qui vont ensemble", objectif: "Choisir le bon verbe avec le bon nom, comme un Italien.",
    dialogue: dial([
      "Direttrice|Dobbiamo prendere una decisione entro oggi.|Nous devons prendre une décision d'ici ce soir.",
      "Mario|Posso fare una domanda? Corriamo un rischio se aspettiamo?|Puis-je poser une question ? Courons-nous un risque si nous attendons ?",
      "Direttrice|Sì. Bisogna tenere conto dei tempi.|Oui. Il faut tenir compte des délais.",
      "Mario|Allora fisso un appuntamento con il cliente.|Alors je fixe un rendez-vous avec le client.",
      "Direttrice|Bene. E presti attenzione ai dettagli del contratto.|Bien. Et prêtez attention aux détails du contrat.",
      "Mario|Certo. Ho già dato un'occhiata: ha fatto progressi.|Bien sûr. J'y ai déjà jeté un œil : il a progressé.",
    ]),
    vocabulaire: voc(["prendere una decisione|prendre une décision", "fare una domanda|poser une question", "correre un rischio|courir un risque", "tenere conto di|tenir compte de", "fissare un appuntamento|fixer un rendez-vous", "prestare attenzione|prêter attention", "dare un'occhiata|jeter un œil", "fare progressi|faire des progrès", "dare un esame|passer un examen", "fare colazione|prendre le petit-déjeuner", "fare la spesa|faire les courses", "fare il biglietto|prendre son billet", "dare del tu|tutoyer", "avere a che fare con|avoir affaire à"]),
    grammaire: {
      titre: "Les collocations",
      lignes: [
        "Un mot en appelle un autre, et ce n'est pas toujours le même qu'en français. On « fait » une question (« fare una domanda »), on « donne » un examen (« dare un esame »).",
        "Avec « fare » : fare colazione, fare la spesa, fare il biglietto, fare una passeggiata, fare la fila (faire la queue), fare tardi (se mettre en retard).",
        "Avec « dare » : dare un esame, dare del tu / del Lei, dare retta (écouter un conseil), dare fastidio (déranger), dare un'occhiata.",
        "Avec « prendere » : prendere una decisione, prendere freddo, prendere in giro, prendere un caffè.",
        "PIÈGE : « superare un esame » = le réussir ; « dare un esame » = le passer ; « passare l'esame » = être reçu.",
        "Apprends les mots par groupes, jamais seuls.",
      ],
      tableau: tab(["Faccio una domanda.|Je pose une question.", "Do un esame domani.|Je passe un examen demain.", "Ho superato l'esame.|J'ai réussi l'examen.", "Facciamo la fila.|Nous faisons la queue.", "Possiamo darci del tu?|Pouvons-nous nous tutoyer ?", "Non dargli retta.|Ne l'écoute pas."]),
    },
    exercices: [
      trou("Posso ___ una domanda?", "Puis-je poser une question ?", "fare", "porre a", "mettere"),
      trou("Domani ___ un esame di italiano.", "Demain, je passe un examen d'italien.", "do", "passo a", "prendo"),
      trou("Bisogna ___ conto dei tempi.", "Il faut tenir compte des délais.", "tenere", "prendere", "fare"),
      trou("Possiamo darci ___ tu?", "Pouvons-nous nous tutoyer ?", "del", "il", "di"),
      ordre("Ho già dato un'occhiata al contratto.", "J'ai déjà jeté un œil au contrat."),
      ecoute("Ho dato l'esame ieri e spero di averlo superato.", "J'ai passé l'examen hier et j'espère l'avoir réussi.", "J'ai réussi l'examen hier et je le repasse demain.", "Je passe l'examen demain et j'ai peur de le rater."),
    ],
  },
  {
    id: "c1-09", niveau: "C1", titreIt: "Altro che!", titre: "L'ironie et les sous-entendus", objectif: "Comprendre ce qu'un Italien veut dire quand il dit le contraire.",
    dialogue: dial([
      "Amico|Ti è piaciuto il film?|Le film t'a plu ?",
      "Mario|Non è che fosse brutto… ma mi sono addormentato.|Ce n'est pas qu'il était mauvais… mais je me suis endormi.",
      "Amico|E il ristorante dopo? Era caro?|Et le restaurant après ? C'était cher ?",
      "Mario|Altro che! Cinquanta euro a testa.|Et comment ! Cinquante euros par personne.",
      "Amico|Almeno avete mangiato bene?|Au moins, vous avez bien mangé ?",
      "Mario|Figuriamoci! Ci mancava solo la pioggia, ed è arrivata.|Tu parles ! Il ne manquait plus que la pluie, et elle est arrivée.",
    ]),
    vocabulaire: voc(["altro che|et comment, bien plus que ça", "figuriamoci|tu parles, penses-tu", "ci mancava solo questo|il ne manquait plus que ça", "non è che|ce n'est pas que", "non è male|ce n'est pas mal", "niente male|pas mal du tout", "bella roba|la belle affaire (ironique)", "bravo, complimenti|bravo, félicitations (ironique)", "si fa per dire|façon de parler", "per modo di dire|pour ainsi dire", "come no|bien sûr (ou ironique : mais oui…)", "ma va'|allons donc", "a testa|par personne", "addormentarsi|s'endormir"]),
    grammaire: {
      titre: "Dire moins, dire le contraire",
      lignes: [
        "LA LITOTE : l'italien aime dire moins pour dire plus : « Non è male » (c'est bien), « Niente male! » (très bien), « Non è stupido » (il est malin).",
        "« Non è che » + subjonctif adoucit une critique : « Non è che mi piaccia molto » (ça ne me plaît pas trop).",
        "« Altro che! » confirme avec force : « Sei stanco? — Altro che! ». Devant un nom, il corrige : « Altro che vacanza, ho lavorato! ».",
        "« Figuriamoci! » et « Figurati! » : « penses-tu ! », ou « de rien » après un merci. Le ton décide.",
        "L'IRONIE par l'éloge : « Bravo! », « Complimenti! », « Bella roba! », « Come no! » dits d'un ton plat veulent dire le contraire.",
        "« si fa per dire » retire le sérieux de ce qu'on vient de dire.",
      ],
      tableau: tab(["Non è male.|C'est plutôt bien.", "Niente male!|Pas mal du tout !", "Sei contento? — Altro che!|Tu es content ? — Et comment !", "Altro che riposo!|Tu parles d'un repos !", "Ci mancava solo questo!|Il ne manquait plus que ça !", "Ma va'!|Allons donc !"]),
    },
    exercices: [
      ch("« Era caro? — Altro che! » : c'était…", "très cher", "pas cher", "gratuit"),
      ch("« Niente male! » veut dire…", "C'est très bien.", "Ce n'est rien.", "C'est mauvais."),
      trou("Non è che ___ brutto, ma mi sono addormentato.", "Ce n'est pas qu'il était mauvais, mais je me suis endormi.", "fosse", "era", "sarà"),
      trou("Ci ___ solo la pioggia!", "Il ne manquait plus que la pluie !", "mancava", "mancavo", "mancavano di"),
      ordre("Cinquanta euro a testa.", "Cinquante euros par personne."),
      ecoute("Altro che vacanza, ho lavorato tutti i giorni!", "Tu parles de vacances, j'ai travaillé tous les jours !", "Quelles belles vacances, je n'ai pas travaillé !", "Pas mal ces vacances, j'ai un peu travaillé."),
    ],
  },
  {
    id: "c1-10", niveau: "C1", titreIt: "Egli disse, ella rispose", titre: "L'italien des livres", objectif: "Lire un roman : pronoms littéraires, passé simple, mots anciens.",
    dialogue: dial([
      "Mario|Sto leggendo un romanzo dell'Ottocento.|Je lis un roman du dix-neuvième siècle.",
      "Amica|È difficile?|C'est difficile ?",
      "Mario|Un po'. « Egli la guardò e non disse nulla. »|Un peu. « Il la regarda et ne dit rien. »",
      "Amica|« Egli » è « lui », e « nulla » è « niente ».|« Egli », c'est « lui », et « nulla », c'est « niente ».",
      "Mario|Poi: « Ella, che pure lo amava, tacque. »|Ensuite : « Elle, qui pourtant l'aimait, se tut. »",
      "Amica|« Tacque » viene da « tacere ». Vedi che capisci tutto?|« Tacque » vient de « tacere ». Tu vois que tu comprends tout ?",
    ]),
    vocabulaire: voc(["egli|il (littéraire)", "ella|elle (littéraire)", "essi|ils (littéraire)", "costui|celui-ci (péjoratif ou littéraire)", "colui che|celui qui", "nulla|rien", "ove|où (littéraire)", "poiché|puisque, car", "tacere|se taire", "tacque|il se tut", "giunse|il arriva (de « giungere »)", "pure|pourtant, aussi", "il romanzo|le roman", "l'Ottocento|le dix-neuvième siècle"]),
    grammaire: {
      titre: "Ce qui change dans les livres",
      lignes: [
        "Les pronoms sujets : « egli » (lui), « ella » (lei), « essi », « esse » (loro) ; pour les choses, « esso », « essa ». À l'oral, on ne les dit plus.",
        "Le passato remoto est le temps du récit : « guardò », « disse », « tacque », « giunse », « rimase ».",
        "Des mots de livre : « nulla » (niente), « ove » (dove), « poiché » (perché), « giungere » (arriver), « recarsi » (andare), « dimorare » (abitare).",
        "« colui che », « colei che », « coloro che » = celui qui, celle qui, ceux qui.",
        "Le premier vers de Dante, que tout Italien connaît : « Nel mezzo del cammin di nostra vita » (au milieu du chemin de notre vie).",
        "Les formes tronquées : « cammin » pour « cammino », « amor » pour « amore », « cuor » pour « cuore ».",
      ],
      tableau: tab(["Egli non rispose.|Il ne répondit pas.", "Ella sorrise.|Elle sourit.", "Non disse nulla.|Il ne dit rien.", "Giunsero a sera.|Ils arrivèrent le soir.", "coloro che partirono|ceux qui partirent", "Nel mezzo del cammin di nostra vita.|Au milieu du chemin de notre vie."]),
    },
    exercices: [
      ch("Dans un roman, « egli » veut dire…", "lui", "loro", "questo"),
      ch("« Non disse nulla » veut dire…", "Il ne dit rien.", "Il dit tout.", "Il ne dit pas non."),
      trou("Ella ___ e non rispose.", "Elle se tut et ne répondit pas.", "tacque", "tacere", "taceva di"),
      trou("___ che partirono non tornarono più.", "Ceux qui partirent ne revinrent plus.", "Coloro", "Costui", "Egli"),
      ordre("Egli la guardò e sorrise.", "Il la regarda et sourit."),
      ecoute("Giunsero al paese a sera, e nessuno li riconobbe.", "Ils arrivèrent au village le soir, et personne ne les reconnut.", "Ils quittèrent le village le matin, et tous pleurèrent.", "Il arriva au village à midi, et tous le reconnurent."),
    ],
  },
  {
    id: "c1-11", niveau: "C1", titreIt: "Partirono con una valigia", titre: "Raconter l'histoire : l'émigration italienne", objectif: "Comprendre un récit historique et en parler.",
    dialogue: dial([
      "Figlia|Papà, perché la nostra famiglia è venuta in Francia?|Papa, pourquoi notre famille est-elle venue en France ?",
      "Mario|Tra l'Ottocento e il Novecento, milioni di italiani emigrarono.|Entre le dix-neuvième et le vingtième siècle, des millions d'Italiens émigrèrent.",
      "Figlia|Perché partivano?|Pourquoi partaient-ils ?",
      "Mario|Al Sud c'era poco lavoro e molta povertà.|Dans le Sud, il y avait peu de travail et beaucoup de pauvreté.",
      "Figlia|E che cosa facevano qui?|Et que faisaient-ils ici ?",
      "Mario|Lavoravano nelle miniere, nei cantieri, nei campi. Partirono con una valigia e tanta speranza.|Ils travaillaient dans les mines, sur les chantiers, dans les champs. Ils partirent avec une valise et beaucoup d'espoir.",
    ]),
    vocabulaire: voc(["emigrare|émigrer", "l'emigrazione|l'émigration", "l'emigrato|l'émigré", "la povertà|la pauvreté", "la miniera|la mine", "il cantiere|le chantier", "il campo|le champ", "la speranza|l'espoir", "il dopoguerra|l'après-guerre", "l'Unità d'Italia|l'Unité italienne", "il Regno|le Royaume", "la Repubblica|la République", "il secolo scorso|le siècle dernier", "le rimesse|l'argent envoyé au pays"]),
    grammaire: {
      titre: "Parler d'histoire",
      lignes: [
        "Les siècles se disent avec le nombre des centaines : « il Duecento » (XIIIe), « il Cinquecento » (XVIe), « l'Ottocento » (XIXe), « il Novecento » (XXe). Avec majuscule.",
        "Les années se lisent en entier : 1861 = « milleottocentosessantuno ». Avec l'article : « nel 1861 ».",
        "Dates à connaître : 1861, l'Unité d'Italie ; 1946, la République ; 1957, le traité de Rome.",
        "Le récit historique mêle passato remoto (les événements) et imparfait (la situation) : « C'era poco lavoro, perciò partirono ».",
        "« tra » … « e » … situe une période : « tra il 1876 e il 1915 ».",
        "Le présent historique est fréquent : « Nel 1861 nasce il Regno d'Italia ».",
      ],
      tableau: tab(["nell'Ottocento|au dix-neuvième siècle", "nel Novecento|au vingtième siècle", "Nel 1861 nasce l'Italia unita.|En 1861 naît l'Italie unie.", "Milioni di italiani emigrarono.|Des millions d'Italiens émigrèrent.", "nel dopoguerra|dans l'après-guerre", "tra le due guerre|entre les deux guerres"]),
    },
    exercices: [
      ch("« Il Novecento » est…", "le vingtième siècle", "le neuvième siècle", "l'an neuf cent"),
      trou("Milioni di italiani ___ tra l'Ottocento e il Novecento.", "Des millions d'Italiens émigrèrent entre le XIXe et le XXe siècle.", "emigrarono", "emigrò", "emigrava"),
      trou("Al Sud c'era molta ___.", "Dans le Sud, il y avait beaucoup de pauvreté.", "povertà", "speranza", "miniera"),
      trou("Lavoravano nei ___ e nelle miniere.", "Ils travaillaient sur les chantiers et dans les mines.", "cantieri", "campo", "secoli"),
      ordre("Partirono con una valigia e tanta speranza.", "Ils partirent avec une valise et beaucoup d'espoir."),
      ecoute("Nel dopoguerra molti emigrati tornarono al loro paese.", "Dans l'après-guerre, beaucoup d'émigrés retournèrent dans leur village.", "Avant la guerre, peu d'émigrés quittèrent leur village.", "Au siècle dernier, personne ne revint au village."),
    ],
  },
  {
    id: "c1-12", niveau: "C1", titreIt: "Mo vengo!", titre: "L'italien du Sud", objectif: "Reconnaître quelques tournures régionales entendues en famille.",
    dialogue: dial([
      "Zio|Mario, vieni a tavola!|Mario, viens à table !",
      "Mario|Mo vengo, zio!|J'arrive tout de suite, tonton !",
      "Zio|Tieni fame? Ci sta la pasta al forno.|Tu as faim ? Il y a des pâtes au four.",
      "Mario|Sì! Ma dove sta la nonna?|Oui ! Mais où est mamie ?",
      "Zio|Sta scendendo. Lo sai che ieri ti chiamai tre volte?|Elle descend. Tu sais qu'hier je t'ai appelé trois fois ?",
      "Mario|Scusami. Al Sud usate ancora il passato remoto per ieri!|Excuse-moi. Dans le Sud, vous employez encore le passé simple pour hier !",
    ]),
    vocabulaire: voc(["mo|maintenant (Sud)", "adesso|maintenant (standard)", "tenere fame|avoir faim (Sud)", "avere fame|avoir faim (standard)", "ci sta|il y a (Sud)", "c'è|il y a (standard)", "dove sta?|où est-il ? (Sud)", "dov'è?|où est-il ? (standard)", "ti chiamai|je t'ai appelé (Sud, pour hier)", "ti ho chiamato|je t'ai appelé (standard)", "il dialetto|le dialecte", "l'italiano regionale|l'italien régional", "la pasta al forno|les pâtes au four", "a tavola|à table"]),
    grammaire: {
      titre: "Ce que tu entendras dans le Sud",
      lignes: [
        "L'italien parlé change selon la région. Ce ne sont pas des fautes : c'est l'italien régional. Reconnais-le, mais écris l'italien standard.",
        "« stare » remplace souvent « essere » pour dire où l'on est : « Dove stai? », « Sto a casa ».",
        "« tenere » remplace « avere » : « Tengo fame », « Tengo due figli ».",
        "Le passato remoto s'emploie même pour un passé tout proche : « Stamattina andai al mercato ».",
        "« mo » = adesso ; « ci sta » = c'è.",
        "Le dialecte (napolitain, sicilien…) est une autre langue, avec sa grammaire. Demande à tes proches de te l'apprendre : cette appli ne l'enseigne pas, et la voix de l'appli le prononce comme de l'italien.",
      ],
      tableau: tab(["Dove stai? (Sud)|Où es-tu ?", "Dove sei? (standard)|Où es-tu ?", "Tengo sonno. (Sud)|J'ai sommeil.", "Ho sonno. (standard)|J'ai sommeil.", "Mo vengo. (Sud)|J'arrive.", "Vengo subito. (standard)|J'arrive tout de suite."]),
    },
    exercices: [
      ch("Dans le Sud, « mo » veut dire…", "maintenant", "mais", "moi"),
      ch("« Tengo fame » se dit en italien standard…", "Ho fame.", "Sono fame.", "Faccio fame."),
      ch("« Dove sta la nonna? » se dit en italien standard…", "Dov'è la nonna?", "Dove ha la nonna?", "Dove fa la nonna?"),
      trou("In italiano standard: ieri ti ___ chiamato tre volte.", "En italien standard : hier, je t'ai appelé trois fois.", "ho", "sono", "sto"),
      ordre("Vieni a tavola, la pasta è pronta!", "Viens à table, les pâtes sont prêtes !"),
      ecoute("Al Sud si usa ancora il passato remoto per parlare di ieri.", "Dans le Sud, on emploie encore le passé simple pour parler d'hier.", "Dans le Nord, on emploie toujours le passé simple.", "Dans le Sud, on ne parle jamais du passé."),
    ],
  },
  {
    id: "c1-13", niveau: "C1", titreIt: "Lo Stato e i cittadini", titre: "Les institutions et la vie publique", objectif: "Comprendre les mots de la politique et de la société, sans prendre parti.",
    dialogue: dial([
      "Figlia|Papà, chi comanda in Italia?|Papa, qui commande en Italie ?",
      "Mario|L'Italia è una repubblica. Il Parlamento fa le leggi.|L'Italie est une république. Le Parlement fait les lois.",
      "Figlia|E il Presidente?|Et le Président ?",
      "Mario|Il Presidente della Repubblica rappresenta il Paese. Il governo lo guida il Presidente del Consiglio.|Le Président de la République représente le pays. Le gouvernement est dirigé par le Président du Conseil.",
      "Figlia|E i cittadini che cosa fanno?|Et les citoyens, que font-ils ?",
      "Mario|Votano alle elezioni. È un diritto e anche un dovere.|Ils votent aux élections. C'est un droit et aussi un devoir.",
    ]),
    vocabulaire: voc(["lo Stato|l'État", "il governo|le gouvernement", "il Parlamento|le Parlement", "la Camera dei deputati|la Chambre des députés", "il Senato|le Sénat", "il Presidente del Consiglio|le chef du gouvernement", "la Costituzione|la Constitution", "la legge|la loi", "le elezioni|les élections", "votare|voter", "il cittadino|le citoyen", "il diritto|le droit", "il partito|le parti", "il sindacato|le syndicat"]),
    grammaire: {
      titre: "Les mots de la vie publique",
      lignes: [
        "L'Italie est une république parlementaire depuis 1946. Le chef de l'État est « il Presidente della Repubblica » ; le chef du gouvernement est « il Presidente del Consiglio », que les journaux appellent aussi « il premier ».",
        "Le Parlement a deux chambres : « la Camera dei deputati » et « il Senato ».",
        "Les échelons : « lo Stato », « la regione », « la provincia », « il comune ». Le maire est « il sindaco ».",
        "FAUX AMI : « il diritto » = le droit ; « la destra » = la droite ; « dritto » = tout droit.",
        "Les journaux désignent souvent les institutions par leur palais : « il Quirinale » (la présidence), « Palazzo Chigi » (le gouvernement), « Montecitorio » (la Chambre).",
        "« il Paese » avec majuscule désigne la nation ; « il paese » sans majuscule, le village.",
      ],
      tableau: tab(["Il Parlamento approva la legge.|Le Parlement adopte la loi.", "Si vota domenica.|On vote dimanche.", "il diritto di voto|le droit de vote", "il sindaco del comune|le maire de la commune", "Il governo ha deciso che…|Le gouvernement a décidé que…", "secondo la Costituzione|selon la Constitution"]),
    },
    exercices: [
      ch("En Italie, le chef du gouvernement s'appelle…", "il Presidente del Consiglio", "il Presidente della Repubblica", "il sindaco"),
      trou("Il Parlamento fa le ___.", "Le Parlement fait les lois.", "leggi", "elezioni", "regioni"),
      trou("I cittadini ___ alle elezioni.", "Les citoyens votent aux élections.", "votano", "vogliono", "vincono"),
      ch("« Il diritto » veut dire…", "le droit", "la droite", "le directeur"),
      ordre("È un diritto e anche un dovere.", "C'est un droit et aussi un devoir."),
      ecoute("La legge è stata approvata dalla Camera e dal Senato.", "La loi a été adoptée par la Chambre et par le Sénat.", "La loi a été rejetée par le gouvernement et par le maire.", "Les élections ont été gagnées par le Sénat."),
    ],
  },
  {
    id: "c1-14", niveau: "C1", titreIt: "Il fatturato è cresciuto", titre: "L'économie et l'entreprise", objectif: "Suivre une réunion, lire un article économique.",
    dialogue: dial([
      "Direttrice|Quest'anno il fatturato è cresciuto del dieci per cento.|Cette année, le chiffre d'affaires a augmenté de dix pour cent.",
      "Mario|E i costi?|Et les coûts ?",
      "Direttrice|Sono calati leggermente. Il bilancio è in attivo.|Ils ont légèrement baissé. Le bilan est positif.",
      "Mario|Pensate di assumere nuovi dipendenti?|Vous pensez embaucher de nouveaux salariés ?",
      "Direttrice|Sì, soprattutto sviluppatori. Vogliamo investire nel mercato estero.|Oui, surtout des développeurs. Nous voulons investir sur le marché étranger.",
      "Mario|Ottimo. La concorrenza è forte, ma l'azienda è solida.|Excellent. La concurrence est forte, mais l'entreprise est solide.",
    ]),
    vocabulaire: voc(["l'azienda|l'entreprise", "il fatturato|le chiffre d'affaires", "il bilancio|le bilan, le budget", "l'utile|le bénéfice", "la perdita|la perte", "i costi|les coûts", "il dipendente|le salarié", "il datore di lavoro|l'employeur", "investire|investir", "la concorrenza|la concurrence", "il mercato|le marché", "crescere|croître, augmenter", "calare|baisser", "le tasse|les impôts"]),
    grammaire: {
      titre: "Dire les chiffres et les variations",
      lignes: [
        "La variation se dit avec « di » : « è cresciuto del dieci per cento », « è calato di due punti ».",
        "« crescere », « aumentare », « salire » (hausse) et « calare », « diminuire », « scendere » (baisse) se conjuguent avec « essere » : « I prezzi sono saliti ».",
        "Les pourcentages prennent l'article : « il dieci per cento », « l'otto per cento ».",
        "Les grands nombres : « un milione di euro » (avec « di »), « due milioni », « un miliardo ». Mais « mille euro », « duemila euro » sans « di ».",
        "FAUX AMIS : « l'azienda » ou « la ditta » = l'entreprise ; « la fabbrica » = l'usine ; « la fattoria » = la ferme.",
        "« in attivo » / « in perdita », « in crescita » / « in calo » décrivent une situation.",
      ],
      tableau: tab(["Il fatturato è cresciuto del 10%.|Le chiffre d'affaires a augmenté de 10 %.", "I costi sono calati.|Les coûts ont baissé.", "un milione di euro|un million d'euros", "duemila euro|deux mille euros", "L'azienda è in crescita.|L'entreprise est en croissance.", "Il bilancio è in perdita.|Le bilan est déficitaire."]),
    },
    exercices: [
      trou("Il fatturato è cresciuto ___ dieci per cento.", "Le chiffre d'affaires a augmenté de dix pour cent.", "del", "di il", "al"),
      trou("I costi ___ calati.", "Les coûts ont baissé.", "sono", "hanno", "è"),
      trou("Un milione ___ euro.", "Un million d'euros.", "di", "da", "in"),
      ch("« La fabbrica » est…", "l'usine", "la fabrique de tissus seulement", "la ferme"),
      ordre("La concorrenza è forte, ma l'azienda è solida.", "La concurrence est forte, mais l'entreprise est solide."),
      ecoute("L'azienda vuole assumere dieci dipendenti e investire all'estero.", "L'entreprise veut embaucher dix salariés et investir à l'étranger.", "L'entreprise veut licencier dix salariés et quitter l'étranger.", "L'employeur veut baisser les coûts et payer moins d'impôts."),
    ],
  },
  {
    id: "c1-15", niveau: "C1", titreIt: "Rilasciamo la nuova versione", titre: "L'informatique en italien", objectif: "Parler de son métier de développeur avec des collègues italiens.",
    dialogue: dial([
      "Collega|A che punto siete con lo sviluppo?|Où en êtes-vous du développement ?",
      "Mario|Abbiamo corretto gli errori e aggiornato la banca dati.|Nous avons corrigé les erreurs et mis à jour la base de données.",
      "Collega|Quando rilasciate la nuova versione?|Quand publiez-vous la nouvelle version ?",
      "Mario|Venerdì, dopo i test. Dobbiamo ancora salvare una copia di sicurezza.|Vendredi, après les tests. Nous devons encore enregistrer une copie de sauvegarde.",
      "Collega|E gli utenti dovranno scaricare qualcosa?|Et les utilisateurs devront télécharger quelque chose ?",
      "Mario|No, basta aggiornare la pagina. Vi mando il collegamento.|Non, il suffit de rafraîchir la page. Je vous envoie le lien.",
    ]),
    vocabulaire: voc(["lo sviluppo|le développement", "il codice|le code", "la banca dati|la base de données", "l'utente|l'utilisateur", "la schermata|l'écran (d'une appli)", "il collegamento|le lien", "scaricare|télécharger", "caricare|charger, téléverser", "aggiornare|mettre à jour", "salvare|enregistrer", "rilasciare|publier (une version)", "la copia di sicurezza|la sauvegarde", "l'errore|l'erreur", "la parola d'ordine|le mot de passe"]),
    grammaire: {
      titre: "L'italien de l'informatique",
      lignes: [
        "Beaucoup de mots anglais sont gardés tels quels, au masculin et invariables : « il computer », « il file », « il software », « il server », « il bug », « la mail » (féminin), « il link », « la password » (féminin).",
        "Les verbes sont italianisés : « cliccare », « scaricare » (download), « caricare » (upload), « salvare », « stampare » (imprimer), « digitare » (taper au clavier).",
        "On dit plus souvent « password » que « parola d'ordine », et « link » que « collegamento » ; « backup » que « copia di sicurezza ».",
        "« aggiornare » : mettre à jour un logiciel, rafraîchir une page, mais aussi tenir quelqu'un informé : « Ti aggiorno domani ».",
        "L'arobase se dit « chiocciola » (l'escargot) ; le point « punto » ; le tiret « trattino ».",
        "« A che punto sei? » = où en es-tu ?",
      ],
      tableau: tab(["Scarico il file.|Je télécharge le fichier.", "Salva le modifiche.|Enregistre les modifications.", "Aggiorna la pagina.|Rafraîchis la page.", "Ho dimenticato la password.|J'ai oublié le mot de passe.", "mario chiocciola esempio punto it|mario arobase exemple point it", "A che punto siete?|Où en êtes-vous ?"]),
    },
    exercices: [
      trou("Abbiamo ___ la banca dati.", "Nous avons mis à jour la base de données.", "aggiornato", "scaricato", "digitato"),
      trou("Gli utenti devono ___ il file.", "Les utilisateurs doivent télécharger le fichier.", "scaricare", "stampare", "rilasciare"),
      ch("Dans une adresse électronique, « chiocciola » est…", "l'arobase", "le point", "le tiret"),
      trou("A che ___ siete con lo sviluppo?", "Où en êtes-vous du développement ?", "punto", "tempo", "posto"),
      ordre("Venerdì rilasciamo la nuova versione.", "Vendredi, nous publions la nouvelle version."),
      ecoute("Prima di aggiornare, salva una copia di sicurezza.", "Avant de mettre à jour, enregistre une copie de sauvegarde.", "Après avoir téléchargé, supprime la copie de sauvegarde.", "Avant de publier, imprime le code."),
    ],
  },
  {
    id: "c1-16", niveau: "C1", titreIt: "Veniamoci incontro", titre: "Négocier et convaincre", objectif: "Proposer, céder un peu, obtenir un accord.",
    dialogue: dial([
      "Cliente|Il prezzo è troppo alto per noi.|Le prix est trop élevé pour nous.",
      "Mario|Capisco. Vediamo come possiamo venirci incontro.|Je comprends. Voyons comment nous pouvons faire un pas l'un vers l'autre.",
      "Cliente|Ci servirebbe uno sconto del venti per cento.|Il nous faudrait une remise de vingt pour cent.",
      "Mario|Il venti è difficile. Sarei disposto ad arrivare al dieci, a patto che firmiate per due anni.|Vingt, c'est difficile. Je serais prêt à aller jusqu'à dix, à condition que vous signiez pour deux ans.",
      "Cliente|E se pagassimo in anticipo?|Et si nous payions d'avance ?",
      "Mario|In tal caso, possiamo trovare un compromesso al quindici. Affare fatto?|Dans ce cas, nous pouvons trouver un compromis à quinze. Marché conclu ?",
    ]),
    vocabulaire: voc(["trattare|négocier", "la trattativa|la négociation", "venirsi incontro|faire un pas l'un vers l'autre", "essere disposto a|être prêt à", "il compromesso|le compromis", "l'accordo|l'accord", "in anticipo|d'avance", "in tal caso|dans ce cas", "affare fatto|marché conclu", "la proposta|la proposition", "rifiutare|refuser", "conviene|il vaut mieux, c'est avantageux", "a lungo termine|à long terme", "l'offerta|l'offre"]),
    grammaire: {
      titre: "Les tournures de la négociation",
      lignes: [
        "Proposer sans imposer : le conditionnel : « Potremmo… », « Sarei disposto a… », « Che ne direbbe di…? ».",
        "Poser une condition : « a patto che » + subjonctif : « a patto che firmiate ». « purché » a le même sens.",
        "Tester une idée : « E se » + subjonctif imparfait : « E se pagassimo in anticipo? ».",
        "« convenire » : « Mi conviene » (c'est avantageux pour moi) ; « Conviene aspettare » (il vaut mieux attendre).",
        "Refuser avec tact : « Mi dispiace, ma non mi è possibile » ; « Purtroppo non rientra nel nostro budget ».",
        "Conclure : « Affare fatto », « Siamo d'accordo », « Restiamo così ».",
      ],
      tableau: tab(["Che ne direbbe di un anno di prova?|Que diriez-vous d'un an d'essai ?", "Sarei disposto ad accettare.|Je serais prêt à accepter.", "E se dividessimo i costi?|Et si nous partagions les coûts ?", "Non mi conviene.|Ce n'est pas avantageux pour moi.", "Troviamo un compromesso.|Trouvons un compromis.", "Affare fatto!|Marché conclu !"]),
    },
    exercices: [
      trou("Sarei ___ ad arrivare al dieci per cento.", "Je serais prêt à aller jusqu'à dix pour cent.", "disposto", "deciso", "convenuto"),
      trou("A patto che ___ per due anni.", "À condition que vous signiez pour deux ans.", "firmiate", "firmate", "firmerete"),
      trou("E se ___ in anticipo?", "Et si nous payions d'avance ?", "pagassimo", "paghiamo", "pagheremo"),
      trou("Non mi ___ aspettare.", "Ce n'est pas avantageux pour moi d'attendre.", "conviene", "convince", "contiene"),
      ordre("Possiamo trovare un compromesso al quindici.", "Nous pouvons trouver un compromis à quinze."),
      ecoute("Che ne direbbe di pagare in anticipo con uno sconto?", "Que diriez-vous de payer d'avance avec une remise ?", "Que diriez-vous de payer plus tard sans remise ?", "Je refuse de payer d'avance, même avec une remise."),
    ],
  },
  {
    id: "c1-17", niveau: "C1", titreIt: "Vorrei cominciare con…", titre: "Prendre la parole en public", objectif: "Présenter un sujet : ouvrir, enchaîner, résumer, conclure.",
    dialogue: dial([
      "Mario|Buongiorno a tutti e grazie di essere qui.|Bonjour à tous et merci d'être là.",
      "Mario|Oggi vorrei parlarvi del nostro progetto. Comincerò con una breve panoramica.|Aujourd'hui, je voudrais vous parler de notre projet. Je commencerai par un bref tour d'horizon.",
      "Mario|Passiamo ora al secondo punto: i risultati.|Passons maintenant au deuxième point : les résultats.",
      "Mario|Come potete vedere dal grafico, i numeri sono in crescita.|Comme vous pouvez le voir sur le graphique, les chiffres sont en hausse.",
      "Mario|Per riassumere: tre obiettivi, un solo metodo.|Pour résumer : trois objectifs, une seule méthode.",
      "Mario|Vi ringrazio per l'attenzione. Ci sono domande?|Je vous remercie de votre attention. Y a-t-il des questions ?",
    ]),
    vocabulaire: voc(["la presentazione|la présentation", "la panoramica|le tour d'horizon", "il punto|le point", "il grafico|le graphique", "la diapositiva|la diapositive", "l'obiettivo|l'objectif", "il risultato|le résultat", "per riassumere|pour résumer", "in altre parole|en d'autres termes", "vorrei sottolineare|je voudrais souligner", "come dicevo|comme je le disais", "per quanto riguarda|en ce qui concerne", "passiamo a|passons à", "vi ringrazio|je vous remercie"]),
    grammaire: {
      titre: "Le fil d'une présentation",
      lignes: [
        "Ouvrir : « Buongiorno a tutti », « Grazie di essere qui », « Oggi vorrei parlarvi di… ».",
        "Annoncer le plan : « Comincerò con… », « Poi vedremo… », « Infine parlerò di… ».",
        "Enchaîner : « Passiamo ora a… », « Per quanto riguarda… », « Veniamo al punto ».",
        "Montrer : « Come potete vedere… », « Questo grafico mostra che… ».",
        "Insister et reformuler : « Vorrei sottolineare che… », « In altre parole… », « Cioè… ».",
        "Conclure : « Per riassumere… », « In conclusione… », « Vi ringrazio per l'attenzione », « Ci sono domande? ».",
      ],
      tableau: tab(["Oggi vorrei parlarvi di…|Aujourd'hui, je voudrais vous parler de…", "Comincerò con…|Je commencerai par…", "Passiamo ora a…|Passons maintenant à…", "Per quanto riguarda i costi…|En ce qui concerne les coûts…", "In altre parole…|En d'autres termes…", "Ci sono domande?|Y a-t-il des questions ?"]),
    },
    exercices: [
      trou("Oggi vorrei ___ del nostro progetto.", "Aujourd'hui, je voudrais vous parler de notre projet.", "parlarvi", "parlarmi", "parlarne di"),
      trou("___ ora al secondo punto.", "Passons maintenant au deuxième point.", "Passiamo", "Passate", "Passano"),
      trou("Per quanto ___ i costi, sono stabili.", "En ce qui concerne les coûts, ils sont stables.", "riguarda", "guarda", "riassume"),
      trou("Vi ___ per l'attenzione.", "Je vous remercie de votre attention.", "ringrazio", "prego", "saluto di"),
      ordre("Per riassumere: tre obiettivi, un solo metodo.", "Pour résumer : trois objectifs, une seule méthode."),
      ecoute("Come potete vedere dal grafico, i risultati sono in crescita.", "Comme vous pouvez le voir sur le graphique, les résultats sont en hausse.", "Comme je le disais, les résultats sont en baisse.", "Comme le montre la diapositive, les coûts ont augmenté."),
    ],
  },
  {
    id: "c1-18", niveau: "C1", titreIt: "Un po', qual è, buon giorno", titre: "Bien écrire : apostrophes, mots coupés, « ed »", objectif: "Écrire sans les fautes que font même les Italiens.",
    dialogue: dial([
      "Figlia|Papà, si scrive « un pò » o « un po' »?|Papa, on écrit « un pò » ou « un po' » ?",
      "Mario|« Un po' », con l'apostrofo: è « poco » tagliato.|« Un po' », avec l'apostrophe : c'est « poco » coupé.",
      "Figlia|E « qual è »?|Et « qual è » ?",
      "Mario|Senza apostrofo. È un errore che fanno in tanti.|Sans apostrophe. C'est une faute que beaucoup font.",
      "Figlia|Perché si dice « un bel libro » ma « un bello spettacolo »?|Pourquoi dit-on « un bel libro » mais « un bello spettacolo » ?",
      "Mario|« Bello » cambia come l'articolo « il » e « lo ». Ed è lo stesso per « quello ».|« Bello » change comme l'article « il » et « lo ». Et c'est pareil pour « quello ».",
    ]),
    vocabulaire: voc(["un po'|un peu", "qual è|quel est", "l'apostrofo|l'apostrophe", "l'accento|l'accent", "un bel libro|un beau livre", "un bello spettacolo|un beau spectacle", "un buon amico|un bon ami", "un gran giorno|un grand jour", "San Francesco|saint François", "Sant'Antonio|saint Antoine", "ed io|et moi", "ad esempio|par exemple", "qualcun altro|quelqu'un d'autre", "nessun problema|aucun problème"]),
    grammaire: {
      titre: "Élision, troncation et « d » euphonique",
      lignes: [
        "L'ÉLISION (apostrophe) devant voyelle : « l'amico », « un'amica », « dell'acqua », « c'è », « quest'anno », « d'accordo ».",
        "LA TRONCATION (sans apostrophe) : le mot perd sa fin devant une consonne : « un buon libro », « nessun problema », « qual è », « signor Rossi », « dottor Bianchi ».",
        "Exception : « un po' » (poco) prend une apostrophe, de même que les impératifs « va' », « fa' », « da' », « sta' », « di' ».",
        "« bello » et « quello » suivent l'article défini : il → bel, quel ; lo → bello, quello ; l' → bell', quell' ; i → bei, quei ; gli → begli, quegli.",
        "« buono » suit l'article indéfini : un buon vino, un buono studente, una buon'amica. « santo » : San Pietro, Santo Stefano, Sant'Anna.",
        "Le « d » EUPHONIQUE : « ed » et « ad » seulement devant la même voyelle : « ed ecco », « ad Ancona ». Ailleurs, « e » et « a ».",
      ],
      tableau: tab(["un po' di pane|un peu de pain", "Qual è il problema?|Quel est le problème ?", "un bel giorno, un bello zaino|un beau jour, un beau sac à dos", "quei libri, quegli amici|ces livres, ces amis", "San Marco, Sant'Agata|saint Marc, sainte Agathe", "ed ecco, ad Ancona|et voilà, à Ancône"]),
    },
    exercices: [
      ch("Quelle écriture est correcte ?", "un po'", "un pò", "un po"),
      ch("Quelle écriture est correcte ?", "qual è", "qual'è", "quale'è"),
      trou("Che ___ spettacolo!", "Quel beau spectacle !", "bello", "bel", "bell'"),
      trou("Ho comprato ___ libri.", "J'ai acheté ces livres.", "quei", "quegli", "quelli"),
      ordre("Qual è il problema?", "Quel est le problème ?"),
      ecoute("Nessun problema, prendo un po' di pane ed esco.", "Aucun problème, je prends un peu de pain et je sors.", "Quel problème ! Il n'y a plus de pain et je reste.", "Pas de pain, quel beau problème pour sortir."),
    ],
  },
  {
    id: "c1-19", niveau: "C1", titreIt: "Àncora o ancóra?", titre: "L'accent du mot et les doubles consonnes", objectif: "Placer l'accent au bon endroit et faire entendre les doubles.",
    dialogue: dial([
      "Mario|Zio, perché ridi quando dico « anno »?|Tonton, pourquoi ris-tu quand je dis « anno » ?",
      "Zio|Perché dici « ano », con una enne sola. Non è la stessa cosa!|Parce que tu dis « ano », avec un seul n. Ce n'est pas la même chose !",
      "Mario|Ah… E « pena » e « penna »?|Ah… Et « pena » et « penna » ?",
      "Zio|« Pena » è il dolore, « penna » è per scrivere.|« Pena », c'est la peine, « penna », c'est pour écrire.",
      "Mario|E l'accento? Dico « telèfono » o « telefòno »?|Et l'accent ? Je dis « telèfono » ou « telefòno » ?",
      "Zio|« Telèfono ». E si dice « màcchina », « tàvolo », « àbitano ».|« Telèfono ». Et on dit « màcchina », « tàvolo », « àbitano ».",
    ]),
    vocabulaire: voc(["l'anno|l'année", "la penna|le stylo", "la pena|la peine", "il nonno|le grand-père", "il nono|le neuvième", "la sete|la soif", "le sette|sept heures", "la casa|la maison", "la cassa|la caisse", "il papa|le pape", "il papà|le papa", "ancora|encore", "l'ancora|l'ancre", "subito|tout de suite"]),
    grammaire: {
      titre: "Où tombe la voix",
      lignes: [
        "LES DOUBLES CONSONNES se prononcent vraiment : on tient la consonne plus longtemps. « nonno » et « nono », « casa » et « cassa », « sete » et « sette » ne veulent pas dire la même chose.",
        "L'ACCENT tombe le plus souvent sur l'avant-dernière syllabe : « amìco », « parlàre », « italiàno ».",
        "Sur la dernière syllabe, il est toujours ÉCRIT : « città », « perché », « caffè », « papà », « lunedì ».",
        "Beaucoup de mots courants ont l'accent sur l'antépénultième, sans que rien ne l'indique : « tàvolo », « màcchina », « telèfono », « fàcile », « sùbito », « mèdico », « zùcchero ».",
        "À la 3e personne du pluriel, l'accent recule : « pàrlano », « àbitano », « telèfonano ». C'est la faute la plus fréquente des Français.",
        "Des mots changent de sens avec l'accent : « àncora » (ancre) / « ancóra » (encore) ; « prìncipi » (princes) / « princìpi » (principes).",
      ],
      tableau: tab(["nonno / nono|grand-père / neuvième", "sette / sete|sept / soif", "penna / pena|stylo / peine", "papà / papa|papa / pape", "parlano, abitano, telefonano|ils parlent, ils habitent, ils téléphonent", "tavolo, macchina, facile|table, voiture, facile"]),
    },
    exercices: [
      ch("« Ho sete » veut dire…", "J'ai soif.", "J'ai sept ans.", "J'ai de la soie."),
      ch("Dans « parlano », la voix appuie sur…", "la première syllabe : PAR-lano", "la deuxième : par-LA-no", "la dernière : parla-NO"),
      ch("« Il papa » sans accent est…", "le pape", "le papa", "la pomme de terre"),
      trou("Mio ___ ha novant'anni.", "Mon grand-père a quatre-vingt-dix ans.", "nonno", "nono", "nonna è"),
      ordre("Scrivo con una penna nuova.", "J'écris avec un stylo neuf."),
      ecoute("Mio nonno abita al nono piano.", "Mon grand-père habite au neuvième étage.", "Mon neuvième enfant habite chez son grand-père.", "Ma grand-mère habite au septième étage."),
    ],
  },
  {
    id: "c1-20", niveau: "C1", titreIt: "Sapere o conoscere?", titre: "Les verbes jumeaux", objectif: "Choisir entre deux verbes proches que le français confond.",
    dialogue: dial([
      "Amica|Conosci Napoli?|Tu connais Naples ?",
      "Mario|Sì, la conosco bene. E so anche dove si mangia la migliore pizza.|Oui, je la connais bien. Et je sais aussi où l'on mange la meilleure pizza.",
      "Amica|Senti quella musica?|Tu entends cette musique ?",
      "Mario|Sì, la sento. Ascolta: è una canzone antica.|Oui, je l'entends. Écoute : c'est une vieille chanson.",
      "Amica|Mi porti un bicchiere d'acqua?|Tu m'apportes un verre d'eau ?",
      "Mario|Te lo porto subito. Poi prendo la macchina e torno a casa.|Je te l'apporte tout de suite. Ensuite je prends la voiture et je rentre à la maison.",
    ]),
    vocabulaire: voc(["sapere|savoir (un fait, faire)", "conoscere|connaître (une personne, un lieu)", "sentire|entendre, sentir", "ascoltare|écouter", "vedere|voir", "guardare|regarder", "portare|apporter, emmener, porter", "prendere|prendre", "tornare|revenir, retourner", "rientrare|rentrer", "dire|dire", "parlare|parler", "chiedere|demander (pour obtenir)", "domandare|demander (pour savoir)"]),
    grammaire: {
      titre: "Lequel des deux ?",
      lignes: [
        "« sapere » : un fait ou un savoir-faire : « So che è vero », « So nuotare ». « conoscere » : une personne, un lieu, une œuvre : « Conosco Maria », « Conosco Roma ».",
        "Au passé, le sens change : « Ho saputo » = j'ai appris (une nouvelle) ; « Ho conosciuto » = j'ai rencontré, fait la connaissance de.",
        "« sentire » : entendre, mais aussi sentir (odeur, toucher) et ressentir. « ascoltare » : écouter avec attention. Les Italiens disent souvent « Senti! » pour « Écoute ! ».",
        "« portare » : apporter, emporter, emmener, et porter un vêtement : « Porto gli occhiali ». « prendere » : prendre.",
        "« andare » s'éloigne de celui qui parle ; « venire » va vers lui OU vers celui à qui il parle : « Vengo da te » (je viens chez toi).",
        "« chiedere » et « domandare » sont presque égaux ; « chiedere » est plus courant, et seul possible pour obtenir une chose : « chiedere un favore ».",
      ],
      tableau: tab(["So guidare.|Je sais conduire.", "Conosco tuo fratello.|Je connais ton frère.", "Ho saputo la notizia.|J'ai appris la nouvelle.", "Ho conosciuto mia moglie a Parigi.|J'ai rencontré ma femme à Paris.", "Senti che profumo!|Sens ce parfum !", "Vengo da te stasera.|Je viens chez toi ce soir."]),
    },
    exercices: [
      trou("___ Napoli molto bene.", "Je connais très bien Naples.", "Conosco", "So", "Sento"),
      trou("___ dove si mangia la migliore pizza.", "Je sais où l'on mange la meilleure pizza.", "So", "Conosco", "Guardo"),
      ch("« Ho conosciuto Maria nel 2010 » veut dire…", "J'ai rencontré Maria en 2010.", "Je connaissais Maria depuis 2010.", "J'ai reconnu Maria en 2010."),
      trou("Stasera ___ da te.", "Ce soir, je viens chez toi.", "vengo", "vado", "torno"),
      ordre("Te lo porto subito.", "Je te l'apporte tout de suite."),
      ecoute("Ho saputo che hai conosciuto mio cugino.", "J'ai appris que tu avais rencontré mon cousin.", "Je sais que tu connais mon cousin depuis longtemps.", "J'ai rencontré ton cousin et il ne sait rien."),
    ],
  },
  {
    id: "c1-21", niveau: "C1", titreIt: "Mi sa che piove", titre: "Les tournures que les livres n'enseignent pas", objectif: "Employer les petites constructions de la conversation réelle.",
    dialogue: dial([
      "Moglie|Usciamo stasera?|On sort ce soir ?",
      "Mario|Mi sa che piove. Guarda che nuvole.|J'ai l'impression qu'il va pleuvoir. Regarde ces nuages.",
      "Moglie|Mi tocca portare l'ombrello, allora.|Il va falloir que je prenne le parapluie, alors.",
      "Mario|A me va di restare a casa, sinceramente.|Moi, j'ai envie de rester à la maison, franchement.",
      "Moglie|Ti va una pizza sul divano?|Une pizza sur le canapé, ça te dit ?",
      "Mario|Volentieri! Tanto domani mi tocca alzarmi presto.|Volontiers ! De toute façon, demain je dois me lever tôt.",
    ]),
    vocabulaire: voc(["mi sa che|j'ai l'impression que", "mi tocca|je dois, c'est mon tour", "mi va di|j'ai envie de", "ti va?|ça te dit ?", "non mi va|ça ne me dit rien", "tanto|de toute façon", "mi viene da ridere|j'ai envie de rire", "mi viene in mente|il me vient à l'esprit", "non vedo l'ora|j'ai hâte", "che ne dici?|qu'en dis-tu ?", "fai pure|vas-y, je t'en prie", "ci mancherebbe|je vous en prie", "sinceramente|franchement", "il divano|le canapé"]),
    grammaire: {
      titre: "Les constructions de la conversation",
      lignes: [
        "« mi sa che » + indicatif = je crois bien que, j'ai l'impression que : « Mi sa che ha ragione ».",
        "« mi tocca » + infinitif = je suis obligé de : « Mi tocca lavorare sabato ». « Tocca a te » = c'est ton tour.",
        "« mi va di » + infinitif, ou « mi va » + nom = j'ai envie de : « Ti va un caffè? », « Non mi va di uscire ».",
        "« tanto » en début de phrase = de toute façon : « Non insistere, tanto non viene ».",
        "« mi viene da » + infinitif = j'ai envie de (réaction) : « Mi viene da piangere ». « Mi viene in mente » = ça me revient.",
        "« pure » après un impératif autorise : « Entra pure », « Fai pure », « Dica pure ».",
      ],
      tableau: tab(["Mi sa che hai ragione.|Je crois bien que tu as raison.", "Mi tocca aspettare.|Je suis obligé d'attendre.", "Ti va un gelato?|Une glace, ça te dit ?", "Non mi va di parlare.|Je n'ai pas envie de parler.", "Tanto è lo stesso.|De toute façon, c'est pareil.", "Entra pure!|Entre, je t'en prie !"]),
    },
    exercices: [
      trou("Mi ___ che piove.", "J'ai l'impression qu'il va pleuvoir.", "sa", "so", "sai"),
      trou("Domani mi ___ alzarmi presto.", "Demain, je dois me lever tôt.", "tocca", "tocco", "va"),
      trou("Ti ___ una pizza?", "Une pizza, ça te dit ?", "va", "vai", "sa"),
      ch("« Entra pure! » veut dire…", "Entre, je t'en prie !", "Entre quand même !", "N'entre pas !"),
      ordre("Non mi va di uscire stasera.", "Je n'ai pas envie de sortir ce soir."),
      ecoute("Mi sa che mi tocca lavorare anche domenica.", "J'ai l'impression que je vais devoir travailler dimanche aussi.", "J'ai envie de travailler aussi dimanche.", "Je crois que je ne travaille pas dimanche."),
    ],
  },
  {
    id: "c1-22", niveau: "C1", titreIt: "Fare bella figura", titre: "Vivre à l'italienne : usages et politesse", objectif: "Se comporter et parler comme il convient à table, en visite, entre générations.",
    dialogue: dial([
      "Zia|Entrate, entrate! Permesso? Ma figuratevi!|Entrez, entrez ! Vous demandez la permission ? Mais voyons !",
      "Mario|Permesso… Abbiamo portato un pensierino.|Avec votre permission… Nous avons apporté une petite attention.",
      "Zia|Ma non dovevate! Accomodatevi. Prendete un caffè?|Mais il ne fallait pas ! Installez-vous. Vous prenez un café ?",
      "Mario|Volentieri, grazie. Che buon profumo!|Volontiers, merci. Quelle bonne odeur !",
      "Zia|Mangiate, mangiate! Un altro po' di pasta?|Mangez, mangez ! Encore un peu de pâtes ?",
      "Mario|Grazie, è buonissima, ma sono a posto così. Complimenti alla cuoca!|Merci, elles sont délicieuses, mais j'ai assez mangé. Félicitations à la cuisinière !",
    ]),
    vocabulaire: voc(["permesso?|puis-je entrer ?", "accomodatevi|installez-vous", "un pensierino|une petite attention", "non dovevate|il ne fallait pas", "sono a posto così|j'ai assez, merci", "complimenti|félicitations", "buon appetito|bon appétit", "altrettanto|pareillement", "fare un brindisi|porter un toast", "cin cin|tchin-tchin", "salute!|santé ! (ou : à tes souhaits)", "fare gli auguri|présenter ses vœux", "tanti auguri|meilleurs vœux, bon anniversaire", "condoglianze|condoléances"]),
    grammaire: {
      titre: "Les formules qui font bonne impression",
      lignes: [
        "En entrant chez quelqu'un, on dit « Permesso? » ; on répond « Avanti! » ou « Prego! ».",
        "On n'arrive pas les mains vides : « un pensierino » (une attention). L'hôte répond « Non dovevi! » ou « Non dovevate! ».",
        "À table : « Buon appetito! » — « Grazie, altrettanto! ». Refuser un plat demande de l'insistance : « Grazie, sono a posto così », puis un compliment.",
        "« Salute! » se dit en trinquant et quand quelqu'un éternue.",
        "« Tanti auguri! » sert pour l'anniversaire, Noël, le Nouvel An, une fête. Pour un deuil : « Condoglianze ».",
        "Avec les personnes âgées de la famille, on tutoie mais on garde le titre : « zio », « zia », « nonna ». Dans le Sud, certains leur disent encore « voi ».",
      ],
      tableau: tab(["Permesso? — Avanti!|Puis-je entrer ? — Entrez !", "Non dovevi!|Il ne fallait pas !", "Buon appetito! — Altrettanto!|Bon appétit ! — Pareillement !", "Sono a posto così, grazie.|J'ai assez, merci.", "Tanti auguri di buon compleanno!|Joyeux anniversaire !", "Complimenti, era tutto ottimo.|Félicitations, tout était excellent."]),
    },
    exercices: [
      ch("En entrant chez quelqu'un, on dit…", "Permesso?", "Altrettanto!", "Salute!"),
      ch("On te dit « Buon appetito! ». Tu réponds…", "Grazie, altrettanto!", "Crepi!", "Condoglianze!"),
      trou("Grazie, sono a ___ così.", "Merci, j'ai assez mangé.", "posto", "casa", "tavola"),
      trou("Tanti ___ di buon compleanno!", "Joyeux anniversaire !", "auguri", "saluti", "complimenti di"),
      ordre("Abbiamo portato un pensierino.", "Nous avons apporté une petite attention."),
      ecoute("Ma non dovevate! Accomodatevi, prendete un caffè?", "Mais il ne fallait pas ! Installez-vous, vous prenez un café ?", "Vous deviez venir plus tôt ! Le café est froid.", "Entrez, mais ne restez pas, je n'ai pas de café."),
    ],
  },
  {
    id: "c1-23", niveau: "C1", titreIt: "Allora, dicevo…", titre: "Tenir une conversation", objectif: "Gagner du temps, relancer, reformuler, couper la parole poliment.",
    dialogue: dial([
      "Amico|Allora, com'è andato il viaggio?|Alors, comment s'est passé le voyage ?",
      "Mario|Dunque… come dire… è stato intenso.|Eh bien… comment dire… ça a été intense.",
      "Amico|In che senso?|Dans quel sens ?",
      "Mario|Nel senso che ho rivisto tutta la famiglia. Aspetta, com'è che si dice… mi sono commosso.|Dans le sens où j'ai revu toute la famille. Attends, comment dit-on déjà… j'ai été ému.",
      "Amico|Ci credo! Scusa se ti interrompo: e la lingua?|Je veux bien le croire ! Excuse-moi de t'interrompre : et la langue ?",
      "Mario|A proposito, volevo proprio dirtelo: ho parlato solo italiano.|À propos, je voulais justement te le dire : je n'ai parlé qu'italien.",
    ]),
    vocabulaire: voc(["allora|alors", "dunque|eh bien, donc", "come dire|comment dire", "in che senso?|dans quel sens ?", "nel senso che|dans le sens où", "com'è che si dice|comment dit-on déjà", "ci credo|je veux bien le croire", "scusa se ti interrompo|excuse-moi de t'interrompre", "a proposito|à propos", "tornando a noi|pour en revenir à nous", "dicevo|je disais", "cioè, voglio dire|enfin, je veux dire", "hai presente?|tu vois ce que je veux dire ?", "capito?|compris ?"]),
    grammaire: {
      titre: "Les mots qui font couler la conversation",
      lignes: [
        "GAGNER DU TEMPS : « Allora… », « Dunque… », « Come dire… », « Vediamo… », « Aspetta… ». Mieux vaut un « dunque » qu'un silence.",
        "CHERCHER UN MOT : « Com'è che si dice…? », « Quella cosa che serve per… », « Una specie di… » (une sorte de).",
        "FAIRE PRÉCISER : « In che senso? », « Cioè? », « Puoi spiegarti meglio? », « Come, scusa? ».",
        "REFORMULER : « Voglio dire… », « Nel senso che… », « In altre parole… ».",
        "RÉAGIR : « Davvero? », « Ma dai! », « Ci credo! », « Non mi dire! » (pas possible !), « Meno male! ».",
        "REPRENDRE LE FIL : « Dicevo… », « Tornando a noi… », « A proposito… ». Vérifier : « Hai presente? », « Capito? ».",
      ],
      tableau: tab(["Come dire…|Comment dire…", "In che senso?|Dans quel sens ?", "Una specie di torta.|Une sorte de gâteau.", "Non mi dire!|Pas possible !", "Tornando a noi…|Pour en revenir à nous…", "Hai presente quel bar in piazza?|Tu vois ce bar sur la place ?"]),
    },
    exercices: [
      ch("Tu cherches un mot. Tu dis…", "Com'è che si dice…?", "Non mi dire!", "Tornando a noi…"),
      ch("« Non mi dire! » exprime…", "la surprise", "le refus d'écouter", "l'ennui"),
      trou("In che ___?", "Dans quel sens ?", "senso", "modo di", "parola"),
      trou("Scusa se ti ___.", "Excuse-moi de t'interrompre.", "interrompo", "rispondo", "ricordo"),
      ordre("A proposito, volevo proprio dirtelo.", "À propos, je voulais justement te le dire."),
      ecoute("Hai presente quella trattoria vicino alla stazione?", "Tu vois cette trattoria près de la gare ?", "Tu as réservé cette trattoria près de la gare ?", "Tu es déjà devant la trattoria de la gare ?"),
    ],
  },
  {
    id: "c1-24", niveau: "C1", titreIt: "E adesso, avanti!", titre: "Continuer seul", objectif: "Faire le point et savoir comment entretenir son italien toute la vie.",
    dialogue: dial([
      "Zio|Mario, ormai parli come uno di noi!|Mario, désormais tu parles comme l'un de nous !",
      "Mario|Magari! Faccio ancora errori, ma non ho più paura di parlare.|Si seulement ! Je fais encore des erreurs, mais je n'ai plus peur de parler.",
      "Zio|Come hai fatto?|Comment as-tu fait ?",
      "Mario|Dieci minuti al giorno, senza saltarne uno. E ripassando quello che sbagliavo.|Dix minutes par jour, sans en sauter un seul. Et en révisant ce que je ratais.",
      "Zio|E adesso che cosa farai?|Et maintenant, que vas-tu faire ?",
      "Mario|Leggerò, ascolterò, e verrò a trovarvi più spesso. La lingua si impara vivendola.|Je lirai, j'écouterai, et je viendrai vous voir plus souvent. Une langue s'apprend en la vivant.",
    ]),
    vocabulaire: voc(["ormai|désormais", "ripassare|réviser", "saltare|sauter", "esercitarsi|s'exercer", "migliorare|s'améliorer", "tenersi in allenamento|entretenir son niveau", "il telegiornale|le journal télévisé", "il podcast|le podcast", "i sottotitoli|les sous-titres", "il quotidiano|le quotidien", "la madrelingua|la langue maternelle", "scorrevole|fluide", "a poco a poco|petit à petit", "avanti!|en avant !"]),
    grammaire: {
      titre: "Ton italien après ce cours",
      lignes: [
        "Tu as vu toute la grammaire de l'italien. Il reste à l'entendre et à la dire assez souvent pour qu'elle devienne naturelle.",
        "ÉCOUTE chaque jour : la radio, un podcast, « il telegiornale ». Les films d'abord avec « i sottotitoli » en italien, puis sans.",
        "LIS ce qui te plaît : un quotidien, un roman facile, des recettes. Note les mots par groupes, jamais seuls.",
        "PARLE dès que tu peux, surtout en famille. Les erreurs font partie du chemin : « Sbagliando si impara ».",
        "REVIENS sur ce cours : refais les leçons dont le score est bas. Ce que tu rates revient de lui-même à la leçon suivante.",
        "Dix minutes par jour valent mieux que deux heures le dimanche. « A poco a poco », « chi va piano va sano e va lontano ».",
      ],
      tableau: tab(["Ogni giorno un po'.|Chaque jour un peu.", "Guardo i film con i sottotitoli.|Je regarde les films avec les sous-titres.", "Mi tengo in allenamento.|J'entretiens mon niveau.", "Parlo in modo scorrevole.|Je parle de façon fluide.", "A poco a poco si arriva lontano.|Petit à petit, on va loin.", "La lingua si impara vivendola.|Une langue s'apprend en la vivant."]),
    },
    exercices: [
      trou("Non ho più ___ di parlare.", "Je n'ai plus peur de parler.", "paura", "fretta", "voglia"),
      trou("Guardo i film con i ___.", "Je regarde les films avec les sous-titres.", "sottotitoli", "quotidiani", "telegiornali"),
      trou("A poco a ___ si arriva lontano.", "Petit à petit, on va loin.", "poco", "piano", "passo"),
      ch("« Parlare in modo scorrevole » veut dire…", "parler de façon fluide", "parler trop vite", "parler à voix basse"),
      ordre("La lingua si impara vivendola.", "Une langue s'apprend en la vivant."),
      ecoute("Ormai capisco il telegiornale senza sottotitoli.", "Désormais, je comprends le journal télévisé sans sous-titres.", "Je ne comprends pas encore le journal, même avec les sous-titres.", "Je lis le quotidien, mais je n'écoute jamais la radio."),
    ],
  },
];

export const leconAdulte = (id: string): LeconAdulte | undefined => LECONS_ADULTE.find((l) => l.id === id);

/** La phrase complète d'un exercice « trou » (avec la bonne réponse) : c'est elle qui est dite et enregistrée. */
export const phraseComplete = (e: Extract<Exercice, { type: "trou" }>): string => e.phrase.replace("___", e.choix[0]);

/**
 * Compare ce que l'adulte a TAPÉ avec la réponse attendue (exercices « ecris » et « dictee »).
 * On ne compte pas comme faute : les majuscules, la ponctuation, les espaces en trop, l'apostrophe courbe ou droite.
 * "accent" : tout est bon sauf les accents (« e » pour « è », « perche » pour « perché ») : compté JUSTE, mais l'écran
 * montre la bonne écriture. Un clavier français rend les accents italiens pénibles ; l'important est le mot.
 */
export function comparerSaisie(saisie: string, attendu: string): "juste" | "accent" | "faux" {
  const net = (t: string) => t.toLowerCase().replace(/[’`´]/g, "'").replace(/[.,;:!?…«»"()\-–—]/g, " ").replace(/\s+/g, " ").trim();
  const sansAccent = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const a = net(saisie);
  const b = net(attendu);
  if (!a) return "faux";
  return a === b ? "juste" : sansAccent(a) === sansAccent(b) ? "accent" : "faux";
}

/** Un mot du vocabulaire qu'on peut demander d'ÉCRIRE : court, sans barre, sans parenthèse, sans points de suspension. */
const tapable = (m: MotAdulte) => /^[\p{L}' ]+[!?]?$/u.test(m.it) && m.it.split(" ").length <= 4 && !m.fr.includes("«");

/**
 * Tous les exercices d'une leçon : ceux écrits à la main, plus ceux fabriqués à partir du vocabulaire
 * (4 mots : « que veut dire… ? ») et du dialogue (2 répliques à comprendre à l'oreille), puis, DEPUIS LE 30/12/2026
 * (ADR-050), trois exercices actifs : écrire un mot, écrire une réplique sous la dictée, dire une réplique.
 * Les mauvaises réponses viennent de la MÊME leçon : elles sont plausibles, et aucune voix nouvelle n'est nécessaire.
 * Le choix est fixe (pas de hasard) : la leçon est la même à chaque fois, et les tests sont stables.
 * PIÈGE : la clé d'un exercice à revoir est « idLeçon#rang » dans CETTE liste. N'ajoute un exercice fabriqué qu'À LA FIN,
 * jamais au milieu : sinon les exercices à revoir déjà notés sur les téléphones désigneraient un autre exercice.
 */
export function exercicesDe(l: LeconAdulte): Exercice[] {
  const v = l.vocabulaire;
  const autres = (i: number, cle: "fr" | "it") => [v[(i + 3) % v.length][cle], v[(i + 7) % v.length][cle]];
  const duVocabulaire: Exercice[] = [0, 2, 5, 8].filter((i) => i < v.length).map((i) =>
    i % 4 === 0 ? ch(`Que veut dire « ${v[i].it} » ?`, v[i].fr, ...autres(i, "fr")) : ch(`Comment dit-on « ${v[i].fr} » ?`, v[i].it, ...autres(i, "it")));
  const d = l.dialogue;
  const duDialogue: Exercice[] = [1, 3].filter((i) => i < d.length).map((i) => ecoute(d[i].it, d[i].fr, d[(i + 1) % d.length].fr, d[(i + 2) % d.length].fr));
  // Exercices actifs. Le mot à écrire : le premier mot « tapable » à partir du rang 1 (le rang 0 sert déjà au QCM).
  const motAEcrire = [...v.slice(1), v[0]].find(tapable);
  // La dictée : la réplique la plus courte du dialogue (2 mots au moins) ; à parler : la première réplique d'au moins 3 mots.
  const parTaille = [...d].filter((r) => r.it.split(" ").length >= 2).sort((x, y) => x.it.length - y.it.length);
  const aDicter = parTaille[0];
  const aDire = d.find((r) => r !== aDicter && r.it.split(" ").length >= 3) ?? d[0];
  const actifs: Exercice[] = [
    ...(motAEcrire ? [{ type: "ecris", fr: motAEcrire.fr, it: motAEcrire.it } as Exercice] : []),
    ...(aDicter ? [{ type: "dictee", it: aDicter.it, fr: aDicter.fr } as Exercice] : []),
    ...(aDire ? [{ type: "parle", it: aDire.it, fr: aDire.fr } as Exercice] : []),
  ];
  return [...duVocabulaire, ...l.exercices, ...duDialogue, ...actifs];
}

/**
 * Tous les textes italiens que le cours fait ENTENDRE, pour les enregistrer (scripts/voix/textes.ts) et les vérifier (tests).
 * Les tableaux de grammaire n'y sont pas : ils se lisent, ils ne s'écoutent pas (« ce, ci », « 21 » ne se disent pas tels quels).
 */
export function textesItaliensAdulte(): string[] {
  const t: string[] = [];
  for (const l of LECONS_ADULTE) {
    t.push(l.titreIt);
    for (const r of l.dialogue) t.push(r.it);
    for (const m of l.vocabulaire) t.push(m.it);
    for (const e of l.exercices) {
      if (e.type === "trou") t.push(phraseComplete(e));
      else if (e.type === "ordre" || e.type === "ecoute") t.push(e.it);
    }
  }
  return t;
}

/** Un exercice à revoir, retrouvé par sa clé « idLeçon#rang » (stockage.ts → ProgresAdulte.aRevoir). */
export interface Revision { cle: string; lecon: LeconAdulte; exercice: Exercice }

/**
 * Les exercices ratés dans les AUTRES leçons, à refaire au début de la leçon `idCourante` (ADR-047) : au plus `max`,
 * les plus anciens d'abord. Une clé qui ne correspond plus à rien (leçon réécrite) est ignorée.
 */
export function revisionsPour(aRevoir: string[], idCourante: string, max = 5): Revision[] {
  const r: Revision[] = [];
  for (const cle of aRevoir) {
    const [id, rang] = cle.split("#");
    const lecon = leconAdulte(id);
    const exercice = lecon && id !== idCourante ? exercicesDe(lecon)[Number(rang)] : undefined;
    if (lecon && exercice) r.push({ cle, lecon, exercice });
    if (r.length === max) break;
  }
  return r;
}

/* ---------- Révision espacée du vocabulaire (ADR-050) ---------- */

/** Un mot à réviser, avec la leçon où il a été appris. */
export interface MotARevoir extends MotAdulte { lecon: string }

/**
 * Les mots à réviser AUJOURD'HUI : ceux des leçons faites dont le jour de retour est arrivé, les plus en retard
 * d'abord, puis les mots jamais révisés (dans l'ordre du cours). Un même mot italien présent dans deux leçons n'est
 * compté qu'une fois. `max` borne la séance : 5 à 10 minutes, pas plus.
 */
export function motsARevoir(leconsFaites: string[], mots: Record<string, [number, number]>, auj: number, max = 15): MotARevoir[] {
  const vus = new Set<string>();
  const dus: (MotARevoir & { retour: number })[] = [];
  const nouveaux: MotARevoir[] = [];
  for (const l of LECONS_ADULTE) {
    if (!leconsFaites.includes(l.id)) continue;
    for (const m of l.vocabulaire) {
      if (vus.has(m.it)) continue;
      vus.add(m.it);
      const fiche = mots[m.it];
      if (!fiche) nouveaux.push({ ...m, lecon: l.id });
      else if (fiche[1] <= auj) dus.push({ ...m, lecon: l.id, retour: fiche[1] });
    }
  }
  dus.sort((a, b) => a.retour - b.retour);
  return [...dus.map(({ retour: _r, ...m }) => { void _r; return m; }), ...nouveaux].slice(0, max);
}

/** Combien de mots attendent aujourd'hui (sans la borne de la séance), pour l'accueil. */
export const nombreDeMotsARevoir = (leconsFaites: string[], mots: Record<string, [number, number]>, auj: number): number => motsARevoir(leconsFaites, mots, auj, 100000).length;

/* ---------- Bilan de fin de niveau et test de départ (ADR-051) ---------- */

/** Une question de bilan : l'exercice, et sa clé « idLeçon#rang » (la même que pour les exercices à revoir). */
export interface Question { cle: string; exercice: Exercice }
/** Seuil de réussite d'un bilan ou d'un palier du test de départ, en %. */
export const SEUIL_BILAN = 80;

/**
 * Les questions du bilan d'un niveau : UNE par leçon écrite à la main (pas les exercices fabriqués), en changeant de
 * rang d'une leçon à l'autre pour varier les types ; les 20 premières leçons du niveau qui en ont une.
 * Fixe : le bilan est le même à chaque fois (on peut le repasser pour faire mieux).
 */
export function questionsBilan(niveau: Niveau, combien = 20): Question[] {
  const q: Question[] = [];
  LECONS_ADULTE.filter((l) => l.niveau === niveau).forEach((l, n) => {
    const tous = exercicesDe(l);
    const e = l.exercices[n % l.exercices.length];
    if (e && q.length < combien) q.push({ cle: `${l.id}#${tous.indexOf(e)}`, exercice: e });
  });
  return q;
}

/**
 * Le test de départ : pour chaque niveau, 5 questions prises dans des leçons réparties sur tout le niveau.
 * L'écran s'arrête au premier niveau raté (moins de 4 bonnes réponses sur 5) : c'est là qu'on commence.
 */
export function questionsDepart(niveau: Niveau): Question[] {
  const lecons = LECONS_ADULTE.filter((l) => l.niveau === niveau);
  return [2, 7, 12, 17, 22].filter((i) => i < lecons.length).map((i) => {
    const l = lecons[i];
    const e = l.exercices.find((x) => x.type === "trou") ?? l.exercices[0];
    return { cle: `${l.id}#${exercicesDe(l).indexOf(e)}`, exercice: e };
  });
}

/** La première leçon à faire : la première pas encore faite, à partir du niveau de départ s'il y en a un. */
export function leconSuivante(faites: Record<string, unknown>, depart?: string): LeconAdulte | null {
  const debut = depart ? Math.max(0, LECONS_ADULTE.findIndex((l) => l.niveau === depart)) : 0;
  return LECONS_ADULTE.slice(debut).find((l) => !faites[l.id]) ?? LECONS_ADULTE.find((l) => !faites[l.id]) ?? null;
}
