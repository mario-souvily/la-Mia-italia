/**
 * robot-nouveautes.mjs — Robot qui JOUE aux nouveautés de l'ADR-027 dans un vrai navigateur (Chrome sans écran).
 * Lancer : `npx next build && npx serve@14 out -l 4173 &` puis `node tests/robot-nouveautes.mjs`
 * (variable PLAYWRIGHT = chemin de playwright-core si elle n'est pas dans node_modules ; CAPTURES = dossier d'images).
 * Vérifie : carte, 4 mini-jeux (bonne et mauvaise réponse), maison (achat, refus, tenue), album, mots de la famille
 * (ajout avec photo, jeu), bilan du parent, jeu à deux, profil sans progrès, et qu'aucune erreur JavaScript n'apparaît.
 * La voix est remplacée par un faux qui note les phrases (pas de son dans le robot).
 */
import { FAUSSE_VOIX, VOIX } from "./outils-robot.mjs";
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const CAPTURES = process.env.CAPTURES;
let n = 0;
const erreurs = [];
const ok = (c, m) => { if (!c) throw new Error("ÉCHEC : " + m); n++; };
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function ouvrir(graine) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: false });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => erreurs.push(`${p.url()} : ${e.message}`));
  p.on("console", (m) => { if (m.type() === "error" && !/favicon|404/.test(m.text())) erreurs.push(`${p.url()} console : ${m.text()}`); });
  await p.addInitScript(FAUSSE_VOIX, VOIX);
  await p.addInitScript((g) => {
    if (!localStorage.getItem("lmi.reglages")) localStorage.setItem("lmi.reglages", JSON.stringify({ tutorielVu: true })); // le tutoriel a son propre test (robot-parcours)
    if (g && !localStorage.getItem("lmi.graine")) { localStorage.setItem("lmi.graine", "1"); for (const [k, v] of Object.entries(g)) localStorage.setItem(k, JSON.stringify(v)); }
  }, graine);
  return p;
}
const progres = (p, e) => p.evaluate((x) => JSON.parse(localStorage.getItem(`lmi.progres.${x}`) ?? "{}"), e);
const photo = async (p, nom) => { if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/${nom}.png`, fullPage: true }); };
const LECONS = ["politesse-1", "politesse-2", "couleurs-1", "couleurs-2", "couleurs-3", "chiffres-1", "chiffres-2", "chiffres-3", "animaux-1", "animaux-2", "animaux-3"];
const graine = { "lmi.progres.alessia": { lecons: Object.fromEntries(LECONS.map((l) => [l, 3])), mots: { rosso: { ok: 4, ko: 0 } }, jours: [] } };
const fin = (p) => p.getByRole("button", { name: "Ancora!" }).waitFor({ timeout: 60000 });

// ---------- A. Carte ----------
let p = await ouvrir(graine);
await p.goto(`${BASE}/carte/alessia/`);
await p.waitForSelector("[data-etoiles]");
ok((await p.getAttribute("[data-etoiles]", "data-etoiles")) === "33", "33 étoiles sur la carte");
for (const t of ["Storie", "Giochi", "La mia casa", "Figurine"]) ok(await p.getByRole("link", { name: t }).count(), `tuile ${t}`);
await photo(p, "carte");

// ---------- B. Mini-jeux ----------
await p.getByRole("link", { name: "Giochi" }).click();
await p.waitForURL("**/jeux/alessia/");
await p.getByRole("link", { name: "Memory" }).waitFor();
for (const t of ["Memory", "Trascina", "L'intruso", "Sì o no?", "Ascolta e trova"]) ok(await p.getByRole("link", { name: t }).count(), `jeu ${t}`);
await photo(p, "jeux");

// Vrai ou faux : tout juste → 3 étoiles
await p.getByRole("link", { name: "Sì o no?" }).click();
await p.waitForSelector('[data-jeu="vraifaux"]');
await photo(p, "vraifaux");
for (let i = 0; i < 12 && (await p.locator('[data-jeu="vraifaux"]').count()); i++) {
  const vrai = await p.getAttribute('[data-jeu="vraifaux"]', "data-vrai");
  await p.locator(`[data-reponse="${vrai}"]:not([disabled])`).click();
  await p.waitForTimeout(2500);
}
await fin(p);
let pr = await progres(p, "alessia");
ok(pr.bonus === 3, `vrai/faux juste : bonus 3 (${pr.bonus})`);
ok(Object.keys(pr.journal ?? {}).length === 1 && Object.values(pr.journal)[0].ok.length >= 4, "journal rempli");
ok((await p.getByText("pour la maison").count()) === 1, "message étoiles");
await photo(p, "bravo-jeu");
// Rejouer en se trompant partout → 1 étoile, pas de plantage
await p.getByRole("button", { name: "Ancora!" }).click();
await p.waitForSelector('[data-jeu="vraifaux"]');
for (let i = 0; i < 12 && (await p.locator('[data-jeu="vraifaux"]').count()); i++) {
  const vrai = await p.getAttribute('[data-jeu="vraifaux"]', "data-vrai");
  await p.locator(`[data-reponse="${vrai === "oui" ? "non" : "oui"}"]:not([disabled])`).click();
  await p.waitForTimeout(2500);
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 4, `vrai/faux faux : +1 (${pr.bonus})`);
ok((await p.getByText("Non mollare!").count()) === 1, "message doux à 1 étoile");

// Memory
await p.goto(`${BASE}/jeux/alessia/memory/`);
await p.waitForSelector('[data-jeu="memory"]');
ok((await p.locator('[data-jeu="memory"] button').count()) === 6, "memory petit : 6 cartes");
await photo(p, "memory");
{
  const cartes = p.locator('[data-jeu="memory"] button');
  const mots = await cartes.evaluateAll((els) => els.map((e) => e.dataset.it));
  // un essai raté volontaire (deux cartes différentes), puis triple-clic pendant le verrou
  const j = mots.findIndex((m) => m !== mots[0]);
  await cartes.nth(0).click(); await cartes.nth(j).click();
  await cartes.nth(mots.findIndex((m, k) => k !== 0 && k !== j)).click({ force: true });
  ok((await p.locator('[data-etat="ouverte"]').count()) === 2, "jamais 3 cartes visibles");
  await p.waitForTimeout(1300);
  ok((await p.locator('[data-etat="ouverte"]').count()) === 0, "cartes retournées");
  for (const m of [...new Set(mots)]) {
    const idx = mots.map((x, k) => (x === m ? k : -1)).filter((k) => k >= 0);
    await cartes.nth(idx[0]).click(); await cartes.nth(idx[1]).click();
    await p.waitForTimeout(800);
  }
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 7, `memory : +3 (${pr.bonus})`);

// Intrus : une erreur volontaire puis juste
await p.goto(`${BASE}/jeux/alessia/intrus/`);
await p.waitForSelector('[data-jeu="intrus"]');
await photo(p, "intrus");
for (let i = 0; i < 8 && (await p.locator('[data-jeu="intrus"]').count()); i++) {
  const cible = await p.getAttribute('[data-jeu="intrus"]', "data-cible");
  if (i === 0) { await p.locator(`[data-jeu="intrus"] button:not([data-it="${cible}"])`).first().click(); await p.waitForTimeout(500); }
  await p.locator(`[data-jeu="intrus"] button[data-it="${cible}"]`).click();
  await p.waitForTimeout(2100);
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 9, `intrus avec 1 erreur : +2 (${pr.bonus})`);

// Glisser : vrai glisser à la souris, un mauvais dépôt, et la façon « toucher puis toucher »
await p.goto(`${BASE}/jeux/alessia/glisser/`);
await p.waitForSelector('[data-jeu="glisser"]');
await photo(p, "glisser");
const centre = async (sel) => { const r = await p.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const glisser = async (mot, cible) => {
  const [x1, y1] = await centre(`[data-etiquette="${mot}"]`);
  const [x2, y2] = await centre(`[data-depot="${cible}"]`);
  await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 }); await p.mouse.move(x2, y2, { steps: 4 }); await p.mouse.up();
};
let manche = 0;
while (await p.locator('[data-jeu="glisser"]').count()) {
  const mots = await p.locator("[data-etiquette]").evaluateAll((els) => els.map((e) => e.dataset.etiquette));
  if (!mots.length) { await p.waitForTimeout(400); continue; }
  if (manche === 0) {
    await glisser(mots[0], mots[1]); // mauvais dessin
    await p.waitForTimeout(600);
    ok((await p.locator(`[data-etiquette="${mots[0]}"]`).count()) === 1, "mauvais dépôt : l'étiquette reste");
    await p.locator(`[data-etiquette="${mots[0]}"]`).click(); // façon 2 : toucher le mot…
    await p.locator(`[data-depot="${mots[0]}"]`).click(); // …puis le dessin
    await p.waitForTimeout(500);
    ok((await p.locator(`[data-etiquette="${mots[0]}"]`).count()) === 0, "toucher-toucher : mot posé");
    for (const m of mots.slice(1)) { await glisser(m, m); await p.waitForTimeout(500); }
  } else for (const m of mots) { await glisser(m, m); await p.waitForTimeout(500); }
  manche++;
  await p.waitForTimeout(1900);
  ok(manche < 6, "le glisser se termine");
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 11, `glisser avec 1 erreur : +2 (${pr.bonus})`);
ok(manche === 3, `3 manches (${manche})`);

// ---------- C. Maison ----------
await p.goto(`${BASE}/maison/alessia/`);
await p.waitForSelector("[data-solde]");
ok((await p.getAttribute("[data-solde]", "data-solde")) === "44", "solde 44");
ok((await p.getAttribute("[data-age]", "data-age")) === "3", "âge : Strong (44 étoiles)");
await p.locator('[data-cadeau="a-bow"]').click();
ok((await p.getAttribute('[data-cadeau="a-bow"]', "data-etat")) === "porte", "nœud acheté et porté");
ok((await p.getAttribute("[data-solde]", "data-solde")) === "40", "solde 40 après le nœud");
await p.locator('[data-cadeau="a-crown"]').click(); // 20
await p.locator('[data-cadeau="a-hat"]').click(); // 10 → reste 10
ok((await p.getAttribute('[data-cadeau="a-hat"]', "data-etat")) === "porte" && (await p.getAttribute('[data-cadeau="a-crown"]', "data-etat")) === "achete", "un seul accessoire sur la tête");
await p.locator('[data-cadeau="a-wand"]').click(); // 14 : trop cher
ok((await p.getAttribute('[data-cadeau="a-wand"]', "data-etat")) === "cher" && (await p.getAttribute("[data-solde]", "data-solde")) === "10", "achat refusé sans étoiles");
ok((await p.evaluate(() => window.__dit.some((t) => t.includes("Il te manque 4 étoiles")))), "la voix dit ce qui manque");
await p.locator('[data-cadeau="a-hat"]').click(); // enlève
ok((await p.getAttribute('[data-cadeau="a-hat"]', "data-etat")) === "achete", "accessoire enlevé");
await p.locator('[data-cadeau="a-crown"]').click();
await p.getByRole("button", { name: "🛋️ Casa" }).click();
await p.locator('[data-cadeau="m-ball"]').click(); await p.locator('[data-cadeau="m-plant"]').click();
ok((await p.getAttribute("[data-solde]", "data-solde")) === "1", "solde 1");
ok((await p.getByRole("button", { name: "une plante", exact: true }).count()) === 1, "la plante est dans la pièce");
await p.reload(); await p.waitForSelector("[data-solde]");
ok((await p.getAttribute("[data-solde]", "data-solde")) === "1" && (await p.getAttribute('[data-cadeau="a-crown"]', "data-etat")) === "porte", "maison conservée après rechargement");
ok((await p.getAttribute("[data-age]", "data-age")) === "3", "dépenser ne fait pas rapetisser");
await photo(p, "maison");
await p.getByRole("button", { name: "🛋️ Casa" }).click(); await photo(p, "maison-meubles");

// ---------- D. Album ----------
await p.goto(`${BASE}/album/alessia/`);
await p.waitForSelector("[data-total]");
ok((await p.getAttribute("[data-total]", "data-total")) === String(await p.locator("[data-autocollant]").count()), "autant d'autocollants que de mots appris");
ok((await p.locator("[data-autocollant]").count()) === 36, `36 autocollants (${await p.locator("[data-autocollant]").count()})`);
ok((await p.locator('[data-autocollant="rosso"] [aria-label="brillant"]').count()) === 1, "rosso est brillant");
await p.waitForTimeout(900); // la consigne de l'écran est dite à l'arrivée : on attend qu'elle soit passée
await p.evaluate(() => (window.__dit = []));
await p.locator('[data-autocollant="rosso"]').click(); await p.waitForTimeout(700);
ok(await p.evaluate(() => window.__dit.join("|").includes("rosso")), "l'autocollant dit son mot");
await photo(p, "album");

// ---------- E. Espace parent : mots de la famille et bilan ----------
await p.goto(`${BASE}/parents/`);
const q = await p.getByText(/Combien font/).innerText();
const [x, y] = q.match(/\d+/g).map(Number);
await p.locator("#rep").fill(String(x * y)); await p.locator("#rep").press("Enter");
await p.waitForSelector('[data-section="bilan"]');
ok((await p.locator('[data-bilan="alessia"]').innerText()).includes("Mots acquis"), "bilan d'Alessia");
ok((await p.locator('[data-bilan="alessia"] button').count()) === 3, "trois phrases à dire");
ok((await p.locator('[data-bilan="eleanor"]').innerText()).includes("Pas encore de partie"), "bilan vide d'Eléanor");
await photo(p, "parent-bilan");

// ---------- E bis. Cours de l'adulte « Il mio italiano » (ADR-044) : une leçon entière ----------
await p.locator("[data-lien-adulte]").click();
await p.waitForSelector("[data-adulte-resume]");
ok((await p.locator("[data-adulte-lecon]").count()) === 120 && (await p.locator("[data-adulte-niveau]").count()) === 5, "120 leçons pour l'adulte, en cinq niveaux");
ok((await p.locator("[data-adulte-resume]").innerText()).includes("0 leçon sur"), "aucune leçon faite au départ");
await photo(p, "adulte-accueil");
await p.locator("[data-adulte-suivante]").click();
await p.waitForSelector('[data-temps="ascolta"]');
await p.evaluate(() => (window.__dit = []));
await p.getByRole("button", { name: /^Écouter : / }).first().click(); await p.waitForTimeout(400);
ok(await p.evaluate(() => window.__dit.join("|").includes("Buongiorno! Come sta?")), "le dialogue de l'adulte est dit");
await p.locator("[data-avancer]").click(); await p.waitForSelector('[data-temps="parole"]');
ok((await p.locator("[data-parola]").count()) >= 10, "le vocabulaire de la leçon");
await p.locator("[data-avancer]").click(); await p.waitForSelector('[data-temps="grammatica"]');
ok((await p.locator('[data-temps="grammatica"] tr').count()) >= 4, "le tableau de grammaire");
await photo(p, "adulte-grammaire");
await p.locator("[data-avancer]").click(); await p.waitForSelector("[data-exercice]");
// Le robot répond juste aux questions à choix. Pour une phrase à remettre en ordre, il ne connaît pas la réponse la
// première fois : il pose les mots à l'envers (faux), LIT la bonne réponse affichée, et la donne quand la phrase revient.
const apprises = new Map(); // phrase française → phrase italienne lue à l'écran
// `fin` : le sélecteur qui apparaît quand la suite d'exercices est terminée (bilan de la leçon, fin d'un bilan de niveau).
// `faux` : répondre faux exprès aux questions à choix (test de départ).
async function exercicesAdulte(fin = '[data-temps="bilan"]', faux = false) {
  const vu = { sortes: new Set(), fautes: 0, revisions: 0, questions: 0 };
  for (let k = 0; k < 80 && (await p.locator(fin).count()) === 0; k++) {
    const sorte = await p.locator("[data-exercice]").getAttribute("data-exercice");
    vu.sortes.add(sorte);
    vu.questions++;
    if (await p.locator("[data-revision]").count()) vu.revisions++;
    // Dire une phrase (ADR-050) : pas de micro dans le robot ; on se juge « bien dit » et on passe.
    if (sorte === "parle") {
      ok((await p.locator("[data-micro]").count()) === 1 && (await p.locator("[data-exercice] [data-lent]").count()) === 1, "exercice « parle » : micro et bouton lent");
      await p.locator('[data-parle="oui"]').click();
      continue;
    }
    let attendu = faux ? "faux" : "juste", fr = null;
    if (sorte === "ordre") {
      fr = await p.locator("[data-exercice] p.titre").innerText();
      const mots = p.locator("[data-mot]");
      if (apprises.has(fr) && !faux) for (const mot of apprises.get(fr).split(" ")) await p.locator(`[data-mot=${JSON.stringify(mot)}]:not([disabled])`).first().click();
      else { attendu = "faux"; for (let i = (await mots.count()) - 1; i >= 0; i--) await mots.nth(i).click(); }
    } else if (sorte === "ecris" || sorte === "dictee") {
      // Écrire (ADR-050) : le robot tape la réponse attendue EN MAJUSCULES et sans ponctuation finale : c'est pardonné.
      const bon = await p.locator("[data-saisie]").getAttribute("data-attendu");
      ok((await p.locator("[data-valider]").isDisabled()) && (await p.locator("[data-accent]").count()) === 6, "saisie : rien à vérifier tant que le champ est vide ; 6 touches d'accents");
      await p.locator("[data-saisie]").fill(faux ? "zzz" : bon.toUpperCase().replace(/[.!?]+$/, ""));
    } else await p.locator(faux ? "[data-choix]:not([data-bon])" : '[data-bon="oui"]').first().click();
    await p.locator("[data-valider]").click();
    const resultat = await p.locator("[data-resultat]").getAttribute("data-resultat");
    ok(resultat === attendu, `exercice « ${sorte} » corrigé (${resultat}, attendu ${attendu})`);
    if (resultat === "faux") { vu.fautes++; if (fr) apprises.set(fr, (await p.locator("[data-resultat]").innerText()).split(" : ")[1]); }
    if (k === 0) await photo(p, "adulte-exercice");
    await p.locator("[data-continuer]").click();
  }
  return vu;
}
const l1 = await exercicesAdulte();
ok(l1.sortes.size === 7, `les 7 sortes d'exercices sont passées (${[...l1.sortes].join(", ")})`);
ok(l1.fautes === 1 && l1.revisions === 0, `une phrase ratée, puis réussie quand elle revient à la fin (${l1.fautes} faute)`);
const bilanAdulte = await p.locator('[data-temps="bilan"]').innerText();
ok(/Leçon terminée : \d+ %/.test(bilanAdulte) && !bilanAdulte.includes("100 %") && bilanAdulte.includes("1 exercice à revoir"), "bilan de la leçon de l'adulte");
let pa = await p.evaluate(() => JSON.parse(localStorage.getItem("lmi.adulte")));
ok(pa.lecons["a1-01"].fois === 1 && pa.lecons["a1-01"].score > 50 && pa.jours.length === 1, "la leçon de l'adulte est enregistrée");
ok(pa.aRevoir.length === 1 && pa.aRevoir[0].startsWith("a1-01#"), "l'exercice raté est noté à revoir : " + pa.aRevoir.join());
await photo(p, "adulte-bilan");
await p.getByRole("link", { name: "Mes leçons" }).click();
await p.waitForSelector("[data-adulte-resume]");
ok((await p.locator("[data-adulte-resume]").innerText()).includes("1 leçon sur") && (await p.locator("[data-adulte-resume]").innerText()).includes("1 jour de suite"), "l'accueil de l'adulte compte la leçon et le jour");
ok((await p.locator("[data-adulte-a-revoir]").innerText()).includes("1 exercice à revoir"), "l'accueil annonce l'exercice à revoir");
ok((await p.locator("[data-adulte-suivante]").innerText()).includes("Mi chiamo Mario"), "la leçon suivante est proposée");
// Leçon suivante (ADR-047) : l'exercice raté dans la leçon 1 revient EN PREMIER, avec le rappel de sa règle.
await p.locator("[data-adulte-suivante]").click();
await p.waitForSelector('[data-temps="ascolta"]');
for (let i = 0; i < 3; i++) await p.locator("[data-avancer]").click();
await p.waitForSelector("[data-revision]");
ok((await p.locator("[data-revision]").innerText()).includes("Ciao! Buongiorno!") && (await p.locator("[data-revision]").innerText()).includes("Tu ou Lei"), "la révision dit de quelle leçon elle vient et rappelle la règle");
await photo(p, "adulte-revision");
const l2 = await exercicesAdulte();
ok(l2.revisions === 1 && l2.fautes === 1, `leçon 2 : une révision (réussie) et la nouvelle phrase ratée (${l2.revisions} révision, ${l2.fautes} faute)`);
pa = await p.evaluate(() => JSON.parse(localStorage.getItem("lmi.adulte")));
ok(pa.aRevoir.length === 1 && pa.aRevoir[0].startsWith("a1-02#"), "l'exercice revu et réussi sort de la liste, le nouveau raté y entre : " + pa.aRevoir.join());
// ---------- E ter. Les outils du cours de l'adulte (ADR-050, ADR-051, ADR-052) ----------
await p.getByRole("link", { name: "Mes leçons" }).click();
await p.waitForSelector("[data-adulte-outils]");
ok(/\d+ mots à revoir/.test(await p.locator("[data-adulte-parole]").innerText()) && (await p.locator("[data-adulte-test]").count()) === 0, "l'accueil annonce les mots à revoir ; plus de test de départ une fois une leçon faite");
ok((await p.locator("[data-adulte-bilan]").count()) === 5, "un bilan à la fin de chaque niveau");
// Rappel quotidien : dans un navigateur il est indisponible, et la case ne reste pas cochée.
await p.locator("[data-rappel-actif]").click();
await p.waitForSelector('[data-rappel-etat="indisponible"]');
ok(!(await p.locator("[data-rappel-actif]").isChecked()) && (await p.evaluate(() => JSON.parse(localStorage.getItem("lmi.rappel")).actif)) === false, "rappel : indisponible hors de l'appli installée, la case se décoche");
await photo(p, "adulte-outils");
// Révision des mots : 15 mots, le premier « pas su » revient à la fin, les autres sont sus.
await p.locator("[data-adulte-parole]").click();
await p.waitForSelector("[data-parole-voir]");
let cartes = 0;
for (; cartes < 40 && (await p.locator("[data-parole-fin]").count()) === 0; cartes++) {
  ok((await p.locator("[data-parole-it]").count()) === 0 && (await p.locator("[data-parole-fr]").innerText()).length > 0, "révision : le français d'abord, l'italien caché");
  await p.locator("[data-parole-voir]").click();
  ok((await p.locator("[data-parole-it]").innerText()).length > 0, "révision : l'italien se montre");
  if (cartes === 0) await photo(p, "adulte-parole");
  await p.locator(`[data-parole-su="${cartes === 0 ? "non" : "oui"}"]`).click();
}
ok(cartes === 16 && (await p.locator("[data-parole-fin]").innerText()).includes("14 sur 15"), `révision : 15 mots, celui qui n'était pas su est repassé (${cartes} cartes)`);
pa = await p.evaluate(() => JSON.parse(localStorage.getItem("lmi.adulte")));
ok(Object.keys(pa.mots).length === 15 && Object.values(pa.mots).filter(([b]) => b === 0).length === 15 && new Set(Object.values(pa.mots).map(([, j]) => j)).size === 1, "révision : 15 fiches créées (boîte 0 : premier passage), retour demain");
ok((await p.locator("[data-parole-encore]").count()) === 1, "révision : une autre série est proposée");
// Mémo : chercher un mot en italien, en français, sans accent ; la grammaire des 120 leçons.
await p.goto(`${BASE}/adulte/memo/`);
await p.locator("[data-memo-recherche]").fill("grazie");
ok((await p.locator('[data-memo-mot="grazie"]').count()) === 1, "mémo : un mot trouvé en italien");
await p.locator("[data-memo-recherche]").fill("Piu");
ok((await p.locator("[data-memo-mot]").count()) >= 1 && (await p.locator("[data-memo-nombre]").innerText()).length > 0, "mémo : recherche sans accent ni majuscule");
await p.locator("[data-memo-recherche]").fill("zzzz");
ok((await p.locator("[data-memo-mot]").count()) === 0 && (await p.locator("[data-memo-nombre]").innerText()).includes("Aucun"), "mémo : rien trouvé, c'est dit");
ok((await p.locator("[data-memo-lecon]").count()) === 120 && (await p.locator("[data-memo-niveau]").count()) === 5, "mémo : la grammaire des 120 leçons");
await photo(p, "adulte-memo");
// Bilan du niveau A1 : 20 questions, pas de seconde chance, le score est gardé.
await p.goto(`${BASE}/adulte/bilan-a1/`);
await p.waitForSelector("[data-exercice]");
const bil = await exercicesAdulte("[data-bilan-fin]");
const texteBilan = await p.locator("[data-bilan-fin]").innerText();
pa = await p.evaluate(() => JSON.parse(localStorage.getItem("lmi.adulte")));
ok(bil.questions === 20 && pa.bilans.A1.score === Math.round((100 * (20 - bil.fautes)) / 20) && texteBilan.includes(`${pa.bilans.A1.score} %`), `bilan A1 : 20 questions, score ${pa.bilans.A1.score} % enregistré (${bil.fautes} faute)`);
ok((await p.locator("[data-bilan-revoir]").count()) === Math.min(bil.fautes, new Set(pa.aRevoir.map((c) => c.split("#")[0])).size) || bil.fautes === 0, "bilan : les leçons à revoir sont listées");
await photo(p, "adulte-bilan-niveau");
// Test de départ : A1 réussi (5 sur 5), A2 raté exprès → on commence au A2, et « la leçon du jour » le suit.
await p.goto(`${BASE}/adulte/test/`);
await p.waitForSelector("[data-exercice]");
for (let i = 0; i < 5; i++) { await p.locator('[data-bon="oui"]').click(); await p.locator("[data-valider]").click(); await p.locator("[data-continuer]").click(); }
ok((await p.locator('[data-bilan="depart"]').innerText()).includes("Niveau A2"), "test de départ : A1 réussi, on passe au A2");
const dep = await exercicesAdulte("[data-bilan-fin]", true);
ok(dep.questions === 5 && (await p.locator("[data-bilan-fin]").innerText()).includes("niveau A2"), "test de départ : A2 raté, il s'arrête et conseille le A2");
const avant = pa.aRevoir.length;
pa = await p.evaluate(() => JSON.parse(localStorage.getItem("lmi.adulte")));
ok(pa.depart === "A2" && pa.aRevoir.length === avant, "test de départ : le niveau est retenu, rien n'est ajouté aux exercices à revoir");
await p.getByRole("link", { name: "Voir mes leçons" }).click();
await p.waitForSelector("[data-adulte-suivante]");
ok((await p.locator("[data-adulte-suivante]").innerText()).includes("Da bambino giocavo sempre"), "la leçon du jour est la première du niveau de départ");
await p.goto(`${BASE}/parents/`);
await p.locator("#rep").fill(String((([a, b]) => a * b)((await p.getByText(/Combien font/).innerText()).match(/\d+/g).map(Number)))); await p.locator("#rep").press("Enter");
await p.waitForSelector('[data-section="bilan"]');
const png = (couleur) => p.evaluate(async (c) => { const k = document.createElement("canvas"); k.width = 900; k.height = 600; const g = k.getContext("2d"); g.fillStyle = c; g.fillRect(0, 0, 900, 600); g.fillStyle = "#fff"; g.beginPath(); g.arc(450, 300, 200, 0, 7); g.fill(); return k.toDataURL("image/png").split(",")[1]; }, couleur);
for (const [it, fr, c] of [["Minou", "notre chat", "#c33"], ["nonna Rosa", "mamie Rosa", "#36c"], ["la mia camera", "ma chambre", "#3a6"]]) {
  await p.locator("#mot-it").fill(it); await p.locator("#mot-fr").fill(fr);
  await p.locator('[data-section="mesmots"] input[type=file]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from(await png(c), "base64") });
  await p.getByAltText("Aperçu de la photo").waitFor();
  await p.getByRole("button", { name: "Ajouter", exact: true }).last().click();
  await p.locator(`[data-mot="${it}"]`).waitFor();
}
ok((await p.locator("[data-mot]").count()) === 3, "3 mots de la famille");
const poids = await p.evaluate(() => localStorage.getItem("lmi.mesmots").length);
ok(poids < 120000, `photos réduites (${poids} caractères pour 3)`);
// doublon refusé, image illisible refusée
await p.locator("#mot-it").fill("minou");
await p.locator('[data-section="mesmots"] input[type=file]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from(await png("#000"), "base64") });
await p.getByAltText("Aperçu de la photo").waitFor();
await p.getByRole("button", { name: "Ajouter", exact: true }).last().click();
ok((await p.getByText("Ce mot est déjà dans la liste.").count()) === 1, "doublon refusé");
await p.locator('[data-section="mesmots"] input[type=file]').setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("pas une image") });
await p.getByText("n'a pas pu être lue").waitFor();
await p.getByRole("button", { name: "Retirer la mia camera" }).click();
ok((await p.locator("[data-mot]").count()) === 2, "mot retiré");
ok(!(await p.evaluate(() => Object.keys(localStorage).some((k) => k.includes("partage") && localStorage.getItem(k).includes("data:image")))), "aucune photo dans le partage");
await photo(p, "parent-mots");

// Côté enfant : découverte puis jeu avec les 2 mots
await p.goto(`${BASE}/jeux/alessia/`);
await p.getByRole("link", { name: /Le parole della mia famiglia/ }).click();
await p.waitForURL("**/mesmots/alessia/");
await p.getByText("Minou").waitFor();
await photo(p, "mesmots");
ok(await p.getByLabel("Mot précédent").isDisabled(), "précédent grisé au premier mot");
await p.getByRole("button", { name: "Avanti →" }).click();
await p.getByRole("button", { name: "Giochiamo!" }).click();
while (await p.locator("[data-cible]").count()) {
  const cible = await p.getAttribute("[data-cible]", "data-cible");
  await p.locator(`button[data-it="${cible}"]`).click({ force: true });
  await p.waitForTimeout(1700);
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 14, `mots de la famille : +3 (${pr.bonus})`);
await p.goto(`${BASE}/album/alessia/`); await p.waitForSelector("[data-total]");
ok((await p.locator('[data-autocollant="Minou"] img').count()) === 1, "photo dans l'album");

// ---------- F. Jeu à deux ----------
await p.goto(`${BASE}/`);
await p.getByRole("link", { name: /Giochiamo insieme/ }).click();
await p.waitForURL("**/duo/");
await p.locator("[data-joueur]").first().waitFor();
ok((await p.locator('[data-joueur][aria-pressed="true"]').count()) === 2, "deux joueurs déjà choisis");
await photo(p, "duo-choix");
await p.getByRole("button", { name: "Giochiamo!" }).click();
const choixParJoueur = [];
for (let t = 0; t < 10; t++) {
  await p.waitForSelector(`[data-tour="${t}"]`);
  choixParJoueur[t % 2] = await p.locator("button[data-it]").count();
  if (t === 0) await photo(p, "duo-tour");
  const cible = await p.getAttribute("[data-cible]", "data-cible");
  if (t === 1) { await p.locator(`button[data-it]:not([data-it="${cible}"])`).first().click({ force: true }); await p.waitForTimeout(600); } // Eléanor se trompe une fois
  await p.locator(`button[data-it="${cible}"]`).click({ force: true });
}
await p.getByText("Che squadra!").waitFor();
ok(choixParJoueur[0] === 2 && choixParJoueur[1] === 4, `chacun son niveau : ${choixParJoueur}`);
const points = await p.locator("[data-points]").evaluateAll((els) => els.map((e) => e.dataset.points));
ok(points.join() === "5,4", `points ${points}`);
await p.waitForTimeout(300);
pr = await progres(p, "alessia");
const pe = await progres(p, "eleanor");
ok(pr.bonus === 17 && pe.bonus === 3, `bonus du duo : ${pr.bonus} et ${pe.bonus}`);
ok(Object.values(pe.journal)[0].ko.length === 1, "réponses d'Eléanor enregistrées");
ok(await p.evaluate(() => window.__dit.some((t) => t.includes("À toi, Eléanor"))), "« À toi, Eléanor ! » est dit");
await photo(p, "duo-fin");
await p.getByRole("button", { name: "Ancora!" }).click();
ok((await p.locator("[data-joueur]").count()) === 2, "retour au choix des joueurs");

// ---------- G. Non-régression : une leçon entière ----------
await p.goto(`${BASE}/lecon/eleanor/politesse-1/`);
for (let i = 0; i < 8 && !(await p.locator("[data-cible]").count()); i++) { await p.getByRole("button", { name: /Avanti →|Giochiamo!/ }).click(); await p.waitForTimeout(300); }
while (await p.locator("[data-cible]").count()) {
  const cible = await p.getAttribute("[data-cible]", "data-cible");
  await p.locator(`button[data-it="${cible}"]`).click({ force: true });
  await p.waitForTimeout(1700);
}
await fin(p);
const pe2 = await progres(p, "eleanor");
ok(pe2.lecons["politesse-1"] === 3 && Object.values(pe2.journal)[0].lecons === 1 && pe2.bonus === 3, "leçon enregistrée, journal et bonus intacts");
await p.context().close();

// ---------- G2. Glisser AU DOIGT (écran tactile simulé, comme sur le téléphone) ----------
{
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const t = await ctx.newPage();
  t.on("pageerror", (e) => erreurs.push(`tactile : ${e.message}`));
  await t.addInitScript((g) => { window.speechSynthesis.speak = () => {}; window.speechSynthesis.cancel = () => {}; for (const [k, v] of Object.entries(g)) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); }, graine);
  await t.goto(`${BASE}/jeux/alessia/glisser/`);
  await t.waitForSelector("[data-etiquette]");
  const cdp = await ctx.newCDPSession(t);
  const doigt = async (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const milieu = async (sel) => { const r = await t.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const mots = await t.locator("[data-etiquette]").evaluateAll((els) => els.map((e) => e.dataset.etiquette));
  const defilement = await t.evaluate(() => window.scrollY);
  for (const m of mots) {
    const [x1, y1] = await milieu(`[data-etiquette="${m}"]`);
    const [x2, y2] = await milieu(`[data-depot="${m}"]`);
    await doigt("touchStart", x1, y1);
    for (let k = 1; k <= 6; k++) await doigt("touchMove", x1 + ((x2 - x1) * k) / 6, y1 + ((y2 - y1) * k) / 6);
    await doigt("touchEnd");
    await t.waitForTimeout(500);
    ok((await t.locator(`[data-etiquette="${m}"]`).count()) === 0, `au doigt : « ${m} » posé`);
  }
  ok((await t.evaluate(() => window.scrollY)) === defilement, "la page ne défile pas pendant le glisser");
  if (CAPTURES) await t.screenshot({ path: `${CAPTURES}/glisser-tactile.png` });
  for (const [u, nom] of [["jeux/alessia/memory/", "t-memory"], ["maison/alessia/", "t-maison"], ["jeux/alessia/vraifaux/", "t-vraifaux"]]) {
    await t.goto(`${BASE}/${u}`); await t.waitForTimeout(900);
    ok(await t.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${u} : pas de débordement en largeur à 360 px`);
    if (CAPTURES) await t.screenshot({ path: `${CAPTURES}/${nom}.png`, fullPage: true });
  }
  await ctx.close();
}

// ---------- G3. ADR-030 : mot du jour, chasse au trésor, défis, cadeaux rares, diplôme, histoires perso, mode voiture ----------
{
  const lundi = new Date(); lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7));
  const jour = (i) => { const d = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const quinze = ["Ciao!", "Ciao ciao!", "Sì", "No", "Grazie!", "rosso", "blu", "giallo", "verde", "rosa", "viola", "arancione", "bianco", "nero", "marrone"];
  const g = { "lmi.progres.alessia": { lecons: { "politesse-1": 3, "politesse-2": 3, "couleurs-1": 2, "couleurs-2": 2, "couleurs-3": 2 }, mots: {}, jours: [jour(0), jour(1), jour(2), jour(3)], journal: { [jour(0)]: { lecons: 3, ok: quinze, ko: [] } } } };
  const q = await ouvrir(g);
  await q.goto(`${BASE}/enfant/alessia/`);
  await q.waitForSelector("[data-mot-du-jour]");
  const motJour = await q.getAttribute("[data-mot-du-jour]", "data-mot-du-jour");
  const fichier = await (await q.request.get(`${BASE}/mot-du-jour.json`)).json();
  const numero = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86400000);
  ok(fichier[numero % fichier.length].it === motJour, `mot du jour identique à celui du widget (${motJour})`);
  await photo(q, "aujourdhui");
  await q.goto(`${BASE}/carte/alessia/`); await q.waitForSelector("[data-etoiles]");
  for (const t of ["Caccia al tesoro", "Sfide"]) ok(await q.getByRole("link", { name: t }).count(), `tuile ${t}`);
  await photo(q, "carte2");

  // Chasse au trésor
  await q.getByRole("link", { name: "Caccia al tesoro" }).click();
  await q.waitForSelector('[data-ecran="chasse"]');
  ok((await q.locator("[data-mission]").count()) === 3, "3 missions");
  await photo(q, "chasse");
  const avant = (await progres(q, "alessia")).bonus ?? 0;
  for (let i = 0; i < 3; i++) { await q.getByRole("button", { name: "✓ Trovato!" }).first().click(); await q.waitForTimeout(300); }
  ok((await q.getAttribute("[data-faits]", "data-faits")) === "3" && (await q.getByText("Tutto trovato!").count()) === 1, "chasse terminée");
  ok(((await progres(q, "alessia")).bonus ?? 0) === avant + 5, "chasse : 1 + 1 + 3 étoiles");
  await q.reload(); await q.waitForSelector('[data-ecran="chasse"]');
  ok((await q.getByRole("button", { name: "✓ Trovato!" }).count()) === 0 && ((await progres(q, "alessia")).bonus ?? 0) === avant + 5, "chasse non rejouable le même jour");

  // Défis de la semaine et cadeau rare
  await q.goto(`${BASE}/defis/alessia/`); await q.waitForSelector('[data-ecran="defis"]');
  ok((await q.locator("[data-defi]").evaluateAll((els) => els.map((e) => e.dataset.fait).join())) === "4,3,15", "défis remplis");
  ok((await q.getAttribute("[data-etat]", "data-etat")) === "prete", "médaille prête");
  await photo(q, "defis");
  await q.getByRole("button", { name: /La mia medaglia/ }).click();
  await q.waitForSelector('[data-etat="reclamee"]');
  ok((await q.getAttribute("[data-medailles]", "data-medailles")) === "1" && ((await progres(q, "alessia")).bonus ?? 0) === avant + 10, "médaille : +5 étoiles, une seule fois");
  ok((await q.getAttribute('[data-rare="r-rainbow"]', "data-ouvert")) === "true" && (await q.getAttribute('[data-rare="r-kite"]', "data-ouvert")) === "false", "cadeaux rares selon les médailles");
  await q.goto(`${BASE}/maison/alessia/`); await q.waitForSelector("[data-solde]");
  await q.getByRole("button", { name: "🛋️ Casa" }).click();
  const solde0 = await q.getAttribute("[data-solde]", "data-solde");
  await q.locator('[data-cadeau="r-kite"]').click();
  ok((await q.getAttribute('[data-cadeau="r-kite"]', "data-etat")) === "cher", "cerf-volant refusé avec une seule médaille");
  await q.locator('[data-cadeau="r-rainbow"]').click();
  ok((await q.getAttribute('[data-cadeau="r-rainbow"]', "data-etat")) === "achete" && (await q.getAttribute("[data-solde]", "data-solde")) === solde0, "arc-en-ciel gratuit avec une médaille");
  await q.evaluate(() => window.scrollTo(0, 0)); await photo(q, "maison2");

  // Diplômes
  await q.goto(`${BASE}/album/alessia/`); await q.waitForSelector("[data-total]");
  await q.getByRole("link", { name: /I miei diplomi \(2\)/ }).click();
  await q.waitForSelector('[data-ecran="diplomes"]');
  ok((await q.locator("[data-ile]").count()) === 2, "2 îles terminées");
  await q.locator('[data-ile="couleurs"]').click();
  const dip = await q.locator("[data-diplome]").innerText();
  ok(dip.includes("Alessia") && dip.includes("I colori") && dip.includes("11 parole"), "diplôme au prénom de l'enfant");
  ok((await q.getByRole("button", { name: /Imprimer/ }).count()) === 1, "bouton imprimer sur PC");
  await photo(q, "diplome");

  // Histoires personnalisées
  await q.goto(`${BASE}/histoires/alessia/`);
  await q.getByText("Alessia in fattoria").waitFor();
  ok((await q.locator("main").innerText()).includes("Le mie storie"), "bloc Le mie storie");
  await photo(q, "histoires2");
  await q.evaluate(() => (window.__dit = []));
  await q.getByText("Alessia in fattoria").click();
  await q.getByText("Alessia e l'unicorno rosa vanno in fattoria.").waitFor();
  await q.waitForTimeout(900);
  ok(await q.evaluate(() => window.__dit.some((t) => t.includes("Alessia et la licorne rose vont à la ferme"))), "la voix dit le prénom et le compagnon");
  await photo(q, "histoire-perso");

  // Scène d'une phrase : le compagnon de l'enfant avec sa bulle
  await q.goto(`${BASE}/lecon/alessia/politesse-1/`); await q.waitForSelector("[data-scene]");
  await photo(q, "scene");

  // Mode voiture
  await q.goto(`${BASE}/histoires/alessia/`);
  await q.getByRole("link", { name: /In macchina/ }).click();
  await q.waitForSelector('[data-ecran="voiture"]');
  await q.evaluate(() => (window.__dit = []));
  await q.getByRole("button", { name: "Lecture" }).click();
  await q.waitForSelector("[data-titre]");
  const premier = await q.locator("[data-titre]").innerText();
  await q.waitForTimeout(4200);
  ok((await q.evaluate(() => window.__dit.length)) >= 3, "le mode voiture dit le mot en français puis en italien, deux fois");
  await q.waitForFunction((t) => document.querySelector("[data-titre]")?.textContent !== t, premier, { timeout: 8000 });
  ok(true, "le mode voiture passe tout seul au mot suivant");
  await photo(q, "voiture");
  await q.getByRole("button", { name: "Pause" }).click();
  const n1 = await q.evaluate(() => window.__dit.length); await q.waitForTimeout(3500);
  ok((await q.evaluate(() => window.__dit.length)) === n1, "pause : plus un mot");
  await q.context().close();
}

// ---------- H. Profil tout neuf ----------
p = await ouvrir(null);
await p.goto(`${BASE}/jeux/alessia/`);
await p.getByText("Fais d'abord une leçon").first().waitFor();
ok((await p.locator(".pointer-events-none").count()) === 1, "jeux fermés sans mots appris");
await p.goto(`${BASE}/jeux/alessia/memory/`); await p.getByText("Fais d'abord une leçon").waitFor();
ok((await p.locator('[data-jeu]').count()) === 0, "pas de memory sans mots");
await p.goto(`${BASE}/maison/alessia/`); await p.waitForSelector("[data-solde]");
ok((await p.getAttribute("[data-solde]", "data-solde")) === "0" && (await p.getAttribute("[data-age]", "data-age")) === "0", "maison à zéro : bébé");
await p.locator('[data-cadeau="a-bow"]').click();
ok((await p.getAttribute('[data-cadeau="a-bow"]', "data-etat")) === "cher", "rien à acheter sans étoiles");
await photo(p, "maison-vide");
await p.goto(`${BASE}/album/alessia/`); await p.waitForSelector("[data-total]");
ok((await p.locator("[data-autocollant]").count()) === 0 && (await p.getByText("Ton album est vide").count()) === 1, "album vide");
await p.goto(`${BASE}/mesmots/alessia/`); await p.getByText("Pas encore de mots").waitFor();
await p.goto(`${BASE}/duo/`); await p.getByRole("button", { name: "Giochiamo!" }).click();
await p.waitForSelector('[data-tour="0"]');
ok((await p.locator("[data-cible]").count()) === 1, "le duo marche sans progrès (mots des premières îles)");
await p.goto(`${BASE}/enfant3/`).catch(() => {});
await p.goto(`${BASE}/maison/enfant3/`); await p.getByRole("link", { name: "OK" }).waitFor();
ok(true, "enfant inconnu géré");
await p.context().close();

await b.close();
if (erreurs.length) { console.log(erreurs.join("\n")); throw new Error(`${erreurs.length} erreur(s) JavaScript`); }
console.log("OK", n);
