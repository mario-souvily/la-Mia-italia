/**
 * adulte.ts — « Il mio italiano » : le cours d'italien pour l'ADULTE (ADR-044). Rien à voir avec l'espace enfant.
 *
 * POUR QUI : le parent (Mario, débutant complet, 5 à 10 minutes par jour). But : un cours complet, de zéro jusqu'à
 * l'autonomie. CE FICHIER NE CONTIENT QUE LE DÉBUT DU NIVEAU A1 (12 leçons). La suite est à écrire, sur ce modèle.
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

export interface Replique { qui: string; it: string; fr: string }
export interface MotAdulte { it: string; fr: string }
export interface LeconAdulte {
  id: string;
  niveau: "A1";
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
