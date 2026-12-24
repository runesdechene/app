// Le texte et l'écran d'un push, par type de notification — ceux de la cloche de la V2
// (`_notification_v2`, migration 421 ; phrases de apps/web-v2/src/features/notifications/lib/phrase.ts).
// L'URL est un chemin d'appli sans base (« /accueil/lieu/<id> ») : le service worker de la V2 la
// pose sous sa base (/v2/, puis /explore/ après la bascule — spec 2026-10-07-v2-bascule §3).
// Les noms (`actorName`, `placeTitle`) sont complétés par index.ts quand la notification n'a que
// les identifiants.

export interface PushPayload {
  title: string
  body: string
  url: string
}

type Data = Record<string, unknown>

const texte = (v: unknown, repli = ''): string =>
  v === undefined || v === null || v === '' ? repli : String(v)

const NOUVEAUTES = '/accueil/nouveautes'
const CAMPEMENT = '/campement'

const ficheDuLieu = (data: Data): string => {
  const id = texte(data.placeId)
  return id ? `/accueil/lieu/${id}` : '/accueil'
}

export function formatPayload(type: string, data: Data): PushPayload | null {
  const qui = texte(data.actorName, 'Quelqu’un')
  const lieu = texte(data.placeTitle, 'un de tes lieux')
  // Une mise à jour (mig 478) : son titre entre guillemets, ou « une mise à jour ».
  const note = data.titre ? `« ${texte(data.titre)} »` : 'une mise à jour'
  const nombre = Number(data.viewCount ?? data.explorerCount ?? data.likeCount ?? data.visitorsToday ?? 0)
  const surLeLieu = (title: string, body: string): PushPayload => ({
    title,
    body,
    url: ficheDuLieu(data),
  })

  switch (type) {
    case 'new_comment':
      return surLeLieu(`${qui} a commenté ${lieu}`, 'Va voir ce qu’on en dit.')
    case 'comment_reply':
      return surLeLieu(`${qui} t’a répondu`, `Sur ${lieu}.`)
    case 'new_carnet':
      return surLeLieu(`${qui} a écrit sur ${lieu}`, 'Un nouveau mot dans le carnet.')
    case 'coeur_mot':
      return surLeLieu(`${qui} a aimé ton mot`, `Sur ${lieu}.`)
    case 'like_carnet':
      return surLeLieu(`${qui} a aimé ton récit`, `Celui de ${lieu}.`)
    case 'like_contribution':
      return surLeLieu(`${qui} a réagi à ${lieu}`, 'Ton lieu plaît.')
    case 'description_edited':
      return surLeLieu(`${qui} a enrichi le récit de ${lieu}`, 'Va lire ce qui a changé.')
    case 'lieu_modifie':
      return surLeLieu(`${qui} a modifié ${lieu}`, 'Va voir ce qui a changé.')
    case 'new_photo':
      return surLeLieu(`${qui} a ajouté des photos à ${lieu}`, 'De nouvelles images.')
    case 'place_position_edited':
      return surLeLieu(`${qui} a corrigé la position de ${lieu}`, 'Le lieu a bougé sur la carte.')
    case 'exploration':
      return surLeLieu(
        nombre === 1 ? `1 Explorateur a foulé ${lieu}` : `${nombre} Explorateurs ont foulé ${lieu}`,
        'Aujourd’hui.',
      )
    case 'visite':
      return surLeLieu(`${qui} a visité ${lieu}`, 'Ton lieu a reçu un Explorateur.')
    case 'revendication_reprise':
      return surLeLieu(`${qui} a revendiqué ${lieu}`, 'Tu le tenais : va le reprendre.')
    case 'milestone_exploration':
      return surLeLieu(`${nombre} Explorateurs ont foulé ${lieu}`, 'Un cap pour ton lieu.')
    case 'milestone_vues':
      return surLeLieu(`Ta fiche de ${lieu} a été vue ${nombre} fois`, 'Un cap pour ton lieu.')
    case 'milestone_likes':
      return surLeLieu(`${lieu} a reçu ${nombre} cœurs`, 'Un cap pour ton lieu.')

    case 'mention':
      return {
        // « Registre » ne parle qu'à l'équipe (Uriel, 05/11) : on dit où, en clair.
        title: `${qui} t’a mentionné sur Runes de Chêne`,
        body: texte(data.extrait, 'Dans les messages.').slice(0, 120),
        url: '/messages',
      }
    case 'reponse_message': // mig 637 : on répond à ton message du Registre
      return {
        title: `${qui} t’a répondu sur Runes de Chêne`,
        body: texte(data.extrait, 'Dans les messages.').slice(0, 120),
        url: '/messages',
      }
    case 'salut': {
      const evenement = texte(data.evenement).split(':')[0]
      if (evenement === 'message') {
        return {
          title: `${qui} a aimé ton message sur Runes de Chêne`,
          body: 'Dans les messages.',
          url: '/messages',
        }
      }
      // Au camp (630, 675) : le récit, le haut fait, le vœu, le mot, l'annonce.
      const auCamp: Record<string, string> = {
        recit: 'ton récit',
        fait: 'ta nouvelle au camp',
        voeu: 'ton vœu',
        mot: 'ton mot au camp',
        annonce: 'ton annonce',
      }
      const objet = auCamp[evenement]
      if (objet) return { title: `${qui} a réagi à ${objet}`, body: 'Au Campement.', url: CAMPEMENT }
      return data.placeId
        ? surLeLieu(`${qui} t’a salué`, `Pour ${lieu}.`)
        : { title: `${qui} t’a salué`, body: 'Sur les chemins.', url: '/accueil' }
    }

    case 'demande_compagnie': {
      const id = texte(data.compagnieId)
      return {
        title: `${qui} demande à rejoindre ${texte(data.compagnieNom, 'ta Compagnie')}`,
        body: 'Accepte ou refuse sa demande.',
        url: id ? `/accueil/compagnie/${id}/gerer` : '/accueil',
      }
    }
    case 'demande_acceptee': {
      const id = texte(data.compagnieId)
      return {
        title: `Bienvenue dans ${texte(data.compagnieNom, 'ta Compagnie')}`,
        body: 'Ta demande est acceptée.',
        url: id ? `/accueil/compagnie/${id}` : '/accueil',
      }
    }

    case 'nouveau_membre': {
      const id = texte(data.compagnieId)
      return {
        title: `${qui} a rejoint ${texte(data.compagnieNom, 'ta Compagnie')}`,
        body: 'Souhaite-lui la bienvenue.',
        url: id ? `/accueil/compagnie/${id}` : '/accueil',
      }
    }
    case 'enigme_du_jour':
      return {
        title: 'Une énigme t’attend sur la carte',
        body: 'Touche le « ? » pour la retourner.',
        url: '/carte',
      }

    case 'enigme_acceptee':
      return {
        title: 'Ta réponse est acceptée',
        body: `Énigme ${texte(data.extrait, '')} : ton point t’est rendu.`,
        url: '/accueil/enigmes',
      }

    case 'mot_mise_a_jour':
      return { title: `${qui} a commenté ${note}`, body: texte(data.extrait, 'Un nouveau mot sous une mise à jour.'), url: NOUVEAUTES }
    case 'reponse_mise_a_jour':
      return { title: `${qui} t’a répondu`, body: `Sous ${note}.`, url: NOUVEAUTES }
    case 'coeur_mot_mise_a_jour':
      return { title: `${qui} a aimé ton mot`, body: `Sous ${note}.`, url: NOUVEAUTES }
    case 'coeur_mise_a_jour':
      return { title: `${qui} aime ${note}`, body: 'Ta mise à jour plaît.', url: NOUVEAUTES }
    case 'mise_a_jour':
      return {
        title: 'Nouveautés d’Explore',
        body: texte(data.titre, 'Une mise à jour est arrivée.'),
        url: NOUVEAUTES,
      }

    // Sous un récit du camp (mig 655).
    case 'mot_recit':
      return { title: `${qui} a écrit sous ton récit`, body: texte(data.extrait, 'Au Campement.').slice(0, 120), url: CAMPEMENT }
    case 'reponse_recit':
      return { title: `${qui} t’a répondu sous un récit`, body: texte(data.extrait, 'Au Campement.').slice(0, 120), url: CAMPEMENT }
    case 'coeur_mot_recit':
      return { title: `${qui} a aimé ton mot`, body: 'Sous un récit, au Campement.', url: CAMPEMENT }
    // Le camp de base d'une quête (mig 661) : son titre tient lieu d'extrait.
    case 'partant_quete':
      return { title: `${qui} en est`, body: texte(data.extrait, 'Ta quête.'), url: CAMPEMENT }
    case 'rdv_quete':
      return { title: `${qui} a changé le rendez-vous`, body: texte(data.extrait, 'Une quête.'), url: CAMPEMENT }
    case 'mot_quete':
      return { title: `${qui} s’organise sous ta quête`, body: texte(data.extrait, 'Ta quête.'), url: CAMPEMENT }
    case 'reponse_quete':
      return { title: `${qui} t’a répondu sous une quête`, body: texte(data.extrait, 'Au Campement.').slice(0, 120), url: CAMPEMENT }
    case 'coeur_mot_quete':
      return { title: `${qui} a aimé ton mot`, body: 'Sous une quête, au Campement.', url: CAMPEMENT }

    default:
      return null
  }
}
