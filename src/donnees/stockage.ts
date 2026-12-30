/**
 * stockage.ts — Tout ce que l'appli enregistre sur l'appareil (ADR-006).
 *
 * RÔLE : SEUL fichier qui touche au stockage (localStorage, qui persiste dans l'APK Capacitor comme dans
 * Chrome). Trois choses par enfant : son compagnon, ses progrès, ses réglages (niveau). Plus un réglage
 * commun (dire le français). Quand Supabase arrivera (phase 3), on ajoutera l'envoi vers la base ICI,
 * sans changer les écrans.
 * PIÈGE : localStorage peut être indisponible ou corrompu : tout est dans try/catch, et une lecture ratée
 * rend la valeur par défaut, jamais une erreur à l'écran.
 * Récompenses (ADR-027) : étoiles bonus, achats et tenue du compagnon sont rangés DANS les progrès de l'enfant
 * (une remise à zéro efface tout d'un coup, et le partage les fusionne avec le reste).
 * Mots de la famille (ADR-027) : lmi.mesmots, avec les photos ; JAMAIS envoyés au partage (photos de famille).
 * Clés : lmi.mesmots, lmi.famille (liste des enfants, ADR-010), lmi.compagnon.<enfant>, lmi.progres.<enfant>,
 * lmi.reglages.<enfant>, lmi.reglages.
 */
import { ANIMAUX, COULEURS, type ChoixCompagnon } from "@/metier/compagnons";
import { EMPLACEMENTS, FAMILLE_PAR_DEFAUT, MAX_ENFANTS, PRENOM_MAX, compagnonParDefaut, niveauParDefaut, type Niveau, type Profil } from "@/donnees/enfants";

const EVENEMENT = "lmi-changement"; // prévient les écrans ouverts qu'une donnée a changé

function lire<T>(cle: string): T | null {
  try {
    const brut = localStorage.getItem(cle);
    return brut ? (JSON.parse(brut) as T) : null;
  } catch {
    return null;
  }
}

function ecrire(cle: string, valeur: unknown): void {
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, JSON.stringify(valeur));
    window.dispatchEvent(new Event(EVENEMENT));
  } catch {
    /* stockage indisponible : la donnée vaut pour cette fois seulement */
  }
}

/** S'abonne aux changements (même onglet ou autre onglet) ; renvoie la fonction de désabonnement. */
export function surChangement(rappel: () => void): () => void {
  window.addEventListener(EVENEMENT, rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener(EVENEMENT, rappel);
    window.removeEventListener("storage", rappel);
  };
}

/* ---------- Famille (ADR-010) ---------- */

/** Liste des enfants telle qu'enregistrée : `maj` sert à la fusion entre appareils (le plus récent gagne). */
interface FamilleStockee {
  liste: Profil[];
  maj: number;
}

/** Nettoie un prénom saisi : espaces superflus retirés, longueur limitée. Vide = refusé (null). */
export function nettoyerPrenom(brut: string): string | null {
  const p = brut.replace(/\s+/g, " ").trim().slice(0, PRENOM_MAX).trim();
  return p ? p : null;
}

/** Les enfants de la famille. Rien d'enregistré (ou donnée corrompue) = Alessia et Eléanor. */
export function lireFamille(): Profil[] {
  const f = lire<FamilleStockee>("lmi.famille");
  if (!f || !Array.isArray(f.liste)) return FAMILLE_PAR_DEFAUT;
  const vus = new Set<string>();
  const liste: Profil[] = [];
  for (const p of f.liste) {
    const prenom = typeof p?.prenom === "string" ? nettoyerPrenom(p.prenom) : null;
    if (!prenom || !(EMPLACEMENTS as readonly string[]).includes(p.cle) || vus.has(p.cle)) continue;
    vus.add(p.cle);
    liste.push({ cle: p.cle, prenom });
  }
  return liste.length ? liste : FAMILLE_PAR_DEFAUT;
}
const ecrireFamille = (liste: Profil[]) => ecrire("lmi.famille", { liste, maj: Date.now() });

export const prenomDe = (cle: string): string | undefined => lireFamille().find((p) => p.cle === cle)?.prenom;

/**
 * Ajoute un enfant dans le premier emplacement libre. Renvoie son profil, ou null si la famille est pleine
 * ou le prénom vide. Ses données repartent de zéro : la remise à zéro datée empêche le retour d'anciens
 * progrès venus du partage (un emplacement libéré puis réutilisé).
 */
export function ajouterEnfant(prenomSaisi: string): Profil | null {
  const prenom = nettoyerPrenom(prenomSaisi);
  const famille = lireFamille();
  const cle = EMPLACEMENTS.find((c) => !famille.some((p) => p.cle === c));
  if (!prenom || !cle || famille.length >= MAX_ENFANTS) return null;
  const profil = { cle, prenom };
  effacerProgres(cle);
  ecrireCompagnon(cle, compagnonParDefaut(cle, prenom));
  ecrireReglagesEnfant(cle, { niveau: niveauParDefaut(cle, prenom) });
  ecrireFamille([...famille, profil]);
  return profil;
}

export function renommerEnfant(cle: string, prenomSaisi: string): void {
  const prenom = nettoyerPrenom(prenomSaisi);
  if (!prenom) return;
  ecrireFamille(lireFamille().map((p) => (p.cle === cle ? { ...p, prenom } : p)));
}

/** Retire un enfant (au moins un doit rester) et efface ses progrès ; l'emplacement redevient libre. */
export function retirerEnfant(cle: string): void {
  const famille = lireFamille();
  if (famille.length <= 1) return;
  effacerProgres(cle);
  ecrireFamille(famille.filter((p) => p.cle !== cle));
}

/* ---------- Compagnon ---------- */

/** Compagnon choisi, ou celui par défaut de l'enfant (enfants.ts) s'il n'a encore rien choisi. */
export function lireCompagnon(enfant: string): ChoixCompagnon {
  const c = lire<ChoixCompagnon>(`lmi.compagnon.${enfant}`);
  const valide = c && ANIMAUX.some((a) => a.cle === c.animal) && COULEURS.some((x) => x.cle === c.couleur);
  return valide ? c : compagnonParDefaut(enfant, prenomDe(enfant));
}
export const ecrireCompagnon = (enfant: string, choix: ChoixCompagnon) => ecrire(`lmi.compagnon.${enfant}`, { animal: choix.animal, couleur: choix.couleur, maj: Date.now() });

/* ---------- Progrès ---------- */

export interface Progres {
  /** étoiles (1 à 3) de chaque leçon terminée, par identifiant de leçon */
  lecons: Record<string, number>;
  /** pour chaque mot (identifiant), bonnes et mauvaises réponses cumulées */
  mots: Record<string, { ok: number; ko: number }>;
  /** jours où l'enfant a joué (AAAA-MM-JJ), pour la série de jours */
  jours: string[];
  /** ancienne prononciation au micro (ADR-012, retirée par ADR-017) */
  /** OBSOLÈTE (micro retiré, ADR-017) : gardé pour lire et fusionner les anciennes données sans erreur. */
  oral?: Record<string, { ok: number; ko: number }>;
  /** leçons terminées aujourd'hui sur cet appareil (pour proposer une pause après 3 : séances courtes, ADR-014) */
  jourLecons?: { date: string; n: number };
  /** étoiles gagnées dans les mini-jeux et le jeu à deux (les étoiles des leçons sont dans `lecons`) — ADR-027 */
  bonus?: number;
  /** identifiants des cadeaux achetés pour le compagnon (recompenses.ts) */
  achats?: string[];
  /** accessoires portés en ce moment ; `maj` : le plus récent gagne entre deux appareils */
  tenue?: { liste: string[]; maj: number };
  /** journal des 21 derniers jours (pour le bilan du parent) : leçons finies, mots réussis / ratés ce jour-là */
  journal?: Record<string, { lecons: number; ok: string[]; ko: string[] }>;
  /** chasse au trésor du jour (ADR-030) : date AAAA-MM-JJ et mots italien des missions validées */
  chasse?: { date: string; faits: string[] };
  /** semaines (lundi AAAA-MM-JJ) dont les trois défis ont été réussis ET la médaille réclamée (ADR-030) */
  trophees?: string[];
  /** date (ms) de la dernière remise à zéro par un parent : les progrès plus anciens venant du partage sont ignorés */
  remiseAZero?: number;
}
const PROGRES_VIDE: Progres = { lecons: {}, mots: {}, jours: [] };

export function lireProgres(enfant: string): Progres {
  const p = lire<Progres>(`lmi.progres.${enfant}`);
  return p && typeof p === "object" ? { ...PROGRES_VIDE, ...p } : { ...PROGRES_VIDE };
}

export const aujourdhui = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Enregistre une partie : étoiles de la leçon (garde le meilleur score) et réponses mot par mot. */
export function enregistrerPartie(enfant: string, resultats: { mot: string; ok: boolean }[], lecon?: { id: string; etoiles: number }): void {
  const p = lireProgres(enfant);
  for (const r of resultats) {
    const m = p.mots[r.mot] ?? { ok: 0, ko: 0 };
    if (r.ok) m.ok += 1;
    else m.ko += 1;
    p.mots[r.mot] = m;
  }
  if (lecon) p.lecons[lecon.id] = Math.max(p.lecons[lecon.id] ?? 0, lecon.etoiles);
  const j = aujourdhui();
  if (lecon) p.jourLecons = { date: j, n: (p.jourLecons?.date === j ? p.jourLecons.n : 0) + 1 };
  if (!p.jours.includes(j)) p.jours = [...p.jours, j].slice(-60);
  // Journal du jour (bilan du parent) : un mot réussi sort de la liste « ratés » du jour, et inversement.
  const jour = p.journal?.[j] ?? { lecons: 0, ok: [], ko: [] };
  for (const r of resultats) {
    jour.ok = jour.ok.filter((m) => m !== r.mot);
    jour.ko = jour.ko.filter((m) => m !== r.mot);
    (r.ok ? jour.ok : jour.ko).push(r.mot);
  }
  if (lecon) jour.lecons += 1;
  p.journal = Object.fromEntries(Object.entries({ ...(p.journal ?? {}), [j]: jour }).sort().slice(-21));
  ecrire(`lmi.progres.${enfant}`, p);
}

/**
 * Efface TOUTES les données de l'appli sur cet appareil (famille, progrès, réglages, mots de la famille, code de
 * partage) : droit à l'effacement (RGPD), bouton « Effacer toutes les données » de l'espace parent (ADR-028).
 * Passe directement par localStorage (pas par `ecrire`) : on ne veut PAS déclencher un envoi au partage.
 */
export function effacerTout(): void {
  try {
    for (const cle of Object.keys(localStorage)) if (cle.startsWith("lmi.")) localStorage.removeItem(cle);
  } catch {
    /* stockage indisponible : rien à effacer */
  }
}

/* ---------- Récompenses : étoiles bonus, cadeaux du compagnon (ADR-027) ---------- */

/** Ajoute des étoiles gagnées dans un mini-jeu (et compte le jour comme joué). */
export function ajouterBonus(enfant: string, etoiles: number): void {
  const p = lireProgres(enfant);
  p.bonus = (p.bonus ?? 0) + Math.max(0, Math.round(etoiles));
  const j = aujourdhui();
  if (!p.jours.includes(j)) p.jours = [...p.jours, j].slice(-60);
  ecrire(`lmi.progres.${enfant}`, p);
}

/** Enregistre un cadeau acheté. Le contrôle du prix est fait par recompenses.ts (acheterCadeau). */
export function enregistrerAchat(enfant: string, id: string, portes?: string[]): void {
  const p = lireProgres(enfant);
  if (!(p.achats ?? []).includes(id)) p.achats = [...(p.achats ?? []), id];
  if (portes) p.tenue = { liste: portes, maj: Date.now() };
  ecrire(`lmi.progres.${enfant}`, p);
}

/** Change les accessoires portés par le compagnon. */
export function ecrireTenue(enfant: string, liste: string[]): void {
  const p = lireProgres(enfant);
  p.tenue = { liste, maj: Date.now() };
  ecrire(`lmi.progres.${enfant}`, p);
}

/* ---------- Chasse au trésor et défis (ADR-030) ---------- */

export const MISSIONS_PAR_JOUR = 3;
/** Missions validées aujourd'hui (liste vide si la dernière chasse date d'un autre jour). */
export function chasseDuJour(p: Progres): string[] {
  return p.chasse?.date === aujourdhui() ? p.chasse.faits : [];
}
/**
 * Valide une mission de la chasse du jour : +1 étoile, et +2 de plus quand les trois sont faites.
 * Renvoie les étoiles gagnées par cet appui (0 si la mission était déjà validée).
 */
export function validerMission(enfant: string, mot: string): number {
  const p = lireProgres(enfant);
  const faits = chasseDuJour(p);
  if (faits.includes(mot) || faits.length >= MISSIONS_PAR_JOUR) return 0;
  const suite = [...faits, mot];
  const gain = 1 + (suite.length === MISSIONS_PAR_JOUR ? 2 : 0);
  p.chasse = { date: aujourdhui(), faits: suite };
  p.bonus = (p.bonus ?? 0) + gain;
  const j = aujourdhui();
  if (!p.jours.includes(j)) p.jours = [...p.jours, j].slice(-60);
  ecrire(`lmi.progres.${enfant}`, p);
  return gain;
}

export const ETOILES_MEDAILLE = 5;
/** Réclame la médaille d'une semaine réussie (une seule fois par semaine) : +5 étoiles. Le contrôle des défis est fait par defis.ts. */
export function reclamerMedaille(enfant: string, semaine: string): boolean {
  const p = lireProgres(enfant);
  if ((p.trophees ?? []).includes(semaine)) return false;
  p.trophees = [...(p.trophees ?? []), semaine];
  p.bonus = (p.bonus ?? 0) + ETOILES_MEDAILLE;
  ecrire(`lmi.progres.${enfant}`, p);
  return true;
}

/* ---------- Mots de la famille (ADR-027) ---------- */

/** Un mot ajouté par le parent, avec sa photo (image réduite, en « data URL »). */
export interface MonMot {
  id: string;
  it: string;
  fr: string;
  photo: string;
}
export const MAX_MES_MOTS = 24;

export function lireMesMots(): MonMot[] {
  const m = lire<{ liste: MonMot[] }>("lmi.mesmots");
  if (!m || !Array.isArray(m.liste)) return [];
  return m.liste.filter((x) => x && typeof x.it === "string" && typeof x.photo === "string" && x.photo.startsWith("data:image/")).slice(0, MAX_MES_MOTS);
}

/** Ajoute un mot. Renvoie false si la liste est pleine, le mot vide, déjà présent, ou si le stockage est plein. */
export function ajouterMonMot(it: string, fr: string, photo: string): boolean {
  const liste = lireMesMots();
  const mot = it.replace(/\s+/g, " ").trim().slice(0, 30);
  if (!mot || !photo.startsWith("data:image/") || liste.length >= MAX_MES_MOTS || liste.some((x) => x.it.toLowerCase() === mot.toLowerCase())) return false;
  const suivante = [...liste, { id: `m${Date.now()}`, it: mot, fr: fr.replace(/\s+/g, " ").trim().slice(0, 30), photo }];
  try {
    localStorage.setItem("lmi.mesmots", JSON.stringify({ liste: suivante })); // direct : on veut SAVOIR si le stockage est plein
    window.dispatchEvent(new Event(EVENEMENT_MES_MOTS));
    return true;
  } catch {
    return false;
  }
}

export function retirerMonMot(id: string): void {
  try {
    localStorage.setItem("lmi.mesmots", JSON.stringify({ liste: lireMesMots().filter((x) => x.id !== id) }));
    window.dispatchEvent(new Event(EVENEMENT_MES_MOTS));
  } catch {
    /* stockage indisponible */
  }
}

/** Événement séparé : les mots de la famille ne déclenchent PAS le partage (partage.ts écoute EVENEMENT). */
const EVENEMENT_MES_MOTS = "lmi-mesmots";
export function surMesMots(rappel: () => void): () => void {
  window.addEventListener(EVENEMENT_MES_MOTS, rappel);
  return () => window.removeEventListener(EVENEMENT_MES_MOTS, rappel);
}

/** Remise à zéro : on garde la date de remise à zéro pour que le partage ne ramène pas les anciens progrès. */
/** Nombre de leçons terminées aujourd'hui sur cet appareil. */
export function leconsAujourdhui(enfant: string): number {
  const p = lireProgres(enfant);
  return p.jourLecons?.date === aujourdhui() ? p.jourLecons.n : 0;
}

export const effacerProgres = (enfant: string) => ecrire(`lmi.progres.${enfant}`, { ...PROGRES_VIDE, remiseAZero: Date.now() });

/* ---------- Réglages ---------- */

export interface ReglagesEnfant {
  niveau: Niveau;
  /** le parent a ouvert toutes les leçons de tous les niveaux (parcours.ts, estOuverte) */
  toutOuvert?: boolean;
}
export function lireReglagesEnfant(enfant: string): ReglagesEnfant {
  const r = lire<ReglagesEnfant>(`lmi.reglages.${enfant}`);
  const niveau = r?.niveau === "petit" || r?.niveau === "grand" ? r.niveau : niveauParDefaut(enfant, prenomDe(enfant));
  return { niveau, toutOuvert: r?.toutOuvert === true };
}
export const ecrireReglagesEnfant = (enfant: string, r: ReglagesEnfant) => ecrire(`lmi.reglages.${enfant}`, { ...r, maj: Date.now() });

export interface ReglagesCommuns {
  /** dire aussi le mot dans la langue de la famille pendant la découverte */
  direFrancais: boolean;
  /**
   * Langue des consignes : TOUJOURS « fr » dans l'appli d'italien (ADR-045, décision de Mario). Un ancien réglage « es »
   * enregistré sur l'appareil est ignoré. Le type garde « es » : tout le code de traduction hérité de l'appli d'anglais
   * (useTr, langue.ts, traductions-es.ts, champs `es`) est resté en place, simplement jamais activé.
   */
  langue: "fr" | "es";
  /** le tutoriel du premier lancement a été vu (ou passé) */
  tutorielVu: boolean;
}
export function lireReglagesCommuns(): ReglagesCommuns {
  const r = lire<ReglagesCommuns>("lmi.reglages");
  return { direFrancais: r?.direFrancais ?? true, langue: "fr", tutorielVu: r?.tutorielVu === true };
}
export const ecrireReglagesCommuns = (r: ReglagesCommuns) => ecrire("lmi.reglages", { ...r, maj: Date.now() });

/* ---------- Instantané (pour le partage entre appareils, voir partage.ts) ---------- */

/** Toutes les données de l'appareil, telles qu'enregistrées (avec leurs dates `maj`). */
export interface Instantane {
  version: 1;
  enfants: Record<string, { compagnon: unknown; progres: Progres | null; reglages: unknown }>;
  reglages: unknown;
  /** liste des enfants (ADR-010) ; absente des anciens instantanés */
  famille?: unknown;
  /** progrès du cours de l'adulte (ADR-049) ; absent des instantanés d'avant le 30/12/2026 */
  adulte?: ProgresAdulte | null;
}

export function instantane(enfants: string[]): Instantane {
  return {
    version: 1,
    enfants: Object.fromEntries(
      enfants.map((e) => [e, { compagnon: lire(`lmi.compagnon.${e}`), progres: lire<Progres>(`lmi.progres.${e}`), reglages: lire(`lmi.reglages.${e}`) }]),
    ),
    reglages: lire("lmi.reglages"),
    famille: lire("lmi.famille"),
    adulte: lire<ProgresAdulte>("lmi.adulte"),
  };
}

/** Écrit un instantané fusionné sur l'appareil (sans redéclencher le partage, voir partage.ts). */
export function appliquerInstantane(inst: Instantane): void {
  for (const [e, d] of Object.entries(inst.enfants)) {
    ecrire(`lmi.compagnon.${e}`, d.compagnon ?? null);
    ecrire(`lmi.progres.${e}`, d.progres ?? null);
    ecrire(`lmi.reglages.${e}`, d.reglages ?? null);
  }
  ecrire("lmi.reglages", inst.reglages ?? null);
  ecrire("lmi.famille", inst.famille ?? null);
  // Absent (vieil instantané, vieille appli en face) : on ne touche pas aux progrès de l'adulte de cet appareil.
  if (inst.adulte) ecrire("lmi.adulte", inst.adulte);
}

export const EVENEMENT_CHANGEMENT = EVENEMENT;

/* ---------- Cours de l'adulte « Il mio italiano » (ADR-044, ADR-049) ---------- */

/**
 * Progrès de l'adulte dans son cours (clé lmi.adulte). UN SEUL adulte par appareil : pas de prénom, pas de profil.
 * `lecons` : pour chaque leçon terminée, le meilleur score (bonnes réponses du premier coup, en %) et le nombre de fois.
 * `jours` : les jours où une leçon, une révision de mots ou un bilan a été terminé (pour la série « jours de suite »).
 * DEPUIS LE 30/12/2026 (ADR-049) ces progrès SONT dans la sauvegarde par code et dans le partage entre appareils
 * (instantane() → champ `adulte`, fusion.ts → fusionnerAdulte). Ils ne contiennent aucune donnée personnelle.
 * « Effacer toutes les données » les efface (la clé commence par « lmi. »).
 */
export interface ProgresAdulte {
  lecons: Record<string, { score: number; fois: number }>;
  jours: string[];
  /**
   * Les exercices RATÉS, à revoir au début de la leçon suivante (demande de Mario, ADR-047). Une clé = « idLeçon#rang »,
   * le rang étant celui de l'exercice dans exercicesDe(leçon). Une clé part quand l'exercice est enfin réussi.
   */
  aRevoir: string[];
  /**
   * Révision espacée du vocabulaire (ADR-050). Clé = le mot italien EXACT ; valeur = [boîte, jour où il revient].
   * boîte : 0 à 5 (INTERVALLES_MOTS) ; jour : numéro de jour (numeroJour()). Un mot d'une leçon faite qui n'est pas
   * ici est « nouveau » : il est à voir tout de suite. Écriture courte exprès : il peut y avoir 1 600 mots.
   */
  mots: Record<string, [number, number]>;
  /** Bilans de fin de niveau (ADR-051) : meilleur score en % et jour. Clé = "A1"… */
  bilans: Record<string, { score: number; jour: string }>;
  /** Niveau de départ choisi par le test de départ (ADR-051), ex. "B1". Absent = on commence au début. */
  depart?: string;
  maj?: number;
}

/** Numéro du jour (jours depuis 1970, heure locale) : sert à dater le retour d'un mot sans écrire une date entière. */
export function numeroJour(jour: string = aujourdhui()): number {
  const [a, m, j] = jour.split("-").map(Number);
  return Math.round(Date.UTC(a, m - 1, j) / 86400000);
}
/** Nombre de jours avant le retour d'un mot, selon sa boîte (0 = raté ou nouveau). Le dernier intervalle se répète. */
export const INTERVALLES_MOTS = [1, 2, 4, 8, 16, 32];

export function lireAdulte(): ProgresAdulte {
  const p = lire<Partial<ProgresAdulte>>("lmi.adulte");
  return { lecons: p?.lecons ?? {}, jours: p?.jours ?? [], aRevoir: p?.aRevoir ?? [], mots: p?.mots ?? {}, bilans: p?.bilans ?? {}, ...(p?.depart ? { depart: p.depart } : {}) };
}
/** Écrit les progrès de l'adulte en notant le jour d'aujourd'hui (série) et l'heure (fusion : le plus récent). */
function ecrireAdulte(p: ProgresAdulte, compteLeJour = true): void {
  const jour = aujourdhui();
  ecrire("lmi.adulte", { ...p, jours: !compteLeJour || p.jours.includes(jour) ? p.jours : [...p.jours, jour].slice(-400), maj: Date.now() });
}

/**
 * Enregistre une leçon terminée : garde le MEILLEUR score, compte la fois, note le jour, et met à jour la liste à revoir :
 * `reussis` (clés des exercices réussis du premier coup, révisions comprises) en sortent, `rates` y entrent.
 * La liste est plafonnée à 60 clés (les plus anciennes partent) : elle ne doit jamais devenir un mur.
 */
export function enregistrerLeconAdulte(id: string, score: number, rates: string[] = [], reussis: string[] = []): void {
  const p = lireAdulte();
  const avant = p.lecons[id];
  const aRevoir = [...p.aRevoir.filter((c) => !reussis.includes(c) && !rates.includes(c)), ...rates].slice(-60);
  ecrireAdulte({ ...p, lecons: { ...p.lecons, [id]: { score: Math.max(avant?.score ?? 0, Math.round(score)), fois: (avant?.fois ?? 0) + 1 } }, aRevoir });
}

/**
 * Note les réponses d'une séance de révision des mots (ADR-050). Su : le mot monte d'une boîte et revient plus tard ;
 * pas su : il retombe en boîte 0 et revient demain.
 */
export function noterMotsAdulte(reponses: { it: string; su: boolean }[]): void {
  if (!reponses.length) return;
  const p = lireAdulte();
  const auj = numeroJour();
  const mots = { ...p.mots };
  for (const { it, su } of reponses) {
    const boite = su ? Math.min((mots[it]?.[0] ?? -1) + 1, INTERVALLES_MOTS.length - 1) : 0;
    mots[it] = [boite, auj + INTERVALLES_MOTS[boite]];
  }
  ecrireAdulte({ ...p, mots });
}

/** Enregistre un bilan de fin de niveau : meilleur score gardé ; les questions ratées vont dans la liste à revoir. */
export function enregistrerBilanAdulte(niveau: string, score: number, rates: string[] = []): void {
  const p = lireAdulte();
  const avant = p.bilans[niveau];
  const aRevoir = [...p.aRevoir.filter((c) => !rates.includes(c)), ...rates].slice(-60);
  ecrireAdulte({ ...p, bilans: { ...p.bilans, [niveau]: !avant || score >= avant.score ? { score: Math.round(score), jour: aujourdhui() } : avant }, aRevoir });
}

/** Retient le niveau de départ donné par le test de départ ("A1" = on l'oublie : on commence au début). */
export function choisirDepartAdulte(niveau: string): void {
  const { depart: _ancien, ...p } = lireAdulte();
  void _ancien;
  ecrireAdulte(niveau === "A1" ? p : { ...p, depart: niveau }, false);
}

/**
 * Rappel quotidien (ADR-052). Réglage de CET appareil seulement (clé lmi.rappel) : il n'est ni sauvegardé ni partagé,
 * car la notification est programmée sur le téléphone lui-même.
 */
export interface Rappel { actif: boolean; heure: number; minute: number }
export function lireRappel(): Rappel {
  const r = lire<Partial<Rappel>>("lmi.rappel");
  return { actif: !!r?.actif, heure: r?.heure ?? 19, minute: r?.minute ?? 0 };
}
export const ecrireRappel = (r: Rappel) => ecrire("lmi.rappel", r);
