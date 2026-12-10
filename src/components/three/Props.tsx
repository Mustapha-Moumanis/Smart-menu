import { useMemo } from 'react'
import * as THREE from 'three'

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
