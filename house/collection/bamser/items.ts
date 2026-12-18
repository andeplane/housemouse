import type { HouseItem } from '../catalog'
import { makeDog } from './dog'
import { makeChristmasBear } from './christmasBear'
import { makeBlueBear } from './blueBear'
import { makeWindowFigure } from './windowFigure'
import { makeBottle } from './bottle'
import { makeGrabber, setGrip } from './grabber'

// Keep the gap below the dog's tummy open at mouse height.
export const items: HouseItem[] = [
  {
    id: 'bamser-hund', label: 'Kosehunden', make: makeDog,
    at: [4.14, 3.106, -9], yaw: -.39,
    boxes: [
      [-.103, .103, .125, .306, -.23, .159],
      [-.112, .112, .229, .443, .074, .24],
      [-.073, .073, .24, .37, .24, .342],
      [-.121, .121, 0, .16, -.21, -.106],
      [-.115, .115, 0, .15, .073, .19],
    ],
  },
  {
    id: 'bamser-grinchen', label: 'Grinchen', make: makeChristmasBear,
    at: [4.125, 3.112, -8.272], yaw: -1.21,
    boxes: [[-.055, .055, 0, .186, -.045, .043], [-.059, .059, .186, .307, -.05, .055]],
  },
  {
    id: 'bamser-blaa', label: 'Den blå bamsen', make: makeBlueBear,
    at: [4.184, 4.03, -8.907], yaw: -1.29,
    boxes: [[-.089, .089, 0, .25, -.075, .075], [-.058, .058, .25, .292, -.042, .042]],
  },
  {
    id: 'bamser-vindusfigur', label: 'Den lille vindusfiguren', make: makeWindowFigure,
    at: [3.781, 3.481, -10.87],
    boxes: [[-.026, .026, 0, .167, -.022, .021]],
  },
  {
    id: 'bamser-flaske', label: 'Juleflasken', make: makeBottle,
    at: [3.737, 4.023, -9.206], yaw: -.94,
    boxes: [[-.026, .026, 0, .197, -.014, .038]],
  },
  {
    id: 'bamser-gripehand', label: 'Gripehånden', make: makeGrabber,
    at: [3.835, 3.127, -8.547], yaw: 1.605,
    boxes: [
      [-.031, .031, 0, .028, -.25, -.123],
      [-.01, .016, 0, .027, -.123, .135],
      [-.029, .038, 0, .041, .135, .181],
    ],
    animate(group, seconds) {
      const pulse = Math.max(0, Math.sin(seconds * 1.15))
      setGrip(group, pulse ** 4)
    },
  },
]
