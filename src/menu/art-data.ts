/**
 * Drawing data shared by the menu page (SVG) and the 3D phone screen (canvas):
 * the zellige tile colours and geometry, and the line drawings of dishes.
 */
import type { Art, Palette } from '../data/menu'

/* ------------------------------------------------------------------ */
/* Dish line drawings, on a 24 × 24 grid                               */
/* ------------------------------------------------------------------ */

export type Shape = { d: string } | { c: [number, number, number]; fill?: boolean }

const dot = (cx: number, cy: number, r = 0.65): Shape => ({ c: [cx, cy, r], fill: true })

export const GLYPHS: Record<Art, Shape[]> = {
  breakfast: [
    { d: 'M4.5 11c.4-3.9 3.9-6.6 7.5-6.2 2.6.3 3.6 1.6 5.8 2.2 2.6.7 3.5 3.5 2.6 5.9-.7 1.8-.3 3.2-1.5 4.8-1.8 2.3-4.9 3.2-7.6 2.6-1.8-.4-3-1.2-4.6-1.8-2-.8-2.5-2.9-2.2-4.8z' },
    { c: [12.6, 11.6, 2.8] },
    { d: 'M11.4 10.6a1.4 1.4 0 0 1 1.2-.6' },
  ],
  soup: [
    { d: 'M3.5 12h17' },
    { d: 'M4.5 12c.4 4.2 3.6 7 7.5 7s7.1-2.8 7.5-7' },
    { d: 'M9.5 20.5h5' },
    { d: 'M9 4.5c-.9 1 .9 2 0 3.2M12 3.5c-.9 1 .9 2 0 3.2M15 4.5c-.9 1 .9 2 0 3.2' },
  ],
  salad: [
    { d: 'M3.5 12.5h17' },
    { d: 'M4.5 12.5c.4 4 3.6 6.8 7.5 6.8s7.1-2.8 7.5-6.8' },
    { d: 'M7 12.5c-.6-2.6.8-4.8 3.3-5.3.3 2.5-1 4.4-3.3 5.3z' },
    { d: 'M12 12.5c-.3-3 1.5-5.6 4.5-6.5.6 3-1 5.4-4.5 6.5z' },
    dot(16.6, 11.2, 0.9),
  ],
  pastry: [{ d: 'M3.5 17.5 12 5l8.5 12.5z' }, { d: 'M7.8 17.5 12 11.2l4.2 6.3' }, { d: 'M2.5 20h19' }],
  tagine: [
    { d: 'M3 17h18' },
    { d: 'M4.5 17c.6 1.9 3.7 3 7.5 3s6.9-1.1 7.5-3' },
    { d: 'M6.2 17c1.4-3.4 3.7-6.6 5-9.3h1.6c1.3 2.7 3.6 5.9 5 9.3' },
    { c: [12, 6.2, 1.4] },
    { d: 'M8.4 13.2h7.2' },
  ],
  couscous: [
    { d: 'M3.5 13.5h17' },
    { d: 'M4.5 13.5c.4 3.8 3.6 6.5 7.5 6.5s7.1-2.7 7.5-6.5' },
    { d: 'M6.5 13.5c.9-3.4 3-5.5 5.5-5.5s4.6 2.1 5.5 5.5' },
    dot(10, 11),
    dot(12.6, 9.9),
    dot(14.6, 11.6),
    dot(11.6, 12.4),
    { d: 'M12 8 13.4 4.8' },
  ],
  pastilla: [
    { c: [12, 12, 8.5] },
    { c: [12, 12, 6] },
    { d: 'M8.2 10.3l5.5 5.5M10.3 8.2l5.5 5.5M15.8 10.3l-5.5 5.5M13.7 8.2l-5.5 5.5' },
  ],
  pizza: [
    { d: 'M3.6 7.2c5.3-3 11.5-3 16.8 0L12 21.2z' },
    { d: 'M5.2 9.9c4.4-2.2 9.2-2.2 13.6 0' },
    dot(10, 12.2, 0.9),
    dot(14, 12.8, 0.9),
    dot(12, 16.2, 0.9),
  ],
  orange: [{ c: [12, 12, 8.5] }, { c: [12, 12, 6.3] }, { d: 'M12 5.7v12.6M6.5 8.8l11 6.4M6.5 15.2l11-6.4' }],
  crescent: [
    { d: 'M3.5 16c1.6-5.6 5-8.3 8.5-8.3s6.9 2.7 8.5 8.3c-2.5-2.7-5.3-3.9-8.5-3.9S6 13.3 3.5 16z' },
    { d: 'M8.6 10.6l.6 1.3M12 9.3v1.4M15.4 10.6l-.6 1.3' },
  ],
  teapot: [
    { d: 'M7 19.5h8' },
    { d: 'M7.8 19.5c-1.9-1.4-2.4-4.2-1.4-6.7h9.2c1 2.5.5 5.3-1.4 6.7' },
    { d: 'M7.4 12.8c.5-2 1.9-3.2 3.6-3.2s3.1 1.2 3.6 3.2' },
    { d: 'M11 9.6V8.4' },
    { c: [11, 7.6, 0.8] },
    { d: 'M16.2 15.4c2.4-.6 3.6-3.2 4.8-7' },
    { d: 'M6.5 13.6c-2.1-.4-3.2.7-3.2 2.2s1 2.3 2.9 2.4' },
  ],
  glass: [
    { d: 'M7 5h10l-1.3 13.6a1.6 1.6 0 0 1-1.6 1.4H9.9a1.6 1.6 0 0 1-1.6-1.4z' },
    { d: 'M7.6 10h8.8' },
    { d: 'M15.6 2.5 13.6 10' },
  ],
  cup: [
    { d: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z' },
    { d: 'M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16' },
    { d: 'M8.5 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3' },
    { d: 'M3.5 21h14' },
  ],
  bottle: [
    { d: 'M10 2.5h4' },
    { d: 'M10.5 2.5v3c-2 1-3 2.6-3 4.8v9.2a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5v-9.2c0-2.2-1-3.8-3-4.8v-3' },
    { d: 'M7.5 12h9M7.5 16h9' },
  ],
}

/* ------------------------------------------------------------------ */
/* Zellige tiles                                                       */
/* ------------------------------------------------------------------ */

export interface Tiles {
  grout: string
  star: string
  diamond: string
  corner: string
  heart: string
}

export const PALETTES: Record<Palette | 'night', Tiles> = {
  terracotta: { grout: '#efe3cf', star: '#b04e2c', diamond: '#1d5a41', corner: '#d4973c', heart: '#efe3cf' },
  green: { grout: '#ece2cc', star: '#1d5a41', diamond: '#c59a45', corner: '#2e7d5a', heart: '#ece2cc' },
  saffron: { grout: '#f1e7d3', star: '#cf962c', diamond: '#b04e2c', corner: '#1d5a41', heart: '#f1e7d3' },
  blue: { grout: '#ece4d4', star: '#1f4f86', diamond: '#c59a45', corner: '#2b7d8c', heart: '#ece4d4' },
  rose: { grout: '#f2e7d7', star: '#9b3a4f', diamond: '#c59a45', corner: '#cf7a5c', heart: '#f2e7d7' },
  mint: { grout: '#eae4d1', star: '#2f7d6d', diamond: '#c59a45', corner: '#1d5a41', heart: '#eae4d1' },
  // dark, low-contrast version for headers
  night: { grout: '#123b2b', star: '#1a4d38', diamond: '#8c7138', corner: '#174532', heart: '#123b2b' },
}

/** Pattern tile size in user units; the shapes below are placed on this grid. */
export const TILE = 20

/** 8-point star (two overlapping squares) as [x, y] pairs. */
export function starPoints(cx: number, cy: number, r: number): [number, number][] {
  const inner = r * 0.765
  const pts: [number, number][] = []
  for (let i = 0; i < 16; i++) {
    const rad = i % 2 === 0 ? r : inner
    const a = (i * Math.PI) / 8
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)])
  }
  return pts
}

export function diamondPoints(cx: number, cy: number, r: number): [number, number][] {
  return [
    [cx, cy - r],
    [cx + r, cy],
    [cx, cy + r],
    [cx - r, cy],
  ]
}

/** One pattern tile: a large star with a small one inside, diamonds on the edges, stars on the corners. */
export const TILE_SHAPES = {
  star: starPoints(10, 10, 7.2),
  heart: starPoints(10, 10, 2.6),
  diamonds: [
    [10, 0],
    [10, 20],
    [0, 10],
    [20, 10],
  ].map(([x, y]) => diamondPoints(x, y, 2.2)),
  corners: [
    [0, 0],
    [20, 0],
    [0, 20],
    [20, 20],
  ].map(([x, y]) => starPoints(x, y, 5)),
}

export const MEDALLION = { fill: '#fbf6ec', ring: '#b8913f', ink: '#1f2a24' }

/* ------------------------------------------------------------------ */
/* Canvas painters (used for the 3D phone screen)                      */
/* ------------------------------------------------------------------ */

type Ctx = CanvasRenderingContext2D

function poly(ctx: Ctx, pts: [number, number][], dx: number, dy: number, s: number) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(dx + x * s, dy + y * s) : ctx.moveTo(dx + x * s, dy + y * s)))
  ctx.closePath()
  ctx.fill()
}

/** Fill the current clip with the zellige pattern; `size` is one tile in pixels. */
export function paintTiles(ctx: Ctx, x: number, y: number, w: number, h: number, tiles: Tiles, size: number, ox = x, oy = y) {
  const s = size / TILE
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.fillStyle = tiles.grout
  ctx.fillRect(x, y, w, h)
  const i0 = Math.floor((x - ox) / size) - 1
  const j0 = Math.floor((y - oy) / size) - 1
  const i1 = Math.ceil((x + w - ox) / size)
  const j1 = Math.ceil((y + h - oy) / size)
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const tx = ox + i * size
      const ty = oy + j * size
      ctx.fillStyle = tiles.star
      poly(ctx, TILE_SHAPES.star, tx, ty, s)
      ctx.fillStyle = tiles.heart
      poly(ctx, TILE_SHAPES.heart, tx, ty, s)
      ctx.fillStyle = tiles.diamond
      poly(ctx, TILE_SHAPES.diamonds[0], tx, ty, s)
      poly(ctx, TILE_SHAPES.diamonds[2], tx, ty, s)
      ctx.fillStyle = tiles.corner
      poly(ctx, TILE_SHAPES.corners[0], tx, ty, s)
    }
  }
  ctx.restore()
}

/** Stroke a dish drawing centred on (cx, cy), `size` pixels wide. */
export function paintGlyph(ctx: Ctx, art: Art, cx: number, cy: number, size: number, color: string, weight = 1.35) {
  ctx.save()
  ctx.translate(cx - size / 2, cy - size / 2)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = weight
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const shape of GLYPHS[art]) {
    if ('d' in shape) {
      ctx.stroke(new Path2D(shape.d))
    } else {
      const [x, y, r] = shape.c
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      if (shape.fill) ctx.fill()
      else ctx.stroke()
    }
  }
  ctx.restore()
}

/** The dish placeholder (tiles + medallion + drawing) inside a rounded square. */
export function paintDishThumb(ctx: Ctx, x: number, y: number, size: number, radius: number, art: Art, palette: Palette) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, size, size, radius)
  ctx.clip()
  const tile = size / 4
  paintTiles(ctx, x, y, size, size, PALETTES[palette], tile, x + size / 2 - tile / 2, y + size / 2 - tile / 2)
  const glaze = ctx.createLinearGradient(x, y, x + size, y + size)
  glaze.addColorStop(0, 'rgba(255,255,255,0.22)')
  glaze.addColorStop(0.45, 'rgba(255,255,255,0)')
  glaze.addColorStop(1, 'rgba(0,0,0,0.16)')
  ctx.fillStyle = glaze
  ctx.fillRect(x, y, size, size)
  const cx = x + size / 2
  const cy = y + size / 2
  const r = size * 0.27
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = MEDALLION.fill
  ctx.fill()
  ctx.lineWidth = size * 0.012
  ctx.strokeStyle = MEDALLION.ring
  ctx.stroke()
  ctx.restore()
  paintGlyph(ctx, art, cx, cy, r * 1.05, MEDALLION.ink)
}
