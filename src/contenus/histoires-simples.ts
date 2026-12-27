/**
 * histoires-simples.ts — « Storie » : 15 petites histoires D'AUJOURD'HUI, écrites pour l'appli (ADR-036, 26/12/2026).
 *
 * POURQUOI : Mario a jugé les contes de 1900 (Beatrix Potter, LibriVox) « beaucoup trop compliqués » : longs, dans un
 * anglais ancien (dans l'appli d'anglais dont celle-ci est issue). Ils sont retirés. Ces histoires-ci sont des LECTURES GRADUÉES : phrases courtes, au présent, avec
 * les mots et les phrases que l'enfant apprend dans les îles ; une idée par page ; une structure qui se répète.
 * Héros : Lily la chatte et Max le chien, les deux amis des dialogues (personnages inventés pour l'appli).
 * VOIX : chaque page italienne est ENREGISTRÉE (scripts/voix) ; la traduction est dite avant par la voix du téléphone.
 * RÈGLES : pas de peur, pas de danger, pas de moquerie ; 6 pages ; la dernière a une phrase à répéter (`dire`) ;
 * chaque image citée doit exister dans le vocabulaire (testé) ; pas de prénom d'enfant. Jamais de personnage existant
 * ni de titre d'un livre connu.
 * ÉCRITURE : une page = "italien|français|espagnol", puis ses images [CLÉ D'IMAGE (ancien mot anglais, ADR-042), catégorie].
 * Si tu changes un texte italien, relance les voix (sinon la page retombe sur la synthèse du téléphone).
 */
import type { Histoire, PageHistoire } from "@/contenus/histoires";

type Images = PageHistoire["images"];
type Page = [string, Images] | [string, Images, string];
const histoire = (id: string, emoji: string, titres: string, pages: Page[]): Histoire => {
  const [titreIt, titreFr, titreEs] = titres.split("|");
  return {
    id, sorte: "histoire", emoji, titreIt, titreFr, titreEs,
    pages: pages.map(([texte, images, dire]) => {
      const [it, fr, es] = texte.split("|");
      return { images, morceaux: [[fr, "fr"], [it, "it"]], affiche: it, francais: fr, espagnol: es, ...(dire ? { dire } : {}) };
    }),
  };
};

export const HISTOIRES_SIMPLES: Histoire[] = [
  histoire("couleurs-de-lily", "🎨", "I colori di Lily|Les couleurs de Lily|Los colores de Lily", [
    ["Lily ha una palla rossa.|Lily a un ballon rouge.|Lily tiene una pelota roja.", [["ball", "objets"], ["red", "couleurs"]]],
    ["Lily ha un cappello blu.|Lily a un chapeau bleu.|Lily tiene un sombrero azul.", [["hat", "vetements"], ["blue", "couleurs"]]],
    ["Lily ha una banana gialla.|Lily a une banane jaune.|Lily tiene un plátano amarillo.", [["a yellow banana", "couleur-nom"]]],
    ["Lily ha una mela verde.|Lily a une pomme verte.|Lily tiene una manzana verde.", [["apple", "fruits"], ["green", "couleurs"]]],
    ["Rosso, blu, giallo, verde.|Rouge, bleu, jaune, vert.|Rojo, azul, amarillo, verde.", [["red", "couleurs"], ["blue", "couleurs"], ["yellow", "couleurs"], ["green", "couleurs"]]],
    ["A Lily piacciono i colori!|Lily aime les couleurs ! À toi : Mi piacciono i colori!|¡A Lily le gustan los colores! Te toca: Mi piacciono i colori!", [["cat", "animaux"]], "Mi piacciono i colori!"],
  ]),
  histoire("max-a-faim", "🍎", "Max ha fame|Max a faim|Max tiene hambre", [
    ["Max ha fame.|Max a faim.|Max tiene hambre.", [["hungry", "emotions"]]],
    ["Max mangia una mela. Gnam!|Max mange une pomme. Miam !|Max come una manzana. ¡Ñam!", [["apple", "fruits"]]],
    ["Max mangia una banana. Gnam, gnam!|Max mange une banane. Miam, miam !|Max come un plátano. ¡Ñam, ñam!", [["banana", "fruits"]]],
    ["Max mangia pane e formaggio.|Max mange du pain et du fromage.|Max come pan y queso.", [["bread", "aliments"], ["cheese", "aliments"]]],
    ["Max beve un po' d'acqua.|Max boit de l'eau.|Max bebe agua.", [["water", "gouter"]]],
    ["Adesso Max è felice. Grazie!|Maintenant, Max est de bonne humeur. À toi : Grazie!|Ahora Max está feliz. Te toca: Grazie!", [["happy", "emotions"]], "Grazie!"],
  ]),
  histoire("un-deux-trois", "🔢", "Uno, due, tre|Un, deux, trois|Uno, dos, tres", [
    ["Un sole nel cielo.|Un soleil dans le ciel.|Un sol en el cielo.", [["sun", "temps"]]],
    ["Due cani in giardino.|Deux chiens dans le jardin.|Dos perros en el jardín.", [["two dogs", "combien"]]],
    ["Tre gatti sul letto.|Trois chats sur le lit.|Tres gatos en la cama.", [["three cats", "combien"]]],
    ["Quattro mele sul tavolo.|Quatre pommes sur la table.|Cuatro manzanas en la mesa.", [["four apples", "combien"]]],
    ["Cinque stelle nella notte.|Cinq étoiles dans la nuit.|Cinco estrellas en la noche.", [["five stars", "combien"]]],
    ["Uno, due, tre, quattro, cinque!|Un, deux, trois, quatre, cinq ! À toi de compter.|¡Uno, dos, tres, cuatro, cinco! Te toca contar.", [["five", "chiffres"]], "Uno, due, tre, quattro, cinque!"],
  ]),
  histoire("ou-est-max", "🔎", "Dov'è Max?|Où est Max ?|¿Dónde está Max?", [
    ["Lily cerca Max. Dov'è Max?|Lily cherche Max. Où est Max ?|Lily busca a Max. ¿Dónde está Max?", [["cat", "animaux"]]],
    ["Max è sotto il letto? No.|Max est-il sous le lit ? Non.|¿Está Max debajo de la cama? No.", [["bed", "maison"]]],
    ["Max è nella vasca? No.|Max est-il dans le bain ? Non.|¿Está Max en el baño? No.", [["bath", "maison"]]],
    ["Max è dietro la porta? No.|Max est-il derrière la porte ? Non.|¿Está Max detrás de la puerta? No.", [["door", "maison"]]],
    ["Guarda! Max è sul divano. Dorme.|Regarde ! Max est sur le canapé. Il dort.|¡Mira! Max está en el sofá. Está durmiendo.", [["sofa", "maison"], ["sleep", "verbes"]]],
    ["Sss! Buonanotte, Max.|Chut ! Bonne nuit, Max. À toi : Buonanotte!|¡Chis! Buenas noches, Max. Te toca: Buonanotte!", [["Good night!", "temps"]], "Buonanotte!"],
  ]),
  histoire("jour-de-pluie", "🌧️", "Il giorno di pioggia|Le jour de pluie|El día de lluvia", [
    ["Oggi piove.|Il pleut aujourd'hui.|Hoy llueve.", [["rainy", "meteo"]]],
    ["Lily si mette gli stivali.|Lily met ses bottes.|Lily se pone las botas.", [["boots", "vetements"]]],
    ["Lily si mette il cappotto.|Lily met son manteau.|Lily se pone el abrigo.", [["coat", "vetements"]]],
    ["Splash! Lily salta nell'acqua.|Plouf ! Lily saute dans l'eau.|¡Chof! Lily salta en el agua.", [["jump", "verbes"], ["water", "gouter"]]],
    ["Guarda! Il sole! E un arcobaleno!|Regarde ! Le soleil ! Et un arc-en-ciel !|¡Mira! ¡El sol! ¡Y un arcoíris!", [["sun", "temps"], ["rainbow", "meteo"]]],
    ["Lily è felice.|Lily est de bonne humeur. À toi : Vedo un arcobaleno.|Lily está feliz. Te toca: Vedo un arcobaleno.", [["I see a rainbow.", "je-vois"]], "Vedo un arcobaleno."],
  ]),
  histoire("a-la-ferme", "🐄", "In fattoria|À la ferme|En la granja", [
    ["Lily e Max vanno in fattoria.|Lily et Max vont à la ferme.|Lily y Max van a la granja.", [["tractor", "transports"]]],
    ["La mucca fa muu.|La vache fait meuh.|La vaca hace mu.", [["cow", "ferme"]]],
    ["L'anatra fa qua, qua.|Le canard fait coin, coin.|El pato hace cua, cua.", [["duck", "ferme"]]],
    ["Il maiale fa oink, oink.|Le cochon fait groin, groin.|El cerdo hace oink, oink.", [["pig", "ferme"]]],
    ["La pecora fa bee.|Le mouton fait bêê.|La oveja hace bee.", [["sheep", "ferme"]]],
    ["Ciao ciao, fattoria!|Au revoir, la ferme ! À toi : Ciao ciao!|¡Adiós, granja! Te toca: Ciao ciao!", [["Bye-bye!", "politesse"]], "Ciao ciao!"],
  ]),
  histoire("matin-de-max", "☀️", "La mattina di Max|Le matin de Max|La mañana de Max", [
    ["Buongiorno, Max! È mattina.|Bonjour, Max ! C'est le matin.|¡Buenos días, Max! Es por la mañana.", [["Good morning!", "temps"]]],
    ["Max si lava le mani.|Max se lave les mains.|Max se lava las manos.", [["wash my hands", "verbes"]]],
    ["Max fa colazione.|Max prend son petit-déjeuner.|Max toma el desayuno.", [["breakfast", "repas"]]],
    ["Max si lava i denti.|Max se brosse les dents.|Max se cepilla los dientes.", [["brush my teeth", "verbes"]]],
    ["Max si mette le scarpe.|Max met ses chaussures.|Max se pone los zapatos.", [["shoes", "vetements"]]],
    ["Max va a scuola. Ciao ciao!|Max va à l'école. À toi : Buongiorno!|Max va al colegio. Te toca: Buongiorno!", [["go to school", "verbes"]], "Buongiorno!"],
  ]),
  histoire("elephant-et-souris", "🐘", "Grande e piccolo|Le gros et la petite|El grande y la pequeña", [
    ["L'elefante è grande.|L'éléphant est grand.|El elefante es grande.", [["elephant", "sauvages"]]],
    ["Il topo è piccolo.|La souris est petite.|El ratón es pequeño.", [["mouse", "animaux"]]],
    ["Il topo è veloce.|La souris est rapide.|El ratón es rápido.", [["mouse", "animaux"]]],
    ["L'elefante è lento.|L'éléphant est lent.|El elefante es lento.", [["elephant", "sauvages"]]],
    ["L'elefante e il topo sono amici.|L'éléphant et la souris sont amis.|El elefante y el ratón son amigos.", [["elephant", "sauvages"], ["mouse", "animaux"]]],
    ["Grandi o piccoli, siamo amici!|Grands ou petits, nous sommes amis ! À toi : Siamo amici!|¡Grandes o pequeños, somos amigos! Te toca: Siamo amici!", [["friend", "famille"]], "Siamo amici!"],
  ]),
  histoire("anniversaire-de-lily", "🎂", "Il compleanno di Lily|L'anniversaire de Lily|El cumpleaños de Lily", [
    ["Oggi è il compleanno di Lily. Lily ha sei anni.|Aujourd'hui, c'est l'anniversaire de Lily. Lily a six ans.|Hoy es el cumpleaños de Lily. Lily tiene seis años.", [["six", "chiffres"]]],
    ["Max ha un regalo per Lily.|Max a un cadeau pour Lily.|Max tiene un regalo para Lily.", [["present", "noel"]]],
    ["È una palla! Grazie, Max!|C'est un ballon ! Merci, Max !|¡Es una pelota! ¡Gracias, Max!", [["ball", "objets"]]],
    ["La mamma ha una grande torta.|Maman a un gros gâteau.|Mamá tiene una tarta grande.", [["mummy", "famille"], ["cake", "gouter"]]],
    ["Una, due, tre, quattro, cinque, sei candeline!|Une, deux, trois, quatre, cinq, six bougies !|¡Una, dos, tres, cuatro, cinco, seis velas!", [["candle", "halloween"], ["six", "chiffres"]]],
    ["Buon compleanno, Lily!|Joyeux anniversaire, Lily ! À toi : Buon compleanno!|¡Feliz cumpleaños, Lily! Te toca: Buon compleanno!", [["cake", "gouter"]], "Buon compleanno!"],
  ]),
  histoire("pique-nique", "🧺", "Il picnic|Le pique-nique|El pícnic", [
    ["C'è il sole. Lily e Max fanno un picnic.|Il y a du soleil. Lily et Max font un pique-nique.|Hace sol. Lily y Max hacen un pícnic.", [["sunny", "meteo"], ["basket", "paques"]]],
    ["Ti piacciono i panini, Max? Sì, tanto!|Tu aimes les sandwichs, Max ? Oui !|¿Te gustan los sándwiches, Max? ¡Sí!", [["sandwich", "aliments"]]],
    ["Ti piacciono i pomodori? No, per niente.|Tu aimes les tomates ? Non, je n'aime pas ça.|¿Te gustan los tomates? No, no me gustan.", [["tomato", "legumes"]]],
    ["A Lily piacciono le fragole.|Lily aime les fraises.|A Lily le gustan las fresas.", [["strawberry", "fruits"]]],
    ["Oh no! Una formica sulla torta!|Oh non ! Une fourmi sur le gâteau !|¡Oh, no! ¡Una hormiga en la tarta!", [["ant", "petites-betes"], ["cake", "gouter"]]],
    ["Anche alla formica piace la torta!|La fourmi aussi aime le gâteau ! À toi : Mi piace la torta!|¡A la hormiga también le gusta la tarta! Te toca: Mi piace la torta!", [["ant", "petites-betes"]], "Mi piace la torta!"],
  ]),
  histoire("je-sais-le-faire", "💪", "Lo so fare!|Je sais le faire !|¡Sé hacerlo!", [
    ["Lily sa saltare. Salta, salta, salta!|Lily sait sauter. Saute, saute, saute !|Lily sabe saltar. ¡Salta, salta, salta!", [["I can jump.", "je-peux"]]],
    ["Max sa correre. Corri, Max, corri!|Max sait courir. Cours, Max, cours !|Max sabe correr. ¡Corre, Max, corre!", [["I can run.", "je-peux"]]],
    ["Il pesce sa nuotare.|Le poisson sait nager.|El pez sabe nadar.", [["fish", "animaux"]]],
    ["L'uccello sa cantare.|L'oiseau sait chanter.|El pájaro sabe cantar.", [["bird", "animaux"]]],
    ["Sai saltare? Sai cantare?|Et toi, tu sais sauter ? Tu sais chanter ?|Y tú, ¿sabes saltar? ¿Sabes cantar?", [["jump", "verbes"], ["sing", "verbes"]]],
    ["Sì, lo so fare!|Oui, je sais ! À toi : Sì, lo so fare!|¡Sí, sé! Te toca: Sì, lo so fare!", [["Yes", "politesse"]], "Sì, lo so fare!"],
  ]),
  histoire("nounours-perdu", "🧸", "Dov'è il mio orsacchiotto?|Où est mon nounours ?|¿Dónde está mi osito?", [
    ["Max è triste. Dov'è il suo orsacchiotto?|Max est triste. Où est son nounours ?|Max está triste. ¿Dónde está su osito?", [["sad", "emotions"], ["teddy bear", "objets"]]],
    ["Non è nello zaino.|Il n'est pas dans le sac.|No está en la mochila.", [["bag", "objets"]]],
    ["Non è nella scatola.|Il n'est pas dans la boîte.|No está en la caja.", [["box", "objets"]]],
    ["Non è sotto la sedia.|Il n'est pas sous la chaise.|No está debajo de la silla.", [["chair", "maison"]]],
    ["Guarda! L'orsacchiotto è sul letto!|Regarde ! Le nounours est sur le lit !|¡Mira! ¡El osito está encima de la cama!", [["The teddy bear is on the bed.", "ou"]]],
    ["Adesso Max è felice.|Maintenant, Max est de bonne humeur. À toi : Sono felice.|Ahora Max está feliz. Te toca: Sono felice.", [["I'm happy.", "je-suis"]], "Sono felice."],
  ]),
  histoire("a-la-plage", "🏖️", "Un giorno in spiaggia|Une journée à la plage|Un día en la playa", [
    ["Fa caldo. Lily e Max vanno in spiaggia.|Il fait chaud. Lily et Max vont à la plage.|Hace calor. Lily y Max van a la playa.", [["hot", "meteo"], ["beach", "plage"]]],
    ["Lily vede un granchio.|Lily voit un crabe.|Lily ve un cangrejo.", [["crab", "mer"]]],
    ["Max vede una barca sul mare.|Max voit un bateau sur la mer.|Max ve un barco en el mar.", [["boat", "transports"], ["sea", "plage"]]],
    ["Trovano una conchiglia.|Ils trouvent un coquillage.|Encuentran una concha.", [["shell", "plage"]]],
    ["Mangiano un gelato. Gnam!|Ils mangent une glace. Miam !|Se comen un helado. ¡Ñam!", [["ice cream", "gouter"]]],
    ["Che bella giornata!|Quelle belle journée ! À toi : Mi piace la spiaggia!|¡Qué buen día! Te toca: Mi piace la spiaggia!", [["beach", "plage"]], "Mi piace la spiaggia!"],
  ]),
  histoire("dans-la-boite", "📦", "Che cosa c'è nella scatola?|Qu'y a-t-il dans la boîte ?|¿Qué hay en la caja?", [
    ["Lily ha una grande scatola. Che cosa c'è nella scatola?|Lily a une grande boîte. Qu'y a-t-il dans la boîte ?|Lily tiene una caja grande. ¿Qué hay en la caja?", [["box", "objets"]]],
    ["È una macchina? No.|Est-ce une voiture ? Non.|¿Es un coche? No.", [["car", "transports"]]],
    ["È un libro? No.|Est-ce un livre ? Non.|¿Es un libro? No.", [["book", "objets"]]],
    ["È una bambola? No.|Est-ce une poupée ? Non.|¿Es una muñeca? No.", [["doll", "objets"]]],
    ["Miao! È un gattino!|Miaou ! C'est un bébé chat !|¡Miau! ¡Es un gatito!", [["cat", "animaux"], ["baby", "famille"]]],
    ["Ciao, gattino!|Bonjour, petit chat ! À toi : Ciao, gattino!|¡Hola, gatito! Te toca: Ciao, gattino!", [["Hello!", "politesse"]], "Ciao, gattino!"],
  ]),
  histoire("heure-du-dodo", "🌙", "L'ora della nanna|L'heure du dodo|La hora de dormir", [
    ["È notte. La luna è nel cielo.|C'est la nuit. La lune est dans le ciel.|Es de noche. La luna está en el cielo.", [["night", "temps"], ["moon", "temps"]]],
    ["Lily ha sonno.|Lily a sommeil.|Lily tiene sueño.", [["tired", "emotions"]]],
    ["Lily fa il bagno.|Lily prend son bain.|Lily se baña.", [["bath", "maison"]]],
    ["Lily si lava i denti.|Lily se brosse les dents.|Lily se cepilla los dientes.", [["toothbrush", "maison"]]],
    ["Lily legge un libro a letto.|Lily lit un livre dans son lit.|Lily lee un libro en la cama.", [["book", "objets"], ["bed", "maison"]]],
    ["Buonanotte, Lily. Sogni d'oro!|Bonne nuit, Lily. Fais de beaux rêves ! À toi : Buonanotte!|Buenas noches, Lily. ¡Dulces sueños! Te toca: Buonanotte!", [["Good night!", "temps"]], "Buonanotte!"],
  ]),
];
