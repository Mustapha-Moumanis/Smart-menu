import { useId } from 'react'
import type { Art, Palette } from '../../data/menu'
import { GLYPHS, MEDALLION, PALETTES, TILE, TILE_SHAPES, type Tiles } from '../art-data'

export { PALETTES }

const pts = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')

function GlyphShapes({ art }: { art: Art }) {
  return (
    <>
      {GLYPHS[art].map((s, i) =>
        'd' in s ? (
          <path key={i} d={s.d} />
        ) : (
          <circle
            key={i}
            cx={s.c[0]}
            cy={s.c[1]}
            r={s.c[2]}
            fill={s.fill ? 'currentColor' : undefined}
            stroke={s.fill ? 'none' : undefined}
          />
        ),
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Zellige pattern                                                     */
/* ------------------------------------------------------------------ */

const STAR = pts(TILE_SHAPES.star)
const HEART = pts(TILE_SHAPES.heart)
const DIAMONDS = TILE_SHAPES.diamonds.map(pts)
const CORNERS = TILE_SHAPES.corners.map(pts)

interface PatternProps {
  id: string
  tiles: Tiles
  /** Size of one tile in the parent SVG's units. */
  size: number
  x?: number
  y?: number
}

export function ZelligePattern({ id, tiles, size, x = 0, y = 0 }: PatternProps) {
  const s = size / TILE
  return (
    <pattern
      id={id}
      width={TILE}
      height={TILE}
      patternUnits="userSpaceOnUse"
      patternTransform={`translate(${x} ${y}) scale(${s})`}
    >
      <rect width={TILE} height={TILE} fill={tiles.grout} />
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
      <circle cx={cx} cy={cy} r={medallion} fill={MEDALLION.fill} stroke={MEDALLION.ring} strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r={medallion - 3} fill="none" stroke={MEDALLION.ring} strokeWidth="0.5" opacity="0.6" />
      <svg
        x={cx - icon / 2}
        y={cy - icon / 2}
        width={icon}
        height={icon}
        viewBox="0 0 24 24"
        fill="none"
        stroke={MEDALLION.ink}
        color={MEDALLION.ink}
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <GlyphShapes art={art} />
      </svg>
    </svg>
  )
}
