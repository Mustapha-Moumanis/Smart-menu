import { useMemo } from 'react'

/** Seeded random so the foliage is the same on every visit. */
function rng(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** One leaf, base at the origin, pointing along +x. */
const LEAF = 'M0 0C12 -11 34 -13 52 0C34 13 12 11 0 0Z'

interface Frond {
  x: number
  y: number
  angle: number
  length: number
  scale: number
  color: string
}

function frondPaths(f: Frond, rand: () => number) {
  const leaves: { x: number; y: number; r: number; s: number }[] = []
  const rad = (f.angle * Math.PI) / 180
  const n = Math.round(f.length / 26)
  for (let i = 1; i <= n; i++) {
    const t = i / n
    // stems droop a little towards the tip
    const bend = t * t * 22
    const x = f.x + Math.cos(rad) * f.length * t
    const y = f.y + Math.sin(rad) * f.length * t + bend
    const s = f.scale * (1 - t * 0.45) * (0.85 + rand() * 0.3)
    leaves.push({ x, y, r: f.angle - 58 + rand() * 14, s })
    leaves.push({ x, y, r: f.angle + 58 - rand() * 14, s })
  }
  leaves.push({ x: f.x + Math.cos(rad) * f.length, y: f.y + Math.sin(rad) * f.length + 22, r: f.angle + 10, s: f.scale * 0.6 })
  return leaves
}

/**
 * The garden around the table: hanging leaves at the top corners and a string
 * of warm lights. Pure decoration behind the transparent 3D canvas.
 */
export function GardenBackdrop() {
  const { back, front } = useMemo(() => {
    const rand = rng(11)
    const make = (fronds: Frond[]) =>
      fronds.map((f) => ({ color: f.color, leaves: frondPaths(f, rand) }))
    const back = make([
      { x: -20, y: 40, angle: 22, length: 300, scale: 1.25, color: '#123d2b' },
      { x: 60, y: -30, angle: 62, length: 230, scale: 1.1, color: '#14412e' },
      { x: 1020, y: 30, angle: 160, length: 280, scale: 1.2, color: '#123d2b' },
      { x: 930, y: -30, angle: 115, length: 220, scale: 1.05, color: '#14412e' },
    ])
    const front = make([
      { x: -30, y: 120, angle: 12, length: 220, scale: 1.4, color: '#0b281c' },
      { x: 10, y: -20, angle: 40, length: 260, scale: 1.3, color: '#0d2c1f' },
      { x: 1030, y: 110, angle: 170, length: 240, scale: 1.35, color: '#0b281c' },
      { x: 990, y: -20, angle: 135, length: 250, scale: 1.3, color: '#0d2c1f' },
    ])
    return { back, front }
  }, [])

  // string lights along a gentle curve
  const bulbs = useMemo(() => {
    const pts: { x: number; y: number }[] = []
    // only over the right half, so they never cross the headline
    for (let i = 0; i <= 9; i++) {
      const t = i / 9
      pts.push({ x: 560 + t * 420, y: 40 + Math.sin(t * Math.PI) * 40 + (i % 2) * 3 })
    }
    return pts
  }, [])

  return (
    <svg
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 1000 700"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="bulb-glow">
          <stop offset="0" stopColor="#ffd998" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd998" stopOpacity="0" />
        </radialGradient>
      </defs>
      {back.map((f, i) =>
        f.leaves.map((l, j) => (
          <path
            key={`b${i}-${j}`}
            d={LEAF}
            fill={f.color}
            transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s})`}
          />
        )),
      )}
      <path
        d={`M${bulbs.map((b) => `${b.x} ${b.y - 6}`).join(' L')}`}
        fill="none"
        stroke="#0a2117"
        strokeWidth="1.5"
      />
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y + 4} r="26" fill="url(#bulb-glow)" />
          <rect x={b.x - 2} y={b.y - 6} width="4" height="6" rx="1" fill="#2b2a22" />
          <circle cx={b.x} cy={b.y + 4} r="4.2" fill="#ffe6b8" />
        </g>
      ))}
      {front.map((f, i) =>
        f.leaves.map((l, j) => (
          <path
            key={`f${i}-${j}`}
            d={LEAF}
            fill={f.color}
            transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s})`}
          />
        )),
      )}
    </svg>
  )
}
