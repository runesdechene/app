// La catégorie push de chaque type de notification de la V2 (`_notification_v2`, migration 421,
// plus `mise_a_jour`). Un type absent est 'silent' : rien n'est envoyé (les types de la V1 — énigme
// du jour, expéditions, Cour, articles — depuis la bascule du 07/10/2026).
// 'important' suit `users.push_important_enabled`, 'recap' suit `push_recap_enabled`.

export type Category = 'important' | 'recap' | 'silent'

export const CATEGORY_BY_TYPE: Record<string, Category> = {
  new_comment: 'important',
  comment_reply: 'important',
  new_carnet: 'important',
  coeur_mot: 'important',
  like_carnet: 'important',
  like_contribution: 'important',
  description_edited: 'important',
  lieu_modifie: 'important',
  new_photo: 'important',
  place_position_edited: 'important',
  mention: 'important',
  reponse_message: 'important', // mig 637 : on répond à ton message du Registre
  salut: 'important',
  demande_compagnie: 'important',
  demande_acceptee: 'important',
  mise_a_jour: 'important',
  mot_mise_a_jour: 'important', // mig 478 : un mot sous une mise à jour, à tous les admins
  reponse_mise_a_jour: 'important', // mig 478 : on te répond sous une mise à jour
  coeur_mot_mise_a_jour: 'important', // mig 478 : on aime ton mot sous une mise à jour
  coeur_mise_a_jour: 'important', // mig 478 : on aime ta mise à jour
  visite: 'important', // mig 464 : la première visite d'un Explorateur sur ton lieu
  revendication_reprise: 'important', // mig 464 : on revendique un lieu que tu tenais
  nouveau_membre: 'important', // mig 464 : quelqu'un rejoint ta Compagnie
  enigme_du_jour: 'important', // mig 464 : une énigme t'attend sur la carte (une fois par jour)
  enigme_acceptee: 'important', // mig 473 : le Hub accepte la réponse qu'on avait signalée
  mot_recit: 'important', // mig 655 : un mot sous ton récit du camp
  reponse_recit: 'important', // mig 655 : on te répond sous un récit
  coeur_mot_recit: 'important', // mig 655 : on aime ton mot sous un récit
  partant_quete: 'important', // mig 661 : quelqu'un en est, sur ta quête
  rdv_quete: 'important', // mig 661 : le rendez-vous d'une quête change
  mot_quete: 'important', // mig 661 : on s'organise sous ta quête
  reponse_quete: 'important', // mig 661 : on te répond sous une quête
  coeur_mot_quete: 'important', // mig 661 : on aime ton mot sous une quête
  exploration: 'recap',
  milestone_exploration: 'recap',
  milestone_vues: 'recap',
  milestone_likes: 'recap',
}

export function categoryOf(type: string): Category {
  return CATEGORY_BY_TYPE[type] ?? 'silent'
}
