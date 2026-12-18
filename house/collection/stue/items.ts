import type { HouseItem } from '../catalog'
import { blueBowl, copper, cutGlass, floralDish, flutes, jade, ribbedCarafe, extraShelf, smallPot, succulents, vial } from './display'
import { smallSword, swordStand } from './swords'
import { lamp } from './lamp'
import { bowlAndMat, calendar, heather } from './pianoTop'
import { dispenser, marker, packet, pen, pencil, tape, whiteTubes } from './drawers'
import { arch, bear, chest, clock, mouse, porcelainBottle } from './sideboard'
import { chain, consoleCase, controllerGrip, iceberg } from './playCorner'
import { horse, sail, stand } from './library'
import { gold, ink, rose, steel } from './shapes'

const west = -Math.PI / 2, east = Math.PI / 2
const shelf = 1.7235, base = 1.3595, piano = .9515, drawer = 1.117
const item = (id: string, label: string, make: HouseItem['make'],
  at: HouseItem['at'], yaw = 0): HouseItem => ({ id: 'stue-' + id, label, make, at, yaw })

export const items: HouseItem[] = [
  // Middle bay, in front of the existing teapot and back row.
  item('glass', 'To høye stettglass', flutes, [4.204, shelf, -4.729], west),
  item('plante', 'Jadeplanten', jade, [4.196, shelf, -4.606]),
  item('sverdstativ', 'Sverdviften', swordStand, [4.206, shelf, -4.49], west),
  item('sverd', 'Det lille sverdet', smallSword, [4.206, shelf + .015, -4.49], west),
  item('kobber', 'Hamrede kobberbegre', copper, [4.203, shelf, -4.348]),
  item('karaffel-1', 'Riflet glasskaraffel', ribbedCarafe, [4.204, base, -4.737]),
  item('karaffel-2', 'Riflet glasskaraffel', ribbedCarafe, [4.204, base, -4.636]),
  item('sukkerskal', 'Sukkerskål med lokk', smallPot, [4.201, base, -4.526], west),
  // Right bay with an extra glass shelf.
  item('glasshylle', 'Øvre glasshylle', extraShelf, [4.293, 1.926, -3.9415], west),
  item('minivase', 'Minivase med blå hals', vial, [4.219, 1.932, -3.9415]),
  item('krystall-topp', 'Krystallskål på fot', cutGlass, [4.235, 1.932, -4.111]),
  item('sukkulenter', 'To små sukkulenter', succulents, [4.195, shelf, -4.12], west),
  item('blaskal', 'Bølget koboltblå skål', blueBowl, [4.204, shelf, -3.955], west),
  item('krystall', 'Slipt glasskål', cutGlass, [4.202, shelf, -3.781]),
  item('fat', 'Blomstret fat med gullkant', floralDish, [4.212, base, -3.941]),
  item('krystall-nede', 'Krystallskål ved fatet', cutGlass, [4.202, base, -4.119]),

  item('glassbolle', 'Glassbolle på rød filt', bowlAndMat, [.205, piano, -3.959]),
  item('kalender', 'Adventskalender i tre', calendar, [.277, piano, -4.442], east),
  item('lampe', 'Pianolampen', lamp, [.212, piano, -4.704], east),
  item('lyng', 'Lyng i rød potte', heather, [.287, piano, -5.023]),

  // Top row of the mini drawers, left to right facing -X.
  item('bla-tusj', 'Blå tusj', marker(0x253169, 0x39487e), [.261, drawer, -7.461]),
  item('solvpenn', 'Sølvpenn', pen(steel), [.24, drawer, -7.478]),
  item('penn', 'Svart kulepenn', pen(ink), [.256, drawer, -7.492]),
  item('blyant', 'Treblyant', pencil, [.243, drawer, -7.505]),
  item('korkpenn', 'Penn med korkgrep', pen(0xce9b6a, gold), [.255, drawer, -7.518]),
  item('gra-penn', 'Grå penn', pen(0x8c8778), [.252, drawer, -7.532]),
  item('rod-tusj', 'Rød tavletusj', marker(rose, 0xf8f1df), [.249, drawer, -7.549]),
  item('eske', 'Liten eske med ringmotiv', packet, [.222, drawer, -7.634]),
  item('teip', 'Teiprull', tape, [.341, drawer, -7.734]),
  item('teipholder', 'Gjennomsiktig teipholder', dispenser, [.256, drawer, -7.734]),
  item('tuber', 'Hvite tuber', whiteTubes, [.273, drawer, -7.792]),

  item('kiste', 'Trekiste med messingbeslag', chest, [.229, 1.193, -7.544], east),
  item('bamse', 'Bamse i blå bukse', bear, [.289, 1.193, -7.696], east),
  item('klokke', 'Liten bordklokke', clock, [.249, 1.193, -7.788], east),
  item('mus-rod', 'Julemus i rødt', mouse(rose, false), [.435, .943, -7.561], 1.17),
  item('mus-bla', 'Julemus i blå kjole', mouse(0x272447, true), [.439, .943, -7.655], 1.84),
  item('mus-gronn', 'Julemus i grønt', mouse(0x287269, true), [.441, .943, -7.784], east),
  item('lysestake', 'Syvarmet adventsstake', arch, [.324, .943, -8.015]),
  item('flaske', 'Blåhvit porselensflaske', porcelainBottle, [.193, .943, -7.897], east),

  // Detail overlays on the handheld console and controller grip.
  item('konsoll', 'Håndholdt spillkonsoll', consoleCase, [.546, .451, -9.221], -.41),
  item('grep', 'Kontrollgrep', controllerGrip, [.745, .451, -9.339], .17),
  item('kjetting', 'Metallkjettingen', chain, [.178, .0194, -9.677], east),
  item('isfjell', 'Mykt isfjell med glitter', iceberg, [.748, .451, -9.146], .23),
  item('hest', 'Liten trehest', horse, [1.96, 1.3365, -6.688], west),
  item('stativ', 'Mørkt miniatyrstativ', stand, [1.938, 1.3365, -6.944], west),
  item('seil', 'Lys seilfigur', sail, [1.941, 1.3365, -7.172], west),
]
