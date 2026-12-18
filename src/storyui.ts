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
    title: 'Den siste tonen',
    description:
      'Akkurat idet Milo skal sovne, sier det knepp i spilledåsen. En blikkvakt rømmer med noe lysende. Tre andre låser lokket og løper hvert til sitt med en gullnøkkel.\n\n' +
      'Du våkner i fyrstikkeska bak gulvlista. Noen banker to korte og ett langt. Du banker tilbake. En skjult dør glir opp.',
    chapter: 'Bak gulvlista',
    illustration: 'music',
  },
  piano: {
    title: 'Seks mann og et piano',
    description:
      'Seks klossefolk under trappa tror den siste tonen har trillet bak pianoet. Hver gang de tar i, tråkker han bakerst på den samme tangenten. DONG! Milo snur seg i senga.\n\n' +
      'Prøv en annen tangent. Kanskje noen svarer på bankingen?',
    chapter: 'Bak gulvlista',
    illustration: 'piano',
  },
  keys: {
    title: 'Nøkkeljakten',
    description:
      'To korte bank, ett langt. Fyren med gul hjelm rekker deg en korkpistol. Bak veggen leder små lys til et kikkhull med utsikt mot stua. Der glitrer den første nøkkelen.',
    chapter: 'Nøkkeljakten',
    illustration: 'key',
  },
  firstKey: {
    title: 'Det røde lyset',
    description:
      'Nøkkelen glipper. Kling! Under den røde sofaen tennes et lys. Roborock ruller ut.\n\n' +
      'Fyren med gul hjelm løfter et stoppskilt. Neste gang roboten passerer, sitter han oppå med skiltet i hånda.',
    chapter: 'Nøkkeljakten',
    illustration: 'robot',
  },
  kitchen: {
    title: 'Kjøkkenet er et fjell',
    description:
      'Bak oppvaskmaskinen står skapdøra under vasken på gløtt. En blikkvakt marsjerer foran åpningen. Nøkkel nummer to ligger der inne. Den tredje glitrer på kjøkkenbenken.\n\n' +
      'Fra toppen av stigen ser vasken ut som et stup. Nede venter en klossefyr med feiekost.',
    chapter: 'Nøkkeljakten',
    illustration: 'ladder',
  },
  threeKeys: {
    title: 'Tre nøkler, én tone for lite',
    description:
      'Tre gullnøkler passer i tre låser. Klossene venter ved spilledåsen. Oppe snur Milo seg i senga.\n\n' +
      'Vri om nøklene og lytt til melodien, helt til den skulle ha spilt den siste tonen.',
    chapter: 'Nøkkeljakten',
    illustration: 'music',
  },
  train: {
    title: 'Nattoget',
    description:
      'Toget av trådsneller står stille. Lokføreren sitter med en halv strikk i hver hånd. Du kan hjelpe ham eller klatre opp langs trappa.\n\n' +
      'Oppe starter Roborock under dobbeltsenga. Snuplassen ved trappa er et fint sted å hoppe på.',
    chapter: 'Nattoget til andre etasje',
    illustration: 'train',
  },
  pirates: {
    title: 'Kapteinen med fire bukser',
    description:
      'Kapteinen har sett blikkvakta og tegnet et kart. Han puttet det i bukselomma. Siden middag har han skiftet bukse fire ganger.\n\n' +
      'Let i lekekassene og om bord. Kapteinen bretter visst alle viktige papirer som papirfly.',
    chapter: 'Sjørøverskuta',
    illustration: 'pirate',
  },
  bath: {
    title: 'Badekarhavet',
    description:
      'Blikkvakta har lagt ut i en såpekopp. Sett i proppen og skru på krana for å løfte båtene. Såpe lager bobler du kan hoppe på.\n\n' +
      'Badeanda har aldri prøvd å fly. Den ser på boblene med stor interesse.',
    chapter: 'Badekarhavet',
    illustration: 'bath',
  },
  garden: {
    title: 'Skjæras skatt',
    description:
      'Blikkvakta rekker fram det lysende byltet. Ei skjære stuper inn og snapper det. Nå trenger dere hverandres hjelp.\n\n' +
      'Ute er gresset en skog og hageslangen ei elv. I et reir høyt oppe ligger blanke skatter og en teskje som piratene tror er en spade.',
    chapter: 'Hagen',
    illustration: 'garden',
  },
  finale: {
    title: 'Den andre vuggesangen',
    description:
      'I reiret ligger en sovende blikkvakt i ei bittelita vugge. Over den henger den siste tonen. Storebroren lånte den fineste tonen han kjente for å hjelpe ham å sove. De andre vaktene ga ham tid til å komme hjem.\n\n' +
      'Skal de to få dele sangen, eller skal hele huset lage en ny?',
    chapter: 'Den andre vuggesangen',
    illustration: 'song',
  },
  morning: {
    title: 'Neste morgen',
    description:
      'Milo våkner. Ved sofaen ligger det noe rødt. Bak veggen hører du at seks klossefolk setter seg til frokost.\n\n' +
      'Ved fyrstikkeska venter det et brev fra badeanda.',
    chapter: 'Neste morgen',
    illustration: 'morning',
  },
} satisfies Record<string, SceneText>

export const storyEndings = {
  home: {
    title: 'Et hjem i spilledåsen',
    description:
      'Du legger vugga i spilledåsen. Den lille blikkvakta sovner, og storebroren passer på. Oppe i senga hører Milo den siste tonen. Nå har to små sovet seg gjennom samme vuggesang.\n\n' +
      'Takk for at du listet deg gjennom huset!',
    chapter: 'Slutt',
    illustration: 'music',
  },
  song: {
    title: 'Husorkesteret',
    description:
      'Klossene spiller piano. Togstrikken gir bass, piratene slår på en tekopp, og fra badet kommer et plopp. Du spiller den siste tonen selv. Milo og den lille blikkvakta sover før den har klinget ut.\n\n' +
      'Takk for at du listet deg gjennom huset!',
    chapter: 'Slutt',
    illustration: 'song',
  },
} satisfies Record<string, SceneText>

export const duckLetter = {
  title: 'Brev fra badeanda',
  description: '«Hei. Jeg er fremdeles i taket.»\n\nHilsen badeanda',
  chapter: 'Neste morgen',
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
    setText(chapterLabel, home ? 'Hele huset er våkent' : (panel.chapter ?? 'Housemouse'))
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
      const label = `${lives} av 3 liv`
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
    const actionLabel = state.prompt || 'Skyt en kork'
    if (fire && fire.getAttribute('aria-label') !== actionLabel) {
      fire.setAttribute('aria-label', actionLabel)
    }
  }

  return { show, hide, update }
}
