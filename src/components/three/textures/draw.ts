// 2D canvas painters for every "screen" and printed surface in the scene.
// They are plain functions so they stay easy to tweak without touching 3D code.
import QRCode from 'qrcode'
import type { MenuTheme } from '../../../data/catalog'
import { alpha, inkOn, shade } from '../../../lib/color'

const DISPLAY = '"Fraunces Variable", Georgia, serif'
const SANS = '"Inter Variable", system-ui, -apple-system, sans-serif'
const font = (weight: number, size: number, family = SANS) => `${weight} ${size}px ${family}`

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

function ellipsize(ctx: Ctx, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text
  let t = text
  while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1)
  return t.trimEnd() + '…'
}

function circle(ctx: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
}

export interface ScreenPalette {
  bg: string
  surface: string
  text: string
  muted: string
  line: string
  plate: string
}

export const SCREEN: Record<MenuTheme, ScreenPalette> = {
  light: { bg: '#fbfaf7', surface: '#ffffff', text: '#1b1916', muted: '#8a847a', line: '#ece7df', plate: '#ffffff' },
  dark: { bg: '#121110', surface: '#1e1c1a', text: '#f4efe6', muted: '#8f887d', line: '#2c2926', plate: '#2a2724' },
  kraft: { bg: '#e9dcc3', surface: '#f4ead8', text: '#2b2218', muted: '#7a6a55', line: '#d6c6a8', plate: '#fbf6ec' },
}

// ---------------------------------------------------------------- icons

export function drawBell(ctx: Ctx, cx: number, cy: number, s: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(cx - s * 0.56, cy + s * 0.34)
  ctx.quadraticCurveTo(cx - s * 0.42, cy + s * 0.22, cx - s * 0.42, cy - s * 0.04)
  ctx.arc(cx, cy - s * 0.04, s * 0.42, Math.PI, 0)
  ctx.quadraticCurveTo(cx + s * 0.42, cy + s * 0.22, cx + s * 0.56, cy + s * 0.34)
  ctx.closePath()
  ctx.fill()
  circle(ctx, cx, cy + s * 0.48, s * 0.12, color)
  circle(ctx, cx, cy - s * 0.52, s * 0.08, color)
}

function drawCardIcon(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.strokeStyle = color
  ctx.lineWidth = s * 0.1
  rr(ctx, x, y, s * 1.4, s, s * 0.16)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.fillRect(x, y + s * 0.25, s * 1.4, s * 0.16)
}

function drawContactless(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  ctx.lineWidth = s * 0.11
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.arc(x - s * 0.3, y, s * (0.3 + i * 0.25), -Math.PI / 3.6, Math.PI / 3.6)
    ctx.stroke()
  }
}

// ---------------------------------------------------------------- dishes

export type DishKind = 'burrata' | 'tagine' | 'octopus' | 'lamb' | 'tiramisu'

function drawDish(ctx: Ctx, cx: number, cy: number, r: number, kind: DishKind, plate: string) {
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.22)'
  ctx.shadowBlur = r * 0.25
  ctx.shadowOffsetY = r * 0.08
  circle(ctx, cx, cy, r, plate)
  ctx.restore()
  ctx.strokeStyle = 'rgba(0,0,0,0.06)'
  ctx.lineWidth = Math.max(1, r * 0.03)
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2)
  ctx.stroke()

  const dot = (dx: number, dy: number, rr: number, c: string) => circle(ctx, cx + dx * r, cy + dy * r, rr * r, c)
  switch (kind) {
    case 'burrata': {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3
        dot(Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.2, i % 2 ? '#e2452f' : '#f07a2a')
        dot(Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.09, '#f9c25a')
      }
      dot(0, 0, 0.3, '#fbf8f0')
      dot(-0.08, -0.09, 0.1, '#ffffff')
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        dot(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0.07, '#3e8f3e')
      }
      break
    }
    case 'tagine': {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.66)
      g.addColorStop(0, '#f4b740')
      g.addColorStop(1, '#d9781f')
      circle(ctx, cx, cy, r * 0.66, g)
      dot(-0.22, -0.1, 0.17, '#a5592a')
      dot(0.18, 0.2, 0.16, '#9b4f23')
      dot(0.2, -0.24, 0.12, '#b8652f')
      dot(-0.05, 0.3, 0.08, '#6c8f2f')
      dot(0.36, 0.02, 0.08, '#6c8f2f')
      dot(-0.36, 0.2, 0.08, '#6c8f2f')
      dot(-0.02, -0.38, 0.14, '#f7e36b')
      dot(-0.02, -0.38, 0.1, '#fbf0a0')
      break
    }
    case 'octopus': {
      dot(-0.25, 0.22, 0.17, '#e8c98a')
      dot(0.28, 0.25, 0.15, '#e2bf7c')
      dot(0.05, 0.42, 0.13, '#ecd197')
      ctx.strokeStyle = '#b2406a'
      ctx.lineCap = 'round'
      ctx.lineWidth = r * 0.17
      ctx.beginPath()
      ctx.arc(cx, cy - r * 0.05, r * 0.32, Math.PI * 0.9, Math.PI * 2.3)
      ctx.stroke()
      ctx.strokeStyle = '#d0688a'
      ctx.lineWidth = r * 0.06
      ctx.stroke()
      for (let i = 0; i < 7; i++) dot(-0.5 + i * 0.16, -0.48 + (i % 2) * 0.05, 0.035, '#d8442b')
      break
    }
    case 'lamb': {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.7)
      g.addColorStop(0, '#f1d488')
      g.addColorStop(1, '#d9b25c')
      circle(ctx, cx, cy, r * 0.7, g)
      dot(-0.18, -0.12, 0.2, '#7a3e1d')
      dot(0.2, 0.06, 0.21, '#6d351a')
      dot(-0.04, 0.28, 0.17, '#83461f')
      dot(0.32, -0.3, 0.12, '#f39a2b')
      dot(-0.4, 0.14, 0.11, '#f5a536')
      dot(0.05, -0.38, 0.1, '#ee8f24')
      dot(0.06, 0.0, 0.05, '#4a8a3a')
      dot(-0.28, -0.34, 0.05, '#4a8a3a')
      break
    }
    case 'tiramisu': {
      ctx.fillStyle = '#6b3f22'
      rr(ctx, cx - r * 0.45, cy - r * 0.38, r * 0.9, r * 0.76, r * 0.12)
      ctx.fill()
      for (let i = 0; i < 18; i++) {
        const a = i * 2.39996
        const d = 0.32 * Math.sqrt(i / 18)
        dot(Math.cos(a) * d, Math.sin(a) * d, 0.045, i % 3 ? '#8fbf4a' : '#5f8f2c')
      }
      break
    }
  }
}

// ---------------------------------------------------------------- phone menu

export interface MenuOptions {
  name: string
  brand: string
  theme: MenuTheme
  ordering: boolean
  payments: boolean
  languages: boolean
  waiter: boolean
}

const MENU_ITEMS: { name: string; desc: string; price: number; kind: DishKind }[] = [
  { name: 'Burrata & tomato', desc: 'Basil oil, sourdough crumb', price: 12, kind: 'burrata' },
  { name: 'Chicken tagine', desc: 'Preserved lemon, green olives', price: 18, kind: 'tagine' },
  { name: 'Charred octopus', desc: 'Smoked paprika, crushed potato', price: 22, kind: 'octopus' },
]

export function drawPhoneMenu(ctx: Ctx, w: number, h: number, o: MenuOptions) {
  const p = SCREEN[o.theme]
  const ink = inkOn(o.brand)
  const pad = 48
  ctx.fillStyle = '#050505'
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  rr(ctx, 0, 0, w, h, 84)
  ctx.clip()
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, w, h)

  // soft brand glow behind the header
  const glow = ctx.createRadialGradient(w * 0.85, 120, 10, w * 0.85, 120, w * 0.9)
  glow.addColorStop(0, alpha(o.brand, o.theme === 'dark' ? 0.28 : 0.16))
  glow.addColorStop(1, alpha(o.brand, 0))
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, 520)

  // status bar
  ctx.textBaseline = 'middle'
  ctx.fillStyle = p.text
  ctx.font = font(600, 30)
  ctx.fillText('9:41', 76, 56)
  for (let i = 0; i < 4; i++) {
    const bh = 9 + i * 5
    rr(ctx, w - 178 + i * 12, 66 - bh, 8, bh, 2)
    ctx.fill()
  }
  ctx.strokeStyle = p.text
  ctx.lineWidth = 2.5
  rr(ctx, w - 116, 44, 50, 24, 7)
  ctx.stroke()
  rr(ctx, w - 112, 48, 36, 16, 4)
  ctx.fill()
  rr(ctx, w - 63, 51, 4, 10, 2)
  ctx.fill()

  // dynamic island
  ctx.fillStyle = '#000'
  rr(ctx, w / 2 - 92, 24, 184, 58, 29)
  ctx.fill()

  // table chip + language switcher
  let y = 120
  ctx.font = font(600, 22)
  const tLabel = 'Table 7'
  const tw = ctx.measureText(tLabel).width + 64
  ctx.fillStyle = p.surface
  rr(ctx, pad, y, tw, 46, 23)
  ctx.fill()
  ctx.strokeStyle = p.line
  ctx.lineWidth = 2
  ctx.stroke()
  circle(ctx, pad + 24, y + 23, 7, o.brand)
  ctx.fillStyle = p.text
  ctx.fillText(tLabel, pad + 40, y + 24)

  if (o.languages) {
    const langs = ['EN', 'FR', 'AR']
    let x = w - pad
    for (let i = langs.length - 1; i >= 0; i--) {
      const cw = 64
      x -= cw
      const active = i === 0
      ctx.fillStyle = active ? o.brand : p.surface
      rr(ctx, x, y, cw, 46, 23)
      ctx.fill()
      if (!active) {
        ctx.strokeStyle = p.line
        ctx.stroke()
      }
      ctx.fillStyle = active ? ink : p.muted
      ctx.font = font(700, 20)
      ctx.textAlign = 'center'
      ctx.fillText(langs[i], x + cw / 2, y + 24)
      ctx.textAlign = 'left'
      x -= 8
    }
  }

  // restaurant name
  y = 198
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = p.text
  fitFont(ctx, o.name || 'Your restaurant', w - pad * 2, 600, 64, 34, DISPLAY)
  ctx.fillText(ellipsize(ctx, o.name || 'Your restaurant', w - pad * 2), pad, y + 54)
  ctx.fillStyle = p.muted
  ctx.font = font(400, 24)
  ctx.fillText('Mediterranean kitchen · Open until 23:00', pad, y + 96)

  // search
  y = 318
  ctx.fillStyle = p.surface
  rr(ctx, pad, y, w - pad * 2, 70, 35)
  ctx.fill()
  ctx.strokeStyle = p.line
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.strokeStyle = p.muted
  ctx.lineWidth = 3.5
  ctx.beginPath()
  ctx.arc(pad + 40, y + 33, 11, 0, Math.PI * 2)
  ctx.moveTo(pad + 48, y + 41)
  ctx.lineTo(pad + 56, y + 49)
  ctx.stroke()
  ctx.fillStyle = p.muted
  ctx.font = font(400, 24)
  ctx.textBaseline = 'middle'
  ctx.fillText('Search dishes & drinks', pad + 74, y + 36)

  // category tabs
  y = 414
  let x = pad
  ;['Popular', 'Starters', 'Mains', 'Desserts'].forEach((t, i) => {
    ctx.font = font(600, 23)
    const cw = ctx.measureText(t).width + 44
    if (x + cw > w) return
    ctx.fillStyle = i === 0 ? o.brand : p.surface
    rr(ctx, x, y, cw, 54, 27)
    ctx.fill()
    if (i !== 0) {
      ctx.strokeStyle = p.line
      ctx.lineWidth = 2
      ctx.stroke()
    }
    ctx.fillStyle = i === 0 ? ink : p.muted
    ctx.fillText(t, x + 22, y + 28)
    x += cw + 10
  })

  // hero card
  y = 500
  const hg = ctx.createLinearGradient(pad, y, w - pad, y + 230)
  hg.addColorStop(0, o.brand)
  hg.addColorStop(1, shade(o.brand, -0.28))
  ctx.fillStyle = hg
  rr(ctx, pad, y, w - pad * 2, 226, 36)
  ctx.fill()
  ctx.save()
  rr(ctx, pad, y, w - pad * 2, 226, 36)
  ctx.clip()
  circle(ctx, w - pad - 40, y + 30, 150, alpha('#ffffff', 0.08))
  drawDish(ctx, w - pad - 92, y + 118, 98, 'lamb', '#fbf8f2')
  ctx.restore()
  ctx.fillStyle = alpha(ink, 0.75)
  ctx.font = font(700, 18)
  ctx.letterSpacing = '3px'
  ctx.fillText("CHEF'S SPECIAL", pad + 32, y + 44)
  ctx.letterSpacing = '0px'
  ctx.fillStyle = ink
  ctx.font = font(600, 42, DISPLAY)
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('Lamb tagine', pad + 32, y + 112)
  ctx.font = font(400, 30, DISPLAY)
  ctx.fillText('with apricots', pad + 32, y + 150)
  ctx.fillStyle = alpha(ink === '#ffffff' ? '#000000' : '#ffffff', 0.18)
  rr(ctx, pad + 32, y + 168, 92, 40, 20)
  ctx.fill()
  ctx.fillStyle = ink
  ctx.font = font(700, 22)
  ctx.textBaseline = 'middle'
  ctx.fillText('$24', pad + 54, y + 189)

  // list
  y = 764
  ctx.fillStyle = p.text
  ctx.font = font(700, 28)
  ctx.fillText('Popular right now', pad, y)
  ctx.fillStyle = o.brand
  ctx.font = font(600, 22)
  ctx.textAlign = 'right'
  ctx.fillText('See all', w - pad, y)
  ctx.textAlign = 'left'
  y += 34
  const rowH = 132
  MENU_ITEMS.forEach((it, i) => {
    const ry = y + i * rowH
    drawDish(ctx, pad + 54, ry + 62, 52, it.kind, p.plate)
    ctx.fillStyle = p.text
    ctx.font = font(600, 27)
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(it.name, pad + 128, ry + 48)
    ctx.fillStyle = p.muted
    ctx.font = font(400, 21)
    ctx.fillText(ellipsize(ctx, it.desc, w - pad * 2 - 230), pad + 128, ry + 80)
    ctx.fillStyle = p.text
    ctx.font = font(700, 25)
    ctx.fillText(`$${it.price}`, pad + 128, ry + 114)
    ctx.textBaseline = 'middle'
    if (o.ordering) {
      if (i === 1) {
        ctx.fillStyle = o.brand
        rr(ctx, w - pad - 128, ry + 38, 128, 50, 25)
        ctx.fill()
        ctx.fillStyle = ink
        ctx.font = font(700, 26)
        ctx.textAlign = 'center'
        ctx.fillText('−', w - pad - 104, ry + 62)
        ctx.fillText('2', w - pad - 64, ry + 63)
        ctx.fillText('+', w - pad - 24, ry + 62)
        ctx.textAlign = 'left'
      } else {
        circle(ctx, w - pad - 25, ry + 63, 25, o.brand)
        ctx.fillStyle = ink
        ctx.font = font(600, 32)
        ctx.textAlign = 'center'
        ctx.fillText('+', w - pad - 25, ry + 62)
        ctx.textAlign = 'left'
      }
    }
    if (i < MENU_ITEMS.length - 1) {
      ctx.fillStyle = p.line
      ctx.fillRect(pad + 128, ry + rowH - 4, w - pad * 2 - 128, 2)
    }
  })

  // bottom action
  const by = h - 150
  ctx.textBaseline = 'middle'
  if (o.ordering || o.payments) {
    ctx.save()
    ctx.shadowColor = alpha(o.brand, 0.45)
    ctx.shadowBlur = 30
    ctx.shadowOffsetY = 10
    ctx.fillStyle = o.brand
    rr(ctx, 40, by, w - 80, 96, 48)
    ctx.fill()
    ctx.restore()
    if (o.payments) {
      drawCardIcon(ctx, 82, by + 34, 30, ink)
    } else {
      circle(ctx, 88, by + 48, 26, alpha(ink === '#ffffff' ? '#000000' : '#ffffff', 0.2))
      ctx.fillStyle = ink
      ctx.font = font(700, 24)
      ctx.textAlign = 'center'
      ctx.fillText('3', 88, by + 49)
      ctx.textAlign = 'left'
    }
    ctx.fillStyle = ink
    ctx.font = font(700, 28)
    ctx.fillText(o.payments ? 'Pay now' : 'View order', 134, by + 49)
    ctx.textAlign = 'right'
    ctx.fillText('$48.00', w - 76, by + 49)
    ctx.textAlign = 'left'
    if (o.waiter) {
      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,0.25)'
      ctx.shadowBlur = 20
      circle(ctx, w - 82, by - 66, 38, p.surface)
      ctx.restore()
      drawBell(ctx, w - 82, by - 68, 38, o.brand)
    }
  } else if (o.waiter) {
    ctx.strokeStyle = o.brand
    ctx.lineWidth = 4
    rr(ctx, 40, by, w - 80, 96, 48)
    ctx.stroke()
    ctx.font = font(700, 28)
    const label = 'Call a waiter'
    const lw = ctx.measureText(label).width
    drawBell(ctx, w / 2 - lw / 2 - 12, by + 46, 36, o.brand)
    ctx.fillStyle = o.brand
    ctx.fillText(label, w / 2 - lw / 2 + 20, by + 49)
  } else {
    ctx.fillStyle = p.muted
    ctx.font = font(500, 22)
    ctx.textAlign = 'center'
    ctx.fillText('Powered by Smart Menu', w / 2, by + 50)
    ctx.textAlign = 'left'
  }

  // home indicator
  ctx.fillStyle = alpha(p.text === '#f4efe6' ? '#ffffff' : '#000000', 0.45)
  rr(ctx, w / 2 - 96, h - 28, 192, 9, 5)
  ctx.fill()
  ctx.restore()
}

// ---------------------------------------------------------------- staff tablet

export interface TabletOptions {
  name: string
  brand: string
  payments: boolean
  waiter: boolean
  analytics: boolean
}

export function drawTabletOrders(ctx: Ctx, w: number, h: number, o: TabletOptions) {
  const ink = inkOn(o.brand)
  ctx.fillStyle = '#050505'
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  rr(ctx, 0, 0, w, h, 34)
  ctx.clip()
  ctx.fillStyle = '#0f0f11'
  ctx.fillRect(0, 0, w, h)

  // header
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  fitFont(ctx, o.name || 'Your restaurant', 420, 600, 40, 26, DISPLAY)
  const name = ellipsize(ctx, o.name || 'Your restaurant', 420)
  ctx.fillText(name, 48, 58)
  const nw = ctx.measureText(name).width
  ctx.fillStyle = '#8b8b92'
  ctx.font = font(500, 24)
  ctx.fillText('·  Live orders', 48 + nw + 16, 60)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#ffffff'
  ctx.font = font(600, 28)
  ctx.fillText('19:42', w - 48, 58)
  ctx.textAlign = 'left'
  if (o.analytics) {
    ctx.font = font(600, 22)
    const label = '▲ 18%   $2,480 today'
    const lw = ctx.measureText(label).width + 40
    ctx.fillStyle = 'rgba(74,222,128,0.14)'
    rr(ctx, w - 48 - 100 - lw, 36, lw, 46, 23)
    ctx.fill()
    ctx.fillStyle = '#4ade80'
    ctx.fillText(label, w - 48 - 100 - lw + 20, 60)
  }
  ctx.fillStyle = '#222226'
  ctx.fillRect(0, 108, w, 2)

  const tickets = [
    { table: 'Table 7', time: 'just now', status: 'New', color: o.brand, items: [[2, 'Chicken tagine'], [1, 'Burrata & tomato'], [2, 'Mint tea']] as const, note: 'No olives on one tagine', action: 'Accept order', paid: o.payments },
    { table: 'Table 3', time: '6 min ago', status: 'Preparing', color: '#f5b544', items: [[1, 'Charred octopus'], [1, 'Lamb tagine'], [3, 'Sparkling water']] as const, note: '', action: 'Mark ready', paid: o.payments },
    { table: 'Table 12', time: '14 min ago', status: 'Ready', color: '#4ade80', items: [[2, 'Pistachio tiramisu'], [2, 'Espresso']] as const, note: 'Birthday — add a candle', action: 'Served', paid: false },
  ]
  const gap = 24
  const colW = (w - 96 - gap * 2) / 3
  const ty = 136
  const th = 600
  tickets.forEach((t, i) => {
    const x = 48 + i * (colW + gap)
    ctx.fillStyle = '#18181b'
    rr(ctx, x, ty, colW, th, 26)
    ctx.fill()
    ctx.strokeStyle = i === 0 ? alpha(o.brand, 0.7) : '#26262b'
    ctx.lineWidth = i === 0 ? 3 : 2
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = font(700, 32)
    ctx.fillText(t.table, x + 28, ty + 50)
    ctx.fillStyle = '#8b8b92'
    ctx.font = font(500, 20)
    ctx.fillText(t.time, x + 28, ty + 86)

    ctx.font = font(700, 19)
    const sw = ctx.measureText(t.status).width + 32
    ctx.fillStyle = alpha(t.color, 0.16)
    rr(ctx, x + colW - 24 - sw, ty + 30, sw, 40, 20)
    ctx.fill()
    ctx.fillStyle = t.color
    ctx.fillText(t.status, x + colW - 24 - sw + 16, ty + 51)

    ctx.fillStyle = '#26262b'
    ctx.fillRect(x + 24, ty + 116, colW - 48, 2)

    t.items.forEach(([q, n], j) => {
      const iy = ty + 160 + j * 56
      ctx.fillStyle = t.color
      ctx.font = font(700, 25)
      ctx.fillText(`${q}×`, x + 28, iy)
      ctx.fillStyle = '#ececf0'
      ctx.font = font(500, 25)
      ctx.fillText(ellipsize(ctx, n, colW - 110), x + 80, iy)
    })
    if (t.note) {
      const ny = ty + 160 + t.items.length * 56 + 6
      ctx.fillStyle = alpha(t.color, 0.6)
      ctx.fillRect(x + 28, ny - 18, 4, 36)
      ctx.fillStyle = '#a1a1a8'
      ctx.font = `italic ${font(400, 21)}`
      ctx.fillText(ellipsize(ctx, t.note, colW - 80), x + 44, ny)
    }

    ctx.font = font(600, 21)
    if (t.paid) {
      circle(ctx, x + 40, ty + th - 146, 12, '#4ade80')
      ctx.strokeStyle = '#0f0f11'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.moveTo(x + 34, ty + th - 146)
      ctx.lineTo(x + 39, ty + th - 141)
      ctx.lineTo(x + 47, ty + th - 151)
      ctx.stroke()
      ctx.fillStyle = '#4ade80'
      ctx.fillText('Paid at table', x + 62, ty + th - 145)
    } else {
      ctx.fillStyle = '#7a7a82'
      ctx.fillText(t.status === 'Ready' ? 'Bill requested' : 'Pay at counter', x + 28, ty + th - 145)
    }

    const primary = i === 0
    ctx.fillStyle = primary ? o.brand : '#26262b'
    rr(ctx, x + 24, ty + th - 104, colW - 48, 76, 20)
    ctx.fill()
    ctx.fillStyle = primary ? ink : '#ffffff'
    ctx.font = font(700, 25)
    ctx.textAlign = 'center'
    ctx.fillText(t.action, x + colW / 2, ty + th - 65)
    ctx.textAlign = 'left'
  })

  // footer
  const fy = h - 96
  if (o.waiter) {
    ctx.fillStyle = o.brand
    rr(ctx, 48, fy, 560, 70, 22)
    ctx.fill()
    drawBell(ctx, 92, fy + 34, 34, ink)
    ctx.fillStyle = ink
    ctx.font = font(700, 24)
    ctx.fillText('Table 5 is calling a waiter', 132, fy + 36)
    ctx.font = font(500, 20)
    ctx.fillStyle = alpha(ink, 0.75)
    ctx.textAlign = 'right'
    ctx.fillText('now', 588, fy + 37)
    ctx.textAlign = 'left'
  }
  ctx.fillStyle = '#7a7a82'
  ctx.font = font(500, 22)
  ctx.textAlign = 'right'
  ctx.fillText('3 active orders  ·  avg. prep 12 min', w - 48, fy + 36)
  ctx.textAlign = 'left'
  ctx.restore()
}

// ---------------------------------------------------------------- QR card

export interface QrCardOptions {
  name: string
  brand: string
  theme: MenuTheme
  url: string
  ordering: boolean
}

function drawQr(ctx: Ctx, text: string, x: number, y: number, size: number, dark: string, accent: string) {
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
  for (const [r, c] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    const fx = x + c * cell
    const fy = y + r * cell
    ctx.fillStyle = accent
    rr(ctx, fx, fy, cell * 7, cell * 7, cell * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    rr(ctx, fx + cell, fy + cell, cell * 5, cell * 5, cell * 1.4)
    ctx.fill()
    ctx.fillStyle = accent
    rr(ctx, fx + cell * 2, fy + cell * 2, cell * 3, cell * 3, cell * 0.9)
    ctx.fill()
  }
}

export function drawQrCard(ctx: Ctx, w: number, h: number, o: QrCardOptions) {
  const bg = o.theme === 'dark' ? '#171614' : o.theme === 'kraft' ? '#e6d4b4' : '#ffffff'
  const text = o.theme === 'dark' ? '#f4efe6' : o.theme === 'kraft' ? '#2b2218' : '#1b1916'
  const muted = o.theme === 'dark' ? '#9b9387' : o.theme === 'kraft' ? '#7a6a55' : '#8a847a'
  const ink = inkOn(o.brand)

  ctx.fillStyle = bg
  rr(ctx, 0, 0, w, h, 26)
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  ctx.fillStyle = muted
  ctx.font = font(700, 17)
  ctx.letterSpacing = '5px'
  ctx.fillText('WELCOME TO', w / 2 + 2, 66)
  ctx.letterSpacing = '0px'
  ctx.fillStyle = text
  fitFont(ctx, o.name || 'Your restaurant', w - 70, 600, 46, 24, DISPLAY)
  ctx.fillText(ellipsize(ctx, o.name || 'Your restaurant', w - 70), w / 2, 122)
  ctx.fillStyle = o.brand
  rr(ctx, w / 2 - 26, 142, 52, 5, 3)
  ctx.fill()

  const box = 332
  const bx = (w - box) / 2
  const byy = 172
  ctx.fillStyle = '#ffffff'
  rr(ctx, bx, byy, box, box, 30)
  ctx.fill()
  if (o.theme !== 'dark') {
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  drawQr(ctx, o.url, bx + 24, byy + 24, box - 48, '#141312', o.brand)

  ctx.fillStyle = text
  ctx.font = font(700, 28)
  ctx.fillText('Scan to see the menu', w / 2, 566)
  ctx.fillStyle = muted
  ctx.font = font(500, 20)
  ctx.fillText(o.ordering ? 'Order & pay right from your table' : 'Fresh dishes, updated daily', w / 2, 600)

  ctx.fillStyle = o.brand
  rr(ctx, w / 2 - 74, 636, 148, 50, 25)
  ctx.fill()
  ctx.fillStyle = ink
  ctx.font = font(700, 20)
  ctx.letterSpacing = '3px'
  ctx.textBaseline = 'middle'
  ctx.fillText('TABLE 07', w / 2 + 1, 662)
  ctx.letterSpacing = '0px'

  ctx.fillStyle = muted
  ctx.font = font(600, 16)
  ctx.fillText('smart menu', w / 2 + 12, 734)
  ctx.fillStyle = o.brand
  for (const [dx, dy] of [[0, 0], [9, 0], [0, 9]]) {
    rr(ctx, w / 2 - 58 + dx, 725 + dy, 7, 7, 2)
    ctx.fill()
  }
  ctx.textAlign = 'left'
}

// ---------------------------------------------------------------- small props

export function drawCreditCard(ctx: Ctx, w: number, h: number, brand: string) {
  const ink = inkOn(brand)
  ctx.save()
  rr(ctx, 0, 0, w, h, 56)
  ctx.clip()
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, shade(brand, 0.12))
  g.addColorStop(1, shade(brand, -0.5))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  circle(ctx, w * 0.9, h * 0.05, h * 0.75, alpha('#ffffff', 0.08))
  circle(ctx, w * 1.02, h * 0.95, h * 0.5, alpha('#000000', 0.1))
  const sheen = ctx.createLinearGradient(0, 0, w, 0)
  sheen.addColorStop(0, 'rgba(255,255,255,0.18)')
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, w, h)

  ctx.textBaseline = 'middle'
  ctx.fillStyle = ink
  ctx.font = font(700, 40)
  ctx.fillText('Smart Pay', 72, 96)
  drawContactless(ctx, w - 96, 96, 60, ink)

  const cg = ctx.createLinearGradient(80, 220, 210, 320)
  cg.addColorStop(0, '#f6dc8f')
  cg.addColorStop(1, '#c49a3e')
  ctx.fillStyle = cg
  rr(ctx, 76, 214, 132, 100, 18)
  ctx.fill()
  ctx.strokeStyle = 'rgba(90,60,10,0.45)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(76, 264)
  ctx.lineTo(208, 264)
  ctx.moveTo(120, 214)
  ctx.lineTo(120, 314)
  ctx.moveTo(164, 214)
  ctx.lineTo(164, 314)
  ctx.stroke()

  ctx.fillStyle = ink
  ctx.font = font(600, 50)
  ctx.letterSpacing = '6px'
  ctx.fillText('4242  ••••  ••••  1987', 76, 430)
  ctx.letterSpacing = '2px'
  ctx.font = font(600, 28)
  ctx.fillStyle = alpha(ink, 0.85)
  ctx.fillText('A. GUEST', 76, 540)
  ctx.textAlign = 'right'
  ctx.fillText('09/29', w - 76, 540)
  ctx.textAlign = 'left'
  ctx.letterSpacing = '0px'
  ctx.restore()
}

export function drawBellTop(ctx: Ctx, w: number, h: number, brand: string) {
  const cx = w / 2
  const cy = h / 2
  circle(ctx, cx, cy, w / 2, '#f7f5f1')
  ctx.strokeStyle = brand
  ctx.lineWidth = w * 0.035
  ctx.beginPath()
  ctx.arc(cx, cy, w * 0.4, 0, Math.PI * 2)
  ctx.stroke()
  drawBell(ctx, cx, cy - h * 0.02, w * 0.4, brand)
}

export function drawChip(ctx: Ctx, w: number, h: number, label: string, bg: string, fg: string) {
  ctx.fillStyle = bg
  rr(ctx, 4, 4, w - 8, h - 8, (h - 8) / 2)
  ctx.fill()
  ctx.fillStyle = fg
  ctx.font = font(700, h * 0.42)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, w / 2, h / 2 + 2)
}

export function drawHoloLabel(ctx: Ctx, w: number, _h: number, brand: string) {
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = 'rgba(255,255,255,0.8)'
  ctx.font = font(600, 30)
  ctx.fillText('Revenue · this week', 8, 40)
  ctx.fillStyle = shade(brand, 0.35)
  ctx.font = font(700, 76)
  ctx.fillText('+18.4%', 4, 126)
  ctx.fillStyle = 'rgba(255,255,255,0.65)'
  ctx.font = font(600, 36)
  ctx.textAlign = 'right'
  ctx.fillText('$12,480', w - 8, 124)
  ctx.textAlign = 'left'
}

// ---------------------------------------------------------------- materials

/** Procedural wood grain (grain runs along x). Colours are [r,g,b]. */
export function drawWood(
  ctx: Ctx,
  w: number,
  h: number,
  o: { light: [number, number, number]; dark: [number, number, number]; rings: number; warp: number; seed: number },
) {
  let s = o.seed
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  // value noise on a 256 lattice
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
      // rings: gently wandering lines with uneven spacing
      const t = ny * o.rings + (fbm(nx * 2.2, ny * 3.5) - 0.5) * o.warp * 6 + Math.sin(nx * 2.4 + ny * 1.3) * o.warp
      const ring = Math.floor(t)
      const f = t - ring
      const late = Math.pow(f, 5) * (0.45 + 0.55 * hash(ring))
      // fine fibres stretched along the grain
      const fibre = (noise(nx * 6, ny * 420) - 0.5) * 0.16
      // broad colour drift so planks don't look printed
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

/** Fine horizontal streaks used as a roughness map for brushed steel. */
export function drawBrushed(ctx: Ctx, w: number, h: number) {
  ctx.fillStyle = '#7a7a7a'
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * h
    const v = 90 + Math.random() * 80
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`
    ctx.fillRect(0, y, w, Math.random() * 1.5 + 0.3)
  }
}
