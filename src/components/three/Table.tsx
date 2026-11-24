import { useMemo } from 'react'
import * as THREE from 'three'
import { paintZellige } from './textures/zellige'

export const TABLE_TOP_Y = 0.74
export const TABLE_RADIUS = 0.47
const TOP_THICKNESS = 0.035

// The zellige maps are expensive to paint, so do it once per page.
let zelligeMaps: { map: THREE.Texture; bumpMap: THREE.Texture; roughnessMap: THREE.Texture } | null = null
function getZelligeMaps() {
  if (zelligeMaps) return zelligeMaps
  const { color, bump, rough } = paintZellige(2048)
  const half = (src: HTMLCanvasElement) => {
    const c = document.createElement('canvas')
    c.width = c.height = src.width / 2
    c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height)
    return c
  }
  const map = new THREE.CanvasTexture(color)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const bumpMap = new THREE.CanvasTexture(half(bump))
  const roughnessMap = new THREE.CanvasTexture(half(rough))
  bumpMap.anisotropy = roughnessMap.anisotropy = 8
  zelligeMaps = { map, bumpMap, roughnessMap }
  return zelligeMaps
}

type RY = [number, number]

/** A curve drawn in the vertical plane at `angle` around the table, from (radius, height) pairs. */
function radialCurve(angle: number, pts: RY[]) {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return new THREE.CatmullRomCurve3(
    pts.map(([r, y]) => new THREE.Vector3(c * r, y, s * r)),
    false,
    'centripetal',
  )
}

// One forged leg: flares out under the top, pinches at the waist, then sweeps
// out to a curled foot on the floor.
const LEG: RY[] = [
  [0.33, 0.702],
  [0.32, 0.64],
  [0.292, 0.56],
  [0.248, 0.45],
  [0.218, 0.34],
  [0.214, 0.24],
  [0.236, 0.15],
  [0.284, 0.072],
  [0.34, 0.026],
  [0.388, 0.012],
  [0.418, 0.026],
  [0.424, 0.05],
  [0.405, 0.064],
  [0.388, 0.052],
]

/** Inward spiral scroll that joins each leg to the top ring. */
function scrollPoints(): RY[] {
  const out: RY[] = []
  const cr = 0.257
  const cy = 0.62
  const turns = 3.3 * Math.PI
  for (let i = 0; i <= 60; i++) {
    const phi = (i / 60) * turns
    const rho = 0.06 * (1 - phi / (5.2 * Math.PI))
    out.push([cr + Math.cos(phi) * rho, cy + Math.sin(phi) * rho])
  }
  return out
}

const LEG_ANGLES = [0, 1, 2, 3].map((i) => Math.PI / 4 + (i * Math.PI) / 2)

/** Moroccan zellige mosaic table on a hand-forged wrought-iron base. */
export function Table() {
  const maps = useMemo(getZelligeMaps, [])

  const base = useMemo(() => {
    const scroll = scrollPoints()
    return LEG_ANGLES.flatMap((a) => [
      new THREE.TubeGeometry(radialCurve(a, LEG), 160, 0.0095, 10, false),
      new THREE.TubeGeometry(radialCurve(a, scroll), 140, 0.0058, 8, false),
    ])
  }, [])

  const iron = <meshStandardMaterial color="#1f1c1a" metalness={0.72} roughness={0.44} />

  return (
    <group>
      {/* mosaic top: iron band on the side, zellige on the top cap */}
      <mesh position={[0, TABLE_TOP_Y - TOP_THICKNESS / 2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[TABLE_RADIUS, TABLE_RADIUS, TOP_THICKNESS, 160, 1]} />
        <meshStandardMaterial attach="material-0" color="#221e1b" metalness={0.7} roughness={0.4} />
        <meshPhysicalMaterial
          attach="material-1"
          map={maps.map}
          bumpMap={maps.bumpMap}
          bumpScale={2.5}
          roughnessMap={maps.roughnessMap}
          roughness={1}
          specularIntensity={0.45}
          envMapIntensity={0.6}
        />
        <meshStandardMaterial attach="material-2" color="#2a2622" roughness={0.9} />
      </mesh>
      {/* raised iron lip around the rim */}
      <mesh position={[0, TABLE_TOP_Y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[TABLE_RADIUS - 0.0015, 0.0045, 10, 160]} />
        {iron}
      </mesh>

      {/* wrought-iron base */}
      <mesh position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.33, 0.0105, 10, 96]} />
        {iron}
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.216, 0.0075, 10, 96]} />
        {iron}
      </mesh>
      {base.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow receiveShadow>
          {iron}
        </mesh>
      ))}
    </group>
  )
}
