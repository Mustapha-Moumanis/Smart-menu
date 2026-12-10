import { useMemo } from 'react'
import * as THREE from 'three'
import { drawBrassTray } from './textures/draw'
import { staticCanvasTexture } from './textures/useCanvasTexture'

const v2 = (pts: number[][]) => pts.map(([x, y]) => new THREE.Vector2(x, y))
const v3 = (pts: number[][]) => pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))

const TRAY_R = 0.13

/** Silver Moroccan teapot (berrad): body, lid and finial turned on a lathe. */
function Teapot() {
  const { body, spout, spoutTip, handle } = useMemo(() => {
    const body = new THREE.LatheGeometry(
      v2([
        [0, 0],
        [0.033, 0],
        [0.036, 0.004],
        [0.031, 0.01],
        [0.044, 0.02],
        [0.054, 0.038],
        [0.054, 0.058],
        [0.046, 0.075],
        [0.034, 0.086],
        [0.03, 0.093],
        [0.035, 0.097],
        [0.033, 0.103],
        [0.027, 0.113],
        [0.018, 0.122],
        [0.01, 0.129],
        [0.0055, 0.133],
        [0.0085, 0.139],
        [0.0075, 0.146],
        [0.004, 0.151],
        [0, 0.153],
      ]),
      56,
    )
    const spoutCurve = new THREE.CatmullRomCurve3(
      v3([
        [0.042, 0.03, 0],
        [0.07, 0.044, 0],
        [0.09, 0.072, 0],
        [0.103, 0.103, 0],
        [0.114, 0.123, 0],
      ]),
    )
    const spout = new THREE.TubeGeometry(spoutCurve, 40, 0.0052, 14, false)
    const spoutTip = new THREE.TorusGeometry(0.0056, 0.0014, 8, 20)
    const handleCurve = new THREE.CatmullRomCurve3(
      v3([
        [-0.04, 0.082, 0],
        [-0.072, 0.09, 0],
        [-0.09, 0.066, 0],
        [-0.08, 0.036, 0],
        [-0.05, 0.026, 0],
      ]),
    )
    const handle = new THREE.TubeGeometry(handleCurve, 40, 0.0042, 12, false)
    return { body, spout, spoutTip, handle }
  }, [])

  const silver = (
    <meshPhysicalMaterial
      color="#e8e9ee"
      metalness={1}
      roughness={0.27}
      envMapIntensity={2.2}
      clearcoat={0.5}
      clearcoatRoughness={0.12}
    />
  )
  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow>
        {silver}
      </mesh>
      <mesh geometry={spout} castShadow>
        {silver}
      </mesh>
      <mesh geometry={spoutTip} position={[0.114, 0.123, 0]} rotation={[Math.PI / 2, 0.5, 0]}>
        {silver}
      </mesh>
      <mesh geometry={handle} castShadow>
        {silver}
      </mesh>
      {/* black insulating rings on the handle */}
      {[0.3, 0.7].map((t) => (
        <mesh key={t} position={[-0.083 + t * 0.012, 0.072 - t * 0.04, 0]} rotation={[0, 0, 0.5 + t]}>
          <torusGeometry args={[0.0048, 0.0018, 8, 16]} />
          <meshStandardMaterial color="#1b1a19" roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

interface GlassProps {
  tint: string
  /** colour of the painted band */
  band: string
  mint?: boolean
}

/** Painted Moroccan tea glass, two-thirds full of mint tea with a little foam. */
function TeaGlass({ tint, band, mint }: GlassProps) {
  const { shell, tea, leaf } = useMemo(() => {
    const shell = new THREE.LatheGeometry(
      v2([
        [0, 0],
        [0.0225, 0],
        [0.024, 0.004],
        [0.0285, 0.084],
        [0.027, 0.084],
        [0.0222, 0.0085],
        [0, 0.0085],
      ]),
      40,
    )
    const tea = new THREE.CylinderGeometry(0.0255, 0.0222, 0.05, 32)
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(0.006, 0.004, 0.007, 0.014, 0, 0.022)
    s.bezierCurveTo(-0.007, 0.014, -0.006, 0.004, 0, 0)
    const leaf = new THREE.ShapeGeometry(s, 8)
    return { shell, tea, leaf }
  }, [])

  return (
    <group>
      <mesh geometry={tea} position={[0, 0.0085 + 0.025, 0]}>
        <meshPhysicalMaterial color="#66280a" roughness={0.06} clearcoat={1} sheen={0} />
      </mesh>
      <mesh position={[0, 0.0588, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.0254, 32]} />
        <meshStandardMaterial color="#b98a4e" roughness={0.85} />
      </mesh>
      <mesh geometry={shell} castShadow>
        <meshPhysicalMaterial
          color={tint}
          transmission={1}
          thickness={0.004}
          roughness={0.04}
          ior={1.5}
          clearcoat={1}
          attenuationColor={tint}
          attenuationDistance={0.2}
          specularIntensity={1}
        />
      </mesh>
      {/* painted gold band and dots near the rim */}
      <mesh position={[0, 0.071, 0]}>
        <cylinderGeometry args={[0.0278, 0.0272, 0.0065, 40, 1, true]} />
        <meshStandardMaterial color={band} metalness={0.9} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.0262, 0.058, Math.sin(a) * 0.0262]}>
            <sphereGeometry args={[0.0016, 8, 6]} />
            <meshStandardMaterial color={band} metalness={0.9} roughness={0.3} />
          </mesh>
        )
      })}
      {mint &&
        [
          [0.004, 0.2, 0.2],
          [-0.006, -0.5, 1.4],
          [0.0, 0.6, 2.6],
        ].map(([x, tilt, turn], i) => (
          <mesh key={i} geometry={leaf} position={[x, 0.056, 0]} rotation={[tilt, turn, tilt * 0.6]} castShadow>
            <meshStandardMaterial color={i === 1 ? '#4d9a46' : '#3c8236'} roughness={0.55} side={THREE.DoubleSide} />
          </mesh>
        ))}
    </group>
  )
}

/** Engraved brass tray with a teapot and three glasses of mint tea. */
export function TeaSet() {
  const brass = useMemo(() => staticCanvasTexture('brass-tray', 1024, 1024, drawBrassTray), [])
  const rim = useMemo(() => new THREE.TorusGeometry(TRAY_R, 0.0035, 12, 96), [])
  return (
    <group>
      <mesh position={[0, 0.003, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[TRAY_R, TRAY_R - 0.004, 0.006, 96]} />
        <meshPhysicalMaterial color="#d2a74e" metalness={1} roughness={0.34} clearcoat={0.3} />
      </mesh>
      <mesh position={[0, 0.0062, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[TRAY_R - 0.001, 96]} />
        <meshPhysicalMaterial map={brass} bumpMap={brass} bumpScale={0.6} metalness={0.95} roughness={0.32} clearcoat={0.3} />
      </mesh>
      <mesh geometry={rim} position={[0, 0.0075, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <meshPhysicalMaterial color="#d8ae55" metalness={1} roughness={0.28} />
      </mesh>

      <group position={[-0.035, 0.006, -0.02]} rotation={[0, -0.55, 0]}>
        <Teapot />
      </group>
      <group position={[0.062, 0.006, 0.048]}>
        <TeaGlass tint="#d6f0dc" band="#d4a640" mint />
      </group>
      <group position={[0.078, 0.006, -0.038]}>
        <TeaGlass tint="#ffffff" band="#d4a640" />
      </group>
      <group position={[-0.012, 0.006, 0.083]}>
        <TeaGlass tint="#f6d9de" band="#d4a640" />
      </group>
    </group>
  )
}
