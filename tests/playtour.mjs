import assert from 'node:assert/strict'

const quarter = Math.PI / 2
const half = Math.PI

async function enterFreePlay(page, checkScene, method = 'click', destination = 'Kjøkkenbenken') {
  await page.locator('#free')[method]()
  await page.locator('#avatar').selectOption('brick')
  await page.locator('#destination').selectOption({ label: destination })
  await page.locator('#explore')[method]()
  await checkScene(page)
  await page.locator('#hud.free').waitFor()
  assert.ok(
    await page.evaluate(() => typeof window.housemouseTour?.state === 'function'),
    'The tour requires its own instrumented build',
  )
}

function readState(page) {
  return page.evaluate(() => window.housemouseTour.state())
}

async function waitForState(page, expected, label, release = []) {
  try {
    await page.waitForFunction(
      ({ expected, release }) => {
        const state = window.housemouseTour.state()
        const reached = Object.entries(expected).every(([field, value]) =>
          Array.isArray(value) ? state[field] >= value[0] && state[field] <= value[1] : state[field] === value,
        )
        // Brake in the browser when the target is narrow. Waiting for the
        // runner to send keyup can leave the controls held for another frame.
        if (reached) {
          for (const code of release) window.dispatchEvent(new KeyboardEvent('keyup', { code }))
        }
        return reached
      },
      { expected, release },
      { timeout: 60_000 },
    )
  } catch (error) {
    const state = await readState(page)
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(state)}`, { cause: error })
  }
}

async function pose(page, spawn) {
  await page.evaluate((spawn) => window.housemouseTour.pose(spawn), spawn)
}

async function look(page, yaw, pitch = 0) {
  await page.evaluate(([yaw, pitch]) => window.housemouseTour.look(yaw, pitch), [yaw, pitch])
}

async function walk(page, expected, label, { sprint = false } = {}) {
  if (sprint) await page.keyboard.down('Shift')
  try {
    await page.keyboard.down('w')
    await waitForState(page, expected, label, ['KeyW'])
  } finally {
    await page.keyboard.up('w')
    if (sprint) await page.keyboard.up('Shift')
  }
}

async function assertView(page, firstPerson) {
  assert.equal(await page.locator('#view').getAttribute('aria-pressed'), String(firstPerson))
}

async function setView(page, firstPerson) {
  if ((await page.locator('#view').getAttribute('aria-pressed')) !== String(firstPerson))
    await page.keyboard.press('c')
  await assertView(page, firstPerson)
}

async function captureCamera(page, capture, checkScene) {
  await pose(page, [3.26, 0, -7.35, quarter, -0.15])
  const mini = await readState(page)
  assert.equal(mini.mini, true)
  assert.ok(mini.eyeHeight > 0.025 && mini.eyeHeight < 0.04, `Unexpected Klossefigur eye height ${mini.eyeHeight}`)
  const view = page.locator('#view')
  assert.equal(await view.getAttribute('aria-label'), 'Førstepersonskamera')
  await assertView(page, false)
  await waitForState(page, { thirdPerson: true }, 'Follow camera in the kitchen aisle')
  await capture('camera-follow')

  await page.keyboard.down('c')
  try {
    await assertView(page, true)
    // Playwright marks a second keydown before keyup as a repeat.
    await page.keyboard.down('c')
    await assertView(page, true)
  } finally {
    await page.keyboard.up('c')
  }
  await waitForState(page, { thirdPerson: false }, 'First-person camera in the same aisle')
  await capture('camera-first-person')
  await page.keyboard.press('c')
  await assertView(page, false)
  await waitForState(page, { thirdPerson: true }, 'Follow camera restored by C')
  await page.keyboard.down('Control')
  try {
    await waitForState(page, { crouched: true }, 'Ctrl still crouches in free play')
    await page.keyboard.press('c')
    await assertView(page, false)
  } finally {
    await page.keyboard.up('Control')
  }
  await waitForState(page, { crouched: false, thirdPerson: true }, 'Follow view returns when standing')
  for (const shortcut of ['Meta+c', 'Alt+c']) {
    await page.keyboard.press(shortcut)
    await assertView(page, false)
  }
  await page.keyboard.press('v')
  await assertView(page, true)
  await page.keyboard.press('Escape')
  await page.locator('#menu[data-state=pause] #play:enabled').waitFor()
  await view.waitFor({ state: 'hidden' })
  await page.keyboard.press('c')
  await page.keyboard.press('v')
  await assertView(page, true)
  await page.locator('#play').click()
  await checkScene(page)
  await assertView(page, true)
  await page.keyboard.press('v')
  await assertView(page, false)
  await waitForState(page, { thirdPerson: true }, 'Follow camera restored by V')
}

async function captureKitchenLadder(page, capture) {
  await setView(page, false)
  await pose(page, [3.099, 0, -7.35, quarter, 0.32])
  await walk(page, { climbing: true, thirdPerson: true, y: [0.35, 0.68] }, 'Climb the counter ladder in follow view')
  const onRungs = await readState(page)
  await capture('klossefigur-mid-climb')
  const stillOnRungs = await readState(page)
  assert.equal(stillOnRungs.climbing, true)
  assert.ok(Math.abs(stillOnRungs.y - onRungs.y) < 0.002, 'The figure slipped when movement was released')
  await walk(page, { grounded: true, climbing: false, y: [0.91, 0.92] }, 'Stand on the kitchen counter', {
    sprint: true,
  })
}

async function captureDeck(page, capture) {
  await setView(page, false)
  await pose(page, [2.543, 4.0645, -9.05, quarter, 0.3])
  await capture('boat-side')
  await walk(page, { grounded: true, climbing: false, y: [4.21, 4.22] }, 'Climb onto the boat deck')
  await look(page, 0)
  await walk(page, { grounded: true, z: [-9.21, -9.145] }, 'Walk along the deck')
  await look(page, quarter + 0.12, -0.12)
  await capture('boat-deck')

  await setView(page, true)
  for (const [name, x, z, yaw, pitch] of [
    ['boat-deck-helm', 2.476, -9.124, 0.42, -0.25],
    ['boat-deck-helm-close', 2.469, -9.151, 0.58, -0.38],
  ]) {
    await pose(page, [x, 4.2155, z, yaw, pitch])
    await waitForState(page, { grounded: true, thirdPerson: false }, 'Inspect the planks between the mast and helm')
    await capture(name)
  }
}

async function captureDrain(page, capture) {
  await setView(page, true)
  await pose(page, [2.59, 0.914, -6.935, half, -0.5])
  await waitForState(page, { grounded: true }, 'Stand on the counter at the sink lip')
  await capture('sink-approach')
  try {
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await page.keyboard.down('Space')
    await waitForState(page, { grounded: false, y: [0.95, 1.2] }, 'Jump into the kitchen sink')
    await waitForState(page, { z: [-6.747, -6.69] }, 'Cross the sink lip and line up over the drain', [
      'KeyW',
      'Space',
    ])
  } finally {
    await page.keyboard.up('w')
    await page.keyboard.up('Space')
    await page.keyboard.up('Shift')
  }
  await waitForState(page, { drain: 'pipe' }, 'Enter the sink drain')
  await capture('drain-pipe')
  await waitForState(
    page,
    { grounded: true, x: [2.5, 2.65], y: [0.46, 0.47], z: [-10.31, -10.11] },
    'Land on the downstairs toilet lid',
  )
  await capture('drain-toilet')
}

async function captureBathroom(page, capture) {
  await setView(page, false)
  await pose(page, [3.14, 0.006, -10.137, 0, 0.29])
  await walk(page, { climbing: true, y: [0.31, 0.6] }, 'Climb the downstairs vanity ladder')
  await capture('bathroom-vanity-ladder')
  await walk(page, { grounded: true, climbing: false, y: [0.85, 0.86] }, 'Stand on the bathroom vanity', {
    sprint: true,
  })
  await look(page, 0, -0.27)
  await capture('bathroom-vanity')
}

async function captureBedroom(page, capture) {
  await setView(page, false)
  await pose(page, [3.08, 2.56, -2.333, half, 0.29])
  await walk(page, { grounded: true, climbing: false, y: [3.145, 3.16] }, 'Climb onto the main bed')
  await look(page, half, -0.27)
  await capture('main-bedroom-bed')
}

async function captureGuestRoom(page, capture) {
  await setView(page, false)
  await pose(page, [1.32, 2.56, -12.965, 0, 0.29])
  await walk(page, { grounded: true, climbing: false, y: [3.18, 3.19] }, 'Climb onto the guest bed')
  await look(page, 0, -0.23)
  await capture('guest-room-bed')
  await pose(page, [1.27, 3.1845, -13.607, 0, 0.29])
  await walk(page, { grounded: true, climbing: false, y: [4.15, 4.16] }, 'Climb onto the guest lower shelf', {
    sprint: true,
  })
  await look(page, half + 0.2, -0.39)
  await capture('guest-room-shelf')
}

async function captureWallChannel(page, capture) {
  await setView(page, true)
  await pose(page, [3.23, 0.006, -10.65, 0, 0.02])
  await walk(page, { z: [-10.89, -10.833], grounded: true }, 'Enter the wall passage at the bathroom vanity')
  await look(page, -quarter)
  await walk(page, { x: [3.61, 3.88], grounded: true }, 'Walk inside the wall passage', { sprint: true })
  await capture('bathroom-wall-channel')
  await walk(page, { x: [4.157, 4.2], grounded: true }, 'Reach the bend at the shower end', { sprint: true })
  await look(page, half)
  await walk(page, { z: [-10.666, -10.55], grounded: true }, 'Leave the wall passage into the shower')
}

async function captureCollection(page, capture) {
  await setView(page, true)
  // Read back the airborne inspection frame before the next physics tick.
  const tools = await page.evaluate(() => {
    window.housemouseTour.pose([4.02, 2.846, -7.45, -1.61, -0.7])
    return document.querySelector('canvas#scene').toDataURL('image/jpeg', 0.92).split(',')[1]
  })
  const { writeFile } = await import('node:fs/promises')
  await writeFile('qa/tour-pickaxe-and-sword.jpg', Buffer.from(tools, 'base64'))
  console.log('Captured tour-pickaxe-and-sword')
  await pose(page, [0.84, 2.56, -1.89, -2.15, 1.43])
  await capture('lookout-lamp')
}

export async function desktopTour(page, { shot, checkScene }) {
  await enterFreePlay(page, checkScene)
  const capture = (name) => shot(page, `tour-${name}`)
  const failures = []
  for (const [name, run] of [
    ['camera', () => captureCamera(page, capture, checkScene)],
    ['ladder', () => captureKitchenLadder(page, capture)],
    ['deck', () => captureDeck(page, capture)],
    ['drain', () => captureDrain(page, capture)],
    ['bathroom', () => captureBathroom(page, capture)],
    ['bedroom', () => captureBedroom(page, capture)],
    ['guest-room', () => captureGuestRoom(page, capture)],
    ['wall-channel', () => captureWallChannel(page, capture)],
    ['collection', () => captureCollection(page, capture)],
  ]) {
    try {
      if (await page.locator('#menu[data-state=pause]').isVisible()) {
        await page.locator('#play').click()
        await checkScene(page)
      }
      await run()
    } catch (error) {
      failures.push(error)
      try {
        await capture(`failed-${name}`)
      } catch (captureError) {
        failures.push(captureError)
      }
    }
  }
  if (failures.length) throw new AggregateError(failures, 'Desktop tour could not complete every route')
}

export async function touchTour(page, { shot, checkScene }) {
  await enterFreePlay(page, checkScene, 'tap')
  await pose(page, [3.26, 0, -7.35, quarter, -0.15])
  const view = page.locator('#view')
  await assertView(page, false)
  await waitForState(page, { thirdPerson: true }, 'Follow camera before tapping')
  await view.tap()
  await assertView(page, true)
  await waitForState(page, { thirdPerson: false }, 'Tap switches to first person')
  await shot(page, 'tour-touch-first-person')
  await view.tap()
  await assertView(page, false)
  await waitForState(page, { thirdPerson: true }, 'Second tap restores the follow camera')
}

async function jumpForward(page, height, label) {
  await waitForState(page, { grounded: true }, `Stand before ${label}`)
  await page.keyboard.down('w')
  try {
    await page.keyboard.press('Space')
    await waitForState(page, { grounded: true, y: [height - 0.002, height + 0.002] }, label, ['KeyW'])
  } finally {
    await page.keyboard.up('w')
  }
}

async function captureStairwell(page, capture) {
  await pose(page, [0.48, 0, -5.43, 0, 1.18])
  await waitForState(page, { grounded: true, thirdPerson: false }, 'Stand below the stairs near the piano')
  const { visibleFloorBatches } = await readState(page)
  assert.deepEqual(visibleFloorBatches, { downstairs: true, upstairs: false, stairwell: true })
  await capture('story-stairwell')
  await look(page, half)
  assert.equal((await readState(page)).visibleFloorBatches.stairwell, false, 'Cull the stairwell when looking away')
}

async function captureLibrary(page, capture) {
  const checkBooks = async (label) =>
    assert.equal(await page.evaluate(() => window.housemouseTour.itemVisible('library-books')), true, label)
  await pose(page, [1.47, 0, -4.13, -0.20, 0.24])
  await checkBooks('Books should be rendered beyond the old distance cutoff')
  await capture('library-distance')
  await walk(page, { z: [-4.85, -4.75], grounded: true }, 'Approach the books across the old cutoff', { sprint: true })
  await checkBooks('Books should stay rendered as the player approaches')
  await pose(page, [1.511, 0, -6.872, -1.57, 0.296])
  await checkBooks('Books should also be rendered at reading distance')
  await capture('library-close')
}

async function captureNook(page, capture) {
  await pose(page, [1.16, 0, -8.84, 0.53, 0.3])
  await waitForState(page, { grounded: true }, 'Stand beside the floral sitting nook')
  await capture('nook-floor')

  await pose(page, [0.338, 0, -8.899, 0, 0.06])
  await jumpForward(page, 0.135, 'Jump onto the chair step')
  await walk(page, { z: [-9.079, -9.055] }, 'Approach the green chair seat')
  await jumpForward(page, 0.2785, 'Jump onto the green chair')
  await look(page, -0.37, 0.18)
  await capture('nook-chair')
}

async function captureNookTable(page, capture) {
  await pose(page, [0.55, 0, -8.675, 0, 0.06])
  await jumpForward(page, 0.147, 'Jump onto the first table step')
  await walk(page, { z: [-8.819, -8.796] }, 'Approach the second table step')
  await jumpForward(page, 0.296, 'Jump onto the second table step')
  await walk(page, { z: [-8.992, -8.955] }, 'Approach the table rim')
  await jumpForward(page, 0.453, 'Jump onto the green table')
  await look(page, 0.06, -0.25)
  await capture('nook-table-top')
}

async function captureLoveseat(page, capture) {
  await pose(page, [1.16, 0, -9.521, 0, 0.06])
  await jumpForward(page, 0.154, 'Jump onto the first loveseat step')
  await walk(page, { z: [-9.657, -9.631] }, 'Approach the second loveseat step')
  await jumpForward(page, 0.323, 'Jump onto the second loveseat step')
  await walk(page, { z: [-9.826, -9.802] }, 'Approach the loveseat cushion')
  await jumpForward(page, 0.4943, 'Jump onto the white loveseat')
  await look(page, 2.53, -0.32)
  await capture('nook-loveseat-top')
}

async function capturePlayhouse(page, capture, mode) {
  if (mode === 'story') await pose(page, [1.473, -0.09, 8.58, half, 0.31])
  await waitForState(page, { grounded: true }, 'Stand outside the playhouse entrance')
  if (mode === 'story') await capture('story-playhouse-door')
  await walk(page, { z: [9.32, 9.43], y: [-0.086, -0.08], grounded: true }, 'Walk through the open playhouse door', {
    sprint: true,
  })
  await look(page, half, 0.2)
  await capture(`${mode}-playhouse-inside`)
  await look(page, 0)
  await walk(page, { z: [8.58, 8.71], grounded: true }, 'Leave the playhouse through the same door', { sprint: true })
}

async function capturePlayhouseLadder(page, capture) {
  await setView(page, false)
  await pose(page, [2.09, -0.09, 9.55, quarter, 0.29])
  await walk(page, { climbing: true, thirdPerson: true, y: [0.42, 0.68] }, 'Climb the outside of the playhouse', {
    sprint: true,
  })
  await capture('free-playhouse-ladder')
  await walk(page, { grounded: true, climbing: false, y: [1.187, 1.193] }, 'Stand on the playhouse landing', {
    sprint: true,
  })
  await walk(page, { grounded: true, x: [1.127, 1.17], y: [1.593, 1.625] }, 'Walk up the pitch to the roof ridge', {
    sprint: true,
  })
  await look(page, -0.2, -0.46)
  await capture('free-playhouse-roof')
}

async function reachHeater(page, capture) {
  await pose(page, [2.41, -0.09, 2.18, -0.4, 0.69])
  await waitForState(page, { grounded: true }, 'Stand on the terrace beneath the heater')
  await capture('story-heater-from-terrace')
  await pose(page, [2.62, -0.09, 1.03, 0, 0.3])
  await walk(page, { grounded: true, climbing: false, y: [0.352, 0.357] }, 'Climb onto the terrace sofa')
  await walk(page, { climbing: true, y: [1.34, 1.57] }, 'Climb the outside ladder toward the heater')
  await capture('story-heater-ladder')
  await walk(page, { grounded: true, climbing: false, y: [2.158, 2.162] }, 'Dismount onto the heater gallery')
  await look(page, quarter)
  await walk(page, { grounded: true, x: [2.486, 2.522] }, 'Turn onto the gallery connector')
  await look(page, half)
  await walk(page, { grounded: true, z: [0.622, 0.654] }, 'Walk to the far side of the gallery')
  await look(page, -quarter)
  await walk(page, { grounded: true, x: [3.16, 3.2] }, 'Walk along the gallery to the heater')
  await look(page, 0, 0.18)
}

async function captureHeater(page, capture, mode) {
  if (mode === 'story') await reachHeater(page, capture)
  else await pose(page, [3.18, 2.16, 0.63, 0, 0.18])
  await waitForState(page, { grounded: true }, 'Stand on the gallery in front of the heater')
  await capture(`${mode}-heater-glow`)
  await walk(page, { z: [0.47, 0.53], grounded: true }, 'Approach the hot heater')
  await page.getByText('Varmelampa er glovarm. Hold avstand!', { exact: true }).waitFor({ timeout: 15_000 })
  await capture(`${mode}-heater-warning`)
  await walk(
    page,
    { grounded: false, verticalSpeed: [0.06, 0.85] },
    'The heater should knock the player back from the hot element',
  )
  await page.getByText('Au! Varmelampa svir.', { exact: true }).waitFor({ timeout: 15_000 })
  await waitForState(page, { grounded: true, z: [0.51, 0.65] }, 'Land back on the gallery away from the heater')
}

export async function v12Tour(page, { shot, checkScene }) {
  const capture = (name) => shot(page, `v12-${name}`)
  const failures = []
  async function runSections(sections) {
    for (const [name, run] of sections) {
      try {
        await run()
      } catch (error) {
        failures.push(new Error(name, { cause: error }))
        try {
          await capture(`failed-${name}`)
        } catch (captureError) {
          failures.push(captureError)
        }
      }
    }
  }

  await page.locator('#play').click()
  await checkScene(page)
  await page.locator('#hud[data-chapter=opening]').waitFor()
  await runSections([
    ['stairwell', () => captureStairwell(page, capture)],
    ['library', () => captureLibrary(page, capture)],
    ['nook', () => captureNook(page, capture)],
    ['nook-table', () => captureNookTable(page, capture)],
    ['nook-loveseat', () => captureLoveseat(page, capture)],
    ['story-playhouse-door', () => capturePlayhouse(page, capture, 'story')],
    ['story-heater', () => captureHeater(page, capture, 'story')],
  ])

  await page.keyboard.press('Escape')
  await page.locator('#menu[data-state=pause] #play:enabled').waitFor()
  await enterFreePlay(page, checkScene, 'click', 'Lekekroken')
  await capture('free-nook-start')
  await page.keyboard.press('Escape')
  await page.locator('#menu[data-state=pause] #play:enabled').waitFor()
  await enterFreePlay(page, checkScene, 'click', 'Dukkestua')
  await capture('free-playhouse-start')
  await runSections([
    ['free-playhouse-door', async () => {
      await setView(page, true)
      await capturePlayhouse(page, capture, 'free')
    }],
    ['playhouse-ladder', () => capturePlayhouseLadder(page, capture)],
    ['free-heater', async () => {
      await setView(page, true)
      await captureHeater(page, capture, 'free')
    }],
  ])
  if (failures.length) throw new AggregateError(failures, 'V12 tour could not complete every route')
}
