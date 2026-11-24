import { useMemo } from 'react'
import * as THREE from 'three'
import { drawWood } from './textures/draw'
import { staticCanvasTexture } from './textures/useCanvasTexture'

export const TABLE_TOP_Y = 0.74
export const TABLE_RADIUS = 0.47

/** Round café table: oak top with a satin finish on a black steel pedestal. */
export function Table() {
  const wood = useMemo(
    () =>
      staticCanvasTexture('oak', 1024, 1024, (ctx, w, h) =>
        drawWood(ctx, w, h, { light: [214, 172, 124], dark: [138, 92, 56], rings: 22, warp: 0.45, seed: 7 }),
      ),
    [],
  )

  const pedestal = useMemo(() => {
    // lathe profile: base dome → slim column → top plate
    const pts = [
      [0, 0],
      [0.23, 0],
      [0.235, 0.012],
      [0.215, 0.028],
      [0.1, 0.052],
      [0.045, 0.09],
      [0.034, 0.14],
      [0.034, 0.62],
      [0.05, 0.66],
      [0.14, 0.69],
      [0.15, 0.705],
      [0, 0.705],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, 96)
  }, [])

  return (
    <group>
      <mesh position={[0, TABLE_TOP_Y - 0.0175, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[TABLE_RADIUS, TABLE_RADIUS - 0.004, 0.035, 128, 1]} />
        {/* cylinder material groups: side, top cap, bottom cap */}
        <meshPhysicalMaterial attach="material-0" color="#8a5a34" roughness={0.5} clearcoat={0.4} />
        <meshPhysicalMaterial attach="material-1" map={wood} roughness={0.45} clearcoat={0.5} clearcoatRoughness={0.3} />
        <meshStandardMaterial attach="material-2" color="#5a3b22" roughness={0.8} />
      </mesh>
      {/* slightly darker underside edge band reads as a real bevel */}
      <mesh position={[0, TABLE_TOP_Y - 0.036, 0]}>
        <cylinderGeometry args={[TABLE_RADIUS - 0.006, TABLE_RADIUS - 0.03, 0.006, 128, 1]} />
        <meshStandardMaterial color="#5a3b22" roughness={0.7} />
      </mesh>
      <mesh geometry={pedestal} castShadow receiveShadow>
        <meshStandardMaterial color="#1a1918" metalness={0.65} roughness={0.38} />
      </mesh>
    </group>
  )
}
