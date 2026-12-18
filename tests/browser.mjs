import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { launch } from './chromium.mjs'
import { build, preview } from 'vite'
import { desktopTour, touchTour, v12Tour } from './playtour.mjs'

const localeOnly = process.env.HOUSEMOUSE_LOCALE_ONLY === '1'
const walkOnly = process.env.HOUSEMOUSE_WALK_ONLY === '1'
const scenesOnly = process.env.HOUSEMOUSE_SCENES_ONLY === '1'
const v12TourOnly = process.env.HOUSEMOUSE_TOUR_V12 === '1'
const tourOnly = v12TourOnly || process.env.HOUSEMOUSE_TOUR_ONLY === '1'

async function checkHouse(browser, url) {
  const bundle = await build({
    configFile: false,
    resolve: { dedupe: ['three'] },
    build: {
      write: false,
      lib: { entry: resolve('tests/furnished.ts'), formats: ['iife'], name: 'HouseTest' },
      minify: false,
    },
  })
  const page = await browser.newPage()
  try {
    // The bundled fixture also renders localized story beats. Use a blank
    // page on the game origin so it reads the same locale as its assertions.
    const fixtureUrl = new URL('fixture.html', url).href
    await page.route(fixtureUrl, (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Story fixture</title>' }),
    )
    await page.goto(fixtureUrl)
    await page.evaluate(() => localStorage.setItem('housemouse.language', 'nb'))
    await page.addScriptTag({ content: (Array.isArray(bundle) ? bundle[0] : bundle).output[0].code })
    const { boxes } = JSON.parse(readFileSync('dist/house.json', 'utf8'))
    if (!walkOnly) checkFurnishedRoutes(await page.evaluate((input) => HouseTest.layout(input), boxes))
    const results = await page.evaluate((input) => HouseTest.walkStory(input), boxes)
    console.log('Completed story with both endings and', results.visited.length, 'actions')
    return results
  } finally {
    await page.close()
  }
}

function checkFurnishedRoutes({ story, ...layout }) {
  console.log(
    'Furnished routes with',
    layout.extras.length,
    'extra colliders and',
    layout.destinations,
    'starts',
  )
  assert.ok(layout.extras.length > 0)
  assert.deepEqual(layout.blocked, [])
  assert.deepEqual(story, {
    parked: [3.59, 0.018, -2.44],
    moving: true,
    afterBump: [2, 1],
    bedroom: [3.337, 2.56, -1.11],
    leftBed: true,
    peaceful: true,
    restarted: true,
  })
  console.log('Story patrols, shared hearts, preserved key, free play and restart passed')
  const file = resolve('qa/furnished.json')
  writeFileSync(file, JSON.stringify(layout))
  execFileSync(
    process.execPath,
    [
      '--experimental-strip-types',
      '--test',
      'tests/route.test.ts',
      'tests/sweep.test.ts',
      'tests/bath-access.test.ts',
      'tests/garden-access.test.ts',
      'tests/passages.test.ts',
      'tests/heights.test.ts',
      'tests/deck.test.ts',
      'tests/outdoors.test.ts',
      'tests/furniture.test.ts',
      'tests/upper-furniture.test.ts',
    ],
    {
      env: { ...process.env, HOUSEMOUSE_LAYOUT: file },
      stdio: 'inherit',
    },
  )
}

const errors = []
function recordError(message) {
  console.error(message)
  errors.push(message)
}

async function shot(page, name) {
  await page.screenshot({ path: `qa/${name}.jpg`, quality: 92, animations: 'disabled' })
  console.log('Captured', name)
}

async function holdKey(page, key, duration) {
  await page.keyboard.down(key)
  try {
    await page.evaluate(
      (duration) =>
        new Promise((done) => {
          let last
          let elapsed = 0
          function waitFrame(now) {
            // Mirror the game's 85 ms frame cap on slower rendering hosts.
            if (last !== undefined) elapsed += Math.min(85, now - last)
            last = now
            if (elapsed >= duration) done()
            else requestAnimationFrame(waitFrame)
          }
          requestAnimationFrame(waitFrame)
        }),
      duration,
    )
  } finally {
    await page.keyboard.up(key)
  }
}

async function checkScene(page) {
  await page.locator('#hud').waitFor()
  await page.locator('#menu').waitFor({ state: 'hidden' })
  const canvas = page.locator('canvas#scene')
  await canvas.waitFor()
  assert.deepEqual(await canvas.boundingBox(), { x: 0, y: 0, ...page.viewportSize() })
  // Let the scene draw after both menu dismissal and orientation changes.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  )
  assert.equal(errors.length, 0, errors.join('\n'))
}

async function startStory(page, chapter, method = 'click') {
  await page.locator('#play')[method]()
  await checkScene(page)
  await page.locator(`#hud[data-chapter=${chapter}]`).waitFor()
}

async function restore(page, key, checkpoint) {
  assert.ok(checkpoint, 'The furnished walkthrough did not record this checkpoint')
  await page.evaluate(({ key, checkpoint }) => localStorage.setItem(key, JSON.stringify(checkpoint)), {
    key,
    checkpoint,
  })
  await page.reload()
  await page.locator('#menu #play:enabled').waitFor()
}

async function captureChapters(page, story, chapters, { prefix = 'story', method = 'click' } = {}) {
  for (const chapter of chapters) {
    await restore(page, story.saveKey, story.snapshots[chapter])
    await startStory(page, chapter, method)
    await shot(page, `${prefix}-${chapter}`)
  }
}

async function captureEndings(page, story) {
  for (const [ending, title] of [
    ['home', 'Et hjem i spilledåsen'],
    ['song', 'Husorkesteret'],
  ]) {
    await restore(page, story.saveKey, story.endings[ending])
    await page.locator('#play').click()
    await page.locator('#menu[data-state=credits] #menu-title').filter({ hasText: title }).waitFor()
    await shot(page, `ending-${ending}`)
  }
}

async function desktop(page, story) {
  await shot(page, 'title')
  await page.locator('#help').click()
  await page.locator('#instructions[open] #desktop').waitFor()
  await page.locator('#close').click()
  await page.locator('#instructions').waitFor({ state: 'hidden' })
  await startStory(page, 'opening')
  await page.locator('#hint').filter({ hasText: /bank/i }).waitFor()
  await shot(page, 'start')
  await page.keyboard.press('Escape')
  await page.locator('#menu[data-state=pause] #play:enabled').waitFor()
  await shot(page, 'paused')
  await page.locator('#restart').click()
  await page.locator('#confirm-restart[open]').waitFor()
  await page.locator('#cancel-new').click()
  await startStory(page, 'opening')
  assert.ok(await page.evaluate(() => window.notesPlayed > 0), 'Web Audio was silent')
  await page.locator('#prompt').filter({ hasText: 'Bank kort' }).waitFor()
  for (const count of [1, 2]) {
    await page.keyboard.press('e')
    await page
      .locator('#hint')
      .filter({ hasText: `${count} av 3` })
      .waitFor()
  }
  await page.locator('#prompt').filter({ hasText: 'Bank langt' }).waitFor()
  await page.keyboard.press('e')
  await page
    .locator('#menu[data-state=intro] #menu-title')
    .filter({ hasText: 'Seks mann og et piano' })
    .waitFor()
  await shot(page, 'piano-intro')
  await page.reload()
  await page.locator('#menu #play:enabled').waitFor()
  await startStory(page, 'opening')
  await page.locator('#hint').filter({ hasText: 'skjulte døra' }).waitFor()

  await restore(page, story.saveKey, story.snapshots.keys)
  await startStory(page, 'keys')
  await page.locator('#controls.unarmed').waitFor({ state: 'attached' })
  console.log('Mouse captured:', await page.evaluate(() => document.pointerLockElement?.id === 'scene'))
  await page.keyboard.down('w')
  try {
    await page.locator('#aim.armed').waitFor()
  } finally {
    await page.keyboard.up('w')
  }
  assert.equal(await page.locator('#controls.unarmed').count(), 0)
  await shot(page, 'pickup')
  await page.reload()
  await page.locator('#menu #play:enabled').waitFor()
  await startStory(page, 'keys')
  await page.locator('#aim.armed').waitFor()
  await captureChapters(page, story, ['train', 'pirates', 'bath', 'garden', 'finale', 'morning'])
  await captureEndings(page, story)
  await page.locator('#letter').click()
  await page.locator('#menu[data-state=letter] #story').filter({ hasText: 'fremdeles i taket' }).waitFor()
  await page.locator('#play').click()
  await page.locator('#chapters [data-chapter=garden]').click()
  await startStory(page, 'garden')
  await page.keyboard.press('Escape')
  await page.locator('#menu[data-state=pause]').waitFor()
  assert.deepEqual(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), story.saveKey),
    story.endings.song,
  )
  await page.locator('#free').click()
  await page.locator('#dressing[open]').waitFor()
  await page.locator('#shuffle').click()
  await shot(page, 'studio')
  const start = async (place, name) => {
    await page.selectOption('#destination', String(place))
    await page.locator('#explore').click()
    await checkScene(page)
    await page.locator('#hud.free').waitFor()
    await shot(page, name)
    console.log(name, await page.locator('#hint').textContent())
  }
  await start(1, 'ship')
  await page.keyboard.press('e')
  await page.locator('#prompt').filter({ hasText: 'Konfettisalutt' }).waitFor()
  await page.keyboard.press('v')
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        let i = 0
        const frame = () => (++i < 10 ? requestAnimationFrame(frame) : resolve())
        requestAnimationFrame(frame)
      }),
  )
  await shot(page, 'salute')
  for (const [place, name] of [
    [3, 'cupboard'],
    [4, 'piano'],
    [8, 'candy'],
    [9, 'safe'],
    [11, 'books'],
    [7, 'garden'],
  ]) {
    await page.keyboard.press('Escape')
    await page.locator('#free').click()
    if (place === 7) {
      await page.selectOption('#avatar', 'bamser-hund')
      await shot(page, 'dog')
    }
    await start(place, name)
    if (place === 9) {
      await page.keyboard.press('e')
      await page.locator('#prompt').filter({ hasText: 'Lukk safen' }).waitFor()
    }
  }
  await page.keyboard.press('Escape')
  await page.locator('#free').click()
  await page.locator('#destination').selectOption({ label: 'Musegangen' })
  await page.locator('#explore').click()
  await checkScene(page)
  await page.locator('#hud.free').waitFor()
  await page.keyboard.press('v')
  await page.keyboard.down('Shift')
  try {
    await holdKey(page, 's', 950)
  } finally {
    await page.keyboard.up('Shift')
  }
  await holdKey(page, 'ArrowUp', 125)
  await shot(page, 'under-stairs')
}

async function checkOpeningLanguage(page, touch) {
  const method = touch ? 'tap' : 'click'
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  assert.match(await page.locator('#play').innerText(), /Play/i)

  if (!touch) {
    const changeLanguage = async (code) => {
      await page.locator('#game-language').selectOption(code)
      await page.locator(`html[lang="${code}"] #menu #play:enabled`).waitFor()
      assert.equal(await page.evaluate(() => localStorage.getItem('housemouse.language')), code)
    }
    await changeLanguage('nb')
    assert.match(await page.locator('#play').innerText(), /Spill/i)
    await page.reload()
    await page.locator('html[lang=nb] #menu #play:enabled').waitFor()
    await changeLanguage('en')
  }

  await startStory(page, 'opening', method)
  const hint = page.locator('#hint')
  await hint.filter({ hasText: touch ? 'Tap the gold button three times' : 'Press E three times' }).waitFor()
  const knock = async (label) => {
    if (touch) {
      await page.getByRole('button', { name: label, exact: true }).tap()
    } else {
      await page.locator('#prompt').filter({ hasText: label }).waitFor()
      await page.keyboard.press('e')
    }
  }
  await knock('Short knock')
  await hint.filter({ hasText: '1 of 3' }).waitFor()
  await knock('Short knock')
  await hint.filter({ hasText: '2 of 3' }).waitFor()
  await knock('Long knock')
  await page.locator('#menu[data-state=intro] #menu-title').filter({ hasText: /piano/i }).waitFor()
  console.log(`English opening and ${touch ? 'touch knocks' : 'language switch and keyboard knocks'} passed`)
}

async function mobile(page, story) {
  await shot(page, 'portrait-title')
  await page.setViewportSize({ width: 844, height: 390 })
  await shot(page, 'landscape-title')
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await page.locator('#vacuum').count(), 0)
  await startStory(page, 'opening', 'tap')
  await page.locator('.mg-stick').waitFor()
  assert.equal(await page.locator('.mg-crouch').count(), 0)
  assert.ok(await page.locator('.mg-jump').isVisible())
  await shot(page, 'portrait-play')
  await page.setViewportSize({ width: 844, height: 390 })
  await checkScene(page)
  await shot(page, 'landscape-play')
  await restore(page, story.saveKey, story.snapshots.keys)
  await startStory(page, 'keys', 'tap')
  assert.equal(await page.locator('.mg-fire').isVisible(), false)

  const session = await page.context().newCDPSession(page)
  const touch = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  async function center(id, selector) {
    const { x, y, width, height } = await page.locator(selector).boundingBox()
    return { id, x: Math.round(x + width / 2), y: Math.round(y + height / 2) }
  }
  const { width: stickWidth } = await page.locator('.mg-stick').boundingBox()
  const sprintDrag = Math.ceil(stickWidth * 0.625)
  let move = await center(1, '.mg-stick')
  await touch('touchStart', [move])
  try {
    await touch('touchMove', [{ ...move, y: move.y - sprintDrag }])
    await page.locator('#menu[data-state=intro] #play:enabled').waitFor()
    await page.locator('#menu-title').filter({ hasText: 'Det røde lyset' }).waitFor()
    await shot(page, 'landscape-first-key')
  } finally {
    await touch('touchEnd', [])
  }
  await startStory(page, 'keys', 'tap')
  // Cross the whole service tunnel with one finger, without any button input.
  move = await center(1, '.mg-stick')
  await touch('touchStart', [move])
  try {
    await touch('touchMove', [{ ...move, y: move.y - sprintDrag }])
    await page.locator('#hint').filter({ hasText: 'Følg lysene' }).waitFor()
    await shot(page, 'landscape-tunnel')
    await page.locator('#hint').filter({ hasText: 'bak skapdøra' }).waitFor()
    assert.match(await page.locator('#score').textContent(), /1 \/ 3/)
  } finally {
    await touch('touchEnd', [])
  }
  await touch('touchStart', [move])
  try {
    // Strafe left from the tunnel exit into the kitchen aisle.
    await touch('touchMove', [{ ...move, x: move.x - sprintDrag }])
    await page.locator('#menu-title').filter({ hasText: 'Kjøkkenet er et fjell' }).waitFor()
    await shot(page, 'landscape-kitchen-intro')
  } finally {
    await touch('touchEnd', [])
  }
  await startStory(page, 'keys', 'tap')
  const look = { id: 2, x: 525, y: 210 }
  const jump = await center(3, '.mg-jump')
  await touch('touchStart', [move, look, jump])
  try {
    // Strafe just a little so a slow screenshot never walks through the level.
    await touch('touchMove', [{ ...move, x: move.x + 17 }, { ...look, x: look.x + 28 }, jump])
    await page.locator('.mg-stick.held').waitFor()
    await page.locator('.mg-look').waitFor()
    await page.locator('.mg-jump.held').waitFor()
    assert.ok(
      await page.locator('.mg-stick').evaluate((el) => parseFloat(el.style.getPropertyValue('--dx')) > 0),
    )
    await shot(page, 'multi-touch')
  } finally {
    await touch('touchEnd', [])
    await session.detach()
  }
  await page.locator('.mg-look').waitFor({ state: 'hidden' })
  assert.equal(await page.locator('#controls .held').count(), 0)
  await page.locator('#pause').tap()
  await shot(page, 'landscape-pause')
  await page.locator('#free').tap()
  await shot(page, 'landscape-studio')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot(page, 'portrait-studio')
  assert.deepEqual((await page.locator('#destination option').allTextContents()).slice(-3), [
    'Dukkestua',
    'Terrassen',
    'Lekekroken',
  ])
  await page.selectOption('#destination', '1')
  await page.locator('#explore').tap()
  await checkScene(page)
  await page.locator('.mg-fire').tap()
  await page.locator('#prompt').filter({ hasText: 'Konfettisalutt' }).waitFor()
  await shot(page, 'portrait-ship')
}

mkdirSync('qa', { recursive: true })
const tourDir = v12TourOnly ? 'qa/tour-v12-build' : 'qa/tour-build'
const outDir = tourOnly ? tourDir : 'dist'
assert.ok(
  existsSync('public/house.bin') && existsSync('public/house.json'),
  'This checkout is missing the tracked public/house.bin or public/house.json asset',
)
if (tourOnly) {
  await build({
    define: { 'import.meta.env.HOUSEMOUSE_TOUR': 'true' },
    build: { outDir, emptyOutDir: true },
  })
} else if (!existsSync('dist/index.html')) {
  await build()
}
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0, open: false } })
let browser
try {
  const url = `http://127.0.0.1:${server.httpServer.address().port}/`
  browser = await launch()
  console.log('Chromium', browser.version())
  const story = tourOnly || localeOnly ? undefined : await checkHouse(browser, url)
  const desktopViewport = { viewport: { width: 1365, height: 768 } }
  const tourCases = v12TourOnly
    ? [[v12Tour, { viewport: { width: 800, height: 450 } }]]
    : [
        [desktopTour, { viewport: { width: 800, height: 450 } }],
        [touchTour, { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }],
      ]
  const cases = scenesOnly
    ? [
        [
          async (page, story) => {
            await captureChapters(page, story, ['train', 'bath', 'garden'])
            await captureEndings(page, story)
          },
          desktopViewport,
        ],
        [
          async (page, story) => {
            const free = await page.locator('#menu[data-state=home] #free').boundingBox()
            assert.ok(
              free && free.y >= 0 && free.y + free.height <= page.viewportSize().height,
              'Fri utforsking should be visible without scrolling on the landscape title screen',
            )
            await shot(page, 'landscape-title')
            await captureChapters(page, story, ['bath', 'garden'], { prefix: 'landscape', method: 'tap' })
          },
          { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
        ],
      ]
    : [
        [desktop, desktopViewport],
        [mobile, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
      ]
  const localeCases = [
    [(page) => checkOpeningLanguage(page, false), desktopViewport, 'en'],
    [(page) => checkOpeningLanguage(page, true), { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, 'en'],
  ]
  const tourFailures = []
  const selectedCases = localeOnly ? localeCases : tourOnly ? tourCases : walkOnly ? [] : [...cases, ...localeCases]
  for (const [run, options, locale = 'nb'] of selectedCases) {
    const context = await browser.newContext({ ...options, deviceScaleFactor: 1 })
    try {
      const page = await context.newPage()
      page.setDefaultTimeout(90_000)
      page.on('pageerror', (e) => recordError(e.stack || e.message))
      page.on('console', (msg) => {
        if (
          msg.type() === 'error' ||
          /shader error|shader.*failed|webgl.*(?:invalid_|context lost)/i.test(msg.text())
        ) {
          recordError(msg.text())
        }
      })
      await page.addInitScript((code) => {
        if (code === 'nb') localStorage.setItem('housemouse.language', code)
        window.notesPlayed = 0
        const start = AudioScheduledSourceNode.prototype.start
        AudioScheduledSourceNode.prototype.start = function (...args) {
          window.notesPlayed++
          return start.apply(this, args)
        }
      }, locale)
      await page.goto(url)
      await page.locator('#menu #play:enabled').waitFor()
      await page.evaluate(() => document.fonts.ready.then(() => true))
      if (tourOnly) {
        try {
          await run(page, { shot, checkScene })
        } catch (error) {
          tourFailures.push(error)
        }
        if (errors.length) tourFailures.push(new Error(errors.splice(0).join('\n')))
      } else {
        await run(page, story)
        assert.equal(errors.length, 0, errors.join('\n'))
      }
    } finally {
      await context.close()
    }
  }
  if (tourOnly) {
    for (const error of tourFailures) console.error(error)
    assert.equal(tourFailures.length, 0, 'Visual tour checks failed')
    console.log(v12TourOnly ? 'Build 12 tour passed' : 'Desktop and touch tour passed')
  } else if (!walkOnly && !localeOnly)
    console.log(scenesOnly ? 'Desktop and landscape scenes captured' : 'Desktop and touch checks passed')
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}
