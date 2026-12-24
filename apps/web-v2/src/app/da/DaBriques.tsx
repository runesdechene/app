/**
 * QUOI     — chaque brique de shared/ui/, dans tous ses états, sur le parchemin.
 * POURQUOI — une brique se valide dans tous ses états, pas seulement le plus flatteur. Les
 *            briques qui réagissent (interrupteur, onglets, champ) sont vivantes : on les essaie.
 */
import type { Calendrier } from '@runes/calendrier'
import { useState } from 'react'
import fondFiche from '@/assets/ui/fond-fiche.webp'
import partager from '@/assets/ui/partager.svg'
import lieu from '@/assets/ui/lieu.svg'
import type { VueCarte } from '@/shared/lib/styleSatellite'
import { Avatar } from '@/shared/ui/Avatar'
import { BilleType } from '@/shared/ui/BilleType'
import { Button } from '@/shared/ui/Button'
import type { Carnet as LeCarnet, Coeurs } from '@/shared/lib/carnet'
import { Carnet } from '@/shared/ui/Carnet'
import { EcrireAuCarnet } from '@/shared/ui/EcrireAuCarnet'
import { FeuilleDesCoeurs } from '@/shared/ui/FeuilleDesCoeurs'
import { PastilleCoeurs } from '@/shared/ui/PastilleCoeurs'
import { Champ } from '@/shared/ui/Champ'
import { ChoixDuCalendrier } from '@/shared/ui/ChoixDuCalendrier'
import { useEnvols } from '@/shared/hooks/useEnvols'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Envols } from '@/shared/ui/Envols'
import { PastilleEmotions } from '@/shared/ui/Emotions'
import { choisir, type Emotions } from '@/shared/lib/emotions'
import { Feuille } from '@/shared/ui/Feuille'
import { FeuilleDeSignalement } from '@/shared/ui/FeuilleDeSignalement'
import { IconButton } from '@/shared/ui/IconButton'
import { Interrupteur } from '@/shared/ui/Interrupteur'
import { LieuCarte } from '@/shared/ui/LieuCarte'
import { MotVoix } from '@/shared/ui/MotVoix'
import { GeluleBientot } from '@/shared/ui/GeluleBientot'
import { Pastille } from '@/shared/ui/Pastille'
import { PastilleChoix } from '@/shared/ui/PastilleChoix'
import { PlanSatellite } from '@/shared/ui/PlanSatellite'
import { Question } from '@/shared/ui/Question'
import { Recompense } from '@/shared/ui/Recompense'
import { Segments } from '@/shared/ui/Segments'
import { Text } from '@/shared/ui/Text'
import { TexteAvecLiens } from '@/shared/ui/TexteAvecLiens'
import { CarteFragment } from '@/shared/ui/CarteFragment'
import { Insigne } from '@/shared/ui/Insigne'
import { DaSection } from './DaSection'
import styles from './DaPage.module.css'

const ACCORDS = [
  { id: 'm', libelle: 'Masculin — Chevalier' },
  { id: 'f', libelle: 'Féminin — Chevalière' },
] as const

const PRESENTATION_PLEINE =
  'Chevalier errant à temps partiel, entrepreneur, illustrateur et technomancien. Fondateur de la marque. '.repeat(
    3,
  )

const LIEU = {
  id: 'demo',
  nom: 'Château de Jonjeac',
  imageUrl: fondFiche,
  latitude: 45.9,
  longitude: 6.1,
  categorie: null,
  auteur: { nom: 'Luna', avatarUrl: null },
}

function rien() {
  return undefined
}

const LUNA = { id: 'luna', nom: 'Luna', avatar: null }
const CARNET: LeCarnet = {
  total: 2,
  mots: [
    {
      id: 1,
      quand: new Date().toISOString(),
      texte: 'Le chemin est glissant après la pluie.',
      qui: LUNA,
      venu: true,
      photos: [],
      coeurs: 3,
      miens: 1,
      aMoi: false,
      peutEffacer: false,
      reponses: [
        {
          id: 2,
          quand: new Date().toISOString(),
          texte: 'Merci du conseil !',
          qui: { id: 'matheo', nom: 'Mathéo', avatar: null },
          venu: false,
          photos: [],
          coeurs: 0,
          miens: 0,
          aMoi: true,
          peutEffacer: true,
          reponses: [],
        },
      ],
    },
  ],
}
const COEURS: Coeurs = { total: 5, miens: 0, gens: [{ ...LUNA, nombre: 5 }] }
const ACTIONS_DU_CARNET = { ecrire: rien, enCours: false, erreur: null, aimer: rien, effacer: rien }

async function envoyerPourRien() {}

const RAISONS = [
  { id: 'reponse_refusee', libelle: 'Ma réponse aurait dû être acceptée' },
  { id: 'autre', libelle: 'Autre chose' },
]

export function DaBriques() {
  const [allume, setAllume] = useState(true)
  const [accord, setAccord] = useState<'m' | 'f'>('m')
  const [calendrier, setCalendrier] = useState<Calendrier>('chretien')
  const [vue, setVue] = useState<VueCarte>('plan')
  const [nom, setNom] = useState('Uriel')
  const [presentation, setPresentation] = useState(PRESENTATION_PLEINE.slice(0, 300))

  return (
    <>
      <DaSection name="Text">
        <Text variant="corps">Voir la section « Textes » : les douze styles.</Text>
        <Text variant="legende">Tailles propres au profil (maquette COMPTE) :</Text>
        <p className={styles.tailleDetail}>Mon compte — --titre-detail-size</p>
        <p className={styles.tailleNom}>Uriel — --nom-profil-size</p>
        <p className={styles.tailleRangee}>Ses fragments — --rangee-size</p>
        <p className={styles.tailleBio}>Chevalier errant à temps partiel — --bio-size</p>
      </DaSection>

      <DaSection name="TexteAvecLiens">
        <p className={styles.tailleBio}>
          <TexteAvecLiens texte="Le récit continue sur https://runesdechene.com, photos par @runesdechene." />
        </p>
      </DaSection>

      <DaSection name="Button">
        <div className={styles.rangee}>
          <Button>Marquer ma visite</Button>
          <Button kind="secondaire">Prêter serment</Button>
          <Button kind="doux">Envoyer un murmure</Button>
          <Button kind="discret">Lire ou écouter ce fragment</Button>
        </div>
        <div className={styles.rangee}>
          <Button disabled>Trop loin (274 km)</Button>
          <Button kind="secondaire" disabled>
            Désactivé
          </Button>
          <Button kind="discret" disabled>
            Désactivé
          </Button>
        </div>
        <div className={styles.rangee}>
          <Button enCours>Mise à jour…</Button>
          <Button kind="secondaire" enCours>
            Envoi…
          </Button>
        </div>
      </DaSection>

      <DaSection name="IconButton">
        <div className={styles.rangee}>
          <IconButton label="Partager" icon={partager} />
        </div>
      </DaSection>

      <DaSection name="BilleType">
        <div className={styles.rangee}>
          <BilleType icone={lieu} couleur="#80974e" />
          <BilleType icone={lieu} couleur="#8a5a3c" />
          <Text variant="legende">sans couleur :</Text>
          <BilleType icone={lieu} couleur={null} />
        </div>
      </DaSection>

      <DaSection name="Envols">
        <div className={styles.rangee}>
          <BoutonEnvols />
          <Text variant="legende">touche le bouton : un cœur s’envole à chaque fois</Text>
        </div>
      </DaSection>

      <DaSection name="Emotions">
        <div className={styles.rangee}>
          <PastilleAEssayer />
          <Text variant="legende">un toucher applaudit, un appui long choisit une émotion</Text>
        </div>
      </DaSection>

      <DaSection name="MotVoix">
        <div className={styles.rangee}>
          <MotVoix src="/da/vocal.webm" nom="Luna" clair />
          <Text variant="legende">un mot du feu en vocal, au camp comme au Registre</Text>
        </div>
      </DaSection>

      <DaSection name="CarteFragment">
        <div className={styles.rangee}>
          {(['inconnu', 'scanne', 'porte'] as const).map((etat) => (
            <span key={etat} className={styles.carteFragment}>
              <CarteFragment
                nom="Hoplite"
                image={null}
                etat={etat}
                scans={3}
                nouveau={etat === 'inconnu'}
                edition={etat === 'porte' ? 'Édition limitée' : null}
              />
            </span>
          ))}
        </div>
      </DaSection>

      <DaSection name="Insigne">
        <div className={styles.rangee}>
          <Insigne rarete="commune" avecLibelle />
          <Insigne rarete="peu_commune" avecLibelle />
          <Insigne rarete="rare" avecLibelle />
        </div>
      </DaSection>

      <DaSection name="Pastille">
        <div className={styles.rangee}>
          <Text variant="legende">0 → rien :</Text>
          <Pastille count={0} />
          <Pastille count={3} />
          <Pastille count={12} />
          <Pastille count={5} discrete />
        </div>
      </DaSection>

      <DaSection name="GeluleBientot">
        <div className={styles.rangee}>
          <GeluleBientot />
        </div>
      </DaSection>

      <DaSection name="Recompense">
        <div className={styles.fete} style={{ '--avatar': `url("${fondFiche}")` }}>
          <Recompense
            nom="Château de Colomars"
            type="Châteaux & fortins"
            phrase="Ton 17ᵉ lieu ajouté — et visité !"
            gain={{ gain: 11, niveau: 12, avant: 0.4, apres: 0.6 }}
            libelleAcceder="Voir ta fiche"
            libelleRevenir="Revenir à la carte"
            onAcceder={rien}
            onFermer={rien}
          />
        </div>
      </DaSection>

      <DaSection name="EmptyState">
        <div className={styles.cadre}>
          <EmptyState>Le Campement est à venir</EmptyState>
        </div>
      </DaSection>

      <DaSection name="Avatar">
        <div className={styles.rangee}>
          <Avatar url={null} nom="Claire" taille="grand" />
          <Avatar url={null} nom="Uriel" taille="petit" />
          <Avatar url={null} nom="Gautier" taille="mini" />
          <Text variant="legende">Sans photo : l’initiale. Avec photo : l’image, même cadre.</Text>
        </div>
      </DaSection>

      <DaSection name="Interrupteur">
        <div className={styles.rangee}>
          <Interrupteur libelle="Essai" actif={allume} onChange={setAllume} />
          <Interrupteur libelle="Éteint" actif={false} onChange={rien} />
          <Interrupteur libelle="Désactivé" actif desactive onChange={rien} />
        </div>
      </DaSection>

      <DaSection name="Champ">
        <Champ libelle="Ton nom" valeur={nom} onChange={setNom} />
        <Champ
          libelle="Ta présentation"
          valeur={presentation}
          onChange={setPresentation}
          multiligne
          max={300}
          aide="Quelques lignes : qui tu es, ce que tu cherches sur les chemins."
        />
      </DaSection>

      <DaSection name="PastilleChoix">
        <div className={styles.rangee}>
          <PastilleChoix libelle="Chevalier errant" choisie onClick={rien} />
          <PastilleChoix libelle="Arpenteur" onClick={rien} />
          <PastilleChoix libelle="Pèlerin" marque="✦" />
          <Text variant="legende">(la dernière : en lecture, sur un profil)</Text>
        </div>
      </DaSection>

      <DaSection name="Segments">
        <Segments libelle="Accord" options={ACCORDS} valeur={accord} onChange={setAccord} />
      </DaSection>

      <DaSection name="ChoixDuCalendrier">
        <ChoixDuCalendrier valeur={calendrier} onChange={setCalendrier} />
      </DaSection>

      <DaSection name="PlanSatellite">
        <PlanSatellite vue={vue} onChanger={setVue} />
      </DaSection>

      <DaSection name="LieuCarte">
        <ul className={styles.rangee}>
          <LieuCarte lieu={LIEU} position={{ latitude: 45.2, longitude: 5.7 }} avecAuteur />
          <LieuCarte lieu={{ ...LIEU, imageUrl: null }} position={null} avecAuteur={false} />
        </ul>
      </DaSection>

      <DaSection name="Feuille">
        <div className={styles.cadreFeuille}>
          <Feuille titre="Démonstration" onFermer={rien}>
            <Text variant="corps">Mon profil</Text>
            <Text variant="corps">Préférences</Text>
          </Feuille>
        </div>
      </DaSection>

      <DaSection name="Question">
        <div className={styles.cadreFeuille}>
          <Question
            titre="Apparaître sur la carte"
            explication="Les autres Explorateurs te verront passer."
            onFermer={rien}
          >
            <Button onClick={rien}>Autoriser ma position</Button>
            <Button kind="secondaire" onClick={rien}>
              Plus tard
            </Button>
          </Question>
        </div>
      </DaSection>

      <DaSection name="PastilleCoeurs">
        <PastilleCoeurs coeurs={COEURS} peutAimer onAimer={rien} onVoir={rien} />
      </DaSection>

      <DaSection name="Carnet">
        <Carnet
          carnet={CARNET}
          actions={ACTIONS_DU_CARNET}
          titre="Carnet de passage"
          chapo="Ce que les Explorateurs ont laissé ici : conseils, souvenirs…"
          indication="Laisse un mot sur ce lieu…"
        />
      </DaSection>

      <DaSection name="EcrireAuCarnet">
        <EcrireAuCarnet indication="Laisse un mot…" onEcrire={rien} enCours={false} erreur={null} />
      </DaSection>

      <DaSection name="FeuilleDesCoeurs">
        <div className={styles.cadreFeuille}>
          <FeuilleDesCoeurs coeurs={COEURS} onFermer={rien} />
        </div>
      </DaSection>

      <DaSection name="FeuilleDeSignalement">
        <div className={styles.cadreFeuille}>
          <FeuilleDeSignalement
            titre="Signaler une erreur"
            consigne="Qu’est-ce qui ne va pas ? L’équipe regarde chaque signalement."
            raisons={RAISONS}
            merci="L’équipe va regarder cette énigme de près."
            onEnvoyer={envoyerPourRien}
            onFermer={rien}
          />
        </div>
      </DaSection>
    </>
  )
}

function BoutonEnvols() {
  const { envols, lancer, finir } = useEnvols()
  return (
    <span className={styles.envols}>
      <Button kind="doux" onClick={lancer}>
        Envoyer un cœur
      </Button>
      <Envols envols={envols} onFin={finir} />
    </span>
  )
}

function PastilleAEssayer() {
  const [emotions, setEmotions] = useState<Emotions>({
    compte: { applaudir: 3, emu: 1 },
    mienne: null,
  })
  return (
    <PastilleEmotions
      emotions={emotions}
      nom="cet exemple"
      onChoisir={(cle) => {
        setEmotions((e) => choisir(e, cle))
      }}
    />
  )
}
