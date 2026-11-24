import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useConfigurator, useEffectiveAddons } from '../../store/configurator'
import { slugify } from '../../lib/color'
import { drawBrushed, drawQrCard, drawWood } from './textures/draw'
import { staticCanvasTexture, useCanvasTexture } from './textures/useCanvasTexture'

const CARD_W = 0.094
const CARD_H = 0.141

/** The table tent guests scan. Material, brand colour and the QR itself are live. */
export function QrStand() {
  const name = useConfigurator((s) => s.restaurantName)
  const brand = useConfigurator((s) => s.brandColor)
  const theme = useConfigurator((s) => s.theme)
  const material = useConfigurator((s) => s.material)
  const { ordering, payments } = useEffectiveAddons()
  const url = `https://smartmenu.app/m/${slugify(name)}?table=7`

  const card = useCanvasTexture(
    512,
    768,
    (ctx, w, h) => drawQrCard(ctx, w, h, { name, brand, theme, url, ordering: ordering || payments }),
    [name, brand, theme, url, ordering, payments],
  )

  const bamboo = useMemo(
    () =>
      staticCanvasTexture('bamboo', 512, 512, (ctx, w, h) =>
        drawWood(ctx, w, h, { light: [236, 204, 152], dark: [176, 128, 74], rings: 10, warp: 0.25, seed: 21 }),
      ),
    [],
  )
  const brushed = useMemo(
    () => staticCanvasTexture('brushed', 256, 256, drawBrushed, { srgb: false }),
    [],
  )

  const shell = (() => {
    switch (material) {
      case 'acrylic':
        return (
          <meshPhysicalMaterial
            key="acrylic"
            color="#ffffff"
            transmission={1}
            thickness={0.012}
            roughness={0.03}
            ior={1.49}
            clearcoat={1}
            clearcoatRoughness={0.05}
            attenuationColor="#d8f0ff"
            attenuationDistance={0.25}
            specularIntensity={1}
          />
        )
      case 'bamboo':
        return <meshPhysicalMaterial key="bamboo" map={bamboo} roughness={0.5} clearcoat={0.25} clearcoatRoughness={0.4} />
      case 'metal':
        return (
          <meshPhysicalMaterial
            key="metal"
            color="#e2e4e8"
            metalness={1}
            roughness={0.42}
            roughnessMap={brushed}
            anisotropy={0.6}
            clearcoat={0.3}
          />
        )
    }
  })()

  // Each finish gets its own material instance (via `key`): reusing one and toggling
  // transmission/maps on it leaves a stale shader behind.
  // Acrylic sandwiches the card inside the slab; opaque materials carry it on the front.
  const cardZ = material === 'acrylic' ? 0.0 : 0.0042

  return (
    <group>
      <RoundedBox args={[0.122, 0.016, 0.064]} radius={0.005} smoothness={4} position={[0, 0.008, 0]} castShadow receiveShadow>
        {shell}
      </RoundedBox>
      {/* brand-coloured inlay along the front of the base */}
      <mesh position={[0, 0.008, 0.0322]}>
        <boxGeometry args={[0.07, 0.0028, 0.0008]} />
        <meshStandardMaterial color={brand} emissive={brand} emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
      <group position={[0, 0.012, -0.006]} rotation={[-0.1, 0, 0]}>
        <RoundedBox args={[0.108, 0.162, 0.0072]} radius={0.0034} smoothness={4} position={[0, 0.081, 0]} castShadow receiveShadow>
          {shell}
        </RoundedBox>
        <mesh position={[0, 0.083, cardZ]} castShadow>
          <planeGeometry args={[CARD_W, CARD_H]} />
          <meshStandardMaterial map={card} roughness={0.55} alphaTest={0.5} />
        </mesh>
        {material === 'acrylic' && (
          <mesh position={[0, 0.083, -0.0001]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[CARD_W, CARD_H]} />
            <meshStandardMaterial color="#f3f1ec" roughness={0.8} />
          </mesh>
        )}
      </group>
    </group>
  )
}
