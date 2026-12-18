// Original prints for the parts-drawer figures.
// The white suit (2), blue armour (4), sand vest (7), wizard (30) and
// banana (46) pick up shapes/colours from those shots. The patterns are new.
// Numbering is stable so a saved outfit doesn't depend on a random generator.
const swatches = [
  // Torso, trousers
  [0x163e6b, 0xf1ecdb], // 00 sailor
  [0xa12546, 0x352943], // 01 captain
  [0xeaf4fd, 0xd2e3ed], // 02 astronaut
  [0x418b50, 0x5b4333], // 03 ranger
  [0x275293, 0x314674], // 04 knight
  [0xe8353e, 0x2b344c], // 05 racer
  [0xb996ef, 0x466aa5], // 06 painter
  [0xd6a968, 0x99552c], // 07 explorer
  [0x009c9e, 0x273f5a], // 08 hoodie
  [0x513295, 0x392064], // 09 royal
  [0xf07527, 0x244465], // 10 rescue crew
  [0x36c1ba, 0x2792a0], // 11 vet
  [0xfff0d0, 0x515668], // 12 chef
  [0x315991, 0x17344e], // 13 pilot
  [0xffbe26, 0x405575], // 14 builder
  [0xc64c36, 0x507eac], // 15 farmer
  [0x2677bc, 0x364767], // 16 post
  [0x084556, 0x136174], // 17 diver
  [0x89312c, 0x46404b], // 18 mechanic
  [0x82b255, 0x824739], // 19 gardener
  [0xf5bf30, 0x344379], // 20 football
  [0x08aba9, 0xfd9157], // 21 surfer
  [0xf2565b, 0x20415b], // 22 skier
  [0xad407a, 0x34354c], // 23 skater
  [0xc7ebda, 0x417369], // 24 cyclist
  [0x2b76ca, 0x423d76], // 25 goalie
  [0xc84e35, 0x7d382d], // 26 climber
  [0xff8c28, 0xdf4930], // 27 basketball
  [0x5c388b, 0xaf4f88], // 28 dancer
  [0xe9cf76, 0x306292], // 29 beach
  [0x412670, 0x352255], // 30 wizard
  [0xa34049, 0x72372e], // 31 dragon
  [0x089699, 0x2eb092], // 32 sea sprite
  [0xf1dac1, 0x353856], // 33 musketeer
  [0x265c48, 0x53733e], // 34 elf
  [0x722558, 0x4d2348], // 35 alchemist
  [0x20539b, 0x24336e], // 36 lightning
  [0x44495b, 0x38424e], // 37 automaton
  [0xff9066, 0xbe573f], // 38 fox
  [0x75cade, 0x3d79a9], // 39 ice
  [0xefa54a, 0x17597e], // 40 knit
  [0x253753, 0x244063], // 41 constellation
  [0x489568, 0xcd9759], // 42 dinosaur
  [0xf99dba, 0x7c4d90], // 43 strawberry
  [0xd7564b, 0x67436c], // 44 headphones
  [0xe8dac1, 0x527daa], // 45 honeybee
  [0xffcf27, 0x257e56], // 46 banana
  [0x8ac9c8, 0xcd6656], // 47 sunshine
  [0xd4dded, 0x284e76], // 48 denim
  [0x304064, 0x2a3455], // 49 pyjamas
]
export const topColours = swatches.map(([top]) => top)
export const pantColours = swatches.map(([, pants]) => pants)
export const skin = 0xffc43a

const ink = '#182237',
  night = '#29213f',
  white = '#fff9e8',
  honey = '#ffc746',
  amber = '#df782d'
const rose = '#fa5963',
  aqua = '#4ee8dd',
  mint = '#a8ef99',
  sky = '#3a87cb',
  tan = '#b5693d'
const steel = '#c2d7e3',
  red = '#b5273c',
  shade = '#131d3759',
  glow = '#ffffff52'
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0')

/** One sRGB texture, eight columns, sixteen rows. Cells 0–49 tops, 50–99
 * trousers, 100–111 faces, 112–123 matching blinks. Coordinates inside each
 * cell run from (0,0) top left to (100,100) bottom right. */
export function makeAtlas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 4096
  const ctx = canvas.getContext('2d', { alpha: false })!
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  function tile(i: number, colour: number, draw: () => void) {
    ctx.save()
    ctx.translate((i % 8) * 256, Math.floor(i / 8) * 256)
    ctx.fillStyle = hex(colour)
    ctx.fillRect(0, 0, 256, 256)
    ctx.save()
    ctx.scale(2.56, 2.56)
    ctx.beginPath()
    ctx.rect(2, 2, 96, 96)
    ctx.clip()
    draw()
    ctx.restore()
    // A single texel here colours the unprinted back, sides and sleeves.
    ctx.fillStyle = hex(colour)
    ctx.fillRect(0, 0, 24, 24)
    ctx.restore()
  }
  function paint(shape: Path2D, fill: string, stroke = '', w = 2) {
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill(shape)
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = w
      ctx.stroke(shape)
    }
  }
  function path(d: string, fill: string, stroke = '', w = 2) {
    paint(new Path2D(d), fill, stroke, w)
  }
  function line(d: string, stroke = ink, w = 2) {
    path(d, '', stroke, w)
  }
  function oval(x: number, y: number, rx: number, ry: number, fill: string, stroke = '', w = 2) {
    const p = new Path2D()
    p.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
    paint(p, fill, stroke, w)
  }
  function dot(x: number, y: number, r: number, fill: string, stroke = '', w = 2) {
    oval(x, y, r, r, fill, stroke, w)
  }
  function rect(x: number, y: number, w: number, h: number, fill: string, r = 0, stroke = '', s = 2) {
    const p = new Path2D()
    p.roundRect(x, y, w, h, r)
    paint(p, fill, stroke, s)
  }
  function pair(draw: () => void) {
    draw()
    ctx.save()
    ctx.translate(100, 0)
    ctx.scale(-1, 1)
    draw()
    ctx.restore()
  }
  function star(x: number, y: number, r: number, fill: string, n = 5, s = 0.52) {
    const shape = new Path2D()
    for (let i = 0; i < 2 * n; i++) {
      const a = (i * Math.PI) / n,
        u = i % 2 ? r * s : r
      const px = x + Math.sin(a) * u,
        py = y - Math.cos(a) * u
      if (i) shape.lineTo(px, py)
      else shape.moveTo(px, py)
    }
    shape.closePath()
    paint(shape, fill)
  }
  function flower(x: number, y: number, r: number, c: string) {
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5
      dot(x + Math.sin(a) * r * 0.63, y - Math.cos(a) * r * 0.63, r * 0.42, c)
    }
    dot(x, y, r * 0.4, honey)
  }
  function badge(x: number, y: number, r: number, c: string, starColour: string) {
    dot(x, y, r, c, ink, 1.6)
    star(x, y, r * 0.79, starColour)
  }
  function pocket(x: number, y: number, w: number, c: string, trim = shade) {
    rect(x, y, w, w * 0.94, c, 3, trim, 1.5)
    const mid = x + w / 2
    path(`M${x} ${y} h${w} v5 L${mid} ${y + 10} L${x} ${y + 5}Z`, glow, trim, 1.4)
    dot(mid, y + 5, 1.8, trim)
  }
  function belt(c = ink, buckle = honey, y = 81) {
    rect(6, y, 88, 12, c)
    rect(6, y + 1, 88, 1.5, glow)
    rect(38, y - 2, 24, 16, buckle, 3, ink, 1.7)
    rect(43, y + 2, 14, 8, c, 1)
    rect(49, y + 4.75, 9, 2.5, buckle)
    for (const x of [16, 23, 30]) dot(x, y + 6, 1.3, glow)
  }
  function stripe(y: number, c: string, h = 4) {
    rect(5, y, 90, h, c)
  }
  function neck(c = white) {
    path('M29 1 Q50 32 71 1', shade)
    line('M30 3 Q50 30 70 3', c, 4)
  }
  function collar(c = white) {
    path('M31 0 L50 29 L69 0', ink)
    pair(() => path('M30 1 L50 20 L35 29 L23 11Z', c, shade, 1.7))
  }
  function zip(c = steel) {
    rect(47, 4, 6, 94, shade)
    rect(49, 4, 2, 94, c)
    for (let y = 20; y < 95; y += 5) rect(47.5, y, 5, 1.5, c)
    rect(46, 18, 8, 12, c, 2, shade, 1.3)
    dot(50, 26, 1.7, ink)
  }
  function buttons(x: number, c = honey, y = 34, n = 3) {
    for (let i = 0; i < n; i++) {
      dot(x, y + i * 17, 3, c, shade, 1)
      dot(x - 0.6, y + i * 17 - 1, 1, glow)
    }
  }
  function lozenges(y: number, c: string) {
    for (let x = 14; x <= 86; x += 12) star(x, y, 5, c, 4, 0.73)
  }
  function chevron(y: number, c: string, w = 6) {
    line(`M9 ${y} L50 ${y + 19} L91 ${y}`, c, w)
  }
  function armour(c: string) {
    pair(() => {
      path('M24 11 L45 22 L45 49 L20 43 L13 24Z', c, ink, 2)
      path('M20 21 L40 27 L42 43 L24 37Z', glow)
      for (let i = 0; i < 3; i++) path(`M19 ${48 + i * 10} l26 7 v9 l-26 -7Z`, c, ink, 1.7)
    })
  }
  function buckleStraps(c = ink) {
    pair(() => {
      line('M28 0 L22 43 L21 83', c, 9)
      rect(17, 26, 12, 13, '', 2, honey, 2)
    })
  }
  function checker(y: number, c: string, b: string, h = 6) {
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 2; j++) rect(8 + i * 6, y + j * h, 6.15, h + 0.15, (i + j) % 2 ? c : b)
  }
  function heart(x: number, y: number, s: number, c: string) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    path('M0 10 L-8 2 C-16 -7 -5 -14 0 -7 C5 -14 16 -7 8 2Z', c)
    ctx.restore()
  }
  function moon(x: number, y: number, r: number, c: string) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(r / 10, r / 10)
    path('M1 -10 A10 10 0 1 0 10 2 Q-2 6 1 -10', c)
    ctx.restore()
  }
  function bolt(x: number, y: number, s: number, c: string) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    path('M1 -23 L-16 5 L-3 5 L-7 23 L16 -6 L4 -6 L11 -23Z', c)
    ctx.restore()
  }
  function paw(x: number, y: number, c: string) {
    oval(x, y + 3, 8, 6, c)
    for (const [u, v] of [
      [-9, -3],
      [-3, -8],
      [4, -8],
      [10, -3],
    ])
      oval(x + u, y + v, 2.6, 3.5, c)
  }
  function snow(x: number, y: number, r: number, c: string) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(r / 15, r / 15)
    for (let i = 0; i < 6; i++) {
      line('M0 0 V-15 M-4 -12 L0 -8 L4 -12', c, 2.2)
      ctx.rotate(Math.PI / 3)
    }
    ctx.restore()
  }
  // Silhouettes and motifs stay large enough to read at arm's length.
  const tops = [
    () => {
      for (let y = 19; y <= 89; y += 14) stripe(y, white, 7)
      path('M22 1 H78 L50 39Z', '#255286', ink)
      line('M29 3 L50 31 L71 3', white, 3)
      path('M42 31 L57 31 L64 59 L52 51 L41 62Z', rose, ink)
      dot(50, 34, 6, red)
    },
    () => {
      path('M30 0 L50 68 L70 0', white)
      pair(() => {
        path('M26 2 L43 28 L38 38 L48 64 L21 30 L29 25 L17 11Z', night, honey, 2.2)
        buttons(24, honey, 43, 2)
      })
      line('M76 0 L17 84', ink, 12)
      line('M76 0 L17 84', tan, 8)
      belt(night)
    },
    () => {
      buckleStraps(sky)
      neck(ink)
      rect(29, 27, 42, 39, ink, 6)
      rect(33, 31, 34, 15, aqua, 2)
      line('M35 41 H40 L44 35 L48 43 L52 38 H63', ink, 1.8)
      for (const [i, c] of [rose, honey, white].entries()) dot(39 + i * 11, 56, 3.3, c)
      belt(sky, steel)
    },
    () => {
      collar('#c9e385')
      buttons(50)
      pocket(18, 37, 21, shade)
      badge(70, 40, 11, honey, '#266538')
      path('M28 3 L50 20 L72 3 L56 29 L63 52 L49 45 L42 54 L44 28Z', rose, red)
      belt('#683c29')
    },
    () => {
      armour(steel)
      neck(honey)
      path('M36 24 H64 V43 Q64 54 50 65 Q36 54 36 43Z', '#175491', honey, 3)
      star(50, 42, 11, white)
      belt(ink, steel)
    },
    () => {
      rect(25, 0, 12, 98, white)
      rect(29, 0, 4, 98, ink)
      checker(67, white, ink)
      neck(ink)
      dot(60, 37, 17, white, ink)
      bolt(60, 37, 0.63, red)
      stripe(88, ink)
    },
    () => {
      neck(white)
      buckleStraps(sky)
      rect(19, 32, 62, 66, '#fff1cd', 8, shade)
      pocket(35, 59, 30, '#ffdda3')
      for (const [i, c] of [rose, aqua, '#952ab5', sky, honey].entries()) {
        const x = 27 + ((i * 31) % 44),
          y = 45 + ((i * 13) % 40)
        star(x, y, 9, c, 7)
        dot(x + 7, y - 6, 1.9, c)
        dot(x - 8, y + 2, 1.3, c)
      }
    },
    () => {
      collar('#efc884')
      buttons(50, tan)
      pocket(15, 32, 23, shade)
      line('M77 0 L28 91', ink, 15)
      line('M77 0 L28 91', '#88442a', 11)
      dot(63, 28, 12, honey, ink)
      star(63, 28, 8, white, 4)
      belt(tan)
    },
    () => {
      path('M18 1 L30 21 Q50 32 70 21 L82 1Z', '#087279')
      neck(white)
      pair(() => {
        line('M37 19 L33 42', white, 3)
        dot(33, 43, 3, rose)
      })
      path('M32 58 H68 L82 79 V92 H18 V79Z', shade)
      line('M19 81 L32 60 H68 L81 81', glow, 3)
      star(50, 42, 10, honey)
    },
    () => {
      chevron(9, honey, 4)
      chevron(15, honey, 2)
      dot(50, 32, 8, aqua, honey, 3)
      path('M31 53 L41 60 L50 46 L59 60 L69 53 L65 75 H35Z', honey)
      stripe(85, honey)
      lozenges(93, white)
    },
    () => {
      zip(ink)
      neck(ink)
      for (const y of [33, 72]) {
        stripe(y, '#eafa4c', 10)
        stripe(y + 3, white)
      }
      pocket(58, 46, 20, shade)
      badge(30, 21, 9, ink, honey)
    },
    () => {
      path('M31 0 L50 23 L69 0', ink)
      pocket(61, 37, 22, shade)
      paw(33, 45, white)
      line('M22 1 V14 Q31 25 39 15 V4 M31 20 V25 C30 78 69 81 69 48', ink, 3)
      dot(69, 46, 6, white, ink)
      heart(50, 83, 0.9, rose)
    },
    () => {
      path('M25 1 L69 25 V98', glow, shade)
      buttons(34, ink, 30, 4)
      buttons(60, ink, 30, 4)
      path('M28 3 L50 13 L72 3 L57 19 L53 47 L43 27 L43 19Z', rose, red)
      checker(85, red, white, 5)
    },
    () => {
      collar(white)
      buttons(50)
      path('M44 19 H56 L59 59 L50 71 L41 59Z', ink)
      pair(() => {
        line('M22 10 L33 15', honey, 5)
        pocket(15, 48, 21, shade)
      })
      path('M59 33 L86 29 L78 38 L71 41Z', honey)
      belt(ink)
    },
    () => {
      rect(38, 0, 24, 98, ink)
      buckleStraps('#f67d1c')
      pair(() => {
        line('M27 1 L21 96', white, 4)
        pocket(13, 51, 23, amber)
      })
      stripe(80, white, 8)
      belt('#683c29', steel, 85)
    },
    () => {
      for (let i = 15; i < 98; i += 19) {
        stripe(i, shade, 7)
        rect(i, 1, 7, 96, shade)
      }
      collar(white)
      buckleStraps(sky)
      rect(12, 41, 76, 58, sky, 6, ink)
      pocket(35, 51, 30, shade)
      flower(59, 53, 7, white)
    },
    () => {
      zip()
      collar(white)
      line('M19 0 L79 88', tan, 10)
      rect(42, 44, 42, 29, white, 3, ink)
      line('M44 46 L63 61 L82 46', ink, 2)
      dot(63, 61, 3, red)
      belt(ink, steel)
    },
    () => {
      buckleStraps(honey)
      neck(aqua)
      line('M50 17 C3 80 77 98 74 55 L69 42', ink, 8)
      line('M50 17 C3 80 77 98 74 55 L69 42', steel, 3)
      dot(66, 38, 12, white, ink, 3)
      line('M66 40 L72 33', rose, 3)
      belt(ink, steel)
    },
    () => {
      zip()
      collar('#d95543')
      pocket(15, 36, 23, shade)
      path('M65 62 L64 45 Q54 36 62 28 L65 38 L73 36 L73 26 Q85 32 72 46 L74 61Z', steel, ink)
      belt(ink, steel)
      stripe(94, white, 3)
    },
    () => {
      neck(white)
      buckleStraps(tan)
      path('M21 30 H79 L87 100 H13Z', '#a96537', shade)
      line('M40 80 Q45 57 56 42 M41 62 Q30 62 30 51 Q39 52 41 62 M47 70 Q58 58 68 66 Q60 75 47 70', mint, 3)
      flower(57, 49, 10, white)
      flower(34, 40, 7, rose)
    },
    () => {
      for (let i = 14; i < 90; i += 18) rect(i, 0, 8, 98, '#ef8d22')
      neck(ink)
      badge(70, 25, 8, ink, white)
      line('M38 37 H63 L42 77', white, 10)
      stripe(89, ink)
    },
    () => {
      neck(white)
      path('M0 63 Q20 86 37 57 Q56 22 78 44 Q64 42 66 59 Q70 78 100 47 V100 H0Z', white)
      path('M0 74 Q29 96 45 63 Q65 88 100 62 V100 H0Z', sky)
      dot(33, 35, 11, honey)
    },
    () => {
      chevron(19, white, 14)
      chevron(32, ink, 7)
      zip()
      snow(68, 59, 10, white)
      line('M12 84 L32 63 M88 84 L68 69', ink, 3)
      stripe(89, shade, 7)
    },
    () => {
      neck(aqua)
      checker(21, white, ink, 6)
      line('M20 75 L73 51', ink, 14)
      line('M20 75 L73 51', aqua, 9)
      dot(35, 80, 4, honey)
      dot(70, 65, 4, honey)
      star(50, 47, 9, honey)
    },
    () => {
      neck(ink)
      path('M0 75 L39 24 H65 L19 87Z', sky)
      path('M38 87 L77 24 H91 L57 87Z', '#00a987')
      zip(white)
      stripe(86, ink)
      stripe(91, honey, 3)
      bolt(29, 46, 0.48, white)
    },
    () => {
      neck(white)
      stripe(24, ink, 7)
      stripe(72, white, 9)
      stripe(84, rose, 6)
      line('M17 32 L50 67 L83 32', steel, 6)
      badge(50, 44, 15, white, rose)
    },
    () => {
      zip()
      buckleStraps(ink)
      pocket(54, 53, 24, shade)
      line('M26 30 L42 66 Q51 79 68 53 L78 26', honey, 4)
      rect(27, 45, 11, 24, '', 5, steel, 3)
      belt(ink, honey)
    },
    () => {
      neck(white)
      pair(() => line('M19 2 L23 23 L8 62', ink, 4))
      dot(50, 53, 21, amber, ink)
      line('M50 32 V74 M30 53 H70 M37 37 Q51 53 37 69 M63 37 Q49 53 63 69', ink)
      stripe(85, white)
      stripe(91, white, 3)
    },
    () => {
      neck('#ffb6de')
      chevron(7, glow, 9)
      for (let i = 0; i < 5; i++) star(20 + i * 15, 53 + 8 * Math.sin(2 * i), i === 2 ? 11 : 6, white, 4)
      path('M6 83 L42 72 L52 81 L85 69 L94 82 L49 96Z', '#fc91c2')
      heart(50, 81, 1, honey)
    },
    () => {
      for (const [x, y] of [
        [22, 46],
        [72, 18],
        [39, 69],
        [80, 74],
      ])
        flower(x, y, 10, rose)
      collar(white)
      line('M50 29 V98', shade)
      buttons(50, white, 40, 4)
    },
    () => {
      for (const [x, y] of [
        [25, 31],
        [40, 70],
        [70, 23],
        [75, 64],
      ])
        star(x, y, 6, honey, 4)
      moon(49, 46, 20, white)
      neck(honey)
      belt(night)
    },
    () => {
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 4; k++) {
          const x = 11 + 18 * k + (j % 2) * 9,
            y = 16 + 14 * j
          path(`M${x} ${y} h18 q-1 10 -9 16 q-8 -6 -9 -16Z`, j % 2 ? shade : glow, night, 1.3)
        }
      neck(honey)
      chevron(69, honey, 4)
      chevron(76, amber, 4)
    },
    () => {
      neck(mint)
      chevron(12, white, 2)
      path('M50 72 C39 61 10 44 25 34 Q50 16 75 34 C90 44 61 61 50 72Z', '#eeb6ff', white)
      for (let i = 0; i < 5; i++) line(`M50 68 L${27 + i * 11} ${34 - Math.sin(i * 0.8) * 7}`, '#a357bb')
      dot(50, 72, 7, white, glow)
      lozenges(90, mint)
    },
    () => {
      path('M25 5 H75 L68 41 L58 36 L50 49 L41 36 L31 41Z', white, shade)
      pair(() => {
        line('M19 1 L12 98', night, 10)
        buttons(23, honey, 52)
      })
      line('M75 2 L12 85', tan, 9)
      belt(night)
    },
    () => {
      neck(honey)
      pair(() => path('M50 27 Q17 35 19 8 Q39 5 50 27 M50 55 Q21 64 21 35 Q45 35 50 55', mint, ink))
      line('M50 18 V82', honey)
      dot(50, 29, 6, red, honey)
      belt(tan)
    },
    () => {
      collar('#e989c6')
      line('M11 56 L89 14', ink, 10)
      path('M43 31 H57 V47 L74 71 Q77 80 68 80 H32 Q23 80 26 71 L43 47Z', steel, ink)
      path('M30 71 L37 59 Q46 67 62 59 L70 71 Q72 76 66 76 H34 Q27 76 30 71', aqua)
      rect(40, 26, 20, 9, tan, 1)
      dot(49, 53, 3, white)
      dot(55, 69, 3, white)
      star(73, 39, 7, honey, 4)
    },
    () => {
      chevron(6, white, 6)
      dot(50, 47, 25, ink, white)
      bolt(50, 47, 0.96, honey)
      chevron(70, aqua)
      chevron(78, white, 3)
    },
    () => {
      armour('#819ca6')
      dot(50, 43, 17, ink, steel, 3)
      dot(50, 43, 12, aqua)
      dot(50, 43, 7, white)
      for (const x of [20, 80]) dot(x, 21, 3, rose)
      belt(ink, aqua)
    },
    () => {
      neck(white)
      path('M19 24 L36 35 H64 L81 24 L77 64 L50 81 L23 64Z', '#cf4c23', ink)
      path('M22 46 L50 64 L78 46 L76 63 L50 80 L24 63Z', white)
      dot(35, 49, 3, ink)
      dot(65, 49, 3, ink)
      oval(50, 63, 5, 4, ink)
    },
    () => {
      neck(white)
      path('M3 30 L24 40 L49 19 L76 40 L97 30 V100 H3Z', sky)
      snow(50, 55, 25, white)
      lozenges(89, aqua)
    },
    () => {
      neck(red)
      for (const y of [21, 76]) {
        stripe(y, red)
        lozenges(y + 10, white)
      }
      snow(50, 54, 16, red)
      pair(() => snow(21, 54, 9, white))
    },
    () => {
      neck(aqua)
      line('M18 48 L38 33 L55 42 L70 18 M55 42 L72 67 L37 76 L18 48', sky)
      for (const [x, y] of [
        [18, 48],
        [38, 33],
        [55, 42],
        [70, 18],
        [72, 67],
        [37, 76],
      ])
        star(x, y, 5, white, 4)
      moon(58, 59, 7, honey)
    },
    () => {
      neck(mint)
      path(
        'M14 49 L28 53 L32 42 L40 45 L48 32 L54 39 V27 H78 V54 H62 V48 H70 V43 H60 V68 H54 V78 H43 V71 H37 V78 H27 V64Z',
        mint,
        ink,
        2,
      )
      dot(61, 34, 2.5, ink)
      stripe(88, honey, 3)
    },
    () => {
      neck(white)
      path('M50 80 Q8 39 36 35 H64 Q92 39 50 80', red, ink)
      path('M50 36 L43 22 L55 26 L73 20 L64 34 L75 43 L54 41 L44 50 L42 40 L25 34Z', '#338962')
      for (const [x, y] of [
        [34, 46],
        [47, 53],
        [64, 47],
        [55, 63],
        [57, 46],
        [43, 62],
      ])
        oval(x, y, 1.5, 3, honey)
    },
    () => {
      neck(ink)
      line('M27 55 V45 A23 23 0 0 1 73 45 V55', ink, 6)
      pair(() => rect(19, 46, 16, 22, aqua, 5, ink))
      line('M55 46 V68', white, 4)
      oval(48, 68, 8, 6, white)
      line('M55 46 L62 51', white, 4)
      checker(86, white, ink, 4)
    },
    () => {
      neck(tan)
      pair(() => oval(40, 38, 10, 13, white, ink))
      oval(50, 53, 21, 14, honey, ink)
      line('M46 40 V66 M56 40 V66', ink, 5)
      dot(65, 51, 2, ink)
      flower(27, 72, 7, rose)
      flower(71, 83, 7, sky)
    },
    () => {
      neck('#539958')
      path('M62 24 Q71 55 26 63 L19 66 Q54 95 76 55 L70 22Z', '#fff395', ink, 2.5)
      path('M32 71 Q60 78 73 51 Q59 74 32 71', amber)
      rect(61, 19, 10, 9, tan, 2, ink)
      dot(39, 62, 2, ink)
      dot(51, 59, 2, ink)
      line('M43 65 Q48 68 51 63', ink)
    },
    () => {
      neck(white)
      star(50, 56, 32, honey, 12, 0.66)
      dot(50, 56, 20, amber)
      path('M34 55 Q39 45 43 55 M57 55 Q61 45 66 55', '', ink, 2)
      line('M44 61 Q50 68 56 61', ink)
      stripe(90, white)
    },
    () => {
      collar(sky)
      pair(() => {
        path('M16 12 L36 23 L45 98 H7Z', sky, ink)
        pocket(13, 38, 21, shade, ink)
      })
      buttons(50, tan, 32, 4)
      line('M31 27 L37 93 M69 27 L63 93', white, 1.3)
    },
    () => {
      collar('#7289bd')
      buttons(50, white, 30, 4)
      pocket(57, 36, 24, '#475475')
      moon(29, 47, 12, honey)
      star(19, 72, 5, white)
      star(67, 82, 8, honey)
      star(72, 23, 6, white)
    },
  ]
  function cuffs(c: string, w = 5, y = 70) {
    pair(() => rect(5, y, 42, w, c, 1))
  }
  function jeans(c: string) {
    pair(() => {
      line('M6 34 Q24 35 27 15', shade, 4)
      line('M7 38 Q24 38 30 15', c, 1.5)
      dot(27, 19, 1.8, c)
    })
  }
  function knees(c: string, trim = shade) {
    pair(() => {
      rect(12, 43, 27, 23, c, 5, trim)
      line('M18 49 H33 M18 55 H33 M18 61 H33', glow, 1.7)
    })
  }
  function seams(c: string, w = 5) {
    pair(() => line('M9 5 V81', c, w))
  }
  function cargo(c: string, trim = shade) {
    pair(() => pocket(10, 29, 27, c, trim))
  }
  const trousers = [
    () => {
      buttons(28, ink, 25, 2)
      buttons(72, ink, 25, 2)
      cuffs(ink)
      cuffs(ink, 2, 64)
    },
    () => {
      for (let i = 0; i < 8; i++) rect(9 + i * 11, 0, 5, 80, shade)
      cuffs(tan, 14, 61)
    },
    () => {
      knees(steel, ink)
      cuffs(sky, 8)
      pocket(13, 12, 23, white)
      rect(63, 18, 21, 9, sky, 2)
      seams(ink, 2)
    },
    () => {
      cargo('#837049')
      cuffs(ink, 8)
      line('M12 63 L39 57', tan, 4)
    },
    () => {
      knees(steel, ink)
      pair(() => path('M11 9 H44 L36 34 H17Z', steel, ink))
      cuffs(honey)
    },
    () => {
      seams(rose, 10)
      seams(white, 3)
      checker(60, ink, white)
      pocket(59, 20, 24, shade)
    },
    () => {
      jeans(honey)
      for (const [x, y, c] of [
        [19, 43, rose],
        [79, 29, honey],
        [31, 59, mint],
        [67, 57, white],
      ] as const)
        star(x, y, 6, c, 7)
      cuffs(glow, 9)
    },
    () => {
      pocket(9, 28, 26, tan)
      rect(64, 26, 26, 37, '#603221', 5)
      dot(76, 33, 3, honey)
      cuffs(ink)
    },
    () => {
      seams(aqua)
      line('M40 10 Q26 32 44 34 M60 10 L71 27', white, 3)
      cuffs(rose)
      cuffs(white, 2, 62)
    },
    () => {
      seams(honey, 3)
      lozenges(59, honey)
      cuffs('#cf6f92', 7)
    },
    () => {
      pocket(60, 12, 23, shade)
      cuffs(honey, 14, 59)
      cuffs(white, 6, 63)
      seams(amber)
    },
    () => {
      jeans(white)
      pocket(10, 37, 25, shade)
      paw(72, 48, white)
      cuffs(glow)
    },
    () => {
      for (let y = 0; y < 80; y += 12) checker(y, ink, steel)
    },
    () => {
      jeans(steel)
      seams(honey)
      seams(ink, 1)
      cuffs(ink, 10)
    },
    () => {
      knees(ink)
      seams(honey)
      pocket(60, 12, 20, glow)
      rect(13, 15, 27, 9, honey, 2)
    },
    () => {
      jeans(honey)
      rect(12, 38, 29, 23, '#ba916a', 3, tan)
      line('M16 42 L35 57 M35 42 L16 57', white, 1.5)
      cuffs(glow, 8)
    },
    () => {
      pocket(61, 25, 25, sky)
      seams(sky)
      cuffs(white, 2)
    },
    () => {
      knees(ink, aqua)
      rect(9, 21, 31, 7, honey)
      rect(59, 21, 31, 7, honey)
      cuffs(ink, 9)
    },
    () => {
      cargo(ink)
      pair(() => line('M12 64 H33', rose, 4))
    },
    () => {
      jeans(tan)
      flower(24, 48, 11, white)
      pocket(62, 31, 24, tan)
      cuffs(mint)
    },
    () => {
      cuffs(white, 25, 55)
      cuffs(honey, 5, 55)
      badge(27, 32, 10, white, ink)
      seams(white, 3)
    },
    () => {
      for (const [x, y] of [
        [21, 25],
        [75, 47],
        [31, 62],
        [63, 16],
      ])
        flower(x, y, 9, white)
      cuffs(aqua)
    },
    () => {
      knees(shade)
      snow(27, 24, 11, white)
      seams(rose, 9)
      seams(white, 3)
      cuffs(ink)
    },
    () => {
      checker(63, aqua, ink)
      jeans(glow)
      star(74, 43, 14, rose)
      star(23, 53, 7, aqua)
    },
    () => {
      seams(white, 11)
      seams(sky, 6)
      pair(() => line('M15 52 L38 42', mint, 7))
      cuffs(ink, 10)
    },
    () => {
      knees(steel)
      cuffs(rose, 7)
      pair(() => line('M12 22 L38 35', white, 4))
    },
    () => {
      pocket(11, 35, 24, tan)
      pair(() => line('M45 32 L5 55', honey, 6))
      seams(ink, 3)
    },
    () => {
      cuffs(ink, 13, 53)
      cuffs(white, 5, 56)
      seams(white, 6)
      dot(69, 30, 9, honey)
    },
    () => {
      pair(() => {
        star(25, 21, 12, white, 4)
        star(33, 40, 6, honey)
        line('M6 49 L40 68 M7 68 L41 49', white, 3)
      })
    },
    () => {
      stripe(13, honey, 12)
      flower(74, 50, 14, rose)
      flower(27, 42, 10, white)
      cuffs(white, 3)
    },
    () => {
      moon(26, 33, 13, honey)
      star(71, 47, 12, white, 4)
      star(81, 23, 6, honey)
      cuffs(honey, 3)
    },
    () => {
      for (let j = 0; j < 4; j++)
        pair(() =>
          path(`M10 ${9 + j * 14} L25 ${17 + j * 14} L42 ${9 + j * 14} v11 l-17 9 l-15 -9Z`, glow, night),
        )
      cuffs(amber)
    },
    () => {
      for (const y of [12, 28, 44, 60]) pair(() => line(`M8 ${y} q9 14 17 0 q8 14 17 0`, mint, 4))
      cuffs(white, 3)
    },
    () => {
      seams(tan)
      pair(() => {
        buttons(19, honey, 16, 3)
        line('M12 50 L41 60 L35 71 H16Z', tan, 5)
      })
    },
    () => {
      jeans(mint)
      pair(() => path('M10 60 Q10 35 38 38 Q34 60 10 60', mint, shade))
      cuffs(tan, 9)
    },
    () => {
      cargo('#812d58', honey)
      pair(() => star(24, 49, 5, aqua, 4))
      cuffs(honey, 2)
    },
    () => {
      seams(aqua)
      pair(() => bolt(26, 40, 1, honey))
      cuffs(white, 7)
    },
    () => {
      knees(steel)
      pair(() => {
        dot(25, 25, 13, ink, steel)
        dot(25, 25, 7, aqua)
      })
      cuffs(ink, 8)
    },
    () => {
      jeans(white)
      paw(73, 43, white)
      paw(23, 54, ink)
      cuffs('#4a2931', 9)
    },
    () => {
      snow(28, 23, 13, white)
      snow(73, 51, 14, aqua)
      pair(() => line('M9 33 L43 68', glow, 7))
      cuffs(white, 6)
    },
    () => {
      jeans(honey)
      lozenges(52, white)
      cuffs(honey, 6, 64)
      cuffs(red, 3, 73)
    },
    () => {
      line('M17 43 L33 22 L63 52 L78 28', sky, 1.5)
      for (const [x, y] of [
        [17, 43],
        [33, 22],
        [63, 52],
        [78, 28],
      ])
        star(x, y, 7, white, 4)
    },
    () => {
      pocket(64, 19, 21, tan)
      pair(() => {
        for (const y of [17, 34, 51]) path(`M5 ${y} l11 7 l-11 7Z`, mint)
      })
      cuffs(tan)
    },
    () => {
      jeans(rose)
      heart(27, 48, 1.2, rose)
      heart(71, 32, 0.8, white)
      cuffs('#fdb0c5', 7)
    },
    () => {
      knees(shade)
      checker(17, rose, white)
      seams(ink, 3)
      cuffs(ink, 9)
    },
    () => {
      jeans(white)
      pocket(9, 35, 25, shade)
      flower(69, 48, 11, white)
      cuffs(glow, 8)
    },
    () => {
      pair(() => path('M9 15 L27 29 L41 19 L32 58Z', mint))
      cuffs(honey, 7)
      seams(shade)
    },
    () => {
      jeans(white)
      star(25, 52, 14, honey, 10, 0.68)
      dot(25, 52, 8, amber)
      cuffs(aqua)
    },
    () => {
      jeans(honey)
      pair(() => {
        line('M17 50 L36 48 M14 57 L31 56', glow, 3)
      })
      cuffs(sky, 7)
    },
    () => {
      for (const [x, y] of [
        [17, 24],
        [36, 44],
        [65, 21],
        [77, 57],
      ])
        star(x, y, 7, white)
      moon(28, 63, 7, honey)
      cuffs('#7289bd')
    },
  ]
  for (let i = 0; i < swatches.length; i++) {
    tile(i, topColours[i], tops[i])
    tile(50 + i, pantColours[i], trousers[i])
  }

  function portrait(i: number, blink: boolean) {
    // The face spans the forward arc of a cylindrical head. Narrow the eyes
    // and mouth in print space to compensate for the wide UV projection.
    const black = '#291d29'
    if ([1, 4, 7, 9, 11].includes(i)) pair(() => oval(28, 56, 5.9, 4.5, '#fa795caa'))
    if (i === 1 || i === 9)
      pair(() => {
        for (const [x, y] of [
          [27, 54],
          [32, 54],
          [30, 59],
        ])
          dot(x, y, 1.1, '#9f4b26')
      })
    if (i === 2 || i === 10) {
      const frame = i === 2 ? '#412942' : '#007174'
      line('M12 37 L31 41 H69 L88 37', frame, 3.4)
      pair(() => oval(35, 43, 11.8, 14, '#fff4cb', frame, 3.4))
    }
    if (i === 3) {
      line('M16 11 L86 59', black, 5)
      oval(36, 42, 11.8, 14, black)
      star(36, 42, 7, white, 4)
    }
    if (i === 8) {
      line('M15 33 Q50 40 85 33', black, 5)
      pair(() => {
        path('M21 32 H47 L44 48 Q42 55 33 54 Q24 54 23 47Z', '#254562', black, 2.3)
        line('M28 46 L34 36 M34 47 L39 39', aqua, 1.5)
      })
    }
    for (let side = 0; side < 2; side++) {
      if ((i === 3 && side === 0) || i === 8) continue
      ctx.save()
      if (side) {
        ctx.translate(100, 0)
        ctx.scale(-1, 1)
      }
      const x = 35,
        y = 43
      if (i !== 10 && i !== 2) {
        const brow =
          i === 5
            ? 'M27 24 L41 31'
            : i === 11
              ? 'M29 23 Q35 17 41 23'
              : i === 3 || i === 6
                ? 'M27 26 Q35 24 40 28'
                : side
                  ? 'M30 26 Q36 23 41 26'
                  : 'M28 27 Q33 20 40 24'
        line(brow, i === 6 ? tan : black, i === 6 ? 4 : 2.4)
      }
      if (blink || i === 11 || (i === 7 && !side)) {
        line('M29 44 Q35 34 41 44', black, 3.2)
      } else {
        if (i === 4 || i === 7) line('M29 34 L34 40 M26 40 L34 43', black, 2.1)
        oval(x, y, i === 4 ? 5.6 : 4.9, i === 4 ? 9.5 : 8, black)
        oval(x + (side ? 1.4 : -1.4), y - 3, 1.6, 2.25, white)
        if (i === 4) dot(x + 1, y + 4, 1, white)
      }
      ctx.restore()
    }
    if (i === 7) star(74, 58, 6, rose)
    if (i === 6) {
      line('M44 76 Q50 80 56 76', black, 2.7)
      pair(() => path('M50 61 C38 50 38 71 29 63 Q31 82 50 67Z', '#884025', black, 1.4))
    } else if (i === 5 || i === 8 || i === 3) {
      line('M39 65 Q53 76 63 61 M61 60 L65 63', black, 3)
    } else if ([1, 4, 9, 11].includes(i)) {
      path('M35 62 Q50 68 65 62 Q63 82 50 82 Q38 82 35 62Z', black, black, 2)
      path('M43 78 Q50 70 57 78 Q50 83 43 78', '#f65f59')
      if (i === 9) rect(45, 65, 9, 8, white, 1)
      else path('M37 64 Q50 69 63 64 L60 69 Q50 74 40 69Z', white)
    } else {
      line('M37 62 Q50 82 63 62', i === 10 ? red : black, 3.2)
    }
  }
  for (let i = 0; i < 12; i++) {
    tile(100 + i, skin, () => portrait(i, false))
    tile(112 + i, skin, () => portrait(i, true))
  }
  return canvas
}
