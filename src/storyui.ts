import { tr } from './i18n.ts'

export type StoryIllustration =
  | 'music'
  | 'piano'
  | 'key'
  | 'robot'
  | 'ladder'
  | 'train'
  | 'pirate'
  | 'bath'
  | 'garden'
  | 'song'
  | 'morning'
  | 'letter'

type SceneText = {
  title: string
  description: string
  chapter: string
  illustration: StoryIllustration
}

export const storyScenes = {
  opening: {
    title: tr('Den siste tonen', 'The Last Note'),
    description: tr(
      'Akkurat idet Milo skal sovne, sier det knepp i spilledåsen. En blikkvakt rømmer med noe lysende. Tre andre låser lokket og løper hvert til sitt med en gullnøkkel.\n\n' +
      'Du våkner i fyrstikkeska bak gulvlista. Noen banker to korte og ett langt. Du banker tilbake. En skjult dør glir opp.',
      'Just as Milo is about to fall asleep, the music box clicks. A tin guard runs off with something glowing. Three others lock the lid and scatter, each with a golden key.\n\n' +
      'You wake up in a matchbox behind the baseboard. Someone taps out a pattern: two short knocks, then one long knock. Knock back to open a hidden door.',
    ),
    chapter: tr('Bak gulvlista', 'Behind the Baseboard'),
    illustration: 'music',
  },
  piano: {
    title: tr('Seks mann og et piano', 'Six Workers and a Piano'),
    description: tr(
      'Seks klossefolk under trappa tror den siste tonen har trillet bak pianoet. Hver gang de tar i, tråkker han bakerst på den samme tangenten. DONG! Milo snur seg i senga.\n\n' +
      'Prøv en annen tangent. Kanskje noen svarer på bankingen?',
      'Six block figures under the stairs think the last note rolled behind the piano. Every time they lift, the one at the back steps on the same key. BOOM! Milo rolls over in bed.\n\n' +
      'Try a different key. Perhaps someone will answer your knock.',
    ),
    chapter: tr('Bak gulvlista', 'Behind the Baseboard'),
    illustration: 'piano',
  },
  keys: {
    title: tr('Nøkkeljakten', 'The Key Hunt'),
    description: tr(
      'To korte bank, ett langt. Fyren med gul hjelm rekker deg en korkpistol. Bak veggen leder små lys til et kikkhull med utsikt mot stua. Der glitrer den første nøkkelen.',
      'Two short knocks and one long one. A worker in a yellow helmet hands you a cork gun. Behind the wall, small lights lead to a peephole overlooking the living room. The first key gleams there.',
    ),
    chapter: tr('Nøkkeljakten', 'The Key Hunt'),
    illustration: 'key',
  },
  firstKey: {
    title: tr('Det røde lyset', 'The Red Light'),
    description: tr(
      'Nøkkelen glipper. Kling! Under den røde sofaen tennes et lys. Roborock ruller ut.\n\n' +
      'Fyren med gul hjelm løfter et stoppskilt. Neste gang roboten passerer, sitter han oppå med skiltet i hånda.',
      'The key slips. Clink! A light comes on under the red sofa and Roborock rolls out.\n\n' +
      'The worker in the yellow helmet holds up a stop sign. The next time the robot passes, he\'s riding on top with the sign in his hand.',
    ),
    chapter: tr('Nøkkeljakten', 'The Key Hunt'),
    illustration: 'robot',
  },
  kitchen: {
    title: tr('Kjøkkenet er et fjell', 'The Kitchen Is a Mountain'),
    description: tr(
      'Bak oppvaskmaskinen står skapdøra under vasken på gløtt. En blikkvakt marsjerer foran åpningen. Nøkkel nummer to ligger der inne. Den tredje glitrer på kjøkkenbenken.\n\n' +
      'Fra toppen av stigen ser vasken ut som et stup. Nede venter en klossefyr med feiekost.',
      'Beyond the dishwasher, the cabinet door under the sink stands ajar. A tin guard marches across the opening. The second key is inside. The third gleams on the kitchen counter.\n\n' +
      'From the top of the ladder, the sink looks like a sheer drop. A worker with a broom waits down below.',
    ),
    chapter: tr('Nøkkeljakten', 'The Key Hunt'),
    illustration: 'ladder',
  },
  threeKeys: {
    title: tr('Tre nøkler, én tone for lite', 'Three Keys and a Missing Note'),
    description: tr(
      'Tre gullnøkler passer i tre låser. Klossene venter ved spilledåsen. Oppe snur Milo seg i senga.\n\n' +
      'Vri om nøklene og lytt til melodien, helt til den skulle ha spilt den siste tonen.',
      'Three golden keys fit three locks. The block figures wait by the music box. Upstairs, Milo rolls over in bed.\n\n' +
      'Turn the keys, then listen until the melody reaches its missing note.',
    ),
    chapter: tr('Nøkkeljakten', 'The Key Hunt'),
    illustration: 'music',
  },
  train: {
    title: tr('Nattoget', 'The Night Train'),
    description: tr(
      'Toget av trådsneller står stille. Lokføreren sitter med en halv strikk i hver hånd. Du kan hjelpe ham eller klatre opp langs trappa.\n\n' +
      'Oppe starter Roborock under dobbeltsenga. Snuplassen ved trappa er et fint sted å hoppe på.',
      'The spool train has stopped. The driver sits with half a rubber band in each hand. You can help him or climb up alongside the stairs.\n\n' +
      'Upstairs, Roborock starts under the double bed. You can hop on where it turns near the stairs.',
    ),
    chapter: tr('Nattoget til andre etasje', 'The Night Train Upstairs'),
    illustration: 'train',
  },
  pirates: {
    title: tr('Kapteinen med fire bukser', 'The Captain with Four Pairs of Trousers'),
    description: tr(
      'Kapteinen har sett blikkvakta og tegnet et kart. Han puttet det i bukselomma. Siden middag har han skiftet bukse fire ganger.\n\n' +
      'Let i lekekassene og om bord. Kapteinen bretter visst alle viktige papirer som papirfly.',
      'The captain saw the tin guard, drew a map and put it in his pocket. He\'s changed trousers four times since dinner.\n\n' +
      'Search the toy boxes and look aboard the ship. The captain has a habit of folding important papers into airplanes.',
    ),
    chapter: tr('Sjørøverskuta', 'The Pirate Ship'),
    illustration: 'pirate',
  },
  bath: {
    title: tr('Badekarhavet', 'The Bathtub Sea'),
    description: tr(
      'Blikkvakta har lagt ut i en såpekopp. Sett i proppen og skru på krana for å løfte båtene. Såpe lager bobler du kan hoppe på.\n\n' +
      'Badeanda har aldri prøvd å fly. Den ser på boblene med stor interesse.',
      'The tin guard has set sail in a soap dish. Put in the plug and turn on the tap to lift the boats. Use soap to make bubbles you can jump on.\n\n' +
      'The rubber duck has never flown and is watching the bubbles with great interest.',
    ),
    chapter: tr('Badekarhavet', 'The Bathtub Sea'),
    illustration: 'bath',
  },
  garden: {
    title: tr('Skjæras skatt', 'The Magpie\'s Treasure'),
    description: tr(
      'Blikkvakta rekker fram det lysende byltet. Ei skjære stuper inn og snapper det. Nå trenger dere hverandres hjelp.\n\n' +
      'Ute er gresset en skog og hageslangen ei elv. I et reir høyt oppe ligger blanke skatter og en teskje som piratene tror er en spade.',
      'The tin guard holds out the glowing bundle. A magpie swoops in and snatches it. Now you need each other\'s help.\n\n' +
      'Outside, the grass is a forest and the hose is a river. High up in a nest are shiny treasures and a teaspoon the pirates think is a shovel.',
    ),
    chapter: tr('Hagen', 'The Garden'),
    illustration: 'garden',
  },
  finale: {
    title: tr('Den andre vuggesangen', 'The Second Lullaby'),
    description: tr(
      'I reiret ligger en sovende blikkvakt i ei bittelita vugge. Over den henger den siste tonen. Storebroren lånte den fineste tonen han kjente for å hjelpe ham å sove. De andre vaktene ga ham tid til å komme hjem.\n\n' +
      'Skal de to få dele sangen, eller skal hele huset lage en ny?',
      'In the nest, a tin guard sleeps in a tiny cradle. The last note hangs over him. His big brother borrowed the loveliest note he knew to help him sleep. The other guards were buying him time to get home.\n\n' +
      'Should the brothers share the song, or should the whole house make a new one?',
    ),
    chapter: tr('Den andre vuggesangen', 'The Second Lullaby'),
    illustration: 'song',
  },
  morning: {
    title: tr('Neste morgen', 'The Next Morning'),
    description: tr(
      'Milo våkner. Ved sofaen ligger det noe rødt. Bak veggen hører du at seks klossefolk setter seg til frokost.\n\n' +
      'Ved fyrstikkeska venter det et brev fra badeanda.',
      'Milo wakes up. There\'s something red by the sofa. Behind the wall, you hear six block figures sitting down to breakfast.\n\n' +
      'A letter from the rubber duck is waiting by the matchbox.',
    ),
    chapter: tr('Neste morgen', 'The Next Morning'),
    illustration: 'morning',
  },
} satisfies Record<string, SceneText>

export const storyEndings = {
  home: {
    title: tr('Et hjem i spilledåsen', 'A Home in the Music Box'),
    description: tr(
      'Du legger vugga i spilledåsen. Den lille blikkvakta sovner, og storebroren passer på. Oppe i senga hører Milo den siste tonen. Nå har to små sovet seg gjennom samme vuggesang.\n\n' +
      'Takk for at du listet deg gjennom huset!',
      'You put the cradle in the music box. The little tin guard falls asleep with his brother watching over him. Upstairs in bed, Milo hears the last note. Now two little ones have slept through the same lullaby.\n\n' +
      'Thanks for tiptoeing through the house!',
    ),
    chapter: tr('Slutt', 'The End'),
    illustration: 'music',
  },
  song: {
    title: tr('Husorkesteret', 'The House Orchestra'),
    description: tr(
      'Klossene spiller piano. Togstrikken gir bass, piratene slår på en tekopp, og fra badet kommer et plopp. Du spiller den siste tonen selv. Milo og den lille blikkvakta sover før den har klinget ut.\n\n' +
      'Takk for at du listet deg gjennom huset!',
      'The block figures play piano. The train\'s rubber band provides the bass, the pirates drum on a teacup, and a plop comes from the bathroom. You play the last note yourself. Milo and the little tin guard are asleep before it fades.\n\n' +
      'Thanks for tiptoeing through the house!',
    ),
    chapter: tr('Slutt', 'The End'),
    illustration: 'song',
  },
} satisfies Record<string, SceneText>

export const duckLetter = {
  title: tr('Brev fra badeanda', 'A Letter from the Rubber Duck'),
  description: tr(
    '«Hei. Jeg er fremdeles i taket.»\n\nHilsen badeanda',
    '“Hi. I\'m still on the ceiling.”\n\nLove, the rubber duck',
  ),
  chapter: tr('Neste morgen', 'The Next Morning'),
  illustration: 'letter',
} satisfies SceneText

type Action = { label: string; run: () => void }

export type StoryPanel = {
  type: 'home' | 'intro' | 'pause' | 'caught' | 'credits' | 'letter' | 'error'
  title: string
  description: string
  chapter?: string
  progress?: string
  illustration?: StoryIllustration
  primary: Action
  free?: Action
  restart?: () => void
  returnToCheckpoint?: () => void
  story?: () => void
  letter?: () => void
  chapters?: { id: string; label: string; run: () => void }[]
}

export type StoryHUD = {
  chapter: string
  chapterId: string
  progress: string
  keys?: number
  health?: number
  hurt: boolean
  armed: boolean
  message: string
  hint: string
  prompt: string
  guideAngle?: number
  free: boolean
  checkpoint?: string
}

const byId = (id: string) => document.getElementById(id)!
const button = (id: string) => byId(id) as HTMLButtonElement

function setText(node: Element, text: string) {
  if (node.textContent !== text) node.textContent = text
}

function bindOptional(control: HTMLButtonElement, run?: () => void) {
  control.hidden = !run
  control.disabled = !run
  control.onclick = run ?? null
}

export function createStoryUI() {
  const menu = byId('menu')
  const heading = byId('menu-title')
  const chapterLabel = byId('chapter-label')
  const chapterProgress = byId('chapter-progress')
  const description = byId('story')
  const illustration = menu.querySelector<HTMLElement>('.story-art')!
  const icon = byId('story-icon')
  const play = button('play')
  const free = button('free')
  const restart = button('restart')
  const chapters = byId('chapters')
  const confirm = byId('confirm-restart') as HTMLDialogElement
  const confirmNew = button('confirm-new')
  const confirmCancel = button('cancel-new')
  const controls = byId('controls')
  const hud = byId('hud')
  const caption = byId('hud-chapter')
  const progress = byId('hud-progress')
  const tally = hud.querySelector<HTMLElement>('.tally')!
  const health = byId('health')
  const hearts = health.querySelectorAll('svg')
  const score = byId('score')
  const coin = hud.querySelector<SVGElement>('.coin')!
  const aim = byId('aim')
  const guide = byId('guide')
  const vignette = byId('vignette')
  const hint = byId('hint')
  const prompt = byId('prompt')
  const message = byId('message')
  const checkpoint = byId('checkpoint')
  const keyboard = document.createElement('kbd')
  const promptLabel = document.createElement('span')
  keyboard.textContent = 'E'
  prompt.append(keyboard, promptLabel)
  prompt.hidden = true
  confirmCancel.onclick = () => confirm.close()

  function show(panel: StoryPanel) {
    const home = panel.type === 'home'
    hud.hidden = true
    menu.dataset.state = panel.type
    menu.hidden = false
    menu.scrollTop = 0

    if (home) {
      const suffix = document.createElement('span')
      suffix.textContent = 'mouse'
      heading.replaceChildren('House', suffix)
    } else {
      setText(heading, panel.title)
    }
    heading.setAttribute('aria-label', home ? 'Housemouse' : panel.title)
    setText(chapterLabel, home ? tr('Hele huset er våkent', 'The Whole House Is Awake') : (panel.chapter ?? 'Housemouse'))
    setText(chapterProgress, panel.progress ?? '')
    chapterProgress.hidden = !panel.progress
    illustration.hidden = !panel.illustration || home
    if (panel.illustration) {
      menu.dataset.illustration = panel.illustration
      icon.setAttribute('href', '#art-' + panel.illustration)
    } else {
      delete menu.dataset.illustration
    }

    description.replaceChildren(
      ...panel.description
        .split('\n\n')
        .filter(Boolean)
        .map((paragraph) => {
          const element = document.createElement('p')
          element.textContent = paragraph
          return element
        }),
    )
    play.disabled = false
    play.onclick = panel.primary.run
    setText(play.querySelector('span')!, panel.primary.label)
    bindOptional(free, panel.free?.run)
    if (panel.free) setText(free.querySelector('span')!, panel.free.label)
    bindOptional(button('return'), panel.returnToCheckpoint)
    bindOptional(button('story-resume'), panel.story)
    bindOptional(button('letter'), panel.letter)
    bindOptional(restart, panel.restart ? () => confirm.showModal() : undefined)
    confirmNew.onclick = () => {
      confirm.close()
      panel.restart?.()
    }

    chapters.replaceChildren(
      ...(panel.chapters ?? []).map(({ id, label, run }) => {
        const control = document.createElement('button')
        control.type = 'button'
        control.textContent = label
        control.dataset.chapter = id
        control.onclick = run
        return control
      }),
    )
    chapters.hidden = !panel.chapters?.length
    if (panel.type === 'intro' || panel.type === 'credits' || panel.type === 'letter') {
      heading.focus({ preventScroll: true })
    } else if (!home) {
      play.focus({ preventScroll: true })
    }
  }

  function hide() {
    menu.hidden = true
    hud.hidden = false
  }

  function update(state: StoryHUD) {
    if (hud.dataset.chapter !== state.chapterId) hud.dataset.chapter = state.chapterId
    setText(caption, state.chapter)
    setText(progress, state.progress)
    const hasKeys = state.keys !== undefined
    const hasHealth = state.health !== undefined
    tally.hidden = !hasKeys && !hasHealth
    score.hidden = !hasKeys
    coin.toggleAttribute('hidden', !hasKeys)
    health.hidden = !hasHealth
    if (hasKeys) setText(score, `${state.keys} / 3`)
    if (hasHealth) {
      const lives = state.health ?? 0
      const label = tr(`${lives} av 3 liv`, `${lives} out of 3 lives`)
      if (health.getAttribute('aria-label') !== label) health.setAttribute('aria-label', label)
      hearts.forEach((heart, i) => heart.classList.toggle('lost', i >= lives))
    }
    hud.classList.toggle('free', state.free)
    vignette.classList.toggle('hit', state.hurt)
    aim.classList.toggle('armed', state.armed)
    guide.hidden = state.guideAngle === undefined
    if (state.guideAngle !== undefined) guide.style.transform = `rotate(${state.guideAngle}rad)`
    setText(hint, state.hint)
    setText(message, state.message)
    setText(checkpoint, state.checkpoint ?? '')
    setText(promptLabel, state.prompt)
    prompt.hidden = !state.prompt
    controls.classList.toggle('unarmed', !state.armed)
    controls.classList.toggle('context-action', Boolean(state.prompt))
    const fire = controls.querySelector('.mg-fire')
    const actionLabel = state.prompt || tr('Skyt en kork', 'Fire a cork')
    if (fire && fire.getAttribute('aria-label') !== actionLabel) {
      fire.setAttribute('aria-label', actionLabel)
    }
  }

  return { show, hide, update }
}
