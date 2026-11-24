import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import * as THREE from 'three'
import { useConfigurator } from '../../store/configurator'
import { inkOn } from '../../lib/color'
import { drawBellTop, drawChip, drawHoloLabel } from './textures/draw'
import { staticCanvasTexture, useCanvasTexture } from './textures/useCanvasTexture'

/** Smart "call a waiter" puck with pulsing rings. */
export function WaiterPuck() {
  const brand = useConfigurator((s) => s.brandColor)
  const top = useCanvasTexture(256, 256, (ctx, w, h) => drawBellTop(ctx, w, h, brand), [brand])
  const rings = useRef<THREE.Mesh[]>([])

  const body = useMemo(() => {
    const pts = [
      [0, 0],
      [0.036, 0],
      [0.039, 0.003],
      [0.04, 0.013],
      [0.038, 0.0175],
      [0.034, 0.019],
      [0, 0.019],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, 64)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    rings.current.forEach((m, i) => {
      if (!m) return
      const p = (t * 0.55 + i * 0.5) % 1
      m.scale.setScalar(1 + p * 1.1)
      ;(m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.55
    })
  })

  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f4f2ee" roughness={0.35} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, 0.0192, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.033, 48]} />
        <meshStandardMaterial map={top} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.0392, 0.0012, 8, 64]} />
        <meshBasicMaterial color={brand} toneMapped={false} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) rings.current[i] = m
          }}
          position={[0, 0.0012, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.042, 0.0445, 64]} />
          <meshBasicMaterial color={brand} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

const BARS = [0.34, 0.52, 0.44, 0.68, 0.6, 0.82, 1]

/** Holographic revenue chart projected above the table (analytics add-on). */
export function Hologram() {
  const brand = useConfigurator((s) => s.brandColor)
  const label = useCanvasTexture(512, 144, (ctx, w, h) => drawHoloLabel(ctx, w, h, brand), [brand])
  const fade = useMemo(
    () =>
      staticCanvasTexture(
        'fade',
        4,
        128,
        (ctx, w, h) => {
          const g = ctx.createLinearGradient(0, 0, 0, h)
          g.addColorStop(0, '#000')
          g.addColorStop(1, '#fff')
          ctx.fillStyle = g
          ctx.fillRect(0, 0, w, h)
        },
        { srgb: false },
      ),
    [],
  )
  const bars = useRef<THREE.Mesh[]>([])
  const scan = useRef<THREE.Mesh>(null)

  const W = 0.21
  const H = 0.135
  const barW = 0.018
  const maxBar = 0.06

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    bars.current.forEach((m, i) => {
      if (!m) return
      const h = BARS[i] * maxBar * (0.9 + 0.1 * Math.sin(t * 1.6 + i * 0.9))
      m.scale.y = h
      m.position.y = -H / 2 + 0.014 + h / 2
    })
    if (scan.current) scan.current.position.y = -H / 2 + ((t * 0.35) % 1) * H
  })

  return (
    <group>
      {/* projector puck */}
      <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.036, 0.04, 0.012, 48]} />
        <meshPhysicalMaterial color="#1b1b1e" metalness={0.6} roughness={0.3} clearcoat={0.8} />
      </mesh>
      <mesh position={[0, 0.0122, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.024, 48]} />
        <meshBasicMaterial color={brand} toneMapped={false} />
      </mesh>
      {/* light cone */}
      <mesh position={[0, 0.012 + 0.065, 0]}>
        <cylinderGeometry args={[0.11, 0.024, 0.13, 48, 1, true]} />
        <meshBasicMaterial
          color={brand}
          transparent
          opacity={0.16}
          alphaMap={fade}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <Billboard position={[0, 0.21, 0]} lockX lockZ>
        <mesh>
          <planeGeometry args={[W, H]} />
          <meshBasicMaterial color={brand} transparent opacity={0.08} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
        </mesh>
        {/* frame */}
        {(
          [
            [0, H / 2, W, 0.0012],
            [0, -H / 2, W, 0.0012],
            [W / 2, 0, 0.0012, H],
            [-W / 2, 0, 0.0012, H],
          ] as const
        ).map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0]}>
            <planeGeometry args={[w, h]} />
            <meshBasicMaterial color={brand} transparent opacity={0.7} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <mesh position={[0, H / 2 - 0.038, 0.001]}>
          <planeGeometry args={[W - 0.03, ((W - 0.03) * 144) / 512]} />
          <meshBasicMaterial map={label} transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        {BARS.map((_, i) => (
          <mesh
            key={i}
            ref={(m) => {
              if (m) bars.current[i] = m
            }}
            position={[-W / 2 + 0.03 + i * ((W - 0.06) / (BARS.length - 1)), 0, 0.002]}
          >
            <boxGeometry args={[barW, 1, 0.004]} />
            <meshBasicMaterial
              color={i === BARS.length - 1 ? '#ffffff' : brand}
              transparent
              opacity={i === BARS.length - 1 ? 0.9 : 0.6}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ))}
        <mesh ref={scan} position={[0, 0, 0.003]}>
          <planeGeometry args={[W, 0.0015]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.35} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </Billboard>
    </group>
  )
}

const LANGS = ['EN', 'FR', 'AR']
/** Offsets beside the phone (in the phone's facing frame), stacked like a menu. */
const LANG_SLOTS: [number, number, number][] = [
  [0.05, 0.058, 0.01],
  [0.057, 0.039, 0.006],
  [0.05, 0.02, 0.01],
]

/** Language chips floating beside the phone (multi-language add-on). */
export function LanguageBubbles() {
  const brand = useConfigurator((s) => s.brandColor)
  const ink = inkOn(brand)
  const tex = [
    useCanvasTexture(192, 104, (ctx, w, h) => drawChip(ctx, w, h, LANGS[0], brand, ink), [brand, ink]),
    useCanvasTexture(192, 104, (ctx, w, h) => drawChip(ctx, w, h, LANGS[1], '#ffffff', '#1b1916'), []),
    useCanvasTexture(192, 104, (ctx, w, h) => drawChip(ctx, w, h, LANGS[2], '#ffffff', '#1b1916'), []),
  ]
  const group = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.children.forEach((c, i) => {
      const [x, y, z] = LANG_SLOTS[i]
      c.position.set(x + Math.sin(t * 0.9 + i * 2) * 0.003, y + Math.sin(t * 1.3 + i * 1.7) * 0.004, z)
    })
  })

  return (
    <group ref={group}>
      {tex.map((map, i) => (
        <Billboard key={i} position={LANG_SLOTS[i]}>
          <mesh>
            <planeGeometry args={[0.022, 0.0119]} />
            <meshBasicMaterial map={map} transparent toneMapped={false} depthWrite={false} />
          </mesh>
        </Billboard>
      ))}
    </group>
  )
}

/** Cup of coffee on a saucer — purely for atmosphere. */
export function Cup() {
  const geo = useMemo(() => {
    const cup = [
      [0, 0.004],
      [0.022, 0.004],
      [0.025, 0.008],
      [0.033, 0.035],
      [0.036, 0.058],
      [0.0365, 0.061],
      [0.034, 0.061],
      [0.0335, 0.058],
      [0.0305, 0.036],
      [0.023, 0.011],
      [0, 0.011],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    const saucer = [
      [0, 0],
      [0.035, 0],
      [0.04, 0.002],
      [0.064, 0.006],
      [0.07, 0.0095],
      [0.068, 0.0105],
      [0.062, 0.0085],
      [0.04, 0.0055],
      [0, 0.004],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return { cup: new THREE.LatheGeometry(cup, 64), saucer: new THREE.LatheGeometry(saucer, 64) }
  }, [])
  const crema = useMemo(
    () =>
      staticCanvasTexture('crema', 128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2 - 8, h / 2 - 6, 4, w / 2, h / 2, w / 2)
        g.addColorStop(0, '#e9c79a')
        g.addColorStop(0.35, '#c48d55')
        g.addColorStop(1, '#5b3219')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }),
    [],
  )
  const ceramic = <meshPhysicalMaterial color="#f7f4ee" roughness={0.25} clearcoat={0.8} side={THREE.DoubleSide} />
  return (
    <group>
      <mesh geometry={geo.saucer} castShadow receiveShadow>
        {ceramic}
      </mesh>
      <group position={[0, 0.004, 0]}>
        <mesh geometry={geo.cup} castShadow receiveShadow>
          {ceramic}
        </mesh>
        <mesh position={[0, 0.054, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.0335, 48]} />
          <meshStandardMaterial map={crema} roughness={0.25} />
        </mesh>
        <mesh position={[0.038, 0.036, 0]} rotation={[0, 0, -0.15]} castShadow>
          <torusGeometry args={[0.012, 0.0035, 12, 32, Math.PI * 1.15]} />
          {ceramic}
        </mesh>
      </group>
    </group>
  )
}

/** Small succulent in a terracotta pot. */
export function Plant() {
  const pot = useMemo(() => {
    const pts = [
      [0, 0],
      [0.032, 0],
      [0.034, 0.002],
      [0.042, 0.05],
      [0.046, 0.052],
      [0.046, 0.06],
      [0.041, 0.06],
      [0.04, 0.052],
      [0, 0.052],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, 48)
  }, [])
  const leaves = useMemo(() => {
    const out: { pos: [number, number, number]; rot: [number, number, number]; s: number; c: string }[] = []
    const rings = [
      { n: 9, r: 0.03, tilt: 0.4, s: 1, c: '#6f9a72' },
      { n: 7, r: 0.018, tilt: 0.85, s: 0.85, c: '#7fae80' },
      { n: 5, r: 0.007, tilt: 1.2, s: 0.65, c: '#98c393' },
    ]
    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.n; i++) {
        const a = (i / ring.n) * Math.PI * 2 + ri * 0.4
        out.push({
          pos: [Math.cos(a) * ring.r, 0.058 + ri * 0.006, Math.sin(a) * ring.r],
          rot: [0, -a, ring.tilt],
          s: ring.s,
          c: ring.c,
        })
      }
    })
    return out
  }, [])
  return (
    <group>
      <mesh geometry={pot} castShadow receiveShadow>
        <meshStandardMaterial color="#c2703f" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.051, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.04, 32]} />
        <meshStandardMaterial color="#3b2a1e" roughness={1} />
      </mesh>
      {leaves.map((l, i) => (
        <group key={i} position={l.pos} rotation={l.rot}>
          <mesh position={[0.016 * l.s, 0, 0]} scale={[0.02 * l.s, 0.0065 * l.s, 0.011 * l.s]} castShadow>
            <sphereGeometry args={[1, 16, 12]} />
            <meshPhysicalMaterial color={l.c} roughness={0.45} clearcoat={0.4} sheen={0.5} sheenColor="#d9f0d0" />
          </mesh>
        </group>
      ))}
    </group>
  )
}
