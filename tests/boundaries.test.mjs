import assert from 'node:assert/strict'
import { test } from 'node:test'
import { check } from '../boundaries.mjs'

const empty = new Map(
  [
    'main.ts',
    'i18n.ts',
    'localize-markup.ts',
    'language-selector.css',
    'campaign.ts',
    'chapter.ts',
    'storyui.ts',
    'opening.ts',
    'kitchen.ts',
    'train.ts',
    'pirates.ts',
    'bath.ts',
    'drain.ts',
    'garden.ts',
    'heat.ts',
    'finale.ts',
    'morning.ts',
    'adventure.ts',
    'cast.ts',
    'exploration.ts',
    'figures.ts',
    'wardrobe.ts',
    'house.ts',
    'input.ts',
    'map.ts',
    'furniture.ts',
    'outdoors.ts',
    'movement.ts',
    'sweep.ts',
    'vacuum.ts',
    'piano.ts',
    'scenery.ts',
    'playthings.ts',
    'shipplay.ts',
    'sound.ts',
    'toys.ts',
    'tumble.ts',
    'input.css',
    'style.css',
  ].map((file) => [file, '']),
)

const fixtures = [
  ['adventure.ts', 'import { storyVacuum } from "./vacuum.ts"'],
  ['main.ts', 'import { storyVacuum } from "./vacuum.ts"', 'Forbidden import'],
  ['vacuum.ts', 'import { Sweep } from "./sweep.ts"; import type { Sound } from "./sound.ts"'],
  ['sweep.ts', 'import type { Box } from "./movement.ts"'],
  ['sweep.ts', 'import { Motor } from "./movement.ts"', 'Forbidden import'],
  ['campaign.ts', 'import { Group } from "three"; import type { Chapter } from "./chapter.ts"'],
  ['campaign.ts', 'import { createStoryUI } from "./storyui.ts"', 'Forbidden import'],
  ['chapter.ts', 'import type { Group } from "three"; import type { Motor } from "./movement.ts"'],
  ['chapter.ts', 'import { Group } from "three"', 'Forbidden import'],
  ['storyui.ts', 'export const key = "moon"'],
  ['storyui.ts', 'import { Campaign } from "./campaign.ts"', 'Forbidden import'],
  ['opening.ts', 'import { figure } from "./figures.ts"; import type { ChapterFactory } from "./chapter.ts"'],
  ['opening.ts', 'import { piano } from "./piano.ts"', 'Forbidden import'],
  ['kitchen.ts', 'import { targets } from "./map.ts"; import type { Spawn } from "./chapter.ts"'],
  ['kitchen.ts', 'import "./main.ts"', 'Forbidden import'],
  ['train.ts', 'import { key } from "./toys.ts"; import type { Spawn } from "./chapter.ts"'],
  ['train.ts', 'import { storyVacuum } from "./vacuum.ts"', 'Forbidden import'],
  ['pirates.ts', 'import { glider } from "./exploration.ts"; import type { Beat } from "./chapter.ts"'],
  ['pirates.ts', 'import { Controls } from "./input.ts"', 'Forbidden import'],
  ['bath.ts', 'import { robot } from "./toys.ts"; import type { Point } from "./map.ts"'],
  ['bath.ts', 'import { Point } from "./map.ts"', 'Forbidden import'],
  ['main.ts', 'import { createDrainRide } from "./drain.ts"'],
  [
    'drain.ts',
    'import "three"; import type { Beat } from "./chapter.ts"; import type { Motor } from "./movement.ts"; import type { Sound } from "./sound.ts"',
  ],
  ['drain.ts', 'import { Motor } from "./movement.ts"', 'Forbidden import'],
  ['drain.ts', 'import { Controls } from "./input.ts"', 'Forbidden import'],
  ['garden.ts', 'import "three"; import type { ChapterFactory } from "./chapter.ts"'],
  ['garden.ts', 'import "./movement.ts"', 'Forbidden import'],
  ['main.ts', 'import { terraceHeat } from "./heat.ts"'],
  ['heat.ts', 'import "three"; import type { Motor } from "./movement.ts"'],
  ['heat.ts', 'import { Sound } from "./sound.ts"', 'Forbidden import'],
  ['finale.ts', 'import { robot } from "./toys.ts"; import type { Beat } from "./chapter.ts"'],
  ['finale.ts', 'import { Beat } from "./chapter.ts"', 'Forbidden import'],
  ['morning.ts', 'import { catalogue } from "../house/collection/catalog.ts"'],
  ['morning.ts', 'import "../house/collection/bamser/items.ts"', 'Forbidden import'],
  ['main.ts', 'import { createStoryUI } from "./storyui.ts"'],
  ['sweep.ts', 'import "three"', 'Forbidden import'],
  ['vacuum.ts', 'import { Controls } from "./input.ts"', 'Forbidden import'],
  ['main.ts', 'import { Motor } from "./movement.ts"; import "./style.css"'],
  ['main.ts', 'import "../rules/src/app/main.ts"; import "../house/collection/catalog.ts"'],
  ['adventure.ts', 'import { play } from "../rules/src/app/main.ts"'],
  ['adventure.ts', 'import { type Motor, type Box } from "./movement.ts"'],
  ['exploration.ts', 'import { catalogue } from "../house/collection/catalog.ts"'],
  ['cast.ts', 'export * from "./exploration.ts"; import("./figures.ts")'],
  ['figures.ts', 'import "./wardrobe.ts"; import "three/addons/geometries/RoundedBoxGeometry.js"'],
  ['wardrobe.ts', 'import "three/addons/loaders/GLTFLoader.js"'],
  ['map.ts', 'import type { Box } from "./movement.ts"'],
  ['map.ts', 'import { addFurnitureRoutes } from "./furniture.ts"; import { outdoorPlatforms } from "./outdoors.ts"'],
  ['furniture.ts', 'import type { Box } from "./movement.ts"'],
  ['furniture.ts', 'import { Motor } from "./movement.ts"', 'Forbidden import'],
  ['outdoors.ts', 'import type { Box } from "./movement.ts"'],
  ['outdoors.ts', 'import "three"', 'Forbidden import'],
  ['map.ts', 'type Bounds = import("./movement.ts").Box'],
  ['map.ts', 'export type { Box } from "./movement.ts"'],
  ['map.ts', 'export { type Box } from "./movement.ts"'],
  ['house.ts', 'import "meshoptimizer"; fetch(import.meta.env.BASE_URL + "house.bin")'],
  ['piano.ts', 'import { box } from "./map.ts"; import type { Sound } from "./sound.ts"'],
  ['scenery.ts', 'import "three/addons/utils/BufferGeometryUtils.js"'],
  ['tumble.ts', 'import * as T from "three"; import type { Motor } from "./movement.ts"'],
  ['shipplay.ts', 'import { deckHeight } from "../house/collection/catalog.ts"'],
  ['shipplay.ts', 'import { deckHeight } from "../house/collection/reference/ship-layout.ts"', 'Forbidden import'],
  ['shipplay.ts', 'import type { Motor } from "./movement.ts"'],
  ['shipplay.ts', 'import { Controls } from "./input.ts"', 'Forbidden import'],
  ['input.ts', 'import "./input.css"'],
  ['style.css', '@import "@fontsource/fredoka/latin-500.css";'],

  ['movement.ts', 'import { box } from "./map.ts"', 'Forbidden import'],
  ['movement.ts', 'import type { Sound } from "./sound.ts"', 'Forbidden import'],
  ['movement.ts', 'import "three"', 'Forbidden import'],
  ['map.ts', 'import { type Box, Motor } from "./movement.ts"', 'Forbidden import'],
  ['map.ts', 'import Motor, { type Box } from "./movement.ts"', 'Forbidden import'],
  ['map.ts', 'export * from "./movement.ts"', 'Forbidden import'],
  ['map.ts', 'import("./movement.ts")', 'Forbidden import'],
  ['exploration.ts', 'export type { Cast } from "./cast.ts"', 'Forbidden import'],
  ['wardrobe.ts', 'import "./figures.ts"', 'Forbidden import'],
  ['toys.ts', 'import "three/addons/loaders/GLTFLoader.js"', 'Forbidden import'],
  ['figures.ts', 'import "three/addons/../src/Three.js"', 'Forbidden import'],
  ['adventure.ts', 'import "../house/collection/catalog.ts"', 'Forbidden import'],
  ['cast.ts', 'export * from "../house/collection/bamser/items.ts"', 'Forbidden import'],
  ['input.ts', 'import "../rules/src/app/main.ts"', 'Forbidden import'],
  ['main.ts', 'export * from "../rules/src/projects/domain.ts"', 'Forbidden import'],
  ['adventure.ts', 'type State = import("../rules/src/app/private.ts").State', 'Forbidden import'],
  ['adventure.ts', 'import("../rules/src/app/helpers.ts")', 'Forbidden import'],
  ['sound.ts', 'import "node:fs"', 'Forbidden import'],
  ['sound.ts', 'import "./input.css"', 'Forbidden import'],
  ['input.ts', 'import "./style.css"', 'Forbidden import'],
  ['input.css', '@import "./style.css";', 'Forbidden import'],
  ['style.css', '@import url("https://example.org/other.css");', 'Forbidden import'],
  ['main.ts', 'import "@/map.ts"', 'Forbidden import'],
  ['main.ts', 'import "../src/map.ts"', 'Forbidden import'],
  ['main.ts', 'import "./%6dap.ts"', 'Forbidden import'],
  ['main.ts', 'import "./map.ts?raw"', 'Forbidden import'],
  ['main.ts', 'import "./map.js"', 'Forbidden import'],
  ['main.ts', 'import(path)', 'literal module'],
  ['main.ts', 'import("./" + name)', 'literal module'],
  ['main.ts', 'import.meta.glob("./*.ts")', 'import.meta.env'],
  ['main.ts', 'const dynamic = import.meta["glob"]', 'import.meta.env'],
  ['main.ts', 'const loader = require; loader("./map.ts")', 'CommonJS'],
  ['main.ts', 'import map = require("./map.ts")', 'CommonJS'],
  ['main.ts', '/// <reference path="./private.ts" />', 'ambient'],
  ['lib/private.ts', 'export const data = 1', 'Unregistered'],
  ['helper.mts', 'export const data = 1', 'Unregistered'],
]

for (const [file, source, expected] of fixtures) {
  test(file + ' | ' + source, () => {
    const errors = check(new Map(empty).set(file, source))
    if (expected)
      assert.ok(
        errors.some((e) => e.includes(expected)),
        errors.join('\n'),
      )
    else assert.deepEqual(errors, [])
  })
}

test('type-only edges and dynamic imports participate in cycle detection', () => {
  const modules = new Map(empty)
    .set('main.ts', 'import("./map.ts")')
    .set('map.ts', 'import type { Box } from "./movement.ts"')
    .set('movement.ts', 'export type { Game } from "./main.ts"')
  const report = check(modules).join('\n')
  assert.match(report, /Forbidden import/)
  assert.match(report, /Dependency cycle: main\.ts -> map\.ts -> movement\.ts -> main\.ts/)
})

test('missing browser entry and allowed but missing modules fail closed', () => {
  assert.match(check(new Map()).join('\n'), /Missing entry main\.ts/)
  const sources = new Map([['main.ts', 'import "./input.ts"']])
  assert.match(check(sources).join('\n'), /Missing target input\.ts/)
})
