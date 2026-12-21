/**
 * QUOI     — le Registre en cache, relu à chaque nouveau message (temps réel), et l'écriture.
 * POURQUOI — un message arrive : on relit la liste (200 messages, c'est léger) plutôt que de la
 *            recoller à la main. Écrire relit aussi : son message apparaît tout de suite.
 *            Les canaux montrés sont lus : chaque liste reçue les marque « lu jusqu'ici » (migrations
 *            394, 639), et leur pastille s'éteint.
 *            Une émotion sur un message (migration 630) : la mienne se montre tout de suite, puis
 *            le Registre se relit et la base fait foi.
 *            Les gens qui passent (migration 408) n'arrivent pas en temps réel : ils sont relus
 *            chaque minute, et à chaque nouveau message. Ils ne comptent pas dans les non-lus.
 *            Son propre message se modifie (15 minutes) ou se retire (migration 502) : le Registre se
 *            relit, chez tous par le temps réel. Le canal du Campement, lui, suit le signal du camp.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { canauxKey, registreKey } from '@/shared/lib/cles'
import { choisir, type CleReaction } from '@/shared/lib/emotions'
import { CANAUX_FIXES, type Canal, type Message } from '../api/lireRegistre'
import {
  ecouterRegistre,
  ecrire,
  fetchCanalDuCamp,
  fetchPassages,
  fetchRegistre,
  fetchRegistreNonLus,
  marquerRegistreLu,
  modifierMessage,
  reagirAuMessage,
  retirerMessage,
  retirerPhoto,
} from '../api/registre'

const filKey = ['registre', 'fil'] as const
const nonLusKey = ['registre', 'nonLus'] as const
const passagesKey = ['registre', 'passages'] as const

// `canaux` : le général, les bugs et le camp si j'y ai ma place ; `lus`, ceux que le fil montre.
export function useRegistre(canaux: readonly Canal[], lus: ReadonlySet<Canal>) {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: [...filKey, ...canaux], queryFn: () => fetchRegistre(canaux) })
  const passages = useQuery({
    queryKey: passagesKey,
    queryFn: fetchPassages,
    refetchInterval: 60 * 1000,
  })

  // Le canal du Campement a son propre signal (mig 626) : on ne l'écoute que si on le lit.
  const avecLeCamp = canaux.includes('campement')
  useEffect(
    () =>
      ecouterRegistre(() => {
        void queryClient.invalidateQueries({ queryKey: registreKey })
      }, avecLeCamp),
    [avecLeCamp, queryClient],
  )

  // Ce qu'on voit est lu : à chaque nouveau message montré, le marqueur des canaux montrés avance.
  const dernier = query.data?.filter((m) => lus.has(m.canal)).at(-1)?.id
  const montres = [...lus].join(' ')
  useEffect(() => {
    if (dernier === undefined) return
    void Promise.all(montres.split(' ').map((canal) => marquerRegistreLu(canal))).then(() =>
      queryClient.invalidateQueries({ queryKey: nonLusKey }),
    )
  }, [dernier, montres, queryClient])

  const envoi = useMutation({
    mutationFn: (m: {
      canal: Canal
      texte: string
      mentions: string[]
      repondA: number | null
      photo: string | null
    }) => ecrire(m.canal, m.texte, m.mentions, m.repondA, m.photo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: registreKey })
    },
  })

  const reaction = useMutation({
    mutationFn: (v: { id: number; emotion: CleReaction | null }) =>
      reagirAuMessage(v.id, v.emotion),
    onMutate: ({ id, emotion }) => {
      queryClient.setQueriesData<Message[]>({ queryKey: filKey }, (fil) =>
        fil?.map((m) => (m.id === id ? { ...m, emotions: choisir(m.emotions, emotion) } : m)),
      )
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: filKey }),
  })

  const relire = () => queryClient.invalidateQueries({ queryKey: registreKey })

  return {
    messages: query.data,
    modifier: (id: number, texte: string) => modifierMessage(id, texte).then(relire),
    retirer: (id: number, photo: string | null) => retirerMessage(id, photo).then(relire),
    retirerPhoto: (id: number, photo: string) => retirerPhoto(id, photo).then(relire),
    reagir: (id: number, emotion: CleReaction | null) => {
      reaction.mutate({ id, emotion })
    },
    // Sans eux, le Registre reste entier : un passage manqué ne vaut pas une alerte.
    passages: passages.data ?? [],
    erreur: query.isError,
    ecrire: (
      canal: Canal,
      texte: string,
      mentions: string[] = [],
      repondA: number | null = null,
      photo: string | null = null,
    ) => envoi.mutateAsync({ canal, texte, mentions, repondA, photo }),
    echecEnvoi: envoi.isError,
  }
}

const RIEN = { messages: 0, mentions: 0, canaux: {} as Record<Canal, number> }

// Depuis mon dernier passage : les messages de la communauté (le point discret) et les mentions
// de moi (la pastille rouge, comme un Murmure). Un nouveau message relance le compte.
export function useRegistreNonLus() {
  const queryClient = useQueryClient()
  // Le camp a son propre signal (mig 626) : sans lui, la bulle du camp ne s'allumait pas (15/12).
  useEffect(
    () =>
      ecouterRegistre(() => {
        void queryClient.invalidateQueries({ queryKey: nonLusKey })
      }, true),
    [queryClient],
  )
  return useQuery({ queryKey: nonLusKey, queryFn: fetchRegistreNonLus }).data ?? RIEN
}

// Les non-lus du fil au moment où on l'ouvre : ouvrir les marque lus, le repère « Nouveaux
// messages » garde ce compte tant que le Registre reste ouvert. Lu dans le cache, sans relecture.
export function useNonLusALouverture(canaux: readonly Canal[]) {
  const queryClient = useQueryClient()
  const [n] = useState(() => {
    const parCanal = queryClient.getQueryData<typeof RIEN>(nonLusKey)?.canaux ?? {}
    return canaux.reduce((total, canal) => total + (parCanal[canal] ?? 0), 0)
  })
  return n
}

// Un canal en plus des fixes : le Campement, à l'encre de la carte.
export type CanalCompagnie = { id: string; nom: string; couleur: string }

export const CAMPEMENT: CanalCompagnie = { id: 'campement', nom: 'Campement', couleur: '#3f3024' }

// Les canaux du Registre : mes Compagnies, et le Campement si j'y ai accès. `null` tant qu'on lit.
export function useCanauxDuRegistre(): CanalCompagnie[] | null {
  // Les Compagnies n'ont plus de canal (Uriel, 16/12) : seul le Campement s'ajoute, pour ceux du camp.
  const camp = useQuery({ queryKey: [...canauxKey, 'campement'], queryFn: fetchCanalDuCamp })
  if (camp.isPending) return null
  return camp.data === true ? [CAMPEMENT] : []
}

// Au camp, le Registre se lit d'avance : la bulle l'ouvre sans attendre ses trois lectures (15/12).
// Rien n'est marqué lu : seul le Registre ouvert le fait.
export function usePrechargerRegistre() {
  const canaux = useCanauxDuRegistre()
  const ids: Canal[] = [...CANAUX_FIXES, ...(canaux ?? []).map((c) => c.id)]
  useQuery({
    queryKey: [...filKey, ...ids],
    queryFn: () => fetchRegistre(ids),
    enabled: canaux !== null,
  })
}
