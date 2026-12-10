import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { menuUrl } from '../../lib/links'
import { drawQrCard, drawWood } from './textures/draw'
import { staticCanvasTexture, useCanvasTexture } from './textures/useCanvasTexture'
import { DEMO_TABLE } from './layout'

const CARD_W = 0.094
const CARD_H = 0.141

/** Cedar table stand holding the printed card; its QR code opens the real menu. */
export function QrStand() {
  const url = useMemo(() => menuUrl(DEMO_TABLE), [])
  const card = useCanvasTexture(512, 768, (ctx, w, h) => drawQrCard(ctx, w, h, { url, table: DEMO_TABLE }), [url])

  const cedar = useMemo(
    () =>
      staticCanvasTexture('cedar', 512, 512, (ctx, w, h) =>
        drawWood(ctx, w, h, { light: [190, 128, 78], dark: [112, 62, 32], rings: 12, warp: 0.3, seed: 7 }),
      ),
    [],
  )
  const wood = <meshPhysicalMaterial map={cedar} roughness={0.55} clearcoat={0.35} clearcoatRoughness={0.35} />

  return (
    <group>
      <RoundedBox args={[0.122, 0.016, 0.064]} radius={0.005} smoothness={4} position={[0, 0.008, 0]} castShadow receiveShadow>
        {wood}
      </RoundedBox>
      {/* brass inlay along the front of the base */}
      <mesh position={[0, 0.008, 0.0322]}>
        <boxGeometry args={[0.07, 0.0028, 0.0008]} />
        <meshStandardMaterial color="#d2a74e" metalness={1} roughness={0.3} />
      </mesh>
      <group position={[0, 0.012, -0.006]} rotation={[-0.1, 0, 0]}>
        <RoundedBox args={[0.108, 0.162, 0.0072]} radius={0.0034} smoothness={4} position={[0, 0.081, 0]} castShadow receiveShadow>
          {wood}
        </RoundedBox>
        <mesh position={[0, 0.083, 0.0042]} castShadow>
          <planeGeometry args={[CARD_W, CARD_H]} />
          <meshStandardMaterial map={card} roughness={0.6} alphaTest={0.5} />
        </mesh>
      </group>
    </group>
  )
}
