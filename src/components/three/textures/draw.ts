// 2D canvas painters for the screens and printed surfaces in the scene.
// The phone screen is drawn from the real menu data, in the same design as
// the guest menu page, so what is on the table is what guests get.
import QRCode from 'qrcode'
import { MENU, RESTAURANT, type Lang, type Tag } from '../../../data/menu'
import { PALETTES, paintDishThumb, paintTiles, starPoints } from '../../../menu/art-data'
import { formatPrice } from '../../../menu/i18n'

const DISPLAY = '"Fraunces Variable", Georgia, serif'
const SANS = '"Inter Variable", system-ui, -apple-system, sans-serif'
const font = (weight: number, size: number, family = SANS, style = '') => `${style} ${weight} ${size}px ${family}`

/** Colours of the menu page (see src/menu/menu.css). */
const C = {
  paper: '#fbf7ef',
  cream: '#f4ecdc',
  line: '#e3d6bd',
  ink: '#1d2721',
  muted: '#6c6a5c',
  zellige: '#1d5a41',
  deep: '#123b2b',
  brass: '#b08a3e',
  brassSoft: '#d9bf86',
  terracotta: '#b04e2c',
}

type Ctx = CanvasRenderingContext2D

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

/** Sets the largest font (down to `min`) at which `text` fits in `maxWidth`. */
function fitFont(ctx: Ctx, text: string, maxWidth: number, weight: number, size: number, min: number, family = SANS) {
  let s = size
  ctx.font = font(weight, s, family)
  while (s > min && ctx.measureText(text).width > maxWidth) {
    s -= 1
    ctx.font = font(weight, s, family)
  }
  return s
}

/** Break text into at most `max` lines of `width`, ending with an ellipsis if cut. */
function wrap(ctx: Ctx, text: string, width: number, max: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i]
    if (ctx.measureText(next).width <= width) {
      line = next
      continue
    }
    if (lines.length === max - 1) {
      let cut = line
      while (cut && ctx.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1)
      lines.push(`${cut.trimEnd()}…`)
      return lines
    }
    lines.push(line)
    line = words[i]
  }
  if (line) lines.push(line)
  return lines
}

function starPath(ctx: Ctx, cx: number, cy: number, r: number) {
  // rotate a quarter step so a point faces up, like the logo
  const pts = starPoints(0, 0, r)
  ctx.beginPath()
  pts.forEach(([x, y], i) => {
    const a = -Math.PI / 2
    const px = cx + x * Math.cos(a) - y * Math.sin(a)
    const py = cy + x * Math.sin(a) + y * Math.cos(a)
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  })
  ctx.closePath()
}

/** The restaurant's mark: outlined eight-point star with a dot. */
function drawStarMark(ctx: Ctx, cx: number, cy: number, r: number, color: string) {
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = r * 0.075
  ctx.lineJoin = 'round'
  starPath(ctx, cx, cy, r)
  ctx.stroke()
  ctx.globalAlpha = 0.7
  starPath(ctx, cx, cy, r * 0.68)
  ctx.stroke()
  ctx.globalAlpha = 1
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.19, 0, Math.PI * 2)
  ctx.fill()
}

/** Row of brass diamonds on deep green. */
function drawDiamondBand(ctx: Ctx, y: number, w: number, h: number) {
  ctx.fillStyle = C.deep
  ctx.fillRect(0, y, w, h)
  const step = h * 1.15
  for (let x = step / 2; x < w + step; x += step) {
    ctx.fillStyle = C.brass
    ctx.beginPath()
    ctx.moveTo(x, y + h * 0.12)
    ctx.lineTo(x + h * 0.42, y + h / 2)
    ctx.lineTo(x, y + h * 0.88)
    ctx.lineTo(x - h * 0.42, y + h / 2)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = C.deep
    ctx.beginPath()
    ctx.moveTo(x, y + h * 0.36)
    ctx.lineTo(x + h * 0.16, y + h / 2)
    ctx.lineTo(x, y + h * 0.64)
    ctx.lineTo(x - h * 0.16, y + h / 2)
    ctx.closePath()
    ctx.fill()
  }
}

const TAG_DRAW: Record<Tag, { bg: string; fg: string; d: string }> = {
  vegetarian: {
    bg: '#e3eedd',
    fg: '#2f6b3a',
    d: 'M6 18c0-7 4.5-11.5 12-12-.4 7.4-4.8 12-12 12zM6 18l6-6',
  },
  spicy: {
    bg: '#f6e0d6',
    fg: C.terracotta,
    d: 'M12 20c-3.3 0-6-2.4-6-5.6 0-3.5 3-5 3.6-8.4 1.4 1 2.4 2.6 2.6 4.2.8-.6 1.4-1.6 1.6-2.6 2 1.6 4.2 4.2 4.2 6.8 0 3.2-2.7 5.6-6 5.6z',
  },
  chef: {
    bg: '#f2e7cc',
    fg: '#8a6a26',
    d: 'M12 19.5s-7-4.3-7-9.4A3.7 3.7 0 0 1 12 8.3a3.7 3.7 0 0 1 7 1.8c0 5.1-7 9.4-7 9.4z',
  },
}

function drawTagBadge(ctx: Ctx, tag: Tag, cx: number, cy: number, r: number) {
  const t = TAG_DRAW[tag]
  ctx.fillStyle = t.bg
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.save()
  const s = (r * 1.25) / 24
  ctx.translate(cx - 12 * s, cy - 12 * s)
  ctx.scale(s, s)
  ctx.strokeStyle = t.fg
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(t.d))
  ctx.restore()
}

export interface GuestMenuOptions {
  lang: Lang
  category: string
  table: string
}

/** The guest menu page as it looks on a phone, scrolled to one section. */
export function drawGuestMenu(ctx: Ctx, w: number, h: number, o: GuestMenuOptions) {
  const { lang } = o
  const cat = MENU.find((c) => c.id === o.category) ?? MENU[0]
  const pad = 36

  ctx.fillStyle = '#050505'
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  rr(ctx, 0, 0, w, h, 84)
  ctx.clip()
  ctx.fillStyle = C.paper
  ctx.fillRect(0, 0, w, h)

  // ---- header: tiles fading into deep green
  const headH = 452
  paintTiles(ctx, 0, 0, w, headH, PALETTES.night, 76)
  const fade = ctx.createRadialGradient(w / 2, headH * 0.55, 20, w / 2, headH * 0.55, w * 0.7)
  fade.addColorStop(0, 'rgba(18,59,43,0.97)')
  fade.addColorStop(0.6, 'rgba(18,59,43,0.74)')
  fade.addColorStop(1, 'rgba(18,59,43,0.18)')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, w, headH)

  // status bar
  ctx.textBaseline = 'middle'
  ctx.fillStyle = C.paper
  ctx.font = font(600, 28)
  ctx.fillText('9:41', 72, 54)
  for (let i = 0; i < 4; i++) {
    const bh = 9 + i * 5
    rr(ctx, w - 176 + i * 12, 64 - bh, 8, bh, 2)
    ctx.fill()
  }
  ctx.strokeStyle = C.paper
  ctx.lineWidth = 2.5
  rr(ctx, w - 114, 42, 48, 23, 7)
  ctx.stroke()
  rr(ctx, w - 110, 46, 34, 15, 4)
  ctx.fill()
  ctx.fillStyle = '#000'
  rr(ctx, w / 2 - 90, 22, 180, 56, 28)
  ctx.fill()

  // table chip + language switch
  let y = 112
  ctx.font = font(600, 22)
  const tLabel = `Table ${o.table}`
  const tw = ctx.measureText(tLabel).width + 56
  ctx.fillStyle = 'rgba(251,247,239,0.1)'
  rr(ctx, pad, y, tw, 48, 24)
  ctx.fill()
  ctx.strokeStyle = 'rgba(251,247,239,0.18)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = C.brassSoft
  ctx.beginPath()
  ctx.arc(pad + 22, y + 24, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = C.paper
  ctx.fillText(tLabel, pad + 36, y + 25)

  const segW = 72
  const sx = w - pad - segW * 2 - 8
  ctx.fillStyle = 'rgba(251,247,239,0.1)'
  rr(ctx, sx, y, segW * 2 + 8, 48, 24)
  ctx.fill()
  ctx.stroke()
  ;(['en', 'fr'] as Lang[]).forEach((l, i) => {
    const x = sx + 4 + i * segW
    if (l === lang) {
      ctx.fillStyle = C.paper
      rr(ctx, x, y + 4, segW, 40, 20)
      ctx.fill()
    }
    ctx.fillStyle = l === lang ? C.deep : 'rgba(251,247,239,0.8)'
    ctx.font = font(700, 21)
    ctx.textAlign = 'center'
    ctx.fillText(l.toUpperCase(), x + segW / 2, y + 25)
    ctx.textAlign = 'left'
  })

  // name block
  ctx.textAlign = 'center'
  drawStarMark(ctx, w / 2, 222, 30, C.brassSoft)
  ctx.fillStyle = C.paper
  ctx.font = font(500, 68, DISPLAY)
  ctx.fillText(RESTAURANT.name, w / 2, 302)
  ctx.fillStyle = C.brassSoft
  ctx.font = font(700, 19)
  ctx.letterSpacing = '5px'
  ctx.fillText(RESTAURANT.tagline[lang].toUpperCase(), w / 2 + 2, 354)
  ctx.letterSpacing = '0px'
  ctx.fillStyle = 'rgba(251,247,239,0.72)'
  ctx.font = font(400, 21)
  ctx.fillText(RESTAURANT.location[lang], w / 2, 400)
  ctx.textAlign = 'left'

  drawDiamondBand(ctx, headH, w, 18)

  // ---- sticky bar: search button + section tabs
  y = headH + 18
  const barH = 92
  ctx.fillStyle = C.paper
  ctx.fillRect(0, y, w, barH)
  ctx.fillStyle = C.line
  ctx.fillRect(0, y + barH - 2, w, 2)
  ctx.fillStyle = C.cream
  ctx.beginPath()
  ctx.arc(pad + 26, y + barH / 2, 28, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = C.line
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.strokeStyle = C.ink
  ctx.lineWidth = 3.2
  ctx.beginPath()
  ctx.arc(pad + 23, y + barH / 2 - 3, 9, 0, Math.PI * 2)
  ctx.moveTo(pad + 30, y + barH / 2 + 4)
  ctx.lineTo(pad + 37, y + barH / 2 + 11)
  ctx.stroke()

  ctx.font = font(500, 23)
  const tabs = MENU.map((c) => ({ id: c.id, label: c.name[lang], w: ctx.measureText(c.name[lang]).width + 44 }))
  const tabsX = pad + 74
  let tx = tabsX
  const pos = tabs.map((t) => {
    const p = tx
    tx += t.w + 6
    return p
  })
  const ai = Math.max(0, tabs.findIndex((t) => t.id === cat.id))
  // scroll the tab row so the active tab sits near the middle, like the real page
  const shift = Math.min(
    Math.max(0, pos[ai] + tabs[ai].w / 2 - (tabsX + (w - tabsX) / 2)),
    Math.max(0, tx - w + pad / 2),
  )
  ctx.save()
  ctx.beginPath()
  ctx.rect(tabsX - 8, y, w - tabsX + 8, barH)
  ctx.clip()
  tabs.forEach((t, i) => {
    const x = pos[i] - shift
    const active = i === ai
    if (active) {
      ctx.fillStyle = C.zellige
      rr(ctx, x, y + barH / 2 - 30, t.w, 60, 30)
      ctx.fill()
    }
    ctx.fillStyle = active ? C.paper : 'rgba(29,39,33,0.7)'
    ctx.fillText(t.label, x + 22, y + barH / 2 + 1)
  })
  ctx.restore()

  // ---- section
  y += barH + 52
  ctx.fillStyle = C.brass
  starPath(ctx, pad + 10, y, 10)
  ctx.fill()
  ctx.fillStyle = C.ink
  fitFont(ctx, cat.name[lang], w - pad * 2 - 120, 600, 46, 30, DISPLAY)
  ctx.fillText(cat.name[lang], pad + 34, y + 2)
  const titleEnd = pad + 34 + ctx.measureText(cat.name[lang]).width + 22
  if (titleEnd < w - pad) {
    ctx.fillStyle = C.line
    ctx.fillRect(titleEnd, y, w - pad - titleEnd, 2)
  }
  if (cat.intro) {
    y += 50
    ctx.fillStyle = C.muted
    ctx.font = font(400, 24, DISPLAY, 'italic')
    ctx.fillText(cat.intro[lang], pad, y)
  }
  y += 34

  // ---- dishes
  const thumb = 168
  const textW = w - pad * 2 - thumb - 28
  for (const dish of cat.dishes) {
    if (y > h - 60) break
    const rowTop = y
    let ty = rowTop + 40
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = C.ink
    ctx.font = font(600, 30, DISPLAY)
    for (const line of wrap(ctx, dish.name[lang], textW, 2)) {
      ctx.fillText(line, pad, ty)
      ty += 38
    }
    if (dish.note) {
      ctx.fillStyle = C.terracotta
      ctx.font = font(600, 21)
      ctx.fillText(dish.note[lang], pad, ty - 6)
      ty += 26
    }
    ctx.fillStyle = C.muted
    ctx.font = font(400, 22)
    for (const line of wrap(ctx, dish.description[lang], textW, 2)) {
      ctx.fillText(line, pad, ty + 2)
      ty += 33
    }
    ty += 22
    ctx.fillStyle = C.deep
    ctx.font = font(600, 26)
    const price = formatPrice(dish.price, lang)
    ctx.fillText(price, pad, ty)
    let bx = pad + ctx.measureText(price).width + 30
    for (const tag of dish.tags ?? []) {
      drawTagBadge(ctx, tag, bx, ty - 9, 19)
      bx += 46
    }
    const rowH = Math.max(thumb + 44, ty - rowTop + 30)
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,0.12)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 2
    ctx.fillStyle = C.paper
    rr(ctx, w - pad - thumb, rowTop + (rowH - thumb) / 2, thumb, thumb, 30)
    ctx.fill()
    ctx.restore()
    paintDishThumb(ctx, w - pad - thumb, rowTop + (rowH - thumb) / 2, thumb, 30, dish.art ?? cat.art, cat.palette)
    y = rowTop + rowH
    ctx.fillStyle = C.line
    ctx.fillRect(pad, y, w - pad * 2, 2)
  }

  // home indicator
  ctx.fillStyle = 'rgba(29,39,33,0.85)'
  rr(ctx, w / 2 - 92, h - 26, 184, 8, 4)
  ctx.fill()
  ctx.restore()
}

/* ------------------------------------------------------------------ */
/* QR table card                                                       */
/* ------------------------------------------------------------------ */

export function drawQr(ctx: Ctx, text: string, x: number, y: number, size: number, dark: string, accent: string) {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' })
  const n = qr.modules.size
  const cell = size / n
  const inFinder = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7)
  ctx.fillStyle = dark
  ctx.beginPath()
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!qr.modules.get(r, c) || inFinder(r, c)) continue
      ctx.roundRect(x + c * cell + cell * 0.06, y + r * cell + cell * 0.06, cell * 0.88, cell * 0.88, cell * 0.32)
    }
  }
  ctx.fill()
  for (const [r, c] of [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ]) {
    const fx = x + c * cell
    const fy = y + r * cell
    ctx.fillStyle = accent
    rr(ctx, fx, fy, cell * 7, cell * 7, cell * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    rr(ctx, fx + cell, fy + cell, cell * 5, cell * 5, cell * 1.4)
    ctx.fill()
    ctx.fillStyle = dark
    rr(ctx, fx + cell * 2, fy + cell * 2, cell * 3, cell * 3, cell * 0.9)
    ctx.fill()
  }
}

/** The printed card in the table stand: bilingual, with the menu's QR code. */
export function drawQrCard(ctx: Ctx, w: number, h: number, o: { url: string; table: string }) {
  ctx.fillStyle = C.paper
  rr(ctx, 0, 0, w, h, 26)
  ctx.fill()

  // tiled top band
  ctx.save()
  rr(ctx, 0, 0, w, h, 26)
  ctx.clip()
  paintTiles(ctx, 0, 0, w, 92, PALETTES.green, 46, w / 2 - 23, -6)
  drawDiamondBand(ctx, 92, w, 14)
  ctx.restore()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = C.deep
  ctx.font = font(500, 50, DISPLAY)
  ctx.fillText(RESTAURANT.name, w / 2, 172)
  ctx.fillStyle = C.brass
  ctx.font = font(700, 15)
  ctx.letterSpacing = '4px'
  ctx.fillText(RESTAURANT.tagline.en.toUpperCase(), w / 2 + 2, 202)
  ctx.letterSpacing = '0px'

  const box = 300
  const bx = (w - box) / 2
  const by = 224
  ctx.fillStyle = '#ffffff'
  rr(ctx, bx, by, box, box, 26)
  ctx.fill()
  ctx.strokeStyle = 'rgba(176,138,62,0.55)'
  ctx.lineWidth = 2
  ctx.stroke()
  drawQr(ctx, o.url, bx + 22, by + 22, box - 44, C.deep, C.brass)

  ctx.fillStyle = C.ink
  ctx.font = font(700, 25)
  ctx.fillText('Scan for our menu', w / 2, 570)
  ctx.fillStyle = C.muted
  ctx.font = font(500, 20)
  ctx.fillText('Scannez pour notre carte', w / 2, 602)

  ctx.fillStyle = C.zellige
  rr(ctx, w / 2 - 78, 630, 156, 50, 25)
  ctx.fill()
  ctx.fillStyle = C.paper
  ctx.font = font(700, 19)
  ctx.letterSpacing = '3px'
  ctx.textBaseline = 'middle'
  ctx.fillText(`TABLE ${o.table.padStart(2, '0')}`, w / 2 + 1, 656)
  ctx.letterSpacing = '0px'

  ctx.fillStyle = C.brass
  starPath(ctx, w / 2, 724, 9)
  ctx.fill()
  ctx.textAlign = 'left'
}

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

/** Procedural wood grain (grain runs along x). Colours are [r,g,b]. */
export function drawWood(
  ctx: Ctx,
  w: number,
  h: number,
  o: { light: [number, number, number]; dark: [number, number, number]; rings: number; warp: number; seed: number },
) {
  let s = o.seed
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const P = 256
  const lattice = Float32Array.from({ length: P * P }, rand)
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = smooth(x - xi)
    const yf = smooth(y - yi)
    const at = (i: number, j: number) => lattice[(((j % P) + P) % P) * P + (((i % P) + P) % P)]
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * xf
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * xf
    return a + (b - a) * yf
  }
  const fbm = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15
  const hash = (n: number) => {
    const v = Math.sin(n * 127.1 + o.seed) * 43758.5453
    return v - Math.floor(v)
  }

  const img = ctx.createImageData(w, h)
  const d = img.data
  for (let y = 0; y < h; y++) {
    const ny = y / h
    for (let x = 0; x < w; x++) {
      const nx = x / w
      const t = ny * o.rings + (fbm(nx * 2.2, ny * 3.5) - 0.5) * o.warp * 6 + Math.sin(nx * 2.4 + ny * 1.3) * o.warp
      const ring = Math.floor(t)
      const f = t - ring
      const late = Math.pow(f, 5) * (0.45 + 0.55 * hash(ring))
      const fibre = (noise(nx * 6, ny * 420) - 0.5) * 0.16
      const drift = (fbm(nx * 1.4 + 9, ny * 1.4) - 0.5) * 0.35
      const tt = Math.min(1, Math.max(0, 0.18 + late * 0.7 + fibre + drift))
      const i = (y * w + x) * 4
      d[i] = o.light[0] + (o.dark[0] - o.light[0]) * tt
      d[i + 1] = o.light[1] + (o.dark[1] - o.light[1]) * tt
      d[i + 2] = o.light[2] + (o.dark[2] - o.light[2]) * tt
      d[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
}

/** Engraved brass tea tray, seen from above: rings, a star and a band of diamonds. */
export function drawBrassTray(ctx: Ctx, w: number, h: number) {
  const cx = w / 2
  const cy = h / 2
  const R = w / 2
  const base = ctx.createRadialGradient(cx * 0.8, cy * 0.75, 10, cx, cy, R)
  base.addColorStop(0, '#f0cf7e')
  base.addColorStop(0.55, '#d4ab55')
  base.addColorStop(1, '#a87d34')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  const engrave = 'rgba(92,58,18,0.55)'
  ctx.strokeStyle = engrave
  ctx.lineWidth = 2
  for (const r of [0.94, 0.9, 0.62, 0.58, 0.3]) {
    ctx.beginPath()
    ctx.arc(cx, cy, R * r, 0, Math.PI * 2)
    ctx.stroke()
  }
  // band of diamonds between the outer rings
  const n = 48
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const rm = R * 0.76
    const px = cx + Math.cos(a) * rm
    const py = cy + Math.sin(a) * rm
    ctx.save()
    ctx.translate(px, py)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(-R * 0.13, 0)
    ctx.lineTo(0, R * 0.045)
    ctx.lineTo(R * 0.13, 0)
    ctx.lineTo(0, -R * 0.045)
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  }
  // eight-point star in the centre, with a smaller one inside
  ctx.lineWidth = 2.4
  starPath(ctx, cx, cy, R * 0.5)
  ctx.stroke()
  starPath(ctx, cx, cy, R * 0.26)
  ctx.stroke()
  // fine radial hatching inside the star ring
  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(92,58,18,0.25)'
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.3)
    ctx.lineTo(cx + Math.cos(a) * R * 0.37, cy + Math.sin(a) * R * 0.37)
    ctx.stroke()
  }
}
