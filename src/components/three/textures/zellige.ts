// Procedural Moroccan zellige tabletop: a field of glazed green octagons with
// cream diamond inlays, a cream ring, a band of cream diamonds and a cream rim.
// Paints three maps in one pass: colour, bump (tiles raised, grout sunk) and
// roughness (glossy glaze, matte grout).

type Ctx = CanvasRenderingContext2D
type Pt = [number, number]

const GREENS = [
  { c: [12, 82, 52], w: 6 },
  { c: [9, 70, 46], w: 5 },
  { c: [18, 94, 60], w: 4 },
  { c: [7, 58, 40], w: 3 },
  { c: [26, 102, 64], w: 2 },
  { c: [44, 96, 40], w: 1.4 }, // olive-leaning glaze
  { c: [58, 108, 44], w: 0.8 },
] as const
const CREAM = [236, 224, 196]
const GROUT = [204, 192, 166]

/** Radii as a fraction of the tabletop radius. */
const RING = {
  ironOuter: 1.0,
  rimOuter: 0.991,
  rimInner: 0.976,
  bandOuter: 0.97,
  bandInner: 0.902,
  ringOuter: 0.896,
  ringInner: 0.87,
  field: 0.864,
}

const rgb = (c: readonly number[], k = 1) => `rgb(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)})`
const grey = (v: number) => `rgb(${v},${v},${v})`

function shrink(pts: Pt[], px: number): Pt[] {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
  return pts.map(([x, y]) => {
    const dx = x - cx
    const dy = y - cy
    const d = Math.hypot(dx, dy) || 1
    return [x - (dx / d) * px, y - (dy / d) * px]
  })
}

function poly(ctx: Ctx, pts: Pt[]) {
  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
  ctx.closePath()
}

function sector(ctx: Ctx, cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  ctx.beginPath()
  ctx.arc(cx, cy, r1, a0, a1)
  ctx.arc(cx, cy, r0, a1, a0, true)
  ctx.closePath()
}

export function paintZellige(size: number, seed = 11) {
  const make = () => {
    const c = document.createElement('canvas')
    c.width = c.height = size
    return c
  }
  const color = make()
  const bump = make()
  const rough = make()
  const C = color.getContext('2d')!
  const B = bump.getContext('2d')!
  const R = rough.getContext('2d')!
  const all = [C, B, R]

  let s = seed
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const pickGreen = () => {
    const total = GREENS.reduce((a, g) => a + g.w, 0)
    let r = rand() * total
    for (const g of GREENS) if ((r -= g.w) <= 0) return g.c
    return GREENS[0].c
  }

  const cx = size / 2
  const cy = size / 2
  const rad = size / 2
  const grout = Math.max(2, size * 0.0024)

  /** Paints one piece on all three maps. */
  const piece = (path: (ctx: Ctx) => void, fill: string, bumpV: number, roughV: number) => {
    path(C)
    C.fillStyle = fill
    C.fill()
    path(B)
    B.fillStyle = grey(bumpV)
    B.fill()
    path(R)
    R.fillStyle = grey(roughV)
    R.fill()
  }

  // grout everywhere, then the iron edge
  C.fillStyle = rgb(GROUT)
  C.fillRect(0, 0, size, size)
  B.fillStyle = grey(60)
  B.fillRect(0, 0, size, size)
  R.fillStyle = grey(225)
  R.fillRect(0, 0, size, size)
  for (const ctx of all) {
    ctx.beginPath()
    ctx.arc(cx, cy, rad * RING.ironOuter, 0, Math.PI * 2)
    ctx.arc(cx, cy, rad * RING.rimOuter, 0, Math.PI * 2, true)
  }
  C.fillStyle = '#2a2420'
  C.fill('evenodd')
  B.fillStyle = grey(200)
  B.fill('evenodd')
  R.fillStyle = grey(110)
  R.fill('evenodd')

  // cream rim and cream ring, laid as short curved pieces
  const ringOf = (r0: number, r1: number, n: number) => {
    const gapA = grout / (rad * r1)
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 + gapA / 2
      const a1 = ((i + 1) / n) * Math.PI * 2 - gapA / 2
      const k = 0.96 + rand() * 0.07
      piece((ctx) => sector(ctx, cx, cy, rad * r0 + grout / 2, rad * r1 - grout / 2, a0, a1), rgb(CREAM, k), 240, 70)
    }
  }
  ringOf(RING.rimInner, RING.rimOuter, 150)
  ringOf(RING.ringInner, RING.ringOuter, 110)

  // diamond band: cream diamonds with green triangles between them, set in green
  for (const ctx of all) {
    ctx.beginPath()
    ctx.arc(cx, cy, rad * RING.bandOuter, 0, Math.PI * 2)
    ctx.arc(cx, cy, rad * RING.bandInner, 0, Math.PI * 2, true)
  }
  C.fillStyle = rgb(GREENS[3].c)
  C.fill('evenodd')
  const N = 96
  const polar = (a: number, r: number): Pt => [cx + Math.cos(a) * r * rad, cy + Math.sin(a) * r * rad]
  const rIn = RING.bandInner
  const rOut = RING.bandOuter
  const rMid = (rIn + rOut) / 2
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    const d = Math.PI / N
    const diamond = shrink([polar(a, rOut), polar(a + d, rMid), polar(a, rIn), polar(a - d, rMid)], grout * 0.9)
    piece((ctx) => poly(ctx, diamond), rgb(CREAM, 0.96 + rand() * 0.07), 245, 70)
    const g = pickGreen()
    const outer = shrink([polar(a, rOut), polar(a + 2 * d, rOut), polar(a + d, rMid)], grout * 0.5)
    const inner = shrink([polar(a, rIn), polar(a + 2 * d, rIn), polar(a + d, rMid)], grout * 0.5)
    piece((ctx) => poly(ctx, outer), rgb(g, 0.95 + rand() * 0.1), 245, 55)
    piece((ctx) => poly(ctx, inner), rgb(pickGreen(), 0.95 + rand() * 0.1), 245, 55)
  }

  // field of octagons + diamonds, clipped to the inner circle
  for (const ctx of all) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, rad * RING.field, 0, Math.PI * 2)
    ctx.clip()
  }
  const p = (rad * 2 * RING.field) / 22 // ~22 tiles across, like a real 90 cm table
  const w = p - grout
  const cut = w * 0.293 // regular octagon corner
  const span = Math.ceil((rad * RING.field) / p) + 1
  for (let j = -span; j <= span; j++) {
    for (let i = -span; i <= span; i++) {
      const x = cx + i * p
      const y = cy + j * p
      if (Math.hypot(x - cx, y - cy) - w > rad * RING.field) continue
      const h = w / 2
      const oct: Pt[] = [
        [x - h + cut, y - h],
        [x + h - cut, y - h],
        [x + h, y - h + cut],
        [x + h, y + h - cut],
        [x + h - cut, y + h],
        [x - h + cut, y + h],
        [x - h, y + h - cut],
        [x - h, y - h + cut],
      ]
      const g = pickGreen()
      const k = 0.84 + rand() * 0.2
      // colour: base + glaze sheen + darker pooled edge + brush marks
      poly(C, oct)
      C.fillStyle = rgb(g, k)
      C.fill()
      C.save()
      poly(C, oct)
      C.clip()
      const hx = x + (rand() - 0.5) * w * 0.5
      const hy = y + (rand() - 0.5) * w * 0.5
      const sheen = C.createRadialGradient(hx, hy, 0, hx, hy, w * 0.75)
      sheen.addColorStop(0, `rgba(255,255,255,${0.08 + rand() * 0.1})`)
      sheen.addColorStop(1, 'rgba(255,255,255,0)')
      C.fillStyle = sheen
      C.fillRect(x - h, y - h, w, w)
      C.strokeStyle = rgb(g, 0.55)
      C.globalAlpha = 0.45
      C.lineWidth = Math.max(1.5, w * 0.06)
      poly(C, oct)
      C.stroke()
      C.globalAlpha = 1
      for (let m = 0; m < 3; m++) {
        C.strokeStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + rand() * 0.05})`
        C.lineWidth = Math.max(1, w * 0.04)
        C.beginPath()
        const sx = x + (rand() - 0.5) * w * 0.7
        const sy = y + (rand() - 0.5) * w * 0.7
        C.moveTo(sx, sy)
        C.quadraticCurveTo(sx + (rand() - 0.5) * w * 0.6, sy + (rand() - 0.5) * w * 0.6, sx + (rand() - 0.5) * w * 0.8, sy + (rand() - 0.5) * w * 0.8)
        C.stroke()
      }
      C.restore()
      // bump: raised tile with a slightly softer edge; roughness: glossy glaze
      poly(B, oct)
      B.fillStyle = grey(255)
      B.fill()
      B.strokeStyle = grey(200)
      B.lineWidth = Math.max(1, w * 0.05)
      B.stroke()
      poly(R, oct)
      R.fillStyle = grey(66 + Math.round(rand() * 30))
      R.fill()

      // cream diamond at the corner between four octagons
      const dx = x + p / 2
      const dy = y + p / 2
      const d = cut * 0.82
      const dia: Pt[] = [
        [dx, dy - d],
        [dx + d, dy],
        [dx, dy + d],
        [dx - d, dy],
      ]
      piece((ctx) => poly(ctx, dia), rgb(CREAM, 0.95 + rand() * 0.08), 245, 75)
    }
  }
  for (const ctx of all) ctx.restore()

  return { color, bump, rough }
}
