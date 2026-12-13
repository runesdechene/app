/**
 * QUOI     — chaque matin (tâche Windows « Runes de Chêne — photos de la communauté », 8 h 30), en lecture seule :
 *            1. télécharge sur le NAS les photos des contributions **validées** (`status = approved`) pas encore
 *               prises, à plat dans `VISUELS\0. INBOX\Communauté\`, renommées avec leur date ;
 *            2. écrit le rapport du Hub que le point du matin de 9 h reprend : ce qui est nouveau depuis
 *               24 h, ce qui attend (les pastilles du menu), et les photos arrivées sur le NAS.
 * POURQUOI — Uriel range ses visuels sur le NAS (Savoir-faire « Ranger les photos de com », 13/12/2026) :
 *            les photos arrivent à plat, datées (Uriel, 13/12/2026 : pas de dossier par envoi). La trace des photos prises vit
 *            hors du NAS : Uriel vide l'INBOX en triant, et un dossier vidé ne doit pas tout faire retélécharger.
 *            Les comptes reprennent les filtres de hub_ouverture (mig 528) et _hub_pouls (mig 515) : la clé
 *            service_role ne peut pas les appeler (réservées à l'équipe connectée, grant retiré mig 529).
 *
 * Usage : node --env-file=.env scripts/photos-communaute-nas.mjs [--dry-run]
 */
import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import path from 'node:path'

// Le chemin réseau, pas `R:` : une tâche planifiée ne voit pas toujours les lecteurs mappés.
const DOSSIER = '\\\\EGIDE\\Runes de Chêne\\VISUELS\\0. INBOX\\Communauté'
// Dans le vault pour suivre Uriel de machine en machine (Obsidian Sync ne prend ni fichier caché ni .txt).
const TRACE = 'C:\\Users\\uriel\\Desktop\\MON CERVEAU (SYNC)\\1. LE MÉTIER\\1. Runes de Chêne\\Rapports\\Photos du Hub déjà téléchargées.md'
const RAPPORT = 'C:\\Users\\uriel\\Desktop\\MON CERVEAU (SYNC)\\1. LE MÉTIER\\1. Runes de Chêne\\Rapports\\Le Hub.md'
const ESSAI = process.argv.includes('--dry-run')

const aujourdhui = new Date().toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris' })
const nettoyer = (t) => t.replace(/[<>:"/\\|?*]/g, '').replace(/\s+/g, ' ').trim()
const extension = (url) => /\.([A-Za-z0-9]+)$/.exec(url.split(/[?#]/)[0])?.[1]?.toLowerCase() ?? 'webp'
// Le nom vient du formulaire public et le rapport est lu par le XO : une ligne, sans Markdown, 40 caractères au plus.
const nomSur = (t) => nettoyer(t.replace(/[`*_[\]#>~]/g, '')).slice(0, 40)
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`
const dire = ([un, plusieurs, n]) => `${n} ${n > 1 ? plusieurs : un}`

/** « 2026-02-11 Pierre - pierot - 1.webp » : la date, puis le nom de téléchargement du Hub. */
function nomDeFichier(c, rang, url) {
  const morceaux = [nettoyer(c.submitter_name), c.submitter_instagram ? nettoyer(c.submitter_instagram) : '', String(rang + 1)]
  return `${(c.created_at ?? '').slice(0, 10)} ${morceaux.filter(Boolean).join(' - ')}.${extension(url)}`
}

function ecrireRapport(lignes) {
  console.log(lignes.join('\n'))
  if (ESSAI) return
  fs.mkdirSync(path.dirname(RAPPORT), { recursive: true })
  fs.writeFileSync(RAPPORT, `# Le Hub — ${aujourdhui}\n\n${lignes.join('\n')}\n`)
}

async function telecharger(contributions) {
  const deja = new Set(fs.existsSync(TRACE) ? fs.readFileSync(TRACE, 'utf8').split(/\r?\n/).filter((l) => /^[0-9a-f-]{36}$/.test(l)) : [])
  const arrivees = new Map() // nom → nombre de photos
  const echecs = []
  for (const c of contributions) {
    const images = [...c.hub_submission_images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    for (const [rang, image] of images.entries()) {
      if (deja.has(image.id)) continue
      if (!ESSAI) {
        const reponse = await fetch(image.image_url)
        if (!reponse.ok) { echecs.push(`${nomSur(c.submitter_name)} (${reponse.status})`); continue }
        fs.mkdirSync(DOSSIER, { recursive: true })
        let fichier = path.join(DOSSIER, nomDeFichier(c, rang, image.image_url))
        // Deux envois le même jour sous le même nom : le second garde le début de son identifiant.
        if (fs.existsSync(fichier)) fichier = fichier.replace(/(\.\w+)$/, ` (${image.id.slice(0, 8)})$1`)
        fs.writeFileSync(fichier, Buffer.from(await reponse.arrayBuffer()))
        fs.appendFileSync(TRACE, `${image.id}\n`) // après l'écriture : un passage interrompu reprend la photo
      }
      arrivees.set(nomSur(c.submitter_name), (arrivees.get(nomSur(c.submitter_name)) ?? 0) + 1)
    }
  }
  const total = [...arrivees.values()].reduce((a, b) => a + b, 0)
  const lignes = [total === 0
    ? '- **Photos sur le NAS** : aucune nouvelle photo validée.'
    : `- **Photos sur le NAS** : ${pluriel(total, 'photo')} dans \`R:\\VISUELS\\0. INBOX\\Communauté\` — ${[...arrivees].map(([n, k]) => `${n} (${k})`).join(', ')}.`]
  if (echecs.length) lignes.push(`- **Échecs de téléchargement** : ${echecs.join(', ')} — repris au prochain passage.`)
  return lignes
}

async function passage() {
  const { VITE_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: cle } = process.env
  if (!url || !cle) throw new Error('VITE_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY absents : lancer avec --env-file=.env')
  const supabase = createClient(url, cle)
  const depuis = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const compter = async (table, filtre) => {
    const { count, error } = await filtre(supabase.from(table).select('*', { count: 'exact', head: true }))
    if (error) throw new Error(`${table} : ${error.message}`)
    return count
  }

  // Ce qui attend : les pastilles du menu du Hub (hub_ouverture, mig 528).
  const attente = [
    ['contribution à valider', 'contributions à valider', await compter('hub_photo_submissions', (q) => q.eq('status', 'pending'))],
    ['lieu à modérer', 'lieux à modérer', await compter('places', (q) => q.eq('masked', false).is('verified_at', null).gte('created_at', '2026-10-07T00:00:00+02:00'))],
    ['signalement de lieu', 'signalements de lieux', await compter('signalements_lieu', (q) => q.is('traite_le', null))],
    ['énigme signalée', 'énigmes signalées', await compter('signalements_enigme', (q) => q.is('traite_le', null))],
    ['achat à associer à un Fragment', 'achats à associer à un Fragment', await compter('purchase_log', (q) => q.eq('status', 'no_match'))],
  ].filter(([, , n]) => n > 0)

  // Ce qui est nouveau depuis 24 h (_hub_pouls, mig 515 ; « réactivés » compare deux colonnes, fait ici).
  const { data: entrees, error: e1 } = await supabase.from('users').select('created_at, entree_v2_le').gte('entree_v2_le', depuis)
  if (e1) throw new Error(`users : ${e1.message}`)
  const nouveau = [
    ['nouveau compte', 'nouveaux comptes', await compter('users', (q) => q.gte('created_at', depuis))],
    ['compte réactivé', 'comptes réactivés', entrees.filter((u) => new Date(u.entree_v2_le) - new Date(u.created_at) > 24 * 3600 * 1000).length],
    ['lieu ajouté', 'lieux ajoutés', await compter('places', (q) => q.gte('created_at', depuis))],
    ['visite GPS', 'visites GPS', await compter('places_discovered', (q) => q.eq('method', 'gps').gte('discovered_at', depuis))],
    ['énigme résolue', 'énigmes résolues', await compter('enigma_responses', (q) => q.eq('correct', true).gte('responded_at', depuis))],
    ['contribution (photos ou avis)', 'contributions (photos ou avis)', await compter('hub_photo_submissions', (q) => q.gte('created_at', depuis))],
  ].filter(([, , n]) => n > 0)

  const { data, error } = await supabase
    .from('hub_photo_submissions')
    .select('id, submitter_name, submitter_instagram, created_at, hub_submission_images(id, image_url, sort_order)')
    .eq('status', 'approved')
  if (error) throw new Error(error.message)

  ecrireRapport([
    `- **Nouveau depuis 24 h** : ${nouveau.length ? nouveau.map(dire).join(', ') : 'rien'}.`,
    `- **En attente dans le Hub** : ${attente.length ? attente.map(dire).join(', ') : 'rien'}.`,
    ...(await telecharger(data)),
  ])
}

try {
  await passage()
} catch (e) {
  ecrireRapport([`- **Le passage n'a pas pu tourner** : ${e.message}`])
  console.error(e)
  process.exitCode = 1
}
