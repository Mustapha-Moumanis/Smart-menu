import { useEffect, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import {
  CameraControls,
  CameraControlsImpl,
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  SoftShadows,
} from '@react-three/drei'
import { useLanding } from '../../store/landing'
import { Table } from './Table'
import { QrStand } from './QrStand'
import { Phone } from './Devices'
import { TeaSet } from './TeaSet'
import { Plant } from './Props'
import { Focusable } from './Focusable'
import { CAMERA_PRESETS, DESIGN_ASPECT, INTRO_CAMERA, LAYOUT } from './layout'

const { ACTION } = CameraControlsImpl

function CameraRig() {
  const ref = useRef<CameraControlsImpl>(null)
  const focus = useLanding((s) => s.focus)
  const nonce = useLanding((s) => s.focusNonce)
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)

  useEffect(() => {
    const controls = ref.current
    if (!controls) return
    const { position: p, target: t } = CAMERA_PRESETS[focus]
    // Narrow viewports see less horizontally, so pull the camera back to keep things framed.
    const aspect = width / Math.max(1, height)
    const wide = window.innerWidth >= 1024
    // on desktop the overview steps back a little more, leaving room for the headline
    const room = focus === 'overview' && wide ? 1.14 : 1
    const k = Math.min(1.9, Math.max(1, (DESIGN_ASPECT / aspect) ** 0.72)) * room
    controls.setLookAt(
      t[0] + (p[0] - t[0]) * k,
      t[1] + (p[1] - t[1]) * k,
      t[2] + (p[2] - t[2]) * k,
      t[0],
      t[1],
      t[2],
      true,
    )
    // On desktop the headline overlays the top-left of the canvas, so nudge the
    // overview framing down and to the right to keep the table clear of it.
    if (focus === 'overview' && wide) controls.setFocalOffset(-0.11 * k, -0.075 * k, 0, true)
    else controls.setFocalOffset(0, 0, 0, true)
  }, [focus, nonce, width, height])

  return (
    <CameraControls
      ref={ref}
      makeDefault
      smoothTime={0.6}
      minDistance={0.2}
      maxDistance={3.4}
      minPolarAngle={0.15}
      maxPolarAngle={1.42}
      dollySpeed={0.5}
      mouseButtons-right={ACTION.NONE}
      mouseButtons-middle={ACTION.NONE}
      touches-two={ACTION.TOUCH_DOLLY}
      touches-three={ACTION.NONE}
    />
  )
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight
        castShadow
        position={[1.1, 2.6, 1.3]}
        intensity={2.6}
        color="#fff1dc"
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.015}
      >
        <orthographicCamera attach="shadow-camera" args={[-0.8, 0.8, 0.8, -0.8, 0.5, 6]} />
      </directionalLight>
      {/* warm lantern light from behind; high and far back so it does not glare on the tiles */}
      <spotLight position={[-1.0, 3.2, -2.6]} angle={0.5} penumbra={1} intensity={18} color="#ffc98f" />
      {/* soft green bounce from the garden */}
      <spotLight position={[1.8, 1.4, -1.2]} angle={0.5} penumbra={1} intensity={4} color="#b9e3c4" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 4, 0]} rotation-x={Math.PI / 2} scale={[5, 5, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffe2bf" position={[3, 1.5, 2.5]} rotation-y={-Math.PI / 4} scale={[3, 1.2, 1]} />
        <Lightformer form="rect" intensity={1} color="#9fd3ae" position={[-3, 1.2, -1]} rotation-y={Math.PI / 3} scale={[3, 1.5, 1]} />
        <Lightformer form="ring" intensity={1.4} position={[0.5, 1.5, 3.5]} scale={1.4} />
      </Environment>
    </>
  )
}

function TableScene() {
  const { stand, phone, tea, plant } = LAYOUT
  return (
    <group>
      <Table />

      <Focusable target="stand" position={stand.pos} rotation={[0, stand.rotY, 0]}>
        <QrStand />
      </Focusable>

      <Focusable target="phone" position={phone.pos}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.8} floatingRange={[-0.008, 0.008]}>
          <group rotation={phone.rot}>
            <Phone />
          </group>
        </Float>
      </Focusable>

      <Focusable target="tea" position={tea.pos} rotation={[0, tea.rotY, 0]}>
        <TeaSet />
      </Focusable>

      <group position={plant.pos}>
        <Plant />
      </group>
    </group>
  )
}

export function Scene() {
  const setFocus = useLanding((s) => s.setFocus)
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: INTRO_CAMERA, fov: 30, near: 0.02, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={(e) => {
        // a plain click on empty space (not a drag) returns to the overview
        if (e.type === 'click') setFocus('overview')
      }}
    >
      <SoftShadows size={16} samples={12} focus={0.6} />
      <Lights />
      <TableScene />
      <ContactShadows position={[0, 0.001, 0]} scale={2.6} blur={2.4} opacity={0.75} far={1.2} resolution={512} color="#000000" />
      <CameraRig />
    </Canvas>
  )
}
