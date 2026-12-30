/**
 * Tests sans navigateur du parcours complet (npx tsx tests/parcours.test.ts) — ADR-031 à ADR-036 :
 * contenus (espagnol, images), ordre et ouverture des niveaux, dialogues, histoires, jeux, cours de l'adulte, sauvegarde, voix.
 * Affiche « OK n » ou lève une erreur. À lancer après toute modification d'un contenu.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { LECONS_ADULTE, NIVEAUX_ADULTE, comparerSaisie, exercicesDe, leconSuivante, motsARevoir, nombreDeMotsARevoir, phraseComplete, questionsBilan, questionsDepart, revisionsPour, textesItaliensAdulte } from "../src/contenus/adulte";
import { fusionner, fusionnerAdulte } from "../src/donnees/fusion";
import { serieDeJours } from "../src/composants/Adulte";
import { melanger } from "../src/composants/LeconAdulte";
import { DIALOGUES } from "../src/contenus/dialogues";
import { HISTOIRES } from "../src/contenus/histoires";
import { HISTOIRES_SIMPLES } from "../src/contenus/histoires-simples";
import { COULEURS_MOTS, imageDe } from "../src/contenus/images";
import { COLORIAGES, ORDRES, consigneZone } from "../src/contenus/jeux-plus";
import { ACTIVITES, GROUPES, NIVEAUX, estOuverte, etapeSuivante, niveauOuvert, prochaineEtape } from "../src/contenus/parcours";
import { ILES, LECONS, MOTS_NIVEAU_1, TOUS_LES_MOTS } from "../src/contenus/vocabulaire";
import { CONSIGNES } from "../src/metier/consignes";
import { FICHES, partieBingo, partiePuzzle, partieSimon } from "../src/metier/jeux";
import { traduire } from "../src/metier/langue";
import { ACCESSOIRES, AGES, TOUS_LES_MEUBLES } from "../src/metier/recompenses";
import { ES } from "../src/contenus/traductions-es";
import { signature } from "../src/metier/jeu";
import { adapterAuxPlaces } from "../src/metier/sauvegarde";
import { fichierVoix } from "../src/metier/voix";
import { textesAEnregistrer } from "../scripts/voix/textes";

let n = 0;
const ok = (c: unknown, m = "") => { assert.ok(c, m); n++; };
const public_ = (f: string) => new URL("../public/" + f, import.meta.url);
const existe = (it: string, cat: string) => ILES.some((i) => i.cle === cat && i.lecons.some((l) => l.mots.some((m) => m.img === it)));

// --- Contenus : chaque mot a sa traduction espagnole et une vraie image ---
ok(ILES.filter((i) => i.niveau === 1 && !i.bonus).length === 31 && ILES.filter((i) => i.niveau === 2).length === 8 && ILES.filter((i) => i.bonus).length === 4, "31 îles au niveau 1, 8 au niveau 2, 4 de saison");
ok(ILES.slice(0, 5).map((i) => i.cle).join() === "politesse,couleurs,chiffres,formes,alphabet", "ordre d'apprentissage : saluer, couleurs, chiffres, formes, alphabet");
ok(ILES.findIndex((i) => i.cle === "jours") < 10, "les jours de la semaine sont au début");
for (const ile of ILES) {
  ok(ile.titreEs && ile.titreIt && ile.lecons.length > 0, ile.cle);
  for (const l of ile.lecons) {
    ok(l.mots.length >= 2 && l.mots.length <= 4, `${l.id} : 2 à 4 mots`);
    for (const m of l.mots) {
      ok(m.es && m.fr, `traduction de ${m.it}`);
      let img = imageDe(m.it, m.cat);
      if (img.type === "lettre") img = img.exemple;
      ok(!(img.type === "emoji"), `${m.cat}|${m.it} doit avoir une image dessinée ou un fichier, pas un emoji du téléphone`);
      if (img.type === "fichier") ok(existsSync(public_(img.valeur.replace(/^.*\/images\//, "images/"))), `fichier image de ${m.it}`);
    }
  }
}
ok(new Set(LECONS.map((l) => l.id)).size === LECONS.length && new Set([...LECONS.map((l) => l.id), ...ACTIVITES.map((a) => a.id)]).size === LECONS.length + ACTIVITES.length, "identifiants uniques");
ok(MOTS_NIVEAU_1.length > 300 && TOUS_LES_MOTS.length === MOTS_NIVEAU_1.length + 62, `${MOTS_NIVEAU_1.length} mots au niveau 1, 62 phrases au niveau 2`);
for (const c of Object.values(CONSIGNES)) ok(c.fr && c.it && c.es, "consigne en trois langues");

// --- Parcours : ouverture des niveaux et des leçons ---
const vide = {};
ok(estOuverte("politesse-1", vide) && !estOuverte("politesse-2", vide) && !estOuverte("couleurs-1", vide), "au début : seule la première leçon est ouverte");
ok(prochaineEtape(vide)?.id === "politesse-1");
ok(!niveauOuvert(2, vide) && !niveauOuvert(3, vide) && !niveauOuvert(4, vide) && niveauOuvert(1, vide));
ok(estOuverte("halloween-1", vide) && estOuverte("noel-2", vide), "les îles de saison sont toujours ouvertes");
ok(!estOuverte("dialogue-bonjour", vide) && estOuverte("dialogue-bonjour", vide, true) && estOuverte("tracer-3", vide, true), "le parent peut tout ouvrir");
// Une leçon déjà faite reste ouverte même si une leçon nouvelle est passée devant elle (changement d'ordre du 26/12/2026).
const ancien = { "politesse-1": 3, "politesse-2": 2, "couleurs-1": 3, "couleurs-2": 3, "couleurs-3": 3, "chiffres-1": 3, "chiffres-2": 3, "chiffres-3": 3, "animaux-1": 2, "fruits-1": 1 };
ok(estOuverte("animaux-1", ancien) && estOuverte("fruits-1", ancien), "leçons déjà faites : toujours ouvertes");
ok(prochaineEtape(ancien)?.id === "formes-1", "une enfant qui a déjà joué est envoyée vers les nouvelles îles du début : " + prochaineEtape(ancien)?.id);
const n1 = GROUPES.filter((g) => g.niveau === 1 && !g.bonus).flatMap((g) => g.etapes);
const moitie = Object.fromEntries(n1.slice(0, Math.ceil(n1.length / 2)).map((e) => [e.id, 1]));
ok(niveauOuvert(2, moitie) && !niveauOuvert(3, moitie), "le niveau 2 s'ouvre à la moitié du niveau 1");
ok(niveauOuvert(4, moitie) === GROUPES.find((g) => g.cle === "alphabet")!.etapes.every((e) => moitie[e.id]), "le niveau 4 dépend de l'île ABC");
ok(niveauOuvert(4, Object.fromEntries(GROUPES.find((g) => g.cle === "alphabet")!.etapes.map((e) => [e.id, 1]))), "île ABC finie : le niveau 4 s'ouvre");
const tout = Object.fromEntries(GROUPES.flatMap((g) => g.etapes).map((e) => [e.id, 3]));
ok(prochaineEtape(tout) === null && NIVEAUX.every((x) => niveauOuvert(x.n, tout)));
ok(etapeSuivante("politesse-1")?.id === "politesse-2" && etapeSuivante("dialogue-bonjour")?.id === "dialogue-age" && etapeSuivante("dialogue-dodo")?.id === undefined && etapeSuivante("halloween-2") === undefined, "étape suivante dans le même niveau");
ok(GROUPES.filter((g) => g.niveau === 3).flatMap((g) => g.etapes).length === DIALOGUES.length && GROUPES.filter((g) => g.niveau === 4).length === 5);

// --- Niveaux 3 et 4 : contenus cohérents ---
for (const d of DIALOGUES) {
  ok(d.repliques.length >= 4 && d.repliques.length <= 7 && d.questions.length >= 2, d.id);
  for (const r of d.repliques) ok(r.it && r.fr && r.es);
  for (const q of d.questions) {
    ok(q.choix.length >= 2 && new Set(q.choix.map((c) => c.it)).size === q.choix.length, `${d.id} : réponses différentes`);
    if (q.montre) ok(existe(q.montre[0], q.montre[1]), `${d.id} : image ${q.montre[0]}`);
    for (const c of q.choix) if (c.image) ok(existe(c.image[0], c.image[1]), `${d.id} : image ${c.image[0]}`);
    // Deux réponses d'une même question n'ont jamais la même image (l'enfant qui ne lit pas doit les distinguer).
    const images = q.choix.filter((c) => c.image).map((c) => c.image!.join("|"));
    ok(new Set(images).size === images.length, `${d.id} : images différentes`);
  }
}
for (const a of ACTIVITES) {
  if (a.sorte === "dialogue") ok(a.dialogue);
  else if (a.sorte === "tracer") ok(a.lettres && a.lettres.length >= 4 && a.lettres.every((l) => l.length === 1));
  else {
    ok(a.mots && a.mots.length >= 4, a.id);
    if (a.sorte === "epeler" || a.sorte === "sons") for (const m of a.mots!) ok(/^[a-z]+$/.test(m.it), `${a.id} : « ${m.it} » sans espace ni majuscule`);
    if (a.sorte === "phrase") for (const m of a.mots!) ok(m.it.split(" ").length >= 2 && new Set(m.it.split(" ")).size === m.it.split(" ").length, `${a.id} : mots tous différents dans « ${m.it} »`);
    if (a.sorte === "lire") ok(new Set(a.mots!.map(signature)).size === a.mots!.length, `${a.id} : images différentes`);
  }
}

// --- Histoires : les contes de 1900 sont partis, 15 histoires d'aujourd'hui + 5 personnalisées , pas encore de chansons italiennes (ADR-043) ---
ok(HISTOIRES_SIMPLES.length === 15 && HISTOIRES.filter((h) => h.sorte === "histoire").length === 20 && HISTOIRES.filter((h) => h.sorte === "comptine").length === 0);
ok(!HISTOIRES.some((h) => h.sorte === "histoire" && h.audio), "plus aucun conte enregistré de 1900");
for (const h of HISTOIRES_SIMPLES) {
  ok(h.pages.length === 6 && !!h.pages[5].dire && h.titreEs, h.id);
  for (const p of h.pages) {
    ok(p.espagnol && p.francais && p.affiche.split(" ").length <= 12, `${h.id} : page courte et traduite (« ${p.affiche} »)`);
    for (const [mot, cat] of p.images) ok(cat && existe(mot, cat), `${h.id} : image ${mot}`);
  }
}

// --- Jeux ---
ok(ORDRES.length >= 12 && ORDRES.every((o) => o.it && o.fr && o.es && o.emoji));
ok(partieSimon(ORDRES, "petit").every((m) => m.simon) && partieSimon(ORDRES, "grand")[0].simon && partieSimon(ORDRES, "grand").length === 8, "Simon : pas de piège pour les petits, jamais au premier ordre");
for (const c of COLORIAGES) for (const z of c.zones) { ok(z.couleur in COULEURS_MOTS && z.formes.length > 0, `${c.id}/${z.id}`); ok(/^Colora (il |la |lo |l'|i |le |gli )[a-zàèéìòù' ]+ di [a-z]+\.$/.test(consigneZone(z)), consigneZone(z)); }
ok(COLORIAGES.every((c) => new Set(c.zones.map((z) => z.id)).size === c.zones.length && new Set(c.zones.map((z) => z.it)).size === c.zones.length), "zones distinctes dans chaque coloriage");
const quelques = LECONS.slice(0, 3).flatMap((l) => l.mots);
ok(partieBingo(quelques).length === 9 && new Set(partieBingo(quelques).map(signature)).size === 9, "bingo : 9 dessins différents");
ok(partiePuzzle(quelques).length === 3 && partiePuzzle(quelques).every((m) => imageDe(m.it, m.cat).type === "fichier"), "puzzle : 3 dessins découpables");

ok(COLORIAGES.length === 16 && new Set(COLORIAGES.map((c) => c.id)).size === 16, "16 coloriages");
for (const c of COLORIAGES) for (const d of c.decor ?? []) ok(c.zones.some((z) => z.id === d.apres), `${c.id} : le décor suit une zone qui existe`);
ok(!COLORIAGES.some((c) => c.zones.some((z) => z.couleur === "white")), "jamais de zone à colorier en blanc (on ne verrait pas la différence)");

// --- Espagnol : chaque texte passé à tr("…") et chaque nom de jeu, de cadeau ou d'âge a sa traduction ---
const sources = (rep: string): string[] => readdirSync(rep).flatMap((f) => { const c = `${rep}/${f}`; return statSync(c).isDirectory() ? sources(c) : /\.tsx?$/.test(f) ? [c] : []; });
let cles = 0;
for (const f of sources(new URL("../src", import.meta.url).pathname)) {
  if (/traductions-es\.ts$|useTr\.ts$/.test(f)) continue; // leurs commentaires montrent des exemples de tr("…")
  for (const m of readFileSync(f, "utf8").matchAll(/\btr\("((?:[^"\\]|\\.)+)"/g)) { const cle = JSON.parse(`"${m[1]}"`) as string; ok(ES[cle], `pas de traduction espagnole pour « ${cle} » (${f.split("/src/")[1]})`); cles++; }
}
ok(cles > 120, `${cles} textes traduits dans les écrans`);
for (const x of [...ACCESSOIRES, ...TOUS_LES_MEUBLES, ...AGES, ...Object.values(FICHES)]) ok(ES[x.fr], `pas de traduction espagnole pour « ${x.fr} »`);
ok(traduire("Il te manque {0} étoiles. Joue pour en gagner !", "es", 3) === "Te faltan 3 estrellas. ¡Juega para ganar más!" && traduire("Texte inconnu", "es") === "Texte inconnu" && traduire("Annuler", "fr") === "Annuler", "traduire : valeurs insérées, repli sur le français");

// --- Sauvegarde : un code de l'édition famille se range dans les places de l'édition publique ---
const inst = { version: 1 as const, enfants: { alessia: { compagnon: 1, progres: null, reglages: null }, eleanor: { compagnon: 2, progres: null, reglages: null } }, reglages: null, famille: { liste: [{ cle: "alessia", prenom: "A" }, { cle: "eleanor", prenom: "E" }], maj: 5 } };
const adapte = adapterAuxPlaces(inst, ["enfant1", "enfant2", "enfant3", "enfant4"]);
ok(Object.keys(adapte.enfants).join() === "enfant1,enfant2" && (adapte.famille as { liste: { cle: string; prenom: string }[] }).liste.map((p) => `${p.cle}=${p.prenom}`).join() === "enfant1=A,enfant2=E", "places adaptées");
ok(adapterAuxPlaces(inst, ["alessia", "eleanor", "enfant3", "enfant4"]) === inst, "même édition : rien ne change");

// --- Cours de l'adulte « Il mio italiano » (ADR-044) ---
ok(LECONS_ADULTE.length === 120 && ["B2", "C1"].every((n) => LECONS_ADULTE.filter((l) => l.niveau === n).length === 24) && LECONS_ADULTE.filter((l) => l.niveau === "B1").length === 24 && LECONS_ADULTE.filter((l) => l.niveau === "A1").length === 24 && LECONS_ADULTE.filter((l) => l.niveau === "A2").length === 24 && new Set(LECONS_ADULTE.map((l) => l.id)).size === LECONS_ADULTE.length, "leçons de l'adulte : identifiants uniques");
for (const l of LECONS_ADULTE) {
  ok(new RegExp(`^${l.niveau.toLowerCase()}-\\d\\d$`).test(l.id) && l.titreIt && l.titre && l.objectif, `${l.id} : titres et objectif`);
  ok(l.dialogue.length >= 4 && l.dialogue.every((r) => r.qui && r.it && r.fr), `${l.id} : dialogue complet`);
  ok(l.vocabulaire.length >= 10 && l.vocabulaire.every((m) => m.it && m.fr), `${l.id} : au moins 10 mots`);
  ok(new Set(l.vocabulaire.map((m) => m.it)).size === l.vocabulaire.length && new Set(l.vocabulaire.map((m) => m.fr)).size === l.vocabulaire.length, `${l.id} : pas de mot en double`);
  ok(l.grammaire.titre && l.grammaire.lignes.length >= 2 && l.grammaire.tableau.length >= 4 && l.grammaire.tableau.every((r) => r.length === 2 && r[0] && r[1]), `${l.id} : grammaire`);
  ok(l.exercices.length >= 5, `${l.id} : au moins 5 exercices écrits`);
  const exos = exercicesDe(l);
  ok(exos.length >= l.exercices.length + 8, `${l.id} : exercices fabriqués à partir du vocabulaire et du dialogue`);
  // ADR-050 : chaque leçon finit par écrire un mot, une dictée, dire une phrase — dans cet ordre, tout à la fin.
  ok(exos.slice(-3).map((e) => e.type).join() === "ecris,dictee,parle", `${l.id} : les trois exercices actifs à la fin`);
  for (const e of exos) {
    if (e.type === "ordre") {
      const mots = e.it.split(" ");
      ok(mots.length >= 3 && mots.length <= 8 && e.fr, `${l.id} : phrase à remettre en ordre « ${e.it} »`);
      ok(melanger(mots, e.it).slice().sort().join() === mots.slice().sort().join(), "le mélange garde tous les mots");
    } else if (e.type === "ecris" || e.type === "dictee" || e.type === "parle") {
      // Le texte à écrire ou à dire vient du vocabulaire ou du dialogue : il est donc déjà enregistré.
      ok(e.it && e.fr && fichierVoix(e.it) && comparerSaisie(e.it, e.it) === "juste", `${l.id} : exercice actif « ${e.it} »`);
      if (e.type === "ecris") ok(l.vocabulaire.some((m) => m.it === e.it && m.fr === e.fr) && !/[/(…]/.test(e.it), `${l.id} : mot à écrire « ${e.it} »`);
    } else {
      ok(e.choix.length >= 3 && new Set(e.choix).size === e.choix.length, `${l.id} : au moins 3 réponses différentes (${e.choix.join(" / ")})`);
      if (e.type === "trou") ok(e.phrase.split("___").length === 2 && !phraseComplete(e).includes("___") && e.fr, `${l.id} : un seul trou dans « ${e.phrase} »`);
    }
  }
}
for (const t of textesItaliensAdulte()) ok(fichierVoix(t), `voix de l'adulte : ${t}`);
// Révision des exercices ratés (ADR-047) : pas ceux de la leçon en cours, pas les clés inconnues, au plus 5.
{
  const r = revisionsPour(["a1-01#0", "a1-02#3", "zz#1", "a1-01#999", "a1-03#1"], "a1-02");
  ok(r.length === 2 && r[0].cle === "a1-01#0" && r[0].lecon.id === "a1-01" && r[1].cle === "a1-03#1" && JSON.stringify(r[0].exercice) === JSON.stringify(exercicesDe(LECONS_ADULTE[0])[0]), "révisions retrouvées par leur clé");
  ok(revisionsPour(Array.from({ length: 9 }, (_, i) => `a1-01#${i}`), "a1-05").length === 5 && revisionsPour([], "a1-01").length === 0, "au plus 5 révisions par leçon");
}
// Saisie au clavier (ADR-050) : majuscules, ponctuation et apostrophes pardonnées ; accents signalés mais comptés justes.
ok(comparerSaisie("  come STAI ", "Come stai?") === "juste" && comparerSaisie("l’amico", "l'amico") === "juste" && comparerSaisie("perche", "perché") === "accent" && comparerSaisie("gato", "gatto") === "faux" && comparerSaisie("", "ciao") === "faux" && comparerSaisie("?!", "ciao") === "faux", "comparaison de la saisie");
// Révision espacée des mots (ADR-050).
{
  const faites = ["a1-01", "a1-02"];
  const tous = motsARevoir(faites, {}, 100, 1000);
  ok(tous.length === new Set([...LECONS_ADULTE[0].vocabulaire, ...LECONS_ADULTE[1].vocabulaire].map((m) => m.it)).size && tous[0].it === LECONS_ADULTE[0].vocabulaire[0].it, "mots nouveaux : tous ceux des leçons faites, une fois chacun");
  ok(motsARevoir(faites, {}, 100).length === 15 && motsARevoir([], {}, 100).length === 0, "une séance de 15 mots au plus ; rien sans leçon faite");
  const fiches: Record<string, [number, number]> = Object.fromEntries(tous.map((m, i) => [m.it, [1, i === 3 ? 90 : i === 5 ? 99 : 200]]));
  const dus = motsARevoir(faites, fiches, 100);
  ok(dus.length === 2 && dus[0].it === tous[3].it && dus[1].it === tous[5].it && nombreDeMotsARevoir(faites, fiches, 100) === 2, "mots dus : seulement ceux dont le jour est arrivé, le plus en retard d'abord");
}
// Bilans et test de départ (ADR-051).
for (const [niveau] of NIVEAUX_ADULTE) {
  const q = questionsBilan(niveau);
  ok(q.length === 20 && new Set(q.map((x) => x.cle.split("#")[0])).size === 20 && q.every((x) => x.cle.startsWith(niveau.toLowerCase()) && revisionsPour([x.cle], "zz").length === 1 && JSON.stringify(revisionsPour([x.cle], "zz")[0].exercice) === JSON.stringify(x.exercice)), `bilan ${niveau} : 20 questions, une par leçon, retrouvables par leur clé`);
  const d = questionsDepart(niveau);
  ok(d.length === 5 && d.every((x) => x.cle.startsWith(niveau.toLowerCase()) && ["trou", "choix", "ordre", "ecoute"].includes(x.exercice.type)), `test de départ ${niveau} : 5 questions`);
}
ok(leconSuivante({})?.id === "a1-01" && leconSuivante({ "a1-01": 1 })?.id === "a1-02" && leconSuivante({}, "B1")?.id === "b1-01" && leconSuivante({ "b1-01": 1 }, "B1")?.id === "b1-02" && leconSuivante(Object.fromEntries(LECONS_ADULTE.map((l) => [l.id, 1]))) === null, "leçon suivante, avec ou sans niveau de départ");
ok(leconSuivante(Object.fromEntries(LECONS_ADULTE.filter((l) => l.niveau !== "A1").map((l) => [l.id, 1])), "B1")?.id === "a1-01", "tout fait à partir du niveau de départ : on propose les leçons d'avant");
// Fusion des progrès de l'adulte entre deux appareils (ADR-049).
{
  const A = { lecons: { "a1-01": { score: 80, fois: 2 } }, jours: ["2026-12-28"], aRevoir: ["a1-01#2"], mots: { ciao: [2, 50] as [number, number], grazie: [0, 10] as [number, number] }, bilans: { A1: { score: 70, jour: "2026-12-28" } }, maj: 10 };
  const B = { lecons: { "a1-01": { score: 90, fois: 1 }, "a1-02": { score: 60, fois: 1 } }, jours: ["2026-12-29"], aRevoir: [], mots: { ciao: [1, 40] as [number, number], prego: [3, 70] as [number, number] }, bilans: { A1: { score: 85, jour: "2026-12-29" } }, depart: "A2", maj: 20 };
  const f = fusionnerAdulte(A, B)!;
  ok(f.lecons["a1-01"].score === 90 && f.lecons["a1-01"].fois === 2 && f.lecons["a1-02"].score === 60 && f.jours.join() === "2026-12-28,2026-12-29", "fusion adulte : meilleur score, union des jours");
  ok(f.mots.ciao.join() === "2,50" && f.mots.grazie.join() === "0,10" && f.mots.prego.join() === "3,70" && f.bilans.A1.score === 85, "fusion adulte : fiche de mot la plus avancée, meilleur bilan");
  ok(f.aRevoir.length === 0 && f.depart === "A2" && f.maj === 20 && (() => { const g = fusionnerAdulte(B, A)!; return g.lecons["a1-01"].score === 90 && g.lecons["a1-01"].fois === 2 && g.mots.ciao.join() === "2,50" && g.aRevoir.length === 0 && g.depart === "A2" && g.bilans.A1.score === 85 && g.jours.join() === f.jours.join(); })(), "fusion adulte : à revoir et départ du côté le plus récent, dans les deux sens");
  ok(fusionnerAdulte(null, A) === A && fusionnerAdulte(A, undefined) === A && fusionnerAdulte(null, null) === null, "fusion adulte : un seul côté");
  const vide = { version: 1 as const, enfants: {}, reglages: null };
  ok(fusionner({ ...vide, adulte: A }, vide).adulte === A && fusionner(vide, { ...vide, adulte: B }).adulte === B && fusionner(vide, vide).adulte === null, "l'instantané transporte les progrès de l'adulte");
}
ok(melanger([1, 2, 3, 4, 5], "a").join() === melanger([1, 2, 3, 4, 5], "a").join(), "le mélange est fixe");
ok(serieDeJours(["2026-12-26", "2026-12-27", "2026-12-28"], "2026-12-28") === 3 && serieDeJours(["2026-12-26", "2026-12-27"], "2026-12-28") === 2 && serieDeJours(["2026-12-25"], "2026-12-28") === 0 && serieDeJours([], "2026-12-28") === 0, "série de jours de l'adulte");

// --- Voix : chaque texte italien dit par l'appli a son enregistrement ---
const textes = textesAEnregistrer();
ok(textes.length > 800, `${textes.length} textes`);
const manquants = textes.filter((t) => !fichierVoix(t.texte, "it", t.voix === "m" ? "m" : undefined) || !existsSync(public_(`voix/${fichierVoix(t.texte, "it", t.voix === "m" ? "m" : undefined)}.mp3`)));
ok(manquants.length === 0, `${manquants.length} textes sans enregistrement (relance scripts/voix) : ${manquants.slice(0, 8).map((t) => t.texte).join(" | ")}`);
for (const m of TOUS_LES_MOTS) ok(fichierVoix(m.it), `voix de ${m.it}`);
const rapport = JSON.parse(readFileSync(new URL("../scripts/voix/rapport.json", import.meta.url), "utf8")) as Record<string, unknown>;
ok(Object.keys(rapport).length <= textes.length * 0.08, `${Object.keys(rapport).length} enregistrements non reconnus par le contrôle automatique (8 % au plus)`);
console.log("OK", n);
