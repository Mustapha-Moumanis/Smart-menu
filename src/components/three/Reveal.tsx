import { useRef, type ReactNode } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import type { Group } from 'three'

type Props = ThreeElements['group'] & { show: boolean; children: ReactNode; delay?: number }

/**
 * Springs its children in and out of the scene (scale + a small rise) when
 * `show` flips, so add-ons visibly "pop" onto the table.
 */
export function Reveal({ show, children, delay = 0, ...props }: Props) {
  const inner = useRef<Group>(null)
  const state = useRef({ x: show ? 1 : 0, v: 0, wait: 0, last: show })

  useFrame((_, rawDt) => {
    const g = inner.current
    if (!g) return
    const s = state.current
    const dt = Math.min(rawDt, 1 / 30)
    if (s.last !== show) {
      s.last = show
      s.wait = show ? delay : 0
    }
    if (s.wait > 0) {
      s.wait -= dt
      return
    }
    const target = show ? 1 : 0
    if (Math.abs(target - s.x) < 0.0005 && Math.abs(s.v) < 0.0005) {
      s.x = target
      s.v = 0
    } else {
      // under-damped spring: a little overshoot reads as a satisfying "pop"
      s.v += ((target - s.x) * 210 - s.v * 19) * dt
      s.x += s.v * dt
    }
    const x = Math.max(0, s.x)
    g.visible = x > 0.01
    g.scale.setScalar(Math.max(x, 0.0001))
    g.position.y = (1 - Math.min(x, 1)) * -0.04
  })

  return (
    <group {...props}>
      <group ref={inner} visible={show} scale={show ? 1 : 0.0001}>
        {children}
      </group>
    </group>
  )
}
