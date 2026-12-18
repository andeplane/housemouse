import { CanvasTexture, SRGBColorSpace } from 'three'

// One sheet for the entire library. Each edition has a spine and a matching
// illustrated case. The last strip is the shared texture for the cut paper.
export const size = 2048
export const paper = [8, 1930, 2032, 108] as const
export function plates(n: number) {
  const x = n % 5 * 409
  const y = Math.floor(n / 5) * 480
  return {
    spine: [x + 5, y + 8, 100, 464] as const,
    case: [x + 117, y + 8, 286, 464] as const,
  }
}

const editions = [
  ['Stjernereisen', '#214f8a', '#ffdc85'],
  ['Fjellfolk', '#ffbc44', '#71253a'],
  ['Havdypet', '#199796', '#fff1bd'],
  ['Skogens sang', '#bf3643', '#ffe39a'],
  ['Måneskinn', '#42285c', '#ffd78f'],
  ['Vinterlys', '#f5e2bd', '#296276'],
  ['Vestavind', '#29688c', '#ffdf88'],
  ['Villmark', '#215f54', '#f4c97b'],
  ['Milos drøm', '#ca6554', '#fff5d2'],
  ['Den blå timen', '#384a84', '#fff1d1'],
  ['Mot nord', '#83cfcd', '#143c51'],
  ['Høstblad', '#a73039', '#ffdb88'],
  ['Under himmelen', '#31284b', '#f4cf78'],
  ['Isbreen', '#c6dbe6', '#18476c'],
  ['Sjøreisen', '#944530', '#ffd791'],
  ['I eventyrskogen', '#557865', '#fff4c4'],
  ['Nattens atlas', '#293969', '#ffe19e'],
  ['Røde tinder', '#db6336', '#fff6de'],
  ['Fyrvokteren', '#f7d492', '#273c67'],
  ['Grantoppen', '#364d50', '#e6bf6f'],
]

type Pen = CanvasRenderingContext2D

function star(c: Pen, x: number, y: number, r: number) {
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * i / 4
    const t = i % 2 ? r * .22 : r
    c.lineTo(x + t * Math.cos(a), y + t * Math.sin(a))
  }
  c.fill()
}

// Print the same small emblem in the spine cartouche and on the large plate.
function vignette(c: Pen, theme: number, x: number, y: number, scale: number, cloth: string, ink: string) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.fillStyle = ink
  c.strokeStyle = ink
  c.lineWidth = 1.5
  const disc = (x: number, y: number, r: number) => {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  const cut = (path: string) => c.fill(new Path2D(path))
  if (theme === 0) {
    disc(-5, 0, 23)
    c.fillStyle = cloth
    disc(4, -7, 21)
    c.fillStyle = ink
    star(c, 9, -4, 13)
    star(c, 22, 10, 5)
    star(c, 0, -19, 4)
  } else if (theme === 1) {
    disc(15, -15, 8)
    cut('M-32 17L-8 -24L6 -2L13 -9L33 17Z')
    c.fillStyle = cloth
    cut('M-8 -18L-1 -5L-8 -8L-16 -4ZM13 -4L20 5L12 2L4 12Z')
  } else if (theme === 2) {
    cut('M-28 10H27L16 19H-16ZM-2 7V-28L-23 7ZM1 -20L19 7H1Z')
    c.stroke(new Path2D('M-30 23Q-24 20 -18 23T-6 23T6 23T18 23T30 23'))
    star(c, 16, -16, 6)
  } else {
    for (const [x, y, s] of [[-19, 12, .51], [19, 13, .42], [0, 0, 1]]) {
      c.save()
      c.translate(x, y)
      c.scale(s, s)
      cut('M0 -28L-12 -6H-6L-17 6H-9L-20 18H-2V25H2V18H20L9 6H17L6 -6H12Z')
      c.restore()
    }
  }
  c.restore()
}

function printEdition(c: Pen, n: number) {
  const [title, cloth, ink] = editions[n]
  const theme = n % 4
  const classic = n % 3 === 0
  const plate = plates(n)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const [x, y, w, h] of [plate.case, plate.spine]) {
    c.fillStyle = cloth
    c.fillRect(x - 5, y - 7, w + 10, h + 14)
  }

  c.save()
  c.translate(plate.case[0], plate.case[1])
  c.strokeStyle = ink
  c.fillStyle = ink
  for (const edge of classic ? [18, 22] : [18]) {
    c.lineWidth = edge === 18 ? 2 : .9
    c.strokeRect(edge, edge, 286 - 2 * edge, 464 - 2 * edge)
    for (const x of [edge, 286 - edge]) {
      for (const y of [edge, 464 - edge]) star(c, x, y, 11)
    }
  }
  c.font = 'bold 32px Georgia, serif'
  c.fillText(title, 143, 87, 220)
  c.font = 'bold 11px Georgia, serif'
  c.fillText(['F A N T A S I', 'R E I S E R', 'S J Ø L I V', 'E V E N T Y R'][theme], 143, 120)
  c.beginPath()
  c.ellipse(143, 250, 98, 98, 0, 0, Math.PI * 2)
  c.stroke()
  vignette(c, theme, 143, 250, 2.6, cloth, ink)
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12
    star(c, 143 + 106 * Math.cos(a), 250 + 106 * Math.sin(a), i % 3 ? 2 : 6)
  }
  star(c, 143, 401, 10)
  for (const x of [88, 157]) c.fillRect(x, 400, 41, 1)
  // A pressed joint just where the board meets the spine.
  c.fillStyle = '#130b254f'
  c.fillRect(7, 0, 3, 464)
  c.fillStyle = '#ffffff35'
  c.fillRect(10, 0, 1.6, 464)
  c.restore()

  c.save()
  c.translate(plate.spine[0], plate.spine[1])
  c.fillStyle = ink
  c.strokeStyle = ink
  for (const y of [35, 429]) {
    c.fillRect(0, y - 1.6, 100, 3.2)
    c.fillRect(0, y + (y === 35 ? 5 : -6), 100, 1.2)
  }
  if (classic) {
    for (const y of [132, 363]) {
      c.fillRect(0, y - 1.5, 100, 3)
      c.fillRect(0, y - 6, 100, 1)
      c.fillRect(0, y + 5, 100, 1)
    }
    c.beginPath()
    c.ellipse(50, 86, 34, 35, 0, 0, 2 * Math.PI)
    c.stroke()
  }
  vignette(c, theme, 50, 86, 1, cloth, ink)
  star(c, 50, 396, 12)
  for (const x of [30, 70]) star(c, x, 396, 4)
  c.save()
  c.translate(50, 246)
  c.rotate(Math.PI / 2)
  c.font = classic ? 'bold 36px Georgia, serif' : 'bold 32px Georgia, serif'
  c.shadowColor = '#11091980'
  c.shadowOffsetX = 1
  c.shadowOffsetY = 1.4
  c.fillText(classic ? title.toUpperCase() : title, 0, 0, classic ? 194 : 241)
  c.restore()
  const curve = c.createLinearGradient(0, 0, 100, 0)
  curve.addColorStop(0, '#09061999')
  curve.addColorStop(.24, '#ffffff22')
  curve.addColorStop(.55, '#ffffff00')
  curve.addColorStop(1, '#09061999')
  c.fillStyle = curve
  c.fillRect(0, 0, 100, 464)
  c.restore()
}

export function printLibrary() {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = size
  const c = sheet.getContext('2d', {alpha: false})!
  for (let i = 0; i < editions.length; i++) printEdition(c, i)

  // A repeatable linen weave at very close range.
  for (let x = 0; x < size; x += 3) {
    c.fillStyle = '#ffe6b014'
    c.fillRect(x, 0, 1, 1920)
  }
  for (let y = 0; y < 1920; y += 3) {
    c.fillStyle = '#3e1f1811'
    c.fillRect(0, y, size, 1)
  }
  c.fillStyle = '#ffedc9'
  c.fillRect(0, 1920, size, 128)
  for (let y = 1921; y < size; y += 2) {
    c.fillStyle = y % 11 ? '#7d462247' : '#6032199c'
    c.fillRect(0, y, size, 1)
    c.fillRect((y * 137) % size, y, 460, 1)
  }
  const texture = new CanvasTexture(sheet)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
