import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useLanding } from '../../store/landing'
import { roundedPlane, roundedSlab } from './geometry'
import { drawGuestMenu } from './textures/draw'
import { useCanvasTexture } from './textures/useCanvasTexture'
import { DEMO_TABLE } from './layout'

const PHONE_W = 0.0716
const PHONE_H = 0.1476
const PHONE_D = 0.0078

/** A guest's phone showing the real Garden Fès menu, on the section picked on the page. */
export function Phone() {
  const lang = useLanding((s) => s.lang)
  const category = useLanding((s) => s.category)

  const screen = useCanvasTexture(
    640,
    1320,
    (ctx, w, h) => drawGuestMenu(ctx, w, h, { lang, category, table: DEMO_TABLE }),
    [lang, category],
  )

  const body = useMemo(() => roundedSlab(PHONE_W, PHONE_H, PHONE_D, 0.0115, 0.0018), [])
  const glass = useMemo(() => roundedPlane(PHONE_W - 0.0036, PHONE_H - 0.0036, 0.0098), [])

  return (
    <group>
      <mesh geometry={body} castShadow>
        <meshPhysicalMaterial color="#2a292d" metalness={0.85} roughness={0.28} clearcoat={0.6} />
      </mesh>
      <mesh geometry={glass} position={[0, 0, PHONE_D / 2 + 0.0002]}>
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      {/* glossy glass layer that picks up environment reflections */}
      <mesh geometry={glass} position={[0, 0, PHONE_D / 2 + 0.0004]}>
        <meshPhysicalMaterial
          color="#000000"
          transparent
          opacity={0.14}
          roughness={0.04}
          metalness={0.1}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>
      {/* side buttons */}
      <mesh position={[PHONE_W / 2 + 0.0004, 0.028, 0]}>
        <boxGeometry args={[0.0012, 0.02, 0.0028]} />
        <meshStandardMaterial color="#3a393e" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[-PHONE_W / 2 - 0.0004, 0.036, 0]}>
        <boxGeometry args={[0.0012, 0.012, 0.0028]} />
        <meshStandardMaterial color="#3a393e" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* camera module on the back */}
      <group position={[-0.017, 0.05, -PHONE_D / 2 - 0.0008]}>
        <RoundedBox args={[0.03, 0.03, 0.002]} radius={0.0009} smoothness={3}>
          <meshPhysicalMaterial color="#323136" metalness={0.6} roughness={0.25} clearcoat={1} />
        </RoundedBox>
        {[
          [-0.0068, 0.0068],
          [0.0068, -0.0068],
          [-0.0068, -0.0068],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, -0.0012]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0048, 0.0052, 0.0016, 24]} />
            <meshPhysicalMaterial color="#0b0b0d" metalness={0.5} roughness={0.1} clearcoat={1} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
