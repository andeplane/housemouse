import type { HouseItem } from '../catalog'
import { moon, spinMoon } from './moon'
import { plane, spinPropeller, sunglasses } from './plane'
import { figureBin, blocksBin, partsBins } from './baskets'
import { pirate, wizard, banana, sailor } from './figures'
import { arch, littleCart } from './miniatures'
import { pirateShip } from './ship'
import { island, paperRolls, partsBag, pirateKit, wallArt } from './windowToys'

// Heights include the 2.56 m upper-floor offset.
const shelf = 3.818, bench = 3.096, drawers = 3.366
const facingRoom = -Math.PI/2
const shipYaw = -.83
const shipX = 3.91, shipDepth = 10.64

export const items: HouseItem[] = [
  {
    id: 'lekekasser-maane', label: 'Den svevende månen',
    make: moon, animate: spinMoon, at: [4.32, shelf, -10.05],
    boxes: [[-.077,.077,0,.038,-.077,.077],[-.078,.078,.052,.211,-.078,.078]],
  },
  {
    id: 'lekekasser-fly', label: 'Propellflyet',
    make: plane, animate: spinPropeller, at: [4.303, shelf, -10.648], yaw: -.92,
    boxes: [[-.054,.054,0,.083,-.095,.09],[-.137,.137,.083,.097,-.011,.035]],
  },
  {
    id: 'lekekasser-briller', label: 'Pikselbrillene',
    make: sunglasses, at: [4.294, shelf, -10.355], yaw: facingRoom+.14,
  },
  {
    id: 'lekekasser-figurer', label: 'Kassen med byggefigurer',
    make: figureBin, at: [4.157, 3.675, -10.662], yaw: facingRoom,
    boxes: [[-.133,.133,0,.109,-.117,.117]],
  },
  {
    id: 'lekekasser-klosser', label: 'Kassen med klosser',
    make: blocksBin, at: [4.253, 3.543, -10.662], yaw: facingRoom,
    boxes: [[-.133,.133,0,.109,-.117,.117]],
  },
  {
    id: 'lekekasser-deler', label: 'Kurvene med byggedeler',
    make: partsBins, at: [4.301, 3.543, -10.20], yaw: facingRoom,
    boxes: [[-.30,.30,0,.241,-.117,.117]],
  },
  {
    id: 'lekekasser-skute', label: 'Den lille brune piratskuta',
    make: pirateShip, at: [shipX, bench, -shipDepth], yaw: shipYaw,
    boxes: [[-.067,.067,0,.072,-.15,.15],[-.061,.061,.072,.16,-.15,-.072],
      [-.05,.05,.072,.095,.075,.15],[-.009,.009,.05,.318,-.016,.001]],
  },
  {
    id: 'lekekasser-pirat', label: 'Kapteinen med øyelapp',
    make: pirate, yaw: shipYaw+.18,
    // A separate playable figure standing by the wheel on the quarterdeck.
    at: [shipX-.032*Math.cos(shipYaw)-.114*Math.sin(shipYaw), bench+.1084,
      -shipDepth+.032*Math.sin(shipYaw)-.114*Math.cos(shipYaw)],
  },
  {
    id: 'lekekasser-banan', label: 'Bananfiguren',
    make: banana, at: [3.276, drawers, -10.64], yaw: .22,
  },
  {
    id: 'lekekasser-trollmann', label: 'Trollmannen med lilla hatt',
    make: wizard, at: [3.331, drawers, -10.655], yaw: -.23,
  },
  {
    id: 'lekekasser-matros', label: 'Den lille matrosen',
    make: sailor, at: [3.388, drawers, -10.635], yaw: .14,
  },
  {
    id: 'lekekasser-piratsaker', label: 'Øyelappen og lekepistolen',
    make: pirateKit, at: [3.60, bench, -10.542], yaw: -.09,
  },
  {
    id: 'lekekasser-papir', label: 'Papirrørene og sølvsnoren',
    make: paperRolls, at: [3.60, bench, -10.766],
  },
  {
    id: 'lekekasser-pose', label: 'Smådelene i posen',
    make: partsBag, at: [3.30, bench, -10.501],
  },
  {
    id: 'lekekasser-oy', label: 'Den lille skatteøya',
    make: island, at: [4.26, bench, -10.66], yaw: .11,
    boxes: [[-.103,.103,0,.045,-.095,.095]],
  },
  {
    id: 'lekekasser-port', label: 'Den lille klosseporten',
    make: arch, at: [3.226, drawers, -10.73],
    boxes: [[-.044,.044,0,.064,-.037,.037]],
  },
  {
    id: 'lekekasser-vogn', label: 'Miniatyrvognen',
    make: littleCart, at: [3.392, drawers, -10.718], yaw: -.38,
  },
  {
    id: 'lekekasser-tegninger', label: 'Tegningene under vinduet',
    make: wallArt, at: [3.746, 3.18, -10.899],
  },
]
