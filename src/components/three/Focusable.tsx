import { useState, type ReactNode } from 'react'
import { useCursor } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import type { FocusTarget } from '../../data/catalog'
import { useConfigurator } from '../../store/configurator'

type Props = ThreeElements['group'] & { target: FocusTarget; children: ReactNode }

/** Click an object in the scene to fly the camera to it. */
export function Focusable({ target, children, ...props }: Props) {
  const setFocus = useConfigurator((s) => s.setFocus)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  return (
    <group
      {...props}
      onClick={(e) => {
        e.stopPropagation()
        setFocus(target)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      {children}
    </group>
  )
}
