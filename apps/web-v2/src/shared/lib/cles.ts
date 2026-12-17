/**
 * QUOI     — les clés de cache que deux zones partagent : les cœurs de la fiche d'un lieu, et le
 *            fil « Sur les chemins » de l'Accueil.
 * POURQUOI — depuis la migration 413, saluer un ajout dans le fil, c'est aimer le lieu : un cœur
 *            donné d'un côté doit faire relire l'autre. Les zones ne s'importent pas entre elles ;
 *            leurs clés communes vivent ici.
 */
export const cheminsKey = ['accueil', 'chemins'] as const
export const coeursDuLieuKey = (id: string) => ['lieu', id, 'coeurs'] as const
// Mes Compagnies (mig 422) : rejoindre ou quitter (zone Compagnies) relit les gélules de La Communauté.
export const canauxKey = ['canaux'] as const
// Le Registre : répondre à un mot du camp (zone Campement) y écrit, et le fait relire (mig 629).
export const registreKey = ['registre'] as const
