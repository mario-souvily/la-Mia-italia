/**
 * contes-audio.ts — Chansons et contes enregistrés par de VRAIES voix humaines. VIDE dans l'appli d'italien (ADR-043).
 *
 * POURQUOI C'EST VIDE : dans l'appli d'anglais dont ce dépôt est issu, ce fichier contenait 23 comptines ANGLAISES
 * chantées (LibriVox, domaine public). Elles n'ont rien à faire dans une appli d'italien : elles ont été retirées le
 * 27/12/2026, avec leurs fichiers (public/audio/histoires/). Tant que cette liste est vide, l'écran des histoires ne
 * montre pas la partie « Canzoni » et le mode voiture ne dit que des mots.
 * POUR REMETTRE DES CHANSONS : il faut des comptines ITALIENNES dont le TEXTE et l'ENREGISTREMENT sont libres
 * (domaine public, ou licence permettant une appli publique) et adaptées aux petits. Le format d'une chanson
 * (minutage `debut` de chaque ligne, champ `audio`) est décrit dans histoires.ts et dans les ADR-019 à ADR-025 ;
 * l'exemple complet est dans le dépôt de l'appli d'anglais (même fichier). Note la source dans l'ADR et dans les
 * Crédits (mentions.tsx).
 * RÈGLE : jamais de chanson récente ni d'enregistrement sans licence claire.
 */
import type { Histoire } from "@/contenus/histoires";

export const CONTES_AUDIO: Histoire[] = [];
