/**
 * dialogues.ts — Niveau 3 « Parliamo! » : de courts dialogues entre deux amis, Lily la chatte et Max le chien,
 * puis « À toi » : une question est posée à l'enfant, qui choisit la bonne réponse (ADR-033).
 *
 * Textes ORIGINAUX écrits pour l'appli (aucun personnage existant), avec les mots et les phrases des niveaux 1 et 2.
 * Un dialogue = une leçon du parcours (identifiant « dialogue-<id> », NE LE CHANGE PAS : il sert dans les progrès).
 * ÉCRITURE : une réplique = "qui|italien|français|espagnol" (qui = L pour Lily, M pour Max).
 * QUESTIONS :
 *   - `choix` : la PREMIÈRE réponse est la bonne (elles sont mélangées à l'écran) ; `image` = [CLÉ D'IMAGE, catégorie] du
 *     vocabulaire (l'ancien mot anglais, ADR-042 : « ball », pas « palla »), pour que l'enfant qui ne lit pas reconnaisse la réponse ;
 *   - `montre` : image affichée avec la question (« Di che colore è? »), même écriture [clé d'image, catégorie] ;
 *   - `libre: true` : question personnelle (« Ti piace il cioccolato? ») : toutes les réponses sont justes.
 * RÈGLES : pas de prénom d'enfant (la voix enregistrée ne peut pas le dire), 7 répliques au plus, phrases de 6 mots au plus.
 * VOIX : toutes les phrases italiennes d'ici sont enregistrées (scripts/voix) : après une modification, refais les voix.
 */
export interface Replique {
  qui: "lily" | "max";
  it: string;
  fr: string;
  es: string;
}
export interface Choix {
  it: string;
  image?: [string, string];
}
export interface QuestionDialogue {
  it: string;
  fr: string;
  es: string;
  choix: Choix[];
  montre?: [string, string];
  libre?: boolean;
}
export interface Dialogue {
  id: string;
  titreIt: string;
  titreFr: string;
  titreEs: string;
  emoji: string;
  repliques: Replique[];
  questions: QuestionDialogue[];
}

const r = (lignes: string[]): Replique[] =>
  lignes.map((l) => {
    const [qui, it, fr, es] = l.split("|");
    return { qui: qui === "L" ? "lily" : "max", it, fr, es };
  });
const q = (texte: string, choix: Choix[], plus: Partial<QuestionDialogue> = {}): QuestionDialogue => {
  const [it, fr, es] = texte.split("|");
  return { it, fr, es, choix, ...plus };
};
const c = (it: string, mot?: string, cat?: string): Choix => (mot && cat ? { it, image: [mot, cat] } : { it });

export const DIALOGUES: Dialogue[] = [
  {
    id: "bonjour", titreIt: "Ciao!", titreFr: "Se dire bonjour", titreEs: "Saludarse", emoji: "👋",
    repliques: r(["M|Ciao!|Bonjour !|¡Hola!", "L|Ciao!|Bonjour !|¡Hola!", "M|Come ti chiami?|Comment tu t'appelles ?|¿Cómo te llamas?", "L|Mi chiamo Lily. E tu?|Je m'appelle Lily. Et toi ?|Me llamo Lily. ¿Y tú?", "M|Mi chiamo Max.|Je m'appelle Max.|Me llamo Max.", "L|Piacere, Max!|Ravie de te connaître, Max !|¡Encantada, Max!"]),
    questions: [
      q("Ciao!|Bonjour !|¡Hola!", [c("Ciao!", "Hello!", "politesse"), c("Buonanotte!", "Good night!", "temps"), c("Grazie!", "Thank you!", "politesse")]),
      q("Come ti chiami?|Comment tu t'appelles ?|¿Cómo te llamas?", [c("Mi chiamo…", "My name is…", "presentation"), c("Sto bene!", "I'm fine!", "presentation"), c("Ciao ciao!", "Bye-bye!", "politesse")]),
    ],
  },
  {
    id: "age", titreIt: "Quanti anni hai?", titreFr: "Dire son âge", titreEs: "Decir la edad", emoji: "🎂",
    repliques: r(["L|Quanti anni hai, Max?|Quel âge as-tu, Max ?|¿Cuántos años tienes, Max?", "M|Ho quattro anni. E tu?|J'ai quatre ans. Et toi ?|Tengo cuatro años. ¿Y tú?", "L|Ho sei anni.|J'ai six ans.|Tengo seis años.", "M|Wow! Sei grande!|Oh ! Tu es grande !|¡Hala! ¡Eres mayor!"]),
    questions: [
      q("Quanti anni hai?|Quel âge as-tu ?|¿Cuántos años tienes?", [c("Ho quattro anni.", "I am four.", "presentation"), c("Sto bene!", "I'm fine!", "presentation"), c("Mi chiamo…", "My name is…", "presentation")]),
      q("Quanti anni ha Lily?|Quel âge a Lily ?|¿Cuántos años tiene Lily?", [c("sei", "six", "chiffres"), c("quattro", "four", "chiffres"), c("dieci", "ten", "chiffres")]),
    ],
  },
  {
    id: "cava", titreIt: "Come stai?", titreFr: "Demander si ça va", titreEs: "Preguntar qué tal", emoji: "🙂",
    repliques: r(["L|Buongiorno, Max!|Bonjour, Max !|¡Buenos días, Max!", "M|Buongiorno, Lily! Come stai?|Bonjour, Lily ! Comment ça va ?|¡Buenos días, Lily! ¿Qué tal?", "L|Sto bene, grazie! E tu?|Ça va bien, merci ! Et toi ?|¡Muy bien, gracias! ¿Y tú?", "M|Ho sonno.|J'ai sommeil.|Tengo sueño.", "L|Oh! Buonanotte, Max!|Oh ! Bonne nuit, Max !|¡Oh! ¡Buenas noches, Max!"]),
    questions: [
      q("Come stai?|Comment ça va ?|¿Qué tal?", [c("Sto bene!", "I'm fine!", "presentation"), c("Ho quattro anni.", "I am four.", "presentation"), c("Sì", "Yes", "politesse")]),
      q("Buongiorno!|Bonjour !|¡Buenos días!", [c("Buongiorno!", "Good morning!", "temps"), c("Buonanotte!", "Good night!", "temps"), c("Ciao ciao!", "Bye-bye!", "politesse")]),
    ],
  },
  {
    id: "quest", titreIt: "Che cos'è?", titreFr: "Qu'est-ce que c'est ?", titreEs: "¿Qué es?", emoji: "❓",
    repliques: r(["L|Guarda! Che cos'è?|Regarde ! Qu'est-ce que c'est ?|¡Mira! ¿Qué es?", "M|È una palla.|C'est un ballon.|Es una pelota.", "L|E questo, che cos'è?|Et ça, qu'est-ce que c'est ?|Y esto, ¿qué es?", "M|È un orsacchiotto.|C'est un nounours.|Es un osito.", "L|Giochiamo!|On joue !|¡Vamos a jugar!", "M|Sì!|Oui !|¡Sí!"]),
    questions: [
      q("Che cos'è?|Qu'est-ce que c'est ?|¿Qué es?", [c("È una palla.", "ball", "objets"), c("È un libro.", "book", "objets"), c("È una bambola.", "doll", "objets")], { montre: ["ball", "objets"] }),
      q("Che cos'è?|Qu'est-ce que c'est ?|¿Qué es?", [c("È un orsacchiotto.", "teddy bear", "objets"), c("È una scatola.", "box", "objets"), c("È uno zaino.", "bag", "objets")], { montre: ["teddy bear", "objets"] }),
      q("Che cos'è?|Qu'est-ce que c'est ?|¿Qué es?", [c("È un gatto.", "cat", "animaux"), c("È un cane.", "dog", "animaux"), c("È un pesce.", "fish", "animaux")], { montre: ["cat", "animaux"] }),
    ],
  },
  {
    id: "couleur", titreIt: "Di che colore è?", titreFr: "De quelle couleur ?", titreEs: "¿De qué color es?", emoji: "🎨",
    repliques: r(["L|Guarda il mio cappello!|Regarde mon chapeau !|¡Mira mi sombrero!", "M|Di che colore è?|Il est de quelle couleur ?|¿De qué color es?", "L|È rosso.|Il est rouge.|Es rojo.", "M|E il mio zaino?|Et mon sac ?|¿Y mi mochila?", "L|È blu. Mi piace il blu!|Il est bleu. J'aime le bleu !|Es azul. ¡Me gusta el azul!"]),
    questions: [
      q("Di che colore è?|C'est de quelle couleur ?|¿De qué color es?", [c("È verde.", "green", "couleurs"), c("È rosa.", "pink", "couleurs"), c("È giallo.", "yellow", "couleurs")], { montre: ["green", "couleurs"] }),
      q("Di che colore è?|C'est de quelle couleur ?|¿De qué color es?", [c("È giallo.", "yellow", "couleurs"), c("È blu.", "blue", "couleurs"), c("È rosso.", "red", "couleurs")], { montre: ["yellow", "couleurs"] }),
    ],
  },
  {
    id: "combien", titreIt: "Quanti?", titreFr: "Combien ?", titreEs: "¿Cuántos?", emoji: "🧮",
    repliques: r(["L|Quanti gatti?|Combien de chats ?|¿Cuántos gatos?", "M|Uno, due, tre. Tre gatti!|Un, deux, trois. Trois chats !|Uno, dos, tres. ¡Tres gatos!", "L|Quante stelle?|Combien d'étoiles ?|¿Cuántas estrellas?", "M|Uno, due, tre, quattro, cinque. Cinque stelle!|Un, deux, trois, quatre, cinq. Cinq étoiles !|Uno, dos, tres, cuatro, cinco. ¡Cinco estrellas!", "L|Bravo, Max!|Très bien, Max !|¡Muy bien, Max!"]),
    questions: [
      q("Quante mele?|Combien de pommes ?|¿Cuántas manzanas?", [c("quattro", "four", "chiffres"), c("due", "two", "chiffres"), c("sei", "six", "chiffres")], { montre: ["four apples", "combien"] }),
      q("Quanti cani?|Combien de chiens ?|¿Cuántos perros?", [c("due", "two", "chiffres"), c("tre", "three", "chiffres"), c("cinque", "five", "chiffres")], { montre: ["two dogs", "combien"] }),
    ],
  },
  {
    id: "ou", titreIt: "Dov'è?", titreFr: "Où est-il ?", titreEs: "¿Dónde está?", emoji: "🔎",
    repliques: r(["L|Dov'è il mio orsacchiotto?|Où est mon nounours ?|¿Dónde está mi osito?", "M|È nel cestino?|Il est dans le panier ?|¿Está dentro de la cesta?", "L|No.|Non.|No.", "M|È sotto la sedia?|Il est sous la chaise ?|¿Está debajo de la silla?", "L|No.|Non.|No.", "M|Guarda! È sul letto!|Regarde ! Il est sur le lit !|¡Mira! ¡Está encima de la cama!", "L|Grazie, Max!|Merci, Max !|¡Gracias, Max!"]),
    questions: [
      q("Dov'è il gatto?|Où est le chat ?|¿Dónde está el gato?", [c("È sotto la sedia.", "The cat is under the chair.", "ou"), c("È sulla sedia.", "The cat is on the chair.", "ou")], { montre: ["The cat is under the chair.", "ou"] }),
      q("Dov'è la palla?|Où est le ballon ?|¿Dónde está la pelota?", [c("È nel cestino.", "The ball is in the basket.", "ou"), c("È sulla scatola.", "The ball is on the box.", "ou")], { montre: ["The ball is in the basket.", "ou"] }),
    ],
  },
  {
    id: "aimes", titreIt: "Ti piace…?", titreFr: "Tu aimes… ?", titreEs: "¿Te gusta…?", emoji: "❤️",
    repliques: r(["L|Ti piace la pizza?|Tu aimes la pizza ?|¿Te gusta la pizza?", "M|Sì! Mi piace la pizza.|Oui ! J'aime la pizza.|¡Sí! Me gusta la pizza.", "L|Ti piacciono le cipolle?|Tu aimes les oignons ?|¿Te gustan las cebollas?", "M|No, per niente.|Non, je n'aime pas ça.|No, no me gustan.", "L|A me piace il gelato.|Moi, j'aime la glace.|A mí me gusta el helado.", "M|Anche a me!|Moi aussi !|¡A mí también!"]),
    questions: [
      q("Ti piace il cioccolato?|Tu aimes le chocolat ?|¿Te gusta el chocolate?", [c("Sì, tanto!", "Yes", "politesse"), c("No, per niente.", "No", "politesse")], { montre: ["chocolate", "gouter"], libre: true }),
      q("Ti piacciono i ragni?|Tu aimes les araignées ?|¿Te gustan las arañas?", [c("Sì, tanto!", "Yes", "politesse"), c("No, per niente.", "No", "politesse")], { montre: ["spider", "petites-betes"], libre: true }),
      q("Ti piacciono le mele?|Tu aimes les pommes ?|¿Te gustan las manzanas?", [c("Sì, tanto!", "Yes", "politesse"), c("No, per niente.", "No", "politesse")], { montre: ["apple", "fruits"], libre: true }),
    ],
  },
  {
    id: "sais", titreIt: "Sai…?", titreFr: "Tu sais… ?", titreEs: "¿Sabes…?", emoji: "💪",
    repliques: r(["L|Sai saltare?|Tu sais sauter ?|¿Sabes saltar?", "M|Sì! Guarda!|Oui ! Regarde !|¡Sí! ¡Mira!", "L|Sai nuotare?|Tu sais nager ?|¿Sabes nadar?", "M|No, non lo so fare.|Non, je ne sais pas.|No, no sé.", "L|Io so cantare. La, la, la!|Moi, je sais chanter. La, la, la !|Yo sé cantar. ¡La, la, la!", "M|Brava, Lily!|Très bien, Lily !|¡Muy bien, Lily!"]),
    questions: [
      q("Sai saltare?|Tu sais sauter ?|¿Sabes saltar?", [c("Sì, lo so fare!", "Yes", "politesse"), c("No, non lo so fare.", "No", "politesse")], { montre: ["jump", "verbes"], libre: true }),
      q("Sai cantare?|Tu sais chanter ?|¿Sabes cantar?", [c("Sì, lo so fare!", "Yes", "politesse"), c("No, non lo so fare.", "No", "politesse")], { montre: ["sing", "verbes"], libre: true }),
      q("Sai nuotare?|Tu sais nager ?|¿Sabes nadar?", [c("Sì, lo so fare!", "Yes", "politesse"), c("No, non lo so fare.", "No", "politesse")], { montre: ["I can swim.", "je-peux"], libre: true }),
    ],
  },
  {
    id: "meteo", titreIt: "Che tempo fa?", titreFr: "Quel temps fait-il ?", titreEs: "¿Qué tiempo hace?", emoji: "🌦️",
    repliques: r(["L|Guarda fuori! Che tempo fa?|Regarde dehors ! Quel temps fait-il ?|¡Mira fuera! ¿Qué tiempo hace?", "M|C'è il sole.|Il y a du soleil.|Hace sol.", "L|Andiamo al parco!|Allons au parc !|¡Vamos al parque!", "M|Oh no! Adesso piove.|Oh non ! Maintenant il pleut.|¡Oh, no! Ahora llueve.", "L|Metti il cappotto!|Mets ton manteau !|¡Ponte el abrigo!"]),
    questions: [
      q("Che tempo fa?|Quel temps fait-il ?|¿Qué tiempo hace?", [c("Piove.", "rainy", "meteo"), c("C'è il sole.", "sunny", "meteo"), c("Nevica.", "snowy", "meteo")], { montre: ["rainy", "meteo"] }),
      q("Che tempo fa?|Quel temps fait-il ?|¿Qué tiempo hace?", [c("Nevica.", "snowy", "meteo"), c("C'è vento.", "windy", "meteo"), c("C'è il sole.", "sunny", "meteo")], { montre: ["snowy", "meteo"] }),
    ],
  },
  {
    id: "magasin", titreIt: "Al negozio", titreFr: "Au magasin", titreEs: "En la tienda", emoji: "🛒",
    repliques: r(["M|Ciao!|Bonjour !|¡Hola!", "L|Ciao! Una mela, per favore.|Bonjour ! Je peux avoir une pomme, s'il vous plaît ?|¡Hola! ¿Me da una manzana, por favor?", "M|Ecco a te.|Tiens, voilà.|Aquí tienes.", "L|Grazie!|Merci !|¡Gracias!", "M|Prego! Arrivederci!|De rien ! Au revoir !|¡De nada! ¡Adiós!", "L|Arrivederci!|Au revoir !|¡Adiós!"]),
    questions: [
      q("Ecco a te.|Tiens, voilà.|Aquí tienes.", [c("Grazie!", "Thank you!", "politesse"), c("No", "No", "politesse"), c("Buonanotte!", "Good night!", "temps")]),
      q("Grazie!|Merci !|¡Gracias!", [c("Prego!", "You're welcome!", "politesse2"), c("Scusa", "Sorry", "politesse2"), c("Ciao!", "Hello!", "politesse")]),
      q("Ciao! Che cosa vuoi?|Bonjour ! Qu'est-ce que tu veux ?|¡Hola! ¿Qué quieres?", [c("Una banana, per favore.", "banana", "fruits"), c("Una mela, per favore.", "apple", "fruits"), c("Una torta, per favore.", "cake", "gouter")], { montre: ["banana", "fruits"] }),
    ],
  },
  {
    id: "parc", titreIt: "Al parco", titreFr: "Au parc", titreEs: "En el parque", emoji: "🛝",
    repliques: r(["L|Giochiamo!|On joue !|¡Vamos a jugar!", "M|Sì! Ho una palla.|Oui ! J'ai un ballon.|¡Sí! Tengo una pelota.", "L|Prendi!|Attrape !|¡Cógela!", "M|Oh! Scusa!|Oh ! Pardon !|¡Oh! ¡Perdón!", "L|Non fa niente.|Ce n'est pas grave.|No pasa nada.", "M|Ho sete.|J'ai soif.|Tengo sed.", "L|Tieni. Bevi un po' d'acqua.|Tiens. Bois un peu d'eau.|Toma. Bebe un poco de agua."]),
    questions: [
      q("Giochiamo!|On joue !|¡Vamos a jugar!", [c("Sì!", "Yes", "politesse"), c("Buonanotte!", "Good night!", "temps")]),
      q("Ho sete.|J'ai soif.|Tengo sed.", [c("Bevi un po' d'acqua.", "water", "gouter"), c("Metti il cappotto!", "coat", "vetements"), c("Lavati i denti!", "brush my teeth", "verbes")]),
    ],
  },
  {
    id: "table", titreIt: "A tavola", titreFr: "À table", titreEs: "En la mesa", emoji: "🍽️",
    repliques: r(["M|Ho fame!|J'ai faim !|¡Tengo hambre!", "L|Vuoi un po' di zuppa?|Tu veux de la soupe ?|¿Quieres sopa?", "M|Sì, grazie!|Oui, s'il te plaît !|¡Sí, por favor!", "L|Ecco a te.|Tiens, voilà.|Aquí tienes.", "M|Grazie! Mmm, che buono!|Merci ! Miam, c'est bon !|¡Gracias! ¡Mmm, qué rico!", "L|Ne vuoi ancora?|Tu en veux encore ?|¿Quieres más?", "M|No, grazie.|Non, merci.|No, gracias."]),
    questions: [
      q("Vuoi un po' di torta?|Tu veux du gâteau ?|¿Quieres tarta?", [c("Sì, grazie!", "Yes", "politesse"), c("No, grazie.", "No", "politesse")], { montre: ["cake", "gouter"], libre: true }),
      q("Ho fame!|J'ai faim !|¡Tengo hambre!", [c("Vuoi un po' di pane?", "bread", "aliments"), c("Metti le scarpe!", "shoes", "vetements"), c("Buonanotte!", "Good night!", "temps")]),
    ],
  },
  {
    id: "dodo", titreIt: "Buonanotte!", titreFr: "Bonne nuit !", titreEs: "¡Buenas noches!", emoji: "🌙",
    repliques: r(["M|Ho sonno.|J'ai sommeil.|Tengo sueño.", "L|È notte. Guarda la luna!|C'est la nuit. Regarde la lune !|Es de noche. ¡Mira la luna!", "M|Lavati i denti!|Brosse-toi les dents !|¡Cepíllate los dientes!", "L|Va bene!|D'accord !|¡Vale!", "M|Buonanotte, Lily!|Bonne nuit, Lily !|¡Buenas noches, Lily!", "L|Buonanotte, Max! Sogni d'oro!|Bonne nuit, Max ! Fais de beaux rêves !|¡Buenas noches, Max! ¡Dulces sueños!"]),
    questions: [
      q("Buonanotte!|Bonne nuit !|¡Buenas noches!", [c("Buonanotte!", "Good night!", "temps"), c("Buongiorno!", "Good morning!", "temps"), c("Ciao!", "Hello!", "politesse")]),
      q("Che cos'è?|Qu'est-ce que c'est ?|¿Qué es?", [c("È la luna.", "moon", "temps"), c("È il sole.", "sun", "temps"), c("È una stella.", "star", "temps")], { montre: ["moon", "temps"] }),
    ],
  },
];
