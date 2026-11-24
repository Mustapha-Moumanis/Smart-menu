import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useConfigurator, useEffectiveAddons } from '../../store/configurator'
import { roundedPlane, roundedSlab } from './geometry'
import { drawCreditCard, drawPhoneMenu, drawTabletOrders } from './textures/draw'
import { useCanvasTexture } from './textures/useCanvasTexture'

const PHONE_W = 0.0716
const PHONE_H = 0.1476
const PHONE_D = 0.0078

/** The guest's phone, showing the live menu exactly as it would render. */
export function Phone() {
  const name = useConfigurator((s) => s.restaurantName)
  const brand = useConfigurator((s) => s.brandColor)
  const theme = useConfigurator((s) => s.theme)
  const { ordering, payments, languages, waiter } = useEffectiveAddons()

  const screen = useCanvasTexture(
    640,
    1320,
    (ctx, w, h) => drawPhoneMenu(ctx, w, h, { name, brand, theme, ordering, payments, languages, waiter }),
    [name, brand, theme, ordering, payments, languages, waiter],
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
          opacity={0.18}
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

const TAB_W = 0.246
const TAB_H = 0.172
const TAB_D = 0.0062
const TAB_TILT = -0.34

/** Staff tablet on an aluminium stand, receiving live table orders. */
export function Tablet() {
  const name = useConfigurator((s) => s.restaurantName)
  const brand = useConfigurator((s) => s.brandColor)
  const { payments, waiter, analytics } = useEffectiveAddons()

  const screen = useCanvasTexture(
    1280,
    896,
    (ctx, w, h) => drawTabletOrders(ctx, w, h, { name, brand, payments, waiter, analytics }),
    [name, brand, payments, waiter, analytics],
  )
  const body = useMemo(() => roundedSlab(TAB_W, TAB_H, TAB_D, 0.014, 0.0016), [])
  const glass = useMemo(() => roundedPlane(TAB_W - 0.012, TAB_H - 0.012, 0.009), [])

  const alu = <meshPhysicalMaterial color="#c9ccd1" metalness={1} roughness={0.34} clearcoat={0.2} />

  return (
    <group>
      {/* stand */}
      <RoundedBox args={[0.12, 0.006, 0.105]} radius={0.0025} smoothness={3} position={[0, 0.003, -0.005]} castShadow receiveShadow>
        {alu}
      </RoundedBox>
      {/* back leg leans forward until it meets the tablet */}
      <group position={[0, 0.006, -0.05]} rotation={[0.64, 0, 0]}>
        <RoundedBox args={[0.07, 0.092, 0.005]} radius={0.002} smoothness={3} position={[0, 0.046, 0]} castShadow>
          {alu}
        </RoundedBox>
      </group>
      <RoundedBox args={[0.12, 0.014, 0.012]} radius={0.003} smoothness={3} position={[0, 0.012, 0.04]} castShadow>
        {alu}
      </RoundedBox>

      {/* tablet */}
      <group position={[0, 0.012 + (TAB_H / 2) * Math.cos(TAB_TILT), 0.032 + (TAB_H / 2) * Math.sin(TAB_TILT)]} rotation={[TAB_TILT, 0, 0]}>
        <mesh geometry={body} castShadow receiveShadow>
          <meshPhysicalMaterial color="#1d1d20" metalness={0.7} roughness={0.32} clearcoat={0.5} />
        </mesh>
        <mesh geometry={glass} position={[0, 0, TAB_D / 2 + 0.0002]}>
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        <mesh geometry={glass} position={[0, 0, TAB_D / 2 + 0.0004]}>
          <meshPhysicalMaterial color="#000000" transparent opacity={0.1} roughness={0.05} clearcoat={1} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

/** A contactless card hovering by the phone when "Pay at table" is on. */
export function PaymentCard() {
  const brand = useConfigurator((s) => s.brandColor)
  const front = useCanvasTexture(1024, 646, (ctx, w, h) => drawCreditCard(ctx, w, h, brand), [brand])
  const geo = useMemo(() => roundedPlane(0.0856, 0.054, 0.0035), [])
  return (
    <group>
      <mesh geometry={geo} position={[0, 0, 0.0004]} castShadow>
        <meshPhysicalMaterial map={front} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh geometry={geo} position={[0, 0, -0.0004]} rotation={[0, Math.PI, 0]}>
        <meshPhysicalMaterial color={brand} roughness={0.4} clearcoat={0.8} />
      </mesh>
      <mesh position={[0, 0.012, -0.0006]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.0856, 0.009]} />
        <meshStandardMaterial color="#141414" roughness={0.6} />
      </mesh>
    </group>
  )
}
