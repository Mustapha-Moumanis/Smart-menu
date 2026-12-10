/**
 * Stand-in 3D model of a chicken pastilla on a Fès blue-and-white plate.
 *
 * Everything is in metres, Y up, with the origin at the bottom centre of the
 * plate, so AR viewers place it at real size on the table:
 * plate 30 cm across, pastilla 22 cm across and about 4 cm high.
 *
 * It is drawn in code until the real dish is scanned (see README, "3D dishes").
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Profile = [r: number, y: number][]

/* ------------------------------------------------------------------ */
/* Noise                                                               */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Smooth 2D value noise in [-1, 1]. */
function valueNoise(seed: number) {
  const rand = mulberry32(seed)
  const N = 256
  const table = Float32Array.from({ length: N * N }, () => rand() * 2 - 1)
  const at = (i: number, j: number) => table[(j & (N - 1)) * N + (i & (N - 1))]
  const s = (t: number) => t * t * (3 - 2 * t)
  return (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = s(x - xi)
    const yf = s(y - yi)
    const a = at(xi, yi)
    const b = at(xi + 1, yi)
    const c = at(xi, yi + 1)
    const d = at(xi + 1, yi + 1)
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf
  }
}

function fbm(noise: (x: number, y: number) => number, x: number, y: number, octaves = 4) {
  let sum = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < octaves; i++) {
    sum += noise(x * f, y * f) * amp
    f *= 2.03
    amp *= 0.5
  }
  return sum
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/* ------------------------------------------------------------------ */
/* Turned shapes                                                        */
/* ------------------------------------------------------------------ */

/** Catmull-Rom smoothing of a hand-written profile into evenly spaced points. */
function smoothProfile(points: Profile, count: number): Profile {
  const curve = new THREE.SplineCurve(points.map(([r, y]) => new THREE.Vector2(r, y)))
  const out = curve.getSpacedPoints(count).map((v): [number, number] => [Math.max(0, v.x), v.y])
  out[0][0] = 0
  return out
}

/** Distance along the profile from its first point, for each point. */
function arcLengths(p: Profile) {
  const s = [0]
  for (let i = 1; i < p.length; i++) {
    s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  }
  return s
}

/**
 * Texture radius (0 = centre, 0.5 = edge of the image) for a radius in metres,
 * measured along the profile. The texture is a disc "unrolled" from the top
 * centre, so the sides of a shape land on the outer ring of the image.
 */
function radiusToRho(profile: Profile, rho: number[]) {
  return (r: number) => {
    for (let i = 1; i < profile.length; i++) {
      const [r0] = profile[i - 1]
      const [r1] = profile[i]
      if (r1 >= r && r0 <= r) {
        const t = r1 === r0 ? 0 : (r - r0) / (r1 - r0)
        return rho[i - 1] + (rho[i] - rho[i - 1]) * t
      }
    }
    return rho[rho.length - 1]
  }
}

interface RevolveOptions {
  segments: number
  /** texture radius for each profile point */
  rho: number[]
  /** optional offset of each vertex, in metres */
  displace?: (x: number, y: number, z: number, theta: number, j: number) => [number, number, number]
}

/** Turn a profile around the Y axis; normals face outwards when the profile runs from the centre outwards. */
function revolve(profile: Profile, o: RevolveOptions) {
  const n = profile.length
  const seg = o.segments
  const pos = new Float32Array(n * seg * 3)
  const uv = new Float32Array(n * seg * 2)
  for (let j = 0; j < n; j++) {
    const [r, y] = profile[j]
    for (let i = 0; i < seg; i++) {
      const theta = (i / seg) * Math.PI * 2
      const c = Math.cos(theta)
      const s = Math.sin(theta)
      let x = r * c
      let yy = y
      let z = r * s
      if (o.displace) [x, yy, z] = o.displace(x, yy, z, theta, j)
      const k = j * seg + i
      pos.set([x, yy, z], k * 3)
      uv.set([0.5 + o.rho[j] * c, 0.5 + o.rho[j] * s], k * 2)
    }
  }
  const index: number[] = []
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < seg; i++) {
      const a = j * seg + i
      const b = j * seg + ((i + 1) % seg)
      const c = (j + 1) * seg + i
      const d = (j + 1) * seg + ((i + 1) % seg)
      index.push(a, b, c, b, d, c)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

/* ------------------------------------------------------------------ */
/* Canvas helpers                                                       */
/* ------------------------------------------------------------------ */

function canvas(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('2D canvas unavailable')
  return { c, ctx }
}

/** Tangent-space normal map from a height function sampled on a grid. */
function normalMapFrom(size: number, height: (x: number, y: number) => number, strength: number) {
  const { c, ctx } = canvas(size)
  const h = new Float32Array(size * size)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = height(x, y)
  const img = ctx.createImageData(size, size)
  const at = (x: number, y: number) => h[Math.min(size - 1, Math.max(0, y)) * size + Math.min(size - 1, Math.max(0, x))]
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength
      const len = Math.hypot(dx, dy, 1)
      const k = (y * size + x) * 4
      img.data[k] = ((-dx / len) * 0.5 + 0.5) * 255
      img.data[k + 1] = ((dy / len) * 0.5 + 0.5) * 255
      img.data[k + 2] = ((1 / len) * 0.5 + 0.5) * 255
      img.data[k + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return c
}

function texture(c: HTMLCanvasElement, opts: { color?: boolean; mime?: 'image/jpeg' | 'image/png' } = {}) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = opts.color ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = 8
  t.userData.mimeType = opts.mime ?? 'image/jpeg'
  return t
}

/* ------------------------------------------------------------------ */
/* Plate                                                                */
/* ------------------------------------------------------------------ */

const PLATE_TOP: Profile = [
  [0, 0.01],
  [0.06, 0.01],
  [0.105, 0.0101],
  [0.113, 0.0109],
  [0.121, 0.0135],
  [0.129, 0.0172],
  [0.136, 0.0203],
  [0.143, 0.0222],
  [0.148, 0.0231],
  [0.1506, 0.0225],
  [0.1516, 0.0211],
]
const PLATE_UNDER: Profile = [
  [0.1516, 0.0211],
  [0.1507, 0.0197],
  [0.145, 0.0184],
  [0.13, 0.0146],
  [0.115, 0.0097],
  [0.099, 0.0059],
  [0.0945, 0.0042],
  [0.0932, 0.0007],
  [0.0916, 0],
  [0.0856, 0],
  [0.0842, 0.0007],
  [0.0832, 0.0041],
  [0.08, 0.0049],
  [0.04, 0.0049],
  [0, 0.0049],
]

/** Rho at which the decorated top of the plate ends; the rest of the image is plain glaze. */
const PLATE_TOP_RHO = 0.485

const COBALT = ['#1c3a86', '#20408f', '#24479b', '#1a3579']

function buildPlate() {
  const top = smoothProfile(PLATE_TOP, 30)
  // Underside: keep its corners (the foot ring) crisp.
  const under = PLATE_UNDER.slice(1)
  const profile: Profile = [...top, ...under]

  const sTop = arcLengths(top)
  const topLen = sTop[sTop.length - 1]
  const rho = profile.map((_, j) => (j < top.length ? (sTop[j] / topLen) * PLATE_TOP_RHO : 0.497))
  const rhoOf = radiusToRho(top, rho.slice(0, top.length))

  const geometry = revolve(profile, { segments: 128, rho })

  const S = 2048
  const { c, ctx } = canvas(S)
  const rand = mulberry32(7)
  const px = (r: number) => rhoOf(r) * S
  const cx = S / 2

  // glaze
  ctx.fillStyle = '#f2eee5'
  ctx.fillRect(0, 0, S, S)
  for (let i = 0; i < 140; i++) {
    const a = rand() * Math.PI * 2
    const d = rand() * S * 0.5
    ctx.fillStyle = rand() > 0.5 ? 'rgba(232,225,210,0.35)' : 'rgba(250,248,242,0.4)'
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * d, cx + Math.sin(a) * d, 20 + rand() * 90, 0, Math.PI * 2)
    ctx.fill()
  }

  const blue = () => COBALT[Math.floor(rand() * COBALT.length)]
  const ring = (r: number, width: number, color = COBALT[1]) => {
    ctx.strokeStyle = color
    ctx.lineWidth = Math.max(1.5, (px(r + width / 2) - px(r - width / 2)) * 1)
    ctx.beginPath()
    ctx.arc(cx, cx, px(r), 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.filter = 'blur(0.7px)'
  // centre rosette (mostly under the pastilla)
  ring(0.04, 0.0015)
  ring(0.1, 0.0012)
  ring(0.104, 0.0009)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    ctx.fillStyle = blue()
    ctx.beginPath()
    ctx.ellipse(cx + Math.cos(a) * px(0.022), cx + Math.sin(a) * px(0.022), px(0.016), px(0.006), a, 0, Math.PI * 2)
    ctx.fill()
  }

  // well: two lines and a ring of small triangles pointing out
  ring(0.1128, 0.0011)
  ring(0.1158, 0.0008)
  const nTri = 56
  for (let i = 0; i < nTri; i++) {
    const a = (i / nTri) * Math.PI * 2 + (rand() - 0.5) * 0.01
    const r0 = px(0.1175)
    const r1 = px(0.1262)
    const w = (Math.PI * 2 * r0) / nTri / 2 - 2
    ctx.fillStyle = blue()
    ctx.save()
    ctx.translate(cx, cx)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(r0, -w * 0.75)
    ctx.lineTo(r1 + (rand() - 0.5) * 3, 0)
    ctx.lineTo(r0, w * 0.75)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
  ring(0.1288, 0.0007)

  // rim: cobalt band with white "almond eyes" and blue dots
  const b0 = px(0.1334)
  const b1 = px(0.1497)
  ctx.fillStyle = COBALT[1]
  ctx.beginPath()
  ctx.arc(cx, cx, b1, 0, Math.PI * 2)
  ctx.arc(cx, cx, b0, 0, Math.PI * 2, true)
  ctx.fill()
  const nEye = 30
  const rm = px(0.1416)
  for (let i = 0; i < nEye; i++) {
    const a = (i / nEye) * Math.PI * 2
    ctx.save()
    ctx.translate(cx + Math.cos(a) * rm, cx + Math.sin(a) * rm)
    ctx.rotate(a + Math.PI / 2)
    ctx.fillStyle = '#f4f0e7'
    ctx.beginPath()
    ctx.ellipse(0, 0, ((Math.PI * rm) / nEye) * 0.62, (b1 - b0) * 0.28, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = blue()
    ctx.beginPath()
    ctx.arc(0, 0, (b1 - b0) * 0.12, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    // small white dot between eyes
    const a2 = a + Math.PI / nEye
    ctx.fillStyle = '#f4f0e7'
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a2) * rm, cx + Math.sin(a2) * rm, (b1 - b0) * 0.09, 0, Math.PI * 2)
    ctx.fill()
  }
  ring(0.1512, 0.0012, '#2a3f78')
  ctx.filter = 'none'

  const material = new THREE.MeshStandardMaterial({
    name: 'Fes glazed plate',
    map: texture(c, { color: true }),
    roughness: 0.14,
    metalness: 0,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'Plate'
  return mesh
}

/* ------------------------------------------------------------------ */
/* Pastilla                                                             */
/* ------------------------------------------------------------------ */

const BASE = 0.0096
const PASTILLA: Profile = [
  [0, BASE + 0.0405],
  [0.03, BASE + 0.04],
  [0.06, BASE + 0.0382],
  [0.08, BASE + 0.036],
  [0.092, BASE + 0.0335],
  [0.1, BASE + 0.0302],
  [0.1058, BASE + 0.0262],
  [0.1093, BASE + 0.0218],
  [0.1108, BASE + 0.0165],
  [0.1106, BASE + 0.0105],
  [0.1088, BASE + 0.0045],
  [0.1055, BASE + 0.0009],
  [0.1018, BASE - 0.0004],
]

/** Height of the pastilla's top at a radius (for placing the almonds). */
function topHeight(profile: Profile, r: number) {
  for (let i = 1; i < profile.length; i++) {
    if (profile[i][0] >= r) {
      const [r0, y0] = profile[i - 1]
      const [r1, y1] = profile[i]
      return y0 + ((y1 - y0) * (r - r0)) / (r1 - r0 || 1)
    }
  }
  return profile[0][1]
}

function buildPastilla() {
  const profile = smoothProfile(PASTILLA, 48)
  const s = arcLengths(profile)
  const len = s[s.length - 1]
  const rho = s.map((v) => (v / len) * 0.5)
  // only the part that widens, from the centre to the widest point
  const widest = profile.reduce((best, p, i) => (p[0] > profile[best][0] ? i : best), 0)
  const rhoOf = radiusToRho(profile.slice(0, widest + 1), rho.slice(0, widest + 1))

  const bumps = valueNoise(11)
  const folds = valueNoise(23)
  const geometry = revolve(profile, {
    segments: 160,
    rho,
    displace: (x, y, z, theta, j) => {
      const r = Math.hypot(x, z)
      const side = smoothstep(0.088, 0.106, r)
      // folded pastry: the outline wobbles a little around the pie
      const ring = Math.cos(theta) * 3
      const ringY = Math.sin(theta) * 3
      const wobble = fbm(folds, ring + 10, ringY + 10, 3) * 0.0042 + folds(ring * 6, ringY * 6) * 0.0011
      const k = r > 0 ? (r + wobble * side) / r : 1
      // soft bumps on the top where the filling pushes the pastry
      const lift = fbm(bumps, x * 30, z * 30, 3) * 0.0026 * (1 - smoothstep(0.09, 0.108, r))
      // tuck the open bottom edge just under the plate surface
      const tuck = j >= profile.length - 3 ? -0.0004 : 0
      return [x * k, y + lift + tuck, z * k]
    },
  })

  const S = 2048
  const { c, ctx } = canvas(S)
  const rand = mulberry32(42)
  const cx = S / 2
  const px = (r: number) => rhoOf(r) * S
  const rhoSugar = px(0.0935)
  const rhoDust = px(0.1062)

  // golden pastry everywhere, darker towards the bottom of the sides
  const grad = ctx.createRadialGradient(cx, cx, px(0.08), cx, cx, S / 2)
  grad.addColorStop(0, '#d29a45')
  grad.addColorStop(0.45, '#c3843a')
  grad.addColorStop(0.8, '#a6642a')
  grad.addColorStop(1, '#7a4119')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, S, S)

  // flaky, crinkled warka sheets: streaks along the sides
  const flake = ['#f0cf86', '#e8bd6c', '#c8823a', '#a8632a', '#8a4c1f', '#f6dc9c']
  for (let i = 0; i < 14000; i++) {
    const rr = px(0.08) + Math.sqrt(rand()) * (S / 2 - px(0.08))
    const a = rand() * Math.PI * 2
    ctx.save()
    ctx.translate(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr)
    ctx.rotate(a + (rand() - 0.5) * 0.9)
    ctx.globalAlpha = 0.12 + rand() * 0.38
    ctx.fillStyle = flake[Math.floor(rand() * flake.length)]
    ctx.beginPath()
    ctx.ellipse(0, 0, 4 + rand() * 20, 1.2 + rand() * 4.5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  // browned patches from the oven
  for (let i = 0; i < 220; i++) {
    const rr = px(0.095) + rand() * (S / 2 - px(0.095))
    const a = rand() * Math.PI * 2
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, 'rgba(112,58,20,0.28)')
    g.addColorStop(1, 'rgba(112,58,20,0)')
    ctx.save()
    ctx.translate(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr)
    ctx.rotate(a)
    ctx.scale(10 + rand() * 30, 6 + rand() * 14)
    ctx.fillStyle = g
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  // crisp browned ridges
  ctx.globalAlpha = 1
  for (let i = 0; i < 2600; i++) {
    const rr = px(0.095) + rand() * (S / 2 - px(0.095))
    const a = rand() * Math.PI * 2
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(120,64,24,0.35)' : 'rgba(255,230,170,0.35)'
    ctx.lineWidth = 0.8 + rand() * 1.6
    ctx.beginPath()
    ctx.arc(cx, cx, rr, a, a + 0.004 + rand() * 0.02)
    ctx.stroke()
  }

  // icing sugar: irregular disc with a soft edge
  const edge = valueNoise(5)
  const sugarPath = (scale: number) => {
    ctx.beginPath()
    for (let i = 0; i <= 360; i++) {
      const a = (i / 360) * Math.PI * 2
      const r = rhoSugar * scale * (1 + fbm(edge, Math.cos(a) * 4 + 3, Math.sin(a) * 4 + 3, 3) * 0.05)
      const x = cx + Math.cos(a) * r
      const y = cx + Math.sin(a) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
  }
  ctx.filter = 'blur(6px)'
  ctx.fillStyle = '#f4efe6'
  sugarPath(1)
  ctx.fill()
  ctx.filter = 'none'
  sugarPath(0.985)
  ctx.fill()

  // dust thinning out over the shoulder
  for (let i = 0; i < 90000; i++) {
    const t = rand()
    const rr = rhoSugar * 0.97 + t * t * (rhoDust - rhoSugar * 0.97)
    const a = rand() * Math.PI * 2
    ctx.fillStyle = rand() > 0.3 ? 'rgba(250,247,240,0.75)' : 'rgba(232,224,210,0.6)'
    ctx.fillRect(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr, 1 + rand() * 1.6, 1 + rand() * 1.6)
  }
  // thinner sugar here and there: the pastry shows through a little
  const shade = valueNoise(17)
  for (let i = 0; i < 1600; i++) {
    const rr = Math.sqrt(rand()) * rhoSugar * 0.97
    const a = rand() * Math.PI * 2
    const x = cx + Math.cos(a) * rr
    const y = cx + Math.sin(a) * rr
    const v = fbm(shade, x / 160, y / 160, 3)
    if (v < 0.05) continue
    ctx.fillStyle = `rgba(206,150,74,${Math.min(0.16, v * 0.35)})`
    ctx.beginPath()
    ctx.arc(x, y, 6 + rand() * 16, 0, Math.PI * 2)
    ctx.fill()
  }
  // sugar grain
  for (let i = 0; i < 120000; i++) {
    const rr = Math.sqrt(rand()) * rhoSugar
    const a = rand() * Math.PI * 2
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,253,248,0.55)' : 'rgba(226,217,201,0.45)'
    ctx.fillRect(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr, 1 + rand(), 1 + rand())
  }

  // cinnamon lattice (diamonds), drawn as powder
  const m = px(0.05) / 0.05 // pixels per metre near the top
  const spacing = 0.031 * m
  const half = 0.0034 * m
  ctx.save()
  sugarPath(0.93)
  ctx.clip()
  const cinnamon = ['rgba(118,54,20,0.5)', 'rgba(140,70,28,0.45)', 'rgba(96,44,16,0.5)']
  for (const dir of [Math.PI / 4, -Math.PI / 4]) {
    const ux = Math.cos(dir)
    const uy = Math.sin(dir)
    for (let k = -4; k <= 4; k++) {
      const ox = cx - uy * k * spacing
      const oy = cx + ux * k * spacing
      for (let t = -rhoSugar; t <= rhoSugar; t += 0.7) {
        for (let q = 0; q < 5; q++) {
          const g = (rand() + rand() + rand() - 1.5) / 1.5 // roughly bell-shaped
          const wob = Math.sin(t * 0.013 + k) * half * 0.35
          const x = ox + ux * t - uy * (g * half + wob)
          const y = oy + uy * t + ux * (g * half + wob)
          ctx.fillStyle = cinnamon[Math.floor(rand() * 3)]
          ctx.fillRect(x, y, 1 + rand() * 1.5, 1 + rand() * 1.5)
        }
      }
    }
  }
  // cinnamon heart under the almonds
  for (let i = 0; i < 7000; i++) {
    const rr = Math.sqrt(rand()) * 0.012 * m
    const a = rand() * Math.PI * 2
    ctx.fillStyle = cinnamon[Math.floor(rand() * 3)]
    ctx.fillRect(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr, 1.5, 1.5)
  }
  ctx.restore()

  // Roughness (green channel): matte sugar and cinnamon, a little sheen on the baked pastry.
  const R = 1024
  const albedo = ctx.getImageData(0, 0, S, S).data
  const lum = (x: number, y: number) => {
    const k = ((y * 2) * S + x * 2) * 4
    return (albedo[k] * 0.2126 + albedo[k + 1] * 0.7152 + albedo[k + 2] * 0.0722) / 255
  }
  const rough = canvas(R)
  const rImg = rough.ctx.createImageData(R, R)
  const grain = valueNoise(3)
  for (let y = 0; y < R; y++) {
    for (let x = 0; x < R; x++) {
      const d = Math.hypot(x - R / 2, y - R / 2) * 2
      const sugar = 1 - smoothstep(rhoSugar * 0.95, rhoDust, d)
      const pastry = 0.5 + grain(x / 9, y / 9) * 0.1 - (lum(x, y) - 0.5) * 0.12
      const v = sugar * 0.94 + (1 - sugar) * pastry
      const k = (y * R + x) * 4
      rImg.data[k] = 255
      rImg.data[k + 1] = Math.round(Math.min(1, Math.max(0, v)) * 255)
      rImg.data[k + 2] = 0
      rImg.data[k + 3] = 255
    }
  }
  rough.ctx.putImageData(rImg, 0, 0)

  // Bumps: raised flakes on the pastry, fine grain in the sugar.
  const fine = valueNoise(9)
  const normal = normalMapFrom(
    R,
    (x, y) => {
      const d = Math.hypot(x - R / 2, y - R / 2) * 2
      const sugar = 1 - smoothstep(rhoSugar * 0.95, rhoDust, d)
      const pastry = lum(x, y) * 1.4 + fine(x / 3, y / 3) * 0.25
      const powder = fine(x / 1.5, y / 1.5) * 0.12 + fbm(bumps, x / 40, y / 40, 2) * 0.6
      return sugar * powder + (1 - sugar) * pastry
    },
    2.2,
  )

  const material = new THREE.MeshStandardMaterial({
    name: 'Pastilla',
    map: texture(c, { color: true }),
    roughnessMap: texture(rough.c),
    normalMap: texture(normal),
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 1,
    metalness: 0,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'Pastilla'
  return { mesh, profile }
}

/** Eight toasted almonds in a flower on top. */
function buildAlmonds(profile: Profile) {
  const parts: THREE.BufferGeometry[] = []
  const rand = mulberry32(99)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (rand() - 0.5) * 0.08
    const r = 0.0165 + (rand() - 0.5) * 0.001
    const g = new THREE.SphereGeometry(1, 18, 12)
    // pointed at the tip, rounder at the base
    const p = g.attributes.position
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k)
      p.setX(k, x > 0 ? x * (1 + x * 0.25) : x * 0.92)
    }
    g.scale(0.0105, 0.0038, 0.0063)
    g.rotateZ(0.04) // rest on the dome
    g.rotateY(-a)
    g.translate(Math.cos(a) * r, topHeight(profile, r) + 0.0022, Math.sin(a) * r)
    parts.push(g)
  }
  const geometry = mergeGeometries(parts)
  geometry.computeVertexNormals()
  const material = new THREE.MeshStandardMaterial({ name: 'Almond', color: '#b98142', roughness: 0.5, metalness: 0 })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'Almonds'
  return mesh
}

export function buildPastillaModel() {
  const group = new THREE.Group()
  group.name = 'Chicken pastilla'
  const { mesh, profile } = buildPastilla()
  group.add(buildPlate(), mesh, buildAlmonds(profile))
  return group
}
