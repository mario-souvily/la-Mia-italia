/**
 * rappel.ts — Le rappel quotidien du cours de l'adulte (ADR-052) : une notification du téléphone, chaque jour à
 * l'heure choisie, pour ne pas oublier ses dix minutes d'italien.
 *
 * OÙ ÇA MARCHE : dans l'APK seulement (plugin @capacitor/local-notifications). Sur PC ou dans un navigateur,
 *   programmerRappel() répond "indisponible" et l'écran le dit.
 * POUR QUI : l'ADULTE. Le réglage est sur l'accueil de son cours, derrière la barrière des parents. Aucune
 *   notification ne s'adresse à un enfant ni ne parle d'un enfant (règle du projet).
 * LOCAL : la notification est programmée par le téléphone lui-même. Aucun serveur, aucun compte, aucun jeton.
 * UNE SEULE notification, toujours le même numéro (ID_RAPPEL) : reprogrammer la remplace, jamais deux rappels.
 * LIMITES CONNUES : le rappel part même si la leçon du jour est déjà faite (l'appli ne tourne pas en arrière-plan
 *   pour le savoir) ; Android peut le retarder de quelques minutes (alarme non exacte, voulu : pas de permission
 *   « alarmes exactes » à demander) ; après une réinstallation, il faut le réactiver.
 * PERMISSION : Android 13+ demande l'accord de l'utilisateur au moment où il active le rappel (POST_NOTIFICATIONS,
 *   déclarée dans AndroidManifest.xml). Refusée → "refuse" : l'écran explique où l'autoriser.
 */
import type { Rappel } from "@/donnees/stockage";
import { estNatif } from "@/metier/voix";

const ID_RAPPEL = 4201;
export type EtatRappel = "ok" | "refuse" | "indisponible";

/** Programme (actif) ou annule (inactif) le rappel de chaque jour. */
export async function programmerRappel(r: Rappel): Promise<EtatRappel> {
  if (!estNatif()) return "indisponible";
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    await LocalNotifications.cancel({ notifications: [{ id: ID_RAPPEL }] });
    if (!r.actif) return "ok";
    const accord = await LocalNotifications.requestPermissions();
    if (accord.display !== "granted") return "refuse";
    await LocalNotifications.schedule({
      notifications: [{
        id: ID_RAPPEL,
        title: "La mia Italia",
        body: "Dieci minuti d’italiano? Ta leçon du jour t’attend.",
        schedule: { on: { hour: r.heure, minute: r.minute }, allowWhileIdle: true },
      }],
    });
    return "ok";
  } catch {
    return "indisponible";
  }
}
