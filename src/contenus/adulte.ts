/**
 * adulte.ts — « Il mio italiano » : le cours d'italien pour l'ADULTE (ADR-044). Rien à voir avec l'espace enfant.
 *
 * POUR QUI : le parent (Mario, débutant complet, 5 à 10 minutes par jour). But : un cours complet, de zéro jusqu'à
 * l'autonomie. CE FICHIER CONTIENT LE NIVEAU A1 EN ENTIER (24 leçons) ET LA PREMIÈRE MOITIÉ DU NIVEAU A2 (12 leçons).
 * La fin du A2 et les niveaux B1 à C1 sont à écrire, sur ce modèle.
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
  | { type: "ecoute"; it: string; choix: string[] };

/** Les niveaux écrits. Pour en ajouter un (B1…), ajoute-le ici ET dans NIVEAUX_ADULTE. */
export type Niveau = "A1" | "A2";
/** Titre de chaque niveau sur l'accueil du cours, dans l'ordre. */
export const NIVEAUX_ADULTE: [Niveau, string][] = [["A1", "les bases"], ["A2", "raconter, comparer, voyager"]];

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
];

export const leconAdulte = (id: string): LeconAdulte | undefined => LECONS_ADULTE.find((l) => l.id === id);

/** La phrase complète d'un exercice « trou » (avec la bonne réponse) : c'est elle qui est dite et enregistrée. */
export const phraseComplete = (e: Extract<Exercice, { type: "trou" }>): string => e.phrase.replace("___", e.choix[0]);

/**
 * Tous les exercices d'une leçon : ceux écrits à la main, plus ceux fabriqués à partir du vocabulaire
 * (4 mots : « que veut dire… ? ») et du dialogue (2 répliques à comprendre à l'oreille).
 * Les mauvaises réponses viennent de la MÊME leçon : elles sont plausibles, et aucune voix nouvelle n'est nécessaire.
 * Le choix est fixe (pas de hasard) : la leçon est la même à chaque fois, et les tests sont stables.
 */
export function exercicesDe(l: LeconAdulte): Exercice[] {
  const v = l.vocabulaire;
  const autres = (i: number, cle: "fr" | "it") => [v[(i + 3) % v.length][cle], v[(i + 7) % v.length][cle]];
  const duVocabulaire: Exercice[] = [0, 2, 5, 8].filter((i) => i < v.length).map((i) =>
    i % 4 === 0 ? ch(`Que veut dire « ${v[i].it} » ?`, v[i].fr, ...autres(i, "fr")) : ch(`Comment dit-on « ${v[i].fr} » ?`, v[i].it, ...autres(i, "it")));
  const d = l.dialogue;
  const duDialogue: Exercice[] = [1, 3].filter((i) => i < d.length).map((i) => ecoute(d[i].it, d[i].fr, d[(i + 1) % d.length].fr, d[(i + 2) % d.length].fr));
  return [...duVocabulaire, ...l.exercices, ...duDialogue];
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
