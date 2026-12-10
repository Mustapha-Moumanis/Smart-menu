import { useId, type ReactNode } from 'react'
import type { Art, Palette } from '../../data/menu'

/* ------------------------------------------------------------------ */
/* Line drawings (24 × 24, stroke = currentColor)                      */
/* ------------------------------------------------------------------ */

const dot = (cx: number, cy: number, r = 0.65) => (
  <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />
)

const GLYPHS: Record<Art, ReactNode> = {
  soup: (
    <>
      <path d="M3.5 12h17" />
      <path d="M4.5 12c.4 4.2 3.6 7 7.5 7s7.1-2.8 7.5-7" />
      <path d="M9.5 20.5h5" />
      <path d="M9 4.5c-.9 1 .9 2 0 3.2M12 3.5c-.9 1 .9 2 0 3.2M15 4.5c-.9 1 .9 2 0 3.2" />
    </>
  ),
  salad: (
    <>
      <path d="M3.5 12.5h17" />
      <path d="M4.5 12.5c.4 4 3.6 6.8 7.5 6.8s7.1-2.8 7.5-6.8" />
      <path d="M7 12.5c-.6-2.6.8-4.8 3.3-5.3.3 2.5-1 4.4-3.3 5.3z" />
      <path d="M12 12.5c-.3-3 1.5-5.6 4.5-6.5.6 3-1 5.4-4.5 6.5z" />
      {dot(16.6, 11.2, 0.9)}
    </>
  ),
  pastry: (
    <>
      <path d="M3.5 17.5 12 5l8.5 12.5z" />
      <path d="M7.8 17.5 12 11.2l4.2 6.3" />
      <path d="M2.5 20h19" />
    </>
  ),
  tagine: (
    <>
      <path d="M3 17h18" />
      <path d="M4.5 17c.6 1.9 3.7 3 7.5 3s6.9-1.1 7.5-3" />
      <path d="M6.2 17c1.4-3.4 3.7-6.6 5-9.3h1.6c1.3 2.7 3.6 5.9 5 9.3" />
      <circle cx="12" cy="6.2" r="1.4" />
      <path d="M8.4 13.2h7.2" />
    </>
  ),
  couscous: (
    <>
      <path d="M3.5 13.5h17" />
      <path d="M4.5 13.5c.4 3.8 3.6 6.5 7.5 6.5s7.1-2.7 7.5-6.5" />
      <path d="M6.5 13.5c.9-3.4 3-5.5 5.5-5.5s4.6 2.1 5.5 5.5" />
      {dot(10, 11)}
      {dot(12.6, 9.9)}
      {dot(14.6, 11.6)}
      {dot(11.6, 12.4)}
      <path d="M12 8 13.4 4.8" />
    </>
  ),
  pastilla: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="6" />
      <path d="M8.2 10.3l5.5 5.5M10.3 8.2l5.5 5.5M15.8 10.3l-5.5 5.5M13.7 8.2l-5.5 5.5" />
    </>
  ),
  breakfast: (
    <>
      <path d="M4.5 11c.4-3.9 3.9-6.6 7.5-6.2 2.6.3 3.6 1.6 5.8 2.2 2.6.7 3.5 3.5 2.6 5.9-.7 1.8-.3 3.2-1.5 4.8-1.8 2.3-4.9 3.2-7.6 2.6-1.8-.4-3-1.2-4.6-1.8-2-.8-2.5-2.9-2.2-4.8z" />
      <circle cx="12.6" cy="11.6" r="2.8" />
      <path d="M11.4 10.6a1.4 1.4 0 0 1 1.2-.6" />
    </>
  ),
  pizza: (
    <>
      <path d="M3.6 7.2c5.3-3 11.5-3 16.8 0L12 21.2z" />
      <path d="M5.2 9.9c4.4-2.2 9.2-2.2 13.6 0" />
      {dot(10, 12.2, 0.9)}
      {dot(14, 12.8, 0.9)}
      {dot(12, 16.2, 0.9)}
    </>
  ),
  orange: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="6.3" />
      <path d="M12 5.7v12.6M6.5 8.8l11 6.4M6.5 15.2l11-6.4" />
    </>
  ),
  crescent: (
    <>
      <path d="M3.5 16c1.6-5.6 5-8.3 8.5-8.3s6.9 2.7 8.5 8.3c-2.5-2.7-5.3-3.9-8.5-3.9S6 13.3 3.5 16z" />
      <path d="M8.6 10.6l.6 1.3M12 9.3v1.4M15.4 10.6l-.6 1.3" />
    </>
  ),
  teapot: (
    <>
      <path d="M7 19.5h8" />
      <path d="M7.8 19.5c-1.9-1.4-2.4-4.2-1.4-6.7h9.2c1 2.5.5 5.3-1.4 6.7" />
      <path d="M7.4 12.8c.5-2 1.9-3.2 3.6-3.2s3.1 1.2 3.6 3.2" />
      <path d="M11 9.6V8.4" />
      <circle cx="11" cy="7.6" r=".8" />
      <path d="M16.2 15.4c2.4-.6 3.6-3.2 4.8-7" />
      <path d="M6.5 13.6c-2.1-.4-3.2.7-3.2 2.2s1 2.3 2.9 2.4" />
    </>
  ),
  glass: (
    <>
      <path d="M7 5h10l-1.3 13.6a1.6 1.6 0 0 1-1.6 1.4H9.9a1.6 1.6 0 0 1-1.6-1.4z" />
      <path d="M7.6 10h8.8" />
      <path d="M15.6 2.5 13.6 10" />
    </>
  ),
  cup: (
    <>
      <path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" />
      <path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8.5 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3" />
      <path d="M3.5 21h14" />
    </>
  ),
  bottle: (
    <>
      <path d="M10 2.5h4" />
      <path d="M10.5 2.5v3c-2 1-3 2.6-3 4.8v9.2a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5v-9.2c0-2.2-1-3.8-3-4.8v-3" />
      <path d="M7.5 12h9M7.5 16h9" />
    </>
  ),
}

interface GlyphProps {
  art: Art
  size?: number
  strokeWidth?: number
  className?: string
}

export function FoodGlyph({ art, size = 24, strokeWidth = 1.5, className }: GlyphProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {GLYPHS[art]}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Zellige pattern                                                     */
/* ------------------------------------------------------------------ */

interface Tiles {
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
  // dark, low-contrast version for the header
  night: { grout: '#123b2b', star: '#1a4d38', diamond: '#8c7138', corner: '#174532', heart: '#123b2b' },
}

/** 8-point star (two overlapping squares) as an SVG points string. */
function star(cx: number, cy: number, r: number): string {
  const inner = r * 0.765
  const pts: string[] = []
  for (let i = 0; i < 16; i++) {
    const rad = i % 2 === 0 ? r : inner
    const a = (i * Math.PI) / 8
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

function diamond(cx: number, cy: number, r: number): string {
  return `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`
}

const T = 20 // pattern tile size, in user units before scaling
const STAR = star(10, 10, 7.2)
const HEART = star(10, 10, 2.6)
const DIAMONDS = [
  [10, 0],
  [10, 20],
  [0, 10],
  [20, 10],
].map(([x, y]) => diamond(x, y, 2.2))
const CORNERS = [
  [0, 0],
  [20, 0],
  [0, 20],
  [20, 20],
].map(([x, y]) => star(x, y, 5))

interface PatternProps {
  id: string
  tiles: Tiles
  /** Size of one tile in the parent SVG's units. */
  size: number
  x?: number
  y?: number
}

export function ZelligePattern({ id, tiles, size, x = 0, y = 0 }: PatternProps) {
  const s = size / T
  return (
    <pattern
      id={id}
      width={T}
      height={T}
      patternUnits="userSpaceOnUse"
      patternTransform={`translate(${x} ${y}) scale(${s})`}
    >
      <rect width={T} height={T} fill={tiles.grout} />
      <polygon points={STAR} fill={tiles.star} />
      <polygon points={HEART} fill={tiles.heart} />
      {DIAMONDS.map((p) => (
        <polygon key={p} points={p} fill={tiles.diamond} />
      ))}
      {CORNERS.map((p) => (
        <polygon key={p} points={p} fill={tiles.corner} />
      ))}
    </pattern>
  )
}

export function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
}

/* ------------------------------------------------------------------ */
/* Dish placeholder                                                    */
/* ------------------------------------------------------------------ */

interface DishArtProps {
  art: Art
  palette: Palette
  /** width / height of the drawing */
  aspect?: number
  /** tile size relative to the height (100) */
  tile?: number
  /** medallion radius relative to the height (100) */
  medallion?: number
  className?: string
}

export function DishArt({
  art,
  palette,
  aspect = 1,
  tile = 25,
  medallion = 27,
  className,
}: DishArtProps) {
  const pid = useSvgId('zp')
  const gid = useSvgId('zg')
  const w = 100 * aspect
  const h = 100
  const cx = w / 2
  const cy = h / 2
  const icon = medallion * 1.05
  const tiles = PALETTES[palette]
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <ZelligePattern id={pid} tiles={tiles} size={tile} x={cx - tile / 2} y={cy - tile / 2} />
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${pid})`} />
      <rect width={w} height={h} fill={`url(#${gid})`} />
      <circle cx={cx} cy={cy} r={medallion + 2.2} fill={tiles.grout} opacity="0.55" />
      <circle cx={cx} cy={cy} r={medallion} fill="#fbf6ec" stroke="#b8913f" strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r={medallion - 3} fill="none" stroke="#b8913f" strokeWidth="0.5" opacity="0.6" />
      <svg
        x={cx - icon / 2}
        y={cy - icon / 2}
        width={icon}
        height={icon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#1f2a24"
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPHS[art]}
      </svg>
    </svg>
  )
}
